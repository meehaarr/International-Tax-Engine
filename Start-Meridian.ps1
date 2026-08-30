[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Port = 3000,
    [switch]$NoBrowser,
    [switch]$SkipInstall
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectRoot

function Stop-WithMessage {
    param([string]$Message)
    Write-Host ""
    Write-Host "Meridian could not start: $Message" -ForegroundColor Red
    Write-Host "See WINDOWS.md for setup help." -ForegroundColor Yellow
    exit 1
}

try {
    $node = Get-Command node -ErrorAction Stop
    $nodeVersion = (& node --version).Trim()
    $nodeMajor = [int](($nodeVersion -replace '^v', '').Split('.')[0])
} catch {
    Stop-WithMessage 'Node.js was not found. Install the current Node.js LTS release from https://nodejs.org/ and reopen PowerShell.'
}

if ($nodeMajor -lt 20) {
    Stop-WithMessage "Node.js 20 or newer is required; this computer has $nodeVersion."
}

if (-not $SkipInstall) {
    try {
        Get-Command npm -ErrorAction Stop | Out-Null
        Write-Host "Checking the local installation..." -ForegroundColor Cyan
        & npm install --ignore-scripts --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw "npm exited with code $LASTEXITCODE" }
    } catch {
        Stop-WithMessage "npm install failed. $($_.Exception.Message)"
    }
}

$env:PORT = $Port.ToString()
$address = "http://localhost:$Port"
$server = $null

try {
    Write-Host "Starting Meridian Trade Intelligence on $address ..." -ForegroundColor Cyan
    $server = Start-Process -FilePath $node.Source -ArgumentList 'server.js' -WorkingDirectory $projectRoot -NoNewWindow -PassThru

    $ready = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        if ($server.HasExited) {
            Stop-WithMessage "the server stopped unexpectedly with exit code $($server.ExitCode)."
        }
        try {
            Invoke-WebRequest -Uri "$address/api/health" -UseBasicParsing -TimeoutSec 1 | Out-Null
            $ready = $true
            break
        } catch {
            Start-Sleep -Milliseconds 250
        }
    }

    if (-not $ready) { Stop-WithMessage "the health check did not respond at $address." }

    Write-Host ""
    Write-Host "Meridian is ready: $address" -ForegroundColor Green
    Write-Host "Press Ctrl+C to stop the application." -ForegroundColor DarkGray
    if (-not $NoBrowser) { Start-Process $address }

    Wait-Process -Id $server.Id
} finally {
    if ($null -ne $server -and -not $server.HasExited) {
        Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
    }
}
