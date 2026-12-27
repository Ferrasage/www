# Installs the ferrasage command on Windows:
#   powershell -ExecutionPolicy ByPass -c "irm https://ferrasage.com/cli/install.ps1 | iex"
# On macOS and Linux:
#   curl -fsSL https://ferrasage.com/cli/install.sh | sh
# It installs uv first if it is missing (https://docs.astral.sh/uv/). No admin rights needed. Remove it with: uv tool uninstall ferrasage
& {
    $ErrorActionPreference = "Stop"
    $package = if ($env:FERRASAGE_CLI_SOURCE) { $env:FERRASAGE_CLI_SOURCE } else { "https://ferrasage.com/cli/ferrasage-0.10.1-py3-none-any.whl" }  # or a file or folder, for testing
    if (-not $env:FERRASAGE_CLI_SOURCE -and $PSScriptRoot -and (Test-Path "$PSScriptRoot/pyproject.toml")) { $package = $PSScriptRoot }  # started from the repository: install that
    $env:Path = "$HOME\.local\bin;$env:Path"
    if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
        Write-Host "Installing uv, which ferrasage needs..."
        Invoke-RestMethod https://astral.sh/uv/install.ps1 | Invoke-Expression
    }
    uv tool install --quiet --reinstall $package
    if ($LASTEXITCODE -ne 0) { throw "ferrasage could not be installed." }
    uv tool update-shell --quiet
    & (Join-Path (uv tool dir --bin) "ferrasage.exe") --version
    Write-Host "Installed. Open a new terminal and run: ferrasage doctor"
}
