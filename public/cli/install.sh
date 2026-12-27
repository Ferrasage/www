#!/bin/sh
# Installs the ferrasage command on macOS and Linux:
#   curl -fsSL https://ferrasage.com/cli/install.sh | sh
# On Windows, in PowerShell or the Command Prompt:
#   powershell -ExecutionPolicy ByPass -c "irm https://ferrasage.com/cli/install.ps1 | iex"
# It installs uv first if it is missing (https://docs.astral.sh/uv/). No admin rights needed. Remove it with: uv tool uninstall ferrasage
set -eu

main() {
    case "$(uname -s)" in
        MINGW* | MSYS* | CYGWIN*) # Git Bash and the like: Windows has its own script
            exec powershell.exe -NoProfile -ExecutionPolicy ByPass -c "irm https://ferrasage.com/cli/install.ps1 | iex" ;;
    esac
    package="${FERRASAGE_CLI_SOURCE:-https://ferrasage.com/cli/ferrasage-0.12.0-py3-none-any.whl}" # or a file or folder, for testing
    case "$0" in
        */install.sh) [ -n "${FERRASAGE_CLI_SOURCE:-}" ] || [ ! -f "${0%/*}/pyproject.toml" ] || package="${0%/*}" ;; # started from the repository: install that
    esac
    PATH="$HOME/.local/bin:$PATH"
    export PATH
    if ! command -v uv >/dev/null 2>&1; then
        echo "Installing uv, which ferrasage needs..."
        curl -LsSf https://astral.sh/uv/install.sh | sh
        command -v uv >/dev/null 2>&1 || { echo "uv could not be installed. See https://docs.astral.sh/uv/" >&2; exit 1; }
    fi
    uv tool install --quiet --reinstall "$package"
    uv tool update-shell --quiet || true # new terminals then find the command
    "$(uv tool dir --bin)/ferrasage" --version
    echo "Installed. Open a new terminal and run: ferrasage doctor"
}

main # last, so that a download that stops halfway runs nothing
