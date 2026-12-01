# Driftglass installer (Windows). The one-liner that needs no clone and no build:
#
#   dsh plugin --profile desktop add github:DreamMoonCai/DSH-Transparent-UI-Plugin#main
#
# This script is the release-package path: it downloads the prebuilt tarball from
# a GitHub Release and installs it into a profile, so no git and no Node.js are
# required on the target machine.
#
# One command (from any directory):
#   powershell -ExecutionPolicy Bypass -Command "Invoke-WebRequest 'https://github.com/DreamMoonCai/DSH-Transparent-UI-Plugin/raw/main/install.ps1' -OutFile install.ps1; .\install.ps1"
#
# What it does:
#   1. resolve the release to install (latest by default, or -Version)
#   2. download its prebuilt tarball
#   3. add it to the profile through `dsh plugin add` (pnpm under the hood)
#   4. list `dsh-driftglass` in the profile's `dsh.profile.bundles`, which is what
#      makes its cordis.patch.yml layer apply
#
# `dsh-driftglass` declares `dsh.bundle.patch`, so installing the dependency alone
# is not enough: the profile has to compose the package as a bundle. Step 4 is
# idempotent - re-running the script never duplicates the entry.
#
# Afterwards: fully exit DSH and start it again (the client module is fetched once
# per page load, so a reload is not enough). Then Settings -> General -> Appearance.

param(
    [string]$Version = 'latest',
    [string]$DshHome = $env:DSH_HOME,
    [string]$Profile = 'desktop',
    [string]$Repo = 'DreamMoonCai/DSH-Transparent-UI-Plugin',
    [switch]$SkipDsh
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$package = 'dsh-driftglass'

if (-not $DshHome) { $DshHome = Join-Path $env:USERPROFILE '.dsh' }
if (-not (Test-Path $DshHome)) { throw "DSH home not found: $DshHome (override with -DshHome)" }

$profileDir  = Join-Path $DshHome "profiles\$Profile"
$manifest    = Join-Path $profileDir 'package.json'
if (-not (Test-Path $profileDir)) {
    throw "profile not found: $profileDir (open DSH once, or pass -Profile web|desktop)"
}

# ---------- 1. resolve the release ----------
Write-Host "[1/4] Resolving $package $Version" -ForegroundColor Cyan
$headers = @{ 'User-Agent' = 'driftglass-installer'; 'Accept' = 'application/vnd.github+json' }
if ($Version -eq 'latest') {
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/releases/latest" -Headers $headers
} else {
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/releases/tags/$Version" -Headers $headers
}
$tag = $release.tag_name
Write-Host "      release $tag"

$asset = $release.assets | Where-Object { $_.name -like '*.tgz' } | Select-Object -First 1
if (-not $asset) {
    # A release without a package is still installable from source, but this
    # script's whole point is the prebuilt path, so say what to do instead.
    throw "release $tag has no .tgz asset; install from source instead: dsh plugin --profile $Profile add github:$Repo#main"
}

# ---------- 2. download ----------
Write-Host "[2/4] Downloading $($asset.name)" -ForegroundColor Cyan
$cache = Join-Path $env:LOCALAPPDATA "dsh-driftglass\packages"
New-Item -ItemType Directory -Force -Path $cache | Out-Null
$tarball = Join-Path $cache $asset.name
Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $tarball -Headers @{ 'User-Agent' = 'driftglass-installer' }
if (-not (Test-Path $tarball)) { throw "download failed: $tarball" }
Write-Host "      $tarball ($([math]::Round((Get-Item $tarball).Length / 1KB)) KB)"

# ---------- 3. install into the profile ----------
Write-Host "[3/4] Installing into profile '$Profile'" -ForegroundColor Cyan
if ($SkipDsh) {
    Write-Host '      -SkipDsh: skipping the install command, only registering the bundle.' -ForegroundColor DarkGray
} else {
    $dsh = Get-Command dsh -ErrorAction SilentlyContinue
    if ($dsh) {
        & $dsh.Source plugin --profile $Profile add $tarball
        if ($LASTEXITCODE -ne 0) { throw "dsh plugin add failed with exit code $LASTEXITCODE" }
    } else {
        # No dsh launcher on PATH: fall back to the desktop app's own CLI shim.
        $shim = Join-Path ${env:ProgramFiles} 'DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd'
        if (-not (Test-Path $shim)) {
            $shim = 'D:\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd'
        }
        if (Test-Path $shim) {
            & $shim plugin --profile $Profile add $tarball
            if ($LASTEXITCODE -ne 0) { throw "dsh plugin add failed with exit code $LASTEXITCODE" }
        } else {
            throw "the 'dsh' launcher is not on PATH. Open DSH once and run this from its terminal, or install by hand: pnpm add $tarball (in $profileDir)"
        }
    }
}

# ---------- 4. compose the bundle ----------
# A package that declares `dsh.bundle.patch` only applies its patch layer when the
# profile lists it under `dsh.profile.bundles`. pnpm's dependency entry is not
# that list, so it is written here - once, never duplicated.
Write-Host "[4/4] Registering the bundle in $(Split-Path $manifest -Leaf)" -ForegroundColor Cyan
$json = Get-Content $manifest -Raw | ConvertFrom-Json
if (-not $json.dsh) { $json | Add-Member -NotePropertyName dsh -NotePropertyValue ([pscustomobject]@{}) }
if (-not $json.dsh.profile) {
    $json.dsh | Add-Member -NotePropertyName profile -NotePropertyValue ([pscustomobject]@{})
}
$bundles = @($json.dsh.profile.bundles | Where-Object { $_ })
if ($bundles -contains $package) {
    Write-Host '      already registered, skip.' -ForegroundColor DarkGray
} else {
    $bundles = @($bundles) + $package
    $json.dsh.profile | Add-Member -NotePropertyName bundles -NotePropertyValue $bundles -Force
    # The round-trip reflows the manifest, which is fine - DSH owns this file and
    # reads it with a plain JSON parse. What matters is the write: Set-Content
    # -Encoding UTF8 on PowerShell 5.1 prepends a BOM, and a BOM-ed manifest
    # fails that parse. .NET with an explicit no-BOM encoder does not.
    $body = $json | ConvertTo-Json -Depth 20
    [System.IO.File]::WriteAllText($manifest, $body, (New-Object System.Text.UTF8Encoding($false)))
    # Fail loudly rather than leave a manifest the host cannot read.
    $check = [System.IO.File]::ReadAllText($manifest) | ConvertFrom-Json
    if (@($check.dsh.profile.bundles) -notcontains $package) {
        throw "could not register '$package' in $manifest - add it to dsh.profile.bundles by hand"
    }
    Write-Host "      added '$package' to dsh.profile.bundles"
}

Write-Host ''
Write-Host "Done: $package $tag in profile '$Profile'." -ForegroundColor Green
Write-Host 'Now FULLY exit DSH and start it again - a page reload does not re-fetch the client module.' -ForegroundColor Yellow
Write-Host 'Turn it on in Settings -> General -> Appearance (glass theme).' -ForegroundColor Yellow
