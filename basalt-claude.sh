#!/usr/bin/env bash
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
set -euo pipefail

PORT="${BASALT_PORT:-8080}"
URL="http://127.0.0.1:${PORT}"

# One look at the server's health, no waiting: 200 means ready; 503 means the
# server is up and a model is still loading (its requests wait up to a minute,
# so launching Claude Code now is fine); anything else means nothing to talk to.
code="$(curl -s -o /dev/null --max-time 3 -w '%{http_code}' "${URL}/health" 2>/dev/null)" || code="000"
case "${code}" in
  200)
    ;;
  503)
    echo "basalt-claude: Basalt is up at ${URL} but a model is still loading; the first requests wait for it." >&2
    ;;
  *)
    echo "basalt-claude: no Basalt server answering at ${URL} (health check got '${code}')." >&2
    echo "Start one first -- 'basalt serve', or 'docker compose up -d' from the Basalt repo -- and run this again." >&2
    exit 1
    ;;
esac

# Point Claude Code's Anthropic API at Basalt. Claude Code appends /v1/messages
# itself, so the base URL carries no /v1.
export ANTHROPIC_BASE_URL="${ANTHROPIC_BASE_URL:-$URL}"
export ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-local}"   # the server checks no key unless given one
export DISABLE_AUTOUPDATER="${DISABLE_AUTOUPDATER:-1}"
export DISABLE_TELEMETRY="${DISABLE_TELEMETRY:-1}"

if ! command -v claude >/dev/null 2>&1; then
  echo "basalt-claude: claude is not on PATH; install Claude Code first." >&2
  exit 1
fi

# exec keeps this script's place: Claude Code runs in the directory it was
# invoked from, and its exit status is the script's.
exec claude "$@"