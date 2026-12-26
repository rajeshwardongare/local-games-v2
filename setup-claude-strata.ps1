#Requires -Version 5.1

<#
.SYNOPSIS
    Connect Claude Code to a local Strata instance.

.DESCRIPTION
    Sets the Claude Code environment required to talk to Strata:
      - ANTHROPIC_BASE_URL
      - ANTHROPIC_AUTH_TOKEN
      - ANTHROPIC_MODEL aliases
      - Claude Code disable/auto-update/telemetry flags
      - context/output token limits

    By default, it only sets the environment for the current process and launches Claude Code.

    Use -WriteSettings to persist those variables into ~/.claude/settings.json.
    Existing settings are merged when possible, and the file is backed up.

.PARAMETER Model
    The model ID to use. If not provided, the script will attempt to fetch the list of 
    available models from Strata and select the first one. If multiple models are found,
    it will prompt the user to choose one. If Strata is unreachable, it falls back to 
    the default model: 'qwen3.6-35b-a3b-custom-qwen-qwen3-6-35b-a3b'.

.PARAMETER WriteSettings
    Persist environment variables to ~/.claude/settings.json.

.PARAMETER NoLaunch
    Do not launch Claude Code after setting up the environment.

.PARAMETER SkipHealthCheck
    Skip the initial health check against the Strata API.

.PARAMETER Strict
    Throw an error if the health check fails or if Strata is unreachable.

.PARAMETER DryRun
    Show what settings would be written without actually writing them.
#>

[CmdletBinding()]
param(
    [string]$BaseUrl = "http://127.0.0.1:8080",
    [string]$AuthToken = "strata-local",
    [string]$Model = "", # Empty string triggers auto-discovery

    [int]$ContextTokens = 131072,
    [int]$MaxOutputTokens = 16384,

    [string]$SettingsPath = $null,

    [switch]$WriteSettings,
    [switch]$NoLaunch,
    [switch]$SkipHealthCheck,
    [switch]$Strict,
    [switch]$DryRun,

    [string[]]$ClaudeArgs = @()
)

$ErrorActionPreference = "Stop"

# Default fallback model as per your request
$DefaultModel = "qwen3.6-35b-a3b-custom-qwen-qwen3-6-35b-a3b"

function Resolve-ClaudeCommand {
    $candidates = @(
        "claude.exe",
        "claude.cmd",
        "claude"
    )

    if ($env:USERPROFILE) {
        $candidates += (Join-Path $env:USERPROFILE ".local\bin\claude.exe")
        $candidates += (Join-Path $env:USERPROFILE ".local\bin\claude.cmd")
    }

    if ($env:APPDATA) {
        $candidates += (Join-Path $env:APPDATA "npm\claude.cmd")
    }

    if ($env:ProgramFiles) {
        $candidates += (Join-Path $env:ProgramFiles "Claude\Claude.exe")
    }

    foreach ($candidate in $candidates) {
        try {
            $cmd = Get-Command $candidate -ErrorAction SilentlyContinue
            if ($cmd) {
                return $cmd.Source
            }

            if (Test-Path -LiteralPath $candidate) {
                return (Resolve-Path -LiteralPath $candidate).Path
            }
        } catch {}
    }

    throw "Claude Code ('claude') was not found in PATH. Install Claude Code first."
}

function Ensure-Directory {
    param([string]$Path)

    if ([string]::IsNullOrWhiteSpace($Path)) {
        return
    }

    if (-not (Test-Path -LiteralPath $Path -PathType Container)) {
        New-Item -ItemType Directory -Force -Path $Path | Out-Null
    }
}

function Get-StrataModels {
    param(
        [string]$BaseUrl,
        [string]$AuthToken
    )

    try {
        $headers = @{}
        if ($AuthToken) {
            $headers["Authorization"] = "Bearer $AuthToken"
        }

        $response = Invoke-RestMethod -Uri "$BaseUrl/v1/models" -Headers $headers -TimeoutSec 5 -ErrorAction Stop
        
        if ($response.data -and $response.data.Count -gt 0) {
            return $response.data | ForEach-Object { $_.id }
        }
        return @()
    } catch {
        Write-Warning "Failed to fetch models from Strata: $($_.Exception.Message)"
        return @()
    }
}

