# One-command installer for GitHub Wrapped standalone binary (Windows PowerShell)
# Usage: irm https://raw.githubusercontent.com/A-PerfectStranger/GitHub-Wrapped/main/install.ps1 | iex
$ErrorActionPreference = 'Stop'

$Repo = 'A-PerfectStranger/GitHub-Wrapped'
$Asset = 'github-wrapped-win-x64.exe'
$InstallDir = if ($env:INSTALL_DIR) { $env:INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA 'Programs\github-wrapped' }
$Version = if ($env:VERSION) { $env:VERSION } else { 'latest' }

$BaseUrl = if ($Version -eq 'latest') {
  "https://github.com/$Repo/releases/latest/download"
} else {
  "https://github.com/$Repo/releases/download/$Version"
}

$TmpFile = Join-Path ([System.IO.Path]::GetTempPath()) $Asset
Write-Host "Downloading $Asset from GitHub Releases ($Version)..."
Invoke-WebRequest -Uri "$BaseUrl/$Asset" -OutFile $TmpFile -UseBasicParsing

try {
  $Sums = (Invoke-WebRequest -Uri "$BaseUrl/SHA256SUMS.txt" -UseBasicParsing).Content
  $Line = ($Sums -split "`n") | Where-Object { $_ -match "\s+$Asset\s*$" } | Select-Object -First 1
  if ($Line) {
    $Expected = ($Line.Trim() -split '\s+')[0].ToLower()
    $Actual = (Get-FileHash -Path $TmpFile -Algorithm SHA256).Hash.ToLower()
    if ($Actual -ne $Expected) {
      throw "Checksum verification failed for $Asset."
    }
    Write-Host 'SHA256 checksum verified.'
  }
} catch [System.Net.WebException] {
  # Checksums file unavailable; proceed with downloaded artifact
}

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
$Dest = Join-Path $InstallDir 'github-wrapped.exe'
Move-Item -Path $TmpFile -Destination $Dest -Force

$UserPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($UserPath -notlike "*$InstallDir*") {
  [Environment]::SetEnvironmentVariable('Path', "$UserPath;$InstallDir", 'User')
  $env:Path = "$env:Path;$InstallDir"
  Write-Host "Added $InstallDir to your user PATH."
}

Write-Host ""
Write-Host "Installed github-wrapped to $Dest"
Write-Host "Run the offline interactive demo right now:"
Write-Host "  github-wrapped --demo --open"
