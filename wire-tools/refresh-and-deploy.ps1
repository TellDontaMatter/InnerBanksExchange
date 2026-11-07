# IBX news wire: refresh the data, check it, and deploy the Connect site.
# Runs daily from Windows Task Scheduler (task "IBX Wire Refresh"). Run it by hand any time:
#   powershell -ExecutionPolicy Bypass -File wire-tools\refresh-and-deploy.ps1
# Deploys ONLY hosting:connect, and only if the new data passes the sanity checks below.
# If anything fails, the live site keeps its last good snapshot and the intake card turns red
# (STALE) after 36 hours. Everything is logged to wire-tools\refresh.log.

$repo = 'C:\Users\bonil\Documents\Codex\2026-09-30\go\work\inner-banks-exchange'
$log  = Join-Path $repo 'wire-tools\refresh.log'
function Log($m) { "$(Get-Date -Format 's') $m" | Add-Content -Path $log -Encoding utf8 }

try {
  Set-Location $repo
  Log 'start'

  $ingest = & node wire-tools/ingest.mjs 2>&1 | Out-String
  Log ('ingest: ' + ($ingest -replace "\r?\n", ' | '))
  if ($LASTEXITCODE -ne 0) { Log 'ingest failed; not deploying'; exit 1 }

  $s = Get-Content (Join-Path $repo 'connect\wire\status.json') -Raw | ConvertFrom-Json
  if ($s.sources_ok -lt 20 -or $s.stories_total -lt 50) {
    Log ("sanity check failed (sources_ok=$($s.sources_ok), stories_total=$($s.stories_total)); not deploying")
    exit 2
  }
  Log ("sanity ok: sources $($s.sources_ok)/$($s.sources_total), shown $($s.stories_shown_by_default), alerts $($s.alerts_now)")

  $deploy = & firebase deploy --only hosting:connect 2>&1 | Out-String
  if ($LASTEXITCODE -ne 0) { Log ('deploy failed: ' + ($deploy -replace "\r?\n", ' | ')); exit 3 }
  Log 'deployed hosting:connect'
  exit 0
} catch {
  Log ("ERROR: $_")
  exit 1
}