function Write-SettingsJson {
    param(
        [string]$Path,
        [System.Collections.Specialized.OrderedDictionary]$EnvValues,
        [switch]$DryRun
    )

    Ensure-Directory -Path (Split-Path -Parent $Path)

    $raw = ""
    $settings = $null
    $isExistingFile = Test-Path -LiteralPath $Path

    if ($isExistingFile) {
        try {
            $raw = [System.IO.File]::ReadAllText($Path)
        } catch {
            $raw = ""
        }
    }

    # Initialize default structure
    $defaultSettings = [PSCustomObject]@{
        env = [PSCustomObject]@{}
    }

    if ([string]::IsNullOrWhiteSpace($raw)) {
        $settings = $defaultSettings
    } else {
        try {
            $settings = $raw | ConvertFrom-Json
        } catch {
            $backup = "$Path.invalid-$(Get-Date -Format yyyyMMddHHmmss).bak"
            Copy-Item -LiteralPath $Path -Destination $backup -Force
            Write-Warning "Existing settings.json was invalid JSON. Backed it up to '$backup' and created a fresh object."
            $settings = $defaultSettings
        }

        # Validate structure
        if (
            $null -eq $settings -or
            $settings -is [string] -or
            $settings -is [array] -or
            $settings -isnot [System.Management.Automation.PSObject]
        ) {
            $backup = "$Path.invalid-$(Get-Date -Format yyyyMMddHHmmss).bak"
            if (Test-Path -LiteralPath $Path) {
                Copy-Item -LiteralPath $Path -Destination $backup -Force
            }
            Write-Warning "Existing settings.json did not contain a JSON object. Backed it up and created a fresh object."
            $settings = $defaultSettings
        }
    }

    # Ensure 'env' object exists
    if (-not $settings.PSObject.Properties["env"]) {
        $settings | Add-Member -MemberType NoteProperty -Name "env" -Value ([PSCustomObject]@{})
    }

    $envObject = $settings.env

    if (
        $null -eq $envObject -or
        $envObject -is [string] -or
        $envObject -is [array] -or
        $envObject -isnot [System.Management.Automation.PSObject]
    ) {
        $settings.env = [PSCustomObject]@{}
        $envObject = $settings.env
    }

    # Merge values
    foreach ($key in $EnvValues.Keys) {
        $value = [string]$EnvValues[$key]
        
        if ($envObject.PSObject.Properties[$key]) {
            $envObject.$key = $value
        } else {
            $envObject | Add-Member -MemberType NoteProperty -Name $key -Value $value -Force
        }
    }

    $json = $settings | ConvertTo-Json -Depth 10

    if ($DryRun) {
        Write-Host "`nSettings would be written to: $Path" -ForegroundColor Cyan
        Write-Host $json
        return
    }

    if (Test-Path -LiteralPath $Path) {
        $backup = "$Path.$(Get-Date -Format yyyyMMddHHmmss).bak"
        Copy-Item -LiteralPath $Path -Destination $backup -Force
        Write-Host "Backed up existing settings to: $backup" -ForegroundColor DarkGray
    }

    [System.IO.File]::WriteAllText(
        $Path,
        $json,
        [System.Text.UTF8Encoding]::new($false)
    )

    Write-Host "Wrote Claude Code settings to: $Path" -ForegroundColor Green
}

# --- Main Logic ---

# 1. Resolve Model
if ([string]::IsNullOrWhiteSpace($Model)) {
    Write-Host "No model specified. Fetching available models from Strata..." -ForegroundColor Yellow
    
    $availableModels = Get-StrataModels -BaseUrl $BaseUrl -AuthToken $AuthToken
    
    if ($availableModels.Count -eq 0) {
        Write-Warning "No models found or could not connect to Strata. Using default fallback model: '$DefaultModel'"
        $Model = $DefaultModel
    } elseif ($availableModels.Count -eq 1) {
        $Model = $availableModels[0]
        Write-Host "Selected model: $Model" -ForegroundColor Green
    } else {
        Write-Host "Multiple models found. Please select one:" -ForegroundColor Yellow
        for ($i = 0; $i -lt $availableModels.Count; $i++) {
            Write-Host "  [$($i + 1)] $($availableModels[$i])"
        }
        
        $choice = Read-Host "Enter number (1-$( $availableModels.Count ))"
        if ($choice -match '^\d+$' -and [int]$choice -ge 1 -and [int]$choice -le $availableModels.Count) {
            $Model = $availableModels[[int]$choice - 1]
            Write-Host "Selected model: $Model" -ForegroundColor Green
        } else {
            Write-Warning "Invalid input. Using default fallback model: '$DefaultModel'"
            $Model = $DefaultModel
        }
    }
}

