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
    uv_version=0.13.11 # tried with this one; see "Release" in docs/cli.md
    sha256="007cd9478eb155e6c614cd7861da4ced29a733ec675617f28f4183705a6d309d" # deploy/release-cli.sh fills it in
    package="${FERRASAGE_CLI_SOURCE:-https://ferrasage.com/cli/ferrasage-0.13.0-py3-none-any.whl}" # or a file or folder, for testing: not checked
    case "$0" in
        */install.sh) [ -n "${FERRASAGE_CLI_SOURCE:-}" ] || [ ! -f "${0%/*}/pyproject.toml" ] || package="${0%/*}" ;; # started from the repository: install that
    esac
    PATH="$HOME/.local/bin:$PATH"
    export PATH
    if ! command -v uv >/dev/null 2>&1; then
        echo "Installing uv, which ferrasage needs..."
        curl -LsSf "https://astral.sh/uv/$uv_version/install.sh" | sh
        command -v uv >/dev/null 2>&1 || { echo "uv could not be installed. See https://docs.astral.sh/uv/" >&2; exit 1; }
    fi
    case "$package" in https://ferrasage.com/*) checked "$package" ;; esac
    uv tool install --quiet --reinstall "$package"
    uv tool update-shell --quiet || true # new terminals then find the command
    "$(uv tool dir --bin)/ferrasage" --version
    echo "Installed. Open a new terminal and run: ferrasage doctor"
}

# Downloads the package and only goes on if it is the one that was released. uv does not check this itself.
checked() {
    [ -n "$sha256" ] || { echo "This copy of the script does not know the package's fingerprint. Use: curl -fsSL https://ferrasage.com/cli/install.sh | sh" >&2; exit 1; }
    folder="${XDG_DATA_HOME:-$HOME/.local/share}/ferrasage" # it stays there: uv looks for it again when it upgrades its tools
    mkdir -p "$folder"
    package="$folder/${1##*/}"
    curl -fsSL "$1" -o "$package.new"
    if command -v sha256sum >/dev/null 2>&1; then found=$(sha256sum <"$package.new"); else found=$(shasum -a 256 <"$package.new"); fi
    if [ "${found%% *}" != "$sha256" ]; then
        rm -f "$package.new"
        echo "Stopped: the downloaded package is not the one that was released, so nothing was installed. Try again later, and tell Ferrasage if it stays." >&2
        exit 1
    fi
    mv -f "$package.new" "$package"
}

main # last, so that a download that stops halfway runs nothing
