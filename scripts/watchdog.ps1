# Watchdog for the Channa Pellet production stack on this Windows machine.
#
# Runs every minute (scheduled task "ChannaPelletWatchdog") and:
#   1. Restarts the local MongoDB Windows service if it stopped.
#   2. Restarts the Next.js production server on port 3000 if it is not listening.
#   3. Checks cloudflared's own /ready endpoint (it only returns 200 while the
#      tunnel is registered with Cloudflare's edge). After 2 consecutive failed
#      checks it restarts cloudflared with HTTP/2 over TCP (more reliable than
#      QUIC/UDP on home / ISP networks) and records the new quick-tunnel URL.
#
# Usage: powershell -ExecutionPolicy Bypass -File scripts\watchdog.ps1
param(
  [string]$ServerRoot = "C:\ProgramData\ChannaServer",
  [int]$Port = 3000
)

$ErrorActionPreference = "Continue"
$repoRoot = Split-Path -Parent $PSScriptRoot
$logDir = Join-Path $ServerRoot "logs"
$logFile = Join-Path $logDir "watchdog.log"
$stateFile = Join-Path $logDir "watchdog-state.json"
$tunnelLog = Join-Path $logDir "cloudflared-tunnel.log"
$urlFile = Join-Path $logDir "current-url.txt"
$cloudflared = Join-Path $ServerRoot "tools\cloudflared.exe"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

# Single instance: if the previous run is still busy, skip this tick.
$mutex = New-Object System.Threading.Mutex($false, "Global\ChannaPelletWatchdog")
$hasLock = $false
try { $hasLock = $mutex.WaitOne(0) } catch { $hasLock = $false }
if (-not $hasLock) { exit 0 }

function Write-Log {
  param([string]$Message)
  $line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $Message
  try { Add-Content -Path $logFile -Value $line -Encoding UTF8 } catch {}
}

function Read-TunnelFailureCount {
  try {
    if (Test-Path $stateFile) {
      $state = Get-Content -Path $stateFile -Raw | ConvertFrom-Json
      if ($null -ne $state.tunnelFailures) { return [int]$state.tunnelFailures }
    }
  } catch {}
  return 0
}

function Write-TunnelFailureCount {
  param([int]$Count)
  try {
    $state = @{ tunnelFailures = $Count; updatedAt = (Get-Date).ToString("o") }
    $state | ConvertTo-Json | Set-Content -Path $stateFile -Encoding UTF8
  } catch {}
}

function Start-Cloudflared {
  if (-not (Test-Path $cloudflared)) {
    Write-Log "cloudflared.exe not found at $cloudflared; cannot start the public tunnel."
    return
  }
  Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Log "Stopping cloudflared process $($_.Id)."
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
  }
  Start-Sleep -Milliseconds 800
  Remove-Item $tunnelLog -ErrorAction SilentlyContinue
  Start-Process -FilePath $cloudflared `
    -ArgumentList @("tunnel", "--url", "http://localhost:$Port", "--no-autoupdate", "--protocol", "http2", "--logfile", $tunnelLog) `
    -WindowStyle Hidden | Out-Null

  $publicUrl = $null
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 700
    if (Test-Path $tunnelLog) {
      $m = Select-String -Path $tunnelLog -Pattern "https://[a-z0-9-]+\.trycloudflare\.com" | Select-Object -Last 1
      if ($m) { $publicUrl = $m.Matches[0].Value; break }
    }
  }
  if ($publicUrl) {
    $previous = if (Test-Path $urlFile) { (Get-Content $urlFile -Raw).Trim() } else { "" }
    Set-Content -Path $urlFile -Value $publicUrl -Encoding ascii
    if ($previous -ne $publicUrl) {
      Write-Log "Started cloudflared (HTTP/2). New public URL: $publicUrl (previous: $previous). Update NEXT_PUBLIC_SITE_URL in .env.production.local and rebuild if the URL changed."
    } else {
      Write-Log "Started cloudflared (HTTP/2). Public URL unchanged: $publicUrl"
    }
  } else {
    Write-Log "Started cloudflared but could not read the public URL from $tunnelLog."
  }
}