# 2. Prepare Environment Variables
$EnvValues = [ordered]@{
    ANTHROPIC_BASE_URL                          = $BaseUrl
    ANTHROPIC_AUTH_TOKEN                        = $AuthToken
    ANTHROPIC_MODEL                             = $Model
    ANTHROPIC_SMALL_FAST_MODEL                  = $Model
    ANTHROPIC_DEFAULT_HAIKU_MODEL               = $Model
    ANTHROPIC_DEFAULT_SONNET_MODEL              = $Model
    ANTHROPIC_DEFAULT_OPUS_MODEL                = $Model

    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC    = "1"
    DISABLE_AUTOUPDATER                         = "1"
    DISABLE_TELEMETRY                           = "1"

    CLAUDE_CODE_MAX_CONTEXT_TOKENS              = [string]$ContextTokens
    CLAUDE_CODE_MAX_OUTPUT_TOKENS               = [string]$MaxOutputTokens
}

Write-Host "Connecting Claude Code to Strata..." -ForegroundColor Cyan
Write-Host "Base URL : $BaseUrl" -ForegroundColor DarkGray
Write-Host "Model    : $Model" -ForegroundColor DarkGray
Write-Host "Token    : $AuthToken" -ForegroundColor DarkGray

# 3. Resolve Settings Path
if ([string]::IsNullOrWhiteSpace($SettingsPath)) {
    $homeDir = $null
    if ($env:USERPROFILE) {
        $homeDir = $env:USERPROFILE
    } elseif ($env:HOME) {
        $homeDir = $env:HOME
    }

    if ([string]::IsNullOrWhiteSpace($homeDir)) {
        throw "Could not determine home directory. Pass -SettingsPath explicitly."
    }
    $SettingsPath = Join-Path $homeDir ".claude/settings.json"
}

# 4. Write Settings if requested
if ($WriteSettings) {
    Write-SettingsJson -Path $SettingsPath -EnvValues $EnvValues -DryRun:$DryRun
}

# 5. Apply to current process
foreach ($key in $EnvValues.Keys) {
    [Environment]::SetEnvironmentVariable($key, [string]$EnvValues[$key], "Process")
}

# Prevent a stale Anthropic API key from conflicting with Strata auth.
[Environment]::SetEnvironmentVariable("ANTHROPIC_API_KEY", "", "Process")

# 6. Optional health check
if (-not $SkipHealthCheck) {
    try {
        Write-Host "`nChecking Strata at $BaseUrl/v1/models ..." -ForegroundColor DarkGray
        $headers = @{}
        if ($AuthToken) {
            $headers["Authorization"] = "Bearer $AuthToken"
        }
        
        $resp = Invoke-RestMethod -Uri "$BaseUrl/v1/models" -Headers $headers -TimeoutSec 5 -ErrorAction Stop

        if ($resp.data) {
            Write-Host "Strata is reachable and returned a model list." -ForegroundColor Green
        } else {
            Write-Host "Strata responded." -ForegroundColor Green
        }
    } catch {
        Write-Warning "Could not reach Strata at $BaseUrl : $($_.Exception.Message)"
        if ($Strict) {
            throw
        }
    }
}

# 7. Launch Claude Code
if (-not $NoLaunch) {
    $claude = Resolve-ClaudeCommand
    Write-Host "`nStarting Claude Code..." -ForegroundColor Green

    if ($ClaudeArgs -and $ClaudeArgs.Count -gt 0) {
        & $claude @ClaudeArgs
    } else {
        & $claude
    }
    exit $LASTEXITCODE
}