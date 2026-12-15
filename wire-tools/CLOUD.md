# IBX Wire Refresh in GitHub Actions

The daily refresh can run in GitHub Actions instead of the Windows task described in `wire-tools/README.md`. The live Connect site is still only updated when the new wire data passes the same checks.

## What the workflow does

Workflow file: `.github/workflows/ibx-wire-refresh.yml` on `main`.

Each run:

1. Stops immediately if the repo secret `FIREBASE_SERVICE_ACCOUNT_THRUKET_SITE1` is missing or is not a Google service-account JSON key for project `thruket-site1`. Nothing is fetched and nothing is deployed.
2. Checks out branch `wire-cloud`.
3. Runs `node wire-tools/ingest.mjs` (Node 22, no packages). That reads `wire-tools/sources.json`, fetches the public feeds, and writes `connect/wire/stories.json` and `connect/wire/status.json` on the runner.
4. Refuses to deploy when `sources_ok` is under 20 or `stories_total` is under 50. That is the same rule as `wire-tools/refresh-and-deploy.ps1` (exit 2). The live site keeps its last good snapshot.
5. Deploys Firebase Hosting target `connect` only:

   `firebase deploy --only hosting:connect --project thruket-site1 --non-interactive`

   Project `thruket-site1`, site `ibxconnect` (https://ibxconnect.web.app), from `.firebaserc` and `firebase.json` on `wire-cloud`. Shop, intake, and help are not deployed. There is no approval step.

6. Uploads artifact `ibx-wire-ingest` (the ingest log and `status.json`) and keeps it for 30 days. The generated JSON is not committed back to the repo.

A second run waits if one is already going, so two deploys do not overlap.

## Why the workflow file is on main

GitHub only starts `schedule` for a workflow file on the default branch, and the Run workflow button only appears for a workflow on that branch. The default branch is `main`.

`main` is older than `wire-cloud`. It does not contain `wire-tools/`, and its `connect/` tree is not the current site. Deploying `main` would publish that older Connect page.

The workflow file therefore stays on `main`, and every run checks out `wire-cloud` before the ingest. The log line `Deploying hosting:connect ... from ref wire-cloud at <sha>` is the commit that was published. Do not merge `wire-cloud` into `main` to make the schedule see the content. That merge is not required, and it would replace `main`'s site files.

## Schedule

`30 10 * * *` — every day at 10:30 UTC.

| Clock | Local time |
|---|---|
| Eastern Standard Time | 5:30 AM |
| Eastern Daylight Time | 6:30 AM |

GitHub's cron is UTC and does not follow daylight saving. The Windows task is 5:30 AM Eastern and does follow it, so in summer the cloud run is an hour later than the PC task. GitHub can also delay a scheduled run when Actions is busy. 10:30 is away from the top of the hour, which is the busy window.

You can start the same workflow by hand at any time. See below.

## Create the service account key

Use a dedicated service account in Google Cloud project `thruket-site1`. Sign in as someone who can create a service account and grant it a role on that project.

Do not use Firebase Console → Project settings → Service accounts → Generate new private key. That key belongs to the Firebase Admin SDK service account and can administer the whole project.

1. Open [Service accounts for thruket-site1](https://console.cloud.google.com/iam-admin/serviceaccounts?project=thruket-site1).
2. Create a service account.
   - Name: `GitHub IBX Wire Deploy`
   - ID: `github-ibx-wire-deploy`
   - Description: `Deploys Firebase Hosting site ibxconnect from the IBX Wire Refresh GitHub Action. Hosting only.`
3. On **Grant this service account access to the project**, choose role **Firebase Hosting Admin** (`roles/firebasehosting.admin`). That is the smallest predefined role that can publish Hosting. It can update Hosting sites and read the project, which the CLI needs (`firebasehosting.sites.update`, `firebase.projects.get`, `resourcemanager.projects.get`). It does not grant Firestore, Auth, or project editor. Firebase does not let a custom role control Hosting, so use this predefined role. Do not also grant Owner, Editor, or Firebase Admin.
4. Skip **Grant users access to this service account** and finish.
5. Open the new account → **Keys** → **Add key** → **Create new key** → **JSON** → **Create**. A JSON file downloads. That file is the private key. Do not commit it, email it, or paste it into chat.
6. If **Create new key** is missing or blocked, organization policy `iam.disableServiceAccountKeyCreation` is on. An organization admin has to allow key creation for project `thruket-site1`. Do not switch to a `firebase login:ci` token. The CLI's CI-token login is deprecated. This workflow uses Application Default Credentials from the JSON key (`GOOGLE_APPLICATION_CREDENTIALS`).

Role reference: [Firebase Hosting roles](https://docs.cloud.google.com/iam/docs/roles-permissions/firebasehosting). CLI auth: [Use the Firebase CLI with CI systems](https://firebase.google.com/docs/cli#cli-ci-systems).

## Add the repo secret

On GitHub, open [Actions secrets](https://github.com/TellDontaMatter/InnerBanksExchange/settings/secrets/actions) → **New repository secret**.

- Name: `FIREBASE_SERVICE_ACCOUNT_THRUKET_SITE1` (exactly that)
- Value: the whole JSON file, from `{` through `}`. Paste the text. Do not base64-encode it and do not paste a file path.

The key's `project_id` must be `thruket-site1`. Until this secret exists, a run fails on the first step with `Missing Firebase credential` and does not fetch feeds or deploy.

## Run it by hand

Merge the workflow pull request into `main` first. GitHub will not show the workflow, and will not run the schedule, until that file is on `main`.

1. Open [IBX Wire Refresh](https://github.com/TellDontaMatter/InnerBanksExchange/actions/workflows/ibx-wire-refresh.yml).
2. **Run workflow**.
3. Leave **Use workflow from** set to `main`. The workflow file is on `main`. The job checks out `wire-cloud` itself. This workflow is not on other branches, so they will not appear as a way to run it.
4. In the log, confirm `from ref wire-cloud at <sha>` before treating the run as a publish of the current site.
5. On success, https://ibxconnect.web.app updates, and the run's **Artifacts** section has `ibx-wire-ingest` (`ingest.log` and `status.json`). The run summary lists sources ok and story count against the 20 and 50 minimums.

## Cutover from the Windows PC

Leave the scheduled task **IBX Wire Refresh** enabled until several cloud runs have succeeded, including a scheduled one if you can wait for 10:30 UTC, and https://ibxconnect.web.app/wire/status.json shows a `generated` time from those runs.

Then disable the PC task so two deployers cannot overwrite each other. In winter both are aimed at 5:30 AM Eastern, so they would race if both stay on.

```powershell
Disable-ScheduledTask -TaskName "IBX Wire Refresh"
```

Turn it back on with `Enable-ScheduledTask -TaskName "IBX Wire Refresh"`. Leave the task registered until the cloud job has been the only deployer for a while. `wire-tools/README.md` still describes the PC job.

## When a run fails

| What failed | What happens |
|---|---|
| Secret missing or not a `thruket-site1` service-account key | First steps fail. No fetch, no deploy. |
| `node wire-tools/ingest.mjs` exits non-zero | No deploy. |
| Fewer than 20 sources ok, or fewer than 50 stories | Sanity step exits 2. No deploy. The artifact is still uploaded when ingest finished. |
| `firebase deploy` fails | Live site keeps the previous release. The artifact is still uploaded. |

The intake card still turns red and says STALE when the wire has not been updated for 36 hours.