try {
  # Keep the log bounded.
  if ((Test-Path $logFile) -and ((Get-Item $logFile).Length -gt 1MB)) {
    Move-Item -Path $logFile -Destination "$logFile.old" -Force -ErrorAction SilentlyContinue
  }

  # 1. MongoDB Windows service ------------------------------------------------
  $svc = Get-Service -Name "ChannaMongoDB" -ErrorAction SilentlyContinue
  if ($svc -and $svc.Status -ne "Running") {
    Write-Log "MongoDB service ChannaMongoDB is $($svc.Status); starting it."
    Start-Service "ChannaMongoDB" -ErrorAction SilentlyContinue
  }

  # 2. Next.js production server ---------------------------------------------
  $healthy = $false
  try {
    $res = Invoke-WebRequest -Uri "http://localhost:$Port/api/health" -UseBasicParsing -TimeoutSec 6
    if ($res.StatusCode -eq 200 -or $res.StatusCode -eq 503) { $healthy = $true }
  } catch {
    if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 503) { $healthy = $true }
  }
  if (-not $healthy) {
    $listening = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($listening) {
      # Port is bound; give the server a moment (e.g. right after a restart).
      Start-Sleep -Seconds 3
      try {
        $res = Invoke-WebRequest -Uri "http://localhost:$Port/api/health" -UseBasicParsing -TimeoutSec 6
        if ($res.StatusCode -eq 200 -or $res.StatusCode -eq 503) { $healthy = $true }
      } catch {}
      if (-not $healthy) { Write-Log "Port $Port is listening but /api/health is not responding; not killing it automatically." }
    } else {
      Write-Log "Next.js production server is not listening on port $Port; starting it."
      $npmCmd = "C:\Program Files\nodejs\npm.cmd"
      if (-not (Test-Path $npmCmd)) { $npmCmd = "npm.cmd" }
      Start-Process -FilePath $npmCmd -ArgumentList @("run", "start") `
        -WorkingDirectory $repoRoot -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $logDir "next-out.log") `
        -RedirectStandardError (Join-Path $logDir "next-err.log") | Out-Null
      Start-Sleep -Seconds 6
      try {
        $res = Invoke-WebRequest -Uri "http://localhost:$Port/api/health" -UseBasicParsing -TimeoutSec 6
        if ($res.StatusCode -eq 200 -or $res.StatusCode -eq 503) { Write-Log "Next.js server is back up." }
      } catch { Write-Log "Next.js server did not respond after restart; will retry next run." }
    }
  }

  # 3. Cloudflare tunnel ------------------------------------------------------
  $cf = Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue
  if (-not $cf) {
    Write-Log "cloudflared is not running."
    Start-Cloudflared
    Write-TunnelFailureCount -Count 0
  } else {
    # cloudflared only exposes /ready = 200 while registered with the edge.
    $metricsPort = $null
    if (Test-Path $tunnelLog) {
      $m = Select-String -Path $tunnelLog -Pattern "Starting metrics server on 127\.0\.0\.1:(\d+)/metrics" | Select-Object -Last 1
      if ($m) { $metricsPort = $m.Matches[0].Groups[1].Value }
    }
    if ($metricsPort) {
      $readyOk = $false
      try {
        $ready = Invoke-WebRequest -Uri "http://127.0.0.1:$metricsPort/ready" -UseBasicParsing -TimeoutSec 5
        $readyOk = ($ready.StatusCode -eq 200)
      } catch {
        $readyOk = $false
      }
      if ($readyOk) {
        if ((Read-TunnelFailureCount) -ne 0) {
          Write-Log "Cloudflare tunnel is ready again."
          Write-TunnelFailureCount -Count 0
        }
      } else {
        $failures = (Read-TunnelFailureCount) + 1
        Write-TunnelFailureCount -Count $failures
        if ($failures -ge 2) {
          Write-Log "Cloudflare tunnel not ready (failure $failures); restarting cloudflared."
          Start-Cloudflared
          Write-TunnelFailureCount -Count 0
        } else {
          Write-Log "Cloudflare tunnel not ready (failure $failures); waiting one more check before restarting."
        }
      }
    } else {
      Write-Log "cloudflared is running but the metrics port is not known yet; nothing to do."
    }
  }
} catch {
  Write-Log "Watchdog error: $($_.Exception.Message)"
} finally {
  try { $mutex.ReleaseMutex() } catch {}
  $mutex.Dispose()
}
