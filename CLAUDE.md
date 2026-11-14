# Standing instructions for this repo

Read this first in every session. Keep replies short and direct. The owner is often on a phone: no preamble, no option lists, no repeating questions already answered.

## Projects
| Project | What | Where it lives |
|---|---|---|
| **goibx.com** | Community board ("IBX Connect") with post form, board list, news wire, "Today" ticker | Firebase Hosting, project `thruket-site1`. Static HTML + vanilla JS, Firebase JS SDK 10.8.0 (Firestore only). Snapshot of the served page: `goibx/index.html`. The real source folder (`firebase.json`, any functions) is NOT in this repo. |
| **ibx-intake / ibxchange / ibxshop / ibxhelp** | Sibling Hosting sites in the same Firebase project | Not in this repo |
| **Cloudflare version** | Worker + D1 inventory site (landing, intake with up to 6 photos, admin shop, shareable `/item/<id>` cards) | `worker/`, `public/`, `migrations/`, `wrangler.toml`. D1 database `ibx-exchange-db` (id in `wrangler.toml`). Not deployed. |

Firestore collections seen in client code: `posts`, `spotlights`, `comments`, `settings/site`, `autoCounts`, `reports`, `inventoryItems`.
Known gap: the page's news wire reads `wire/stories.json` and `wire/status.json`, which return 404 on the live site, so the wire is empty.

## Rules (never break these)
1. **Never deploy, publish or send email without the owner's explicit OK in that message.** Approval for one deploy does not cover the next.
2. **No secrets in the repo or in chat.** Never ask the owner to paste a password or token into chat. Passwords are never used by the agent at all. API keys and tokens go through `request_credential` (private form, stored on the environment). If a password or key is pasted anyway, say so and tell the owner to rotate it.
3. Do not touch the shop, Stripe, or existing listings unless asked.
4. Work on a branch. Keep commits small. Do not open a pull request unless asked.
5. Report outcomes faithfully: what was tested, what was not.

## How to get access (the agent's "place for logins")
- **Environment:** cloud environment `KrisRuck`. Its network allowlist is limited; add hosts only through `update_environment` with a one-sentence reason, and only exact hosts.
- **Firebase:** connector `plugin:firebase:firebase`. It needs a Google sign-in by the owner in their own browser (`firebase_login` gives a link and Session ID; the owner pastes back the `4/...` code). Always show the Session ID.
- **Cloudflare:** the connector can create/query D1 but cannot upload a Worker. Deploying needs a token with Edit Workers permission via `request_credential` for `api.cloudflare.com`.
- **Model API key** (for any AI summaries): `request_credential`, never in code.

## Deploying (only after the owner says so)
- Firebase Hosting: sign in, then `firebase_deploy` (hosting target only; check which Hosting site serves goibx.com first). Back up the live files before replacing.
- Cloudflare: `npx wrangler deploy` with the credential from above; set `ADMIN_TOKEN` as a secret.

## Testing
- Cloudflare build: `npm install && npm run migrate:local && npm test` (22 end-to-end checks, needs Playwright Chromium).
- goibx.com board page: load a copy of the live files locally, stub the Firebase SDK, and test in Playwright at phone and desktop widths.

## Pending brief: civic lookup + ticker (not started)
Inspection report delivered. Waiting on: Firebase sign-in, decision to extend the existing wire vs build new, Blaze billing OK, location of the real site source. Do not start building before the owner approves the report.
