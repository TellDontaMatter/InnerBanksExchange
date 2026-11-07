# Handoff to Muse — IBX-REDESIGN-2026-11-06-01

Status: **owner approved the review items; not yet deployed.** Muse deploys and audits.

## What to deploy
`redesign-2026-11-06/connect`, `/shop`, `/help` (complete static sites). Do not host `_build/`, `screenshots/` or the .md files.
`intake` (ibx-intake) is untouched.

## How (the repo's `firebase.json` points `public` at `connect`, `shop`, `help`, so the new files must replace those folders)
The live sources are in git on `main`, so the old versions stay recoverable.
```bash
cd C:/Users/bonil/Documents/Codex/2026-09-30/go/work/inner-banks-exchange
cp -r redesign-2026-11-06/connect/. connect/
cp -r redesign-2026-11-06/shop/.    shop/
cp -r redesign-2026-11-06/help/.    help/
firebase deploy --only hosting:connect,hosting:shop,hosting:help --project thruket-site1
```
Do not pass `--only firestore`; rules are not part of this change.

## Audit checklist
1. Each site: view-source shows real county text and a JSON-LD block; `/robots.txt` and `/sitemap.xml` return 200; `og.png` returns 200.
2. Connect: post form submits (events category goes live if it passes checks); county picker has 14 options; Today panel shows one list, no duplicates; no `ibxsee` links.
3. Shop (real browser, not headless): lots appear from `inventoryItems`; Buy buttons open the Stripe links; filters and search work.
4. Help: form still says "Send for review"; `#post` opens the form.
5. 390px: no horizontal scroll, taps ≥ 44px.
6. Known, not caused by this change: Shop `photo_url` bucket `thrkt-site1.appspot.com` returns 404, so all lots show the placeholder (intake data).

## Follow-ups
- Rebuild after Dec 23 to drop expired Event markup (`node _build/build.mjs`).
- Optional cache headers for `/fonts/**` (see CHANGELOG).
