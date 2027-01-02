# Installs the ferrasage command on Windows:
#   powershell -ExecutionPolicy ByPass -c "irm https://ferrasage.com/cli/install.ps1 | iex"
# On macOS and Linux:
#   curl -fsSL https://ferrasage.com/cli/install.sh | sh
# It installs uv first if it is missing (https://docs.astral.sh/uv/). No admin rights needed. Remove it with: uv tool uninstall ferrasage
& {
    $ErrorActionPreference = "Stop"
    $uvVersion = "0.13.11"  # tried with this one; see "Release" in docs/cli.md
    $sha256 = "1e21ccd01d182c2208642469cfe8ca61719e84c2c1b6e82beee2718fab0298ec"  # deploy/release-cli.sh fills it in
    $package = if ($env:FERRASAGE_CLI_SOURCE) { $env:FERRASAGE_CLI_SOURCE } else { "https://ferrasage.com/cli/ferrasage-0.23.1-py3-none-any.whl" }  # or a file or folder, for testing: not checked
    if (-not $env:FERRASAGE_CLI_SOURCE -and $PSScriptRoot -and (Test-Path "$PSScriptRoot/pyproject.toml")) { $package = $PSScriptRoot }  # started from the repository: install that
    $env:Path = "$HOME\.local\bin;$env:Path"
    if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
        Write-Host "Installing uv, which ferrasage needs..."
        Invoke-RestMethod "https://astral.sh/uv/$uvVersion/install.ps1" | Invoke-Expression
    }
    if ($package -like "https://ferrasage.com/*") {  # only go on if it is the package that was released. uv does not check this itself
        if (-not $sha256) { throw 'This copy of the script does not know the fingerprint of the package. Use: powershell -ExecutionPolicy ByPass -c "irm https://ferrasage.com/cli/install.ps1 | iex"' }
        $folder = Join-Path $env:LOCALAPPDATA "ferrasage"  # it stays there: uv looks for it again when it upgrades its tools
        New-Item -ItemType Directory -Force $folder | Out-Null
        $file = Join-Path $folder ($package -split "/")[-1]
        Invoke-WebRequest -UseBasicParsing $package -OutFile "$file.new"
        if ((Get-FileHash -Algorithm SHA256 "$file.new").Hash -ne $sha256) {
            Remove-Item "$file.new"
            throw "Stopped: the downloaded package is not the one that was released, so nothing was installed. Try again later, and tell Ferrasage if it stays."
        }
        Move-Item -Force "$file.new" $file
        $package = $file
    }
    uv tool install --quiet --reinstall $package
    if ($LASTEXITCODE -ne 0) { throw "ferrasage could not be installed." }
    uv tool update-shell --quiet
    & (Join-Path (uv tool dir --bin) "ferrasage.exe") --version
    Write-Host "Installed. Open a new terminal and run: ferrasage doctor"
}
