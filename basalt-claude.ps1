# basalt-claude: launch Claude Code against an already-running Basalt server.
#
# The script does not start the server: start Basalt yourself first
# (`basalt serve`, or `docker compose up -d` from the Basalt repo), then run
# this from any directory -- Claude Code opens in the directory you run it from.
#
# Environment:
#   BASALT_PORT           the server's port (default 8080)
#   ANTHROPIC_BASE_URL    override the API URL the script exports
#   ANTHROPIC_API_KEY     override the key (default "local"; the server checks
#                         no key unless it was given one)
$ErrorActionPreference = 'Stop'

$port = 8080
if ($env:BASALT_PORT) { $port = $env:BASALT_PORT }
$url = "http://127.0.0.1:${port}"

# One look at the server's health, no waiting: 200 means ready; 503 means the
# server is up and a model is still loading (its requests wait up to a minute,
# so launching Claude Code now is fine); anything else means nothing to talk
# to. HttpClient answers with a status instead of throwing on 4xx/5xx, on both
# Windows PowerShell 5.1 and PowerShell 7, where Invoke-WebRequest differs.
$code = 0
try {
    Add-Type -AssemblyName System.Net.Http -ErrorAction SilentlyContinue
    $client = New-Object System.Net.Http.HttpClient
    $client.Timeout = [TimeSpan]::FromSeconds(3)
    $response = $client.GetAsync("$url/health").GetAwaiter().GetResult()
    $code = [int]$response.StatusCode
    $response.Dispose()
    $client.Dispose()
} catch {
    $code = 0
}

switch ($code) {
    200 { }
    503 {
        [Console]::Error.WriteLine("basalt-claude: Basalt is up at $url but a model is still loading; the first requests wait for it.")
    }
    default {
        [Console]::Error.WriteLine("basalt-claude: no Basalt server answering at $url (health check got '$code').")
        [Console]::Error.WriteLine("Start one first -- 'basalt serve', or 'docker compose up -d' from the Basalt repo -- and run this again.")
        exit 1
    }
}

# Point Claude Code's Anthropic API at Basalt. Claude Code appends /v1/messages
# itself, so the base URL carries no /v1.
if (-not $env:ANTHROPIC_BASE_URL) { $env:ANTHROPIC_BASE_URL = $url }
if (-not $env:ANTHROPIC_API_KEY) { $env:ANTHROPIC_API_KEY = 'local' }   # the server checks no key unless given one
if (-not $env:DISABLE_AUTOUPDATER) { $env:DISABLE_AUTOUPDATER = '1' }
if (-not $env:DISABLE_TELEMETRY) { $env:DISABLE_TELEMETRY = '1' }

if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
    throw 'claude is not on PATH; install Claude Code first'
}

# Run claude in the calling directory: Claude Code opens where the script was
# run from, and the script's exit status is claude's.
claude @args
exit $LASTEXITCODE