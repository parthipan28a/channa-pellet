# Starts the Channa Pellet production stack on this Windows machine:
#   1. Local MongoDB Windows service (ChannaMongoDB, DB: channa_pellet)
#   2. Next.js production server on http://localhost:3000
#   3. Cloudflare quick tunnel for public HTTPS access
#
# Prerequisites:
#   - `npm run build` has been run and `.env.production.local` is configured
#   - MongoDB binaries extracted to $ServerRoot\mongodb
#   - cloudflared.exe at $ServerRoot\tools\cloudflared.exe
#
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\start-production.ps1
param(
  [string]$ServerRoot = "C:\ProgramData\ChannaServer",
  [int]$Port = 3000,
  [switch]$NoTunnel
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$logDir = Join-Path $ServerRoot "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

# 1. MongoDB service -----------------------------------------------------------
$serviceName = "ChannaMongoDB"
$svc = Get-Service -Name $serviceName -ErrorAction SilentlyContinue
if (-not $svc) {
  $mongod = Join-Path $ServerRoot "mongodb\bin\mongod.exe"
  if (-not (Test-Path $mongod)) {
    throw "MongoDB is not installed at $mongod. Extract the MongoDB Windows zip into $ServerRoot\mongodb first."
  }
  New-Item -ItemType Directory -Force -Path (Join-Path $ServerRoot "data\db") | Out-Null
  & $mongod --install --serviceName $serviceName `
    --dbpath (Join-Path $ServerRoot "data\db") `
    --logpath (Join-Path $logDir "mongod.log") `
    --bind_ip 127.0.0.1 --port 27017 | Out-Null
  $svc = Get-Service -Name $serviceName
}
if ($svc.Status -ne "Running") {
  Start-Service $serviceName
  Write-Host "Started MongoDB service ($serviceName)."
}

# 2. Next.js production server ------------------------------------------------
$listening = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if (-not $listening) {
  if (-not (Test-Path (Join-Path $repoRoot ".next\BUILD_ID"))) {
    throw "No production build found. Run 'npm run build' in $repoRoot first."
  }
  $npmCmd = "C:\Program Files\nodejs\npm.cmd"
  if (-not (Test-Path $npmCmd)) { $npmCmd = "npm.cmd" }
  Start-Process -FilePath $npmCmd -ArgumentList @("run", "start") `
    -WorkingDirectory $repoRoot -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logDir "next-out.log") `
    -RedirectStandardError (Join-Path $logDir "next-err.log") | Out-Null
  Write-Host "Starting Next.js production server on port $Port..."
  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 750
    try {
      $res = Invoke-WebRequest -Uri "http://localhost:$Port/api/health" -UseBasicParsing -TimeoutSec 3
      if ($res.StatusCode -eq 200) { $ready = $true; break }
    } catch {
      if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 503) { $ready = $true; break }
    }
  }
  if (-not $ready) { Write-Warning "Server did not report ready yet - check $logDir\next-err.log" }
} else {
  Write-Host "Port $Port is already in use; assuming the server is running."
}

# 3. Public tunnel -------------------------------------------------------------
$publicUrl = $null
if (-not $NoTunnel) {
  $cloudflared = Join-Path $ServerRoot "tools\cloudflared.exe"
  if (-not (Test-Path $cloudflared)) {
    Write-Warning "cloudflared.exe not found at $cloudflared - skipping public tunnel."
  } else {
    $tunnelLog = Join-Path $logDir "cloudflared-tunnel.log"
    $cf = Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue
    if (-not $cf) {
      Remove-Item $tunnelLog -ErrorAction SilentlyContinue
      # HTTP/2 over TCP is far more stable than QUIC/UDP on home/ISP networks
      # (QUIC silently stalls and causes Cloudflare "Error 1033" pages).
      Start-Process -FilePath $cloudflared `
        -ArgumentList @("tunnel", "--url", "http://localhost:$Port", "--no-autoupdate", "--protocol", "http2", "--logfile", $tunnelLog) `
        -WindowStyle Hidden | Out-Null
    }
    for ($i = 0; $i -lt 30; $i++) {
      Start-Sleep -Milliseconds 700
      if (Test-Path $tunnelLog) {
        $m = Select-String -Path $tunnelLog -Pattern "https://[a-z0-9-]+\.trycloudflare\.com" | Select-Object -Last 1
        if ($m) { $publicUrl = $m.Matches[0].Value; break }
      }
    }
  }
}

Write-Host ""
Write-Host "Local URL : http://localhost:$Port"
if ($publicUrl) {
  Set-Content -Path (Join-Path $logDir "current-url.txt") -Value $publicUrl -Encoding ascii
  Write-Host "Public URL: $publicUrl"
  Write-Host "(Quick-tunnel URLs change whenever cloudflared restarts; see $logDir\current-url.txt)"
} elseif (-not $NoTunnel) {
  Write-Warning "Could not read the public URL from $logDir\cloudflared-tunnel.log"
}
