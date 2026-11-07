# IBX news wire

Local headlines for NC's Inner Banks, shown on the Connect page (`connect/index.html`, section `#wire`) and monitored on the intake dashboard (News Wire card).

## What it does
- `ingest.mjs` reads the sources in `sources.json`: the National Weather Service alert feed for the Inner Banks counties, local TV, local papers, county and town sites, College of the Albemarle, Albemarle Area United Way, state newsrooms, the AP, and place-name searches (one per county group).
- **Place gate:** an item stays only if it names an Inner Banks place (strong names such as Edenton or Pasquotank, or weaker names such as Bertie or Windsor with an NC context). Statewide and national stories are dropped.
- **Plain categories:** alerts, help and resources, events, youth and schools, local government, jobs.
- **Noise control:** sports, crime and courts, and anything uncategorised are kept but hidden by default (a "Show everything" box reveals them). Obituaries are dropped entirely. Alerts older than 72 hours stop counting as alerts. Duplicates are merged and no outlet fills more than 3 slots in the Top view.
- Headlines and links only. Nothing is rewritten or copied; every link goes to the original outlet.
- **Ask box:** `connect/wire/wire.js` answers questions by searching only the wire headlines, the page's curated resource list (`STATIC`) and approved board posts. No model. If there is no match it says so and points to 2-1-1.

## Update (automatic)
Windows Task Scheduler runs `wire-tools/refresh-and-deploy.ps1` every day at 5:30 AM (task name **IBX Wire Refresh**, runs as you while logged in, catches up if the PC was off). It runs the ingest, checks the result (at least 20 sources answering and at least 50 headlines), then deploys `hosting:connect` only. If a check fails, nothing is deployed and the live site keeps its last good snapshot. Log: `wire-tools/refresh.log`.

By hand: `powershell -ExecutionPolicy Bypass -File wire-tools\refresh-and-deploy.ps1`, or just the data step with `node wire-tools/ingest.mjs`.
Pause the job: `Disable-ScheduledTask -TaskName "IBX Wire Refresh"`. Remove it: `Unregister-ScheduledTask -TaskName "IBX Wire Refresh" -Confirm:$false`.

The intake card turns red and says STALE when the wire has not been updated for 36 hours, so a stuck job shows up there. The PC must be on and signed in for the job to run.

## Files
| File | Purpose |
|---|---|
| `wire-tools/sources.json` | outlets, place lists, county names. Edit to add a source or town. |
| `wire-tools/ingest.mjs` | the fetch, filter and sort step |
| `connect/wire/stories.json` | what the page shows |
| `connect/wire/status.json` | what the intake dashboard shows (sources answering, counts, failures) |
| `connect/wire/wire.js`, `wire.css` | the page section and ask box |
| `firebase.json` | adds a CORS header on `/wire/**` so the intake page can read the status file |

Backups of the files changed on 2026-11-04 sit in the repo root as `*.bak-2026-11-04*`.
