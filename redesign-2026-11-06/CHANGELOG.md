# IBX redesign — Connect, Shop, Help (daylight build)

Request IBX-REDESIGN-2026-11-06-01 · Built 2026-11-06 · **Not deployed.** Owner reviews first; Muse deploys.
Deploy folders: `connect/`, `shop/`, `help/` (each complete and self-contained). Everything else here (`_build/`, `screenshots/`, this file) is not for hosting.

## Step 1 — Connector check (done before design)

| Check | Result |
|---|---|
| Firebase hosting sites, project `thruket-site1` (`firebase hosting:sites:list`) | **Matches the capsule exactly:** ibx-intake, ibxconnect, ibxhelp, ibxshop, innerbanksexchange, thruket-site1. |
| Live files vs. local source | `connect/`, `shop/`, `help/` `index.html` are byte-identical to what is live (diffed). Used as the base. |
| Shared palette family, Firestore-backed data, county picker | Confirmed. All three share one token set; board/help read `posts`, `spotlights`, `comments`, `settings`; shop reads `inventoryItems`; Connect and Help have the 14-option county picker. |
| `robots.txt` / `sitemap.xml` | **Absent** on all three (404). Added in this build. |

**Discrepancies to report**

1. **Palette:** the live Connect page is not the capsule palette. It layers a "marsh" dark override (`#12150e` ground, `#f2b632` gold marker) on top of the ink/mint set. Shop and Help use the capsule values. Moot after the flip, but the capsule hexes were not measured from Connect.
2. **Dead `ibxsee.web.app` link is not present.** No file contains it. Live pages already point S.E.E. Engine at `seeyouryou.web.app`, which returns 200. `ibxsee.web.app` itself is 404 and is not a site in the project. Nothing to fix; link kept.
3. **Duplicated Today-panel links is real**, but the cause is the ticker rendering its link group twice (marquee loop). Fixed (see C-4).
4. **Shop photos are all broken live.** All 4 current `inventoryItems` have `photo_url` on bucket `thrkt-site1.appspot.com` (missing `u`; project is `thruket-site1`). Both spellings return 404 for the object, so every lot shows the "PHOTO PENDING" stencil. This is **data, not site code**, so I did not touch it. Intake needs to be checked.
5. **"Reviewed before they appear" is stale on Connect only.** On **Help it is still true:** the rules and the Help form only ever write `status: pending` for `jobs`/`services`; auto-approve covers `events`/`kids`/`requests` only. I left Help's copy as is and changed Connect. `about.html` had the same stale line; fixed.
6. A stray `Help</a>` fragment sat in the live Shop nav (`Help Wanted</a> Help</a>`). Removed with the nav rebuild.

**Not touched (per capsule):** Firestore collections and rules, moderation behaviour (the `AUTO_CATS`, `RXS` guardrails and 20/day cap are byte-for-byte as before), `ibx-intake`, URLs and site IDs, Stripe links (they come from each lot's `payment_link` field, rendered by the unchanged code).

## Step 2 — Palette (all in `ibx.css`, one token block)

Warm paper `#f7f3e8` ground, sand band `#eee7d2`; river teal `#10222a` is text, header and footer; deep green `#2f7a4f` for primary fills (white text) and `#256340` for link text; signal orange `#ff6a3d` for **one CTA per screen** (Post / Browse / Offer help; Buy on lots) with dark text; mint `#6fcf97` only as fills/badges with dark text. Fonts: same three families, display face self-hosted.

Measured contrast (WCAG): ink/paper 14.8 · ink-2/paper 6.6 · link/sand 5.8 · white/green 5.1 · ink/orange 5.8 · ink/mint 8.6 · paper/ink 14.8. All ≥ 4.5. Orange and mint are never text on light. (An earlier pick, `#2f7a4f` as text on sand, measured 4.23 and was replaced with `#256340`.)

## Step 3 — Requirement map

| # | Requirement | What changed |
|---|---|---|
| 1 | Indexable static layer + JSON-LD | Real HTML on every page: county/town grid (12 counties with seats), "what you'll find", FAQ, and on Connect the full curated resource list (16 entries, phone/address/links) generated from the page's own `STATIC` array so it can't drift. JSON-LD: Organization + WebSite + WebPage on all; ItemList of resources (Connect), jobs (Help); Event ×3 for the dated Edenton market events (Connect). |
| 2 | Place-bearing titles/H1s | Connect: "IBX Connect — Inner Banks NC Community Board: Events, Jobs & Local Help" / H1 "The community board for North Carolina's Inner Banks". Shop: "…Flat-Priced Local Goods in Edenton & the Inner Banks, NC". Help: "…Help Wanted & Services Offered in Chowan County & the Inner Banks, NC". Eyebrow names Edenton/Chowan and "12 Inner Banks counties". |
| 3 | Social/meta | Designed 1200×630 `og.png` per site (new palette), og:* + twitter:summary_large_image, canonical on every page (incl. `about.html`), `robots.txt`, `sitemap.xml` (Connect: `/`, `/about.html`), favicon.svg, meta description. |
| 4 | Mobile-first | Built at 390px; all taps ≥ 44px (tabs, chips, share, summary, inputs 48px, nav); nav is now visible on phones (it was hidden); marquees removed so nothing depends on hover; 17px body. Verified with 390px screenshots, no horizontal overflow. |
| 5 | Speed | Firebase SDK scripts moved from `<head>` to end of body (no longer render-blocking); only `Big Shoulders Display` is self-hosted and preloaded (35 KB latin woff2); Plex Mono trimmed to 500/600; `font-display: swap`; no new libraries; Connect HTML 63→58 KB, Shop 35→23 KB, Help 54→37 KB (CSS now shared and cacheable at 26 KB). |
| 6 | Trust above the fold | Chips on every hero: "Run by locals, for locals", "12 Inner Banks counties" (Shop: "Flat prices, one of each"), one primary CTA per site. Real place names throughout; no stock imagery. |

**Defects fixed:** stale "reviewed" copy on Connect board + `about.html` (C-5); duplicated Today links (ticker is now one static list of ≤4 links, no marquee); dead S.E.E. link (already absent, see above); stray `Help</a>` in Shop nav; Shop stencil text overflow for long categories ("HOME DECOR").

## Behaviour preserved / changed on purpose

Preserved: board tabs, search, county filter, post form (all fields, spam trap, 60s throttle, auto-approve logic), comments, report, share, tile search, `?q=` and `?tab=` links, wire (news + ask) untouched, Shop filters/search/live listener, Stripe `payment_link` buy buttons.
Changed on purpose (flag if unwanted): (a) Help's post form now starts **collapsed** (was open) so the list is visible first; the hero CTA `#post` opens it; (b) Today ticker is a static list instead of a scrolling marquee; (c) network bar is a static link row instead of a marquee; (d) Shop hero gauge animation dropped.

## Open items for the owner / Muse

- **Event markup expires.** The three Event nodes (Nov 25, Dec 12, Dec 23) are built from the page's own data; the build script drops events whose date has passed (`node _build/build.mjs`). Rebuild/refresh after Dec 23. The Oct 17 festival was already past and is omitted.
- **Copy to approve:** "Run by locals, for locals" and "No account needed" (from the capsule and the About page). I did **not** write "locals-only" or any pickup/shipping/returns promise on Shop since no policy exists in the source; add if true.
- **No JobPosting markup** on Help: there are no static postings to mark up honestly. Firestore posts are client-rendered; a server render or prerender step would be the next indexing win.
- **Shop screenshots use real inventory** fetched from Firestore REST and fed to the page through a stub (`_build/stub.mjs`), because headless Chrome never opens Firestore's live channel (the live page also stays on "Connecting…" there). Live listener behaviour is unchanged code, but **please eyeball the Shop on the preview in a real browser.**
- **Not tested in real devices/browsers:** Safari/iOS and keyboard-only passes. Screenshots are Chrome headless; weather shows "Loading" in one mobile shot because of the capture time limit.
- `firebase.json`: **no change required.** All new files are static and sit in the existing `public` folders (`connect`, `shop`, `help`). Optional: add `Cache-Control: public, max-age=31536000, immutable` for `/fonts/**` and a short cache on `ibx.css`. Existing `/wire/**` CORS/cache header on Connect is untouched.

## Files

Per site: `index.html`, `ibx.css`, `og.png`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `fonts/big-shoulders-display-latin.woff2`. Connect also: `about.html`, `community.html` (old redirect, unchanged), `wire/` (unchanged copy).
Screenshots in `screenshots/`: `{connect,shop,help}-{before,after}-{390,desktop}.png`.
Rebuild: `node _build/build.mjs` (needs the live-source copies one folder up) and `node _build/og.mjs` + Chrome headless screenshot of `_build/og-*.html` at 1200×630.

## Addendum — Connect "still water" theme (not yet deployed)

Owner direction: blues and cream, marshy, relaxing, local character. Connect only; Shop and Help keep the daylight build.
- `connect/connect-theme.css` (new, loads after `ibx.css`): misty river blues and cream, river-blue buttons, sentence-case Instrument Sans headlines (Big Shoulders stays on the wordmark), hairline borders and soft shadows instead of hard outlines. Contrast re-measured: ink/paper 11.4, ink-2/paper 6.3, link/mist 5.6, white/blue 6.8.
- Hero: early-morning river scene (sun, mist, cypress, angler in a boat with a bobber) as inline SVG behind the hero. It animates very slowly (water glints, drifting ripples and mist, swaying reeds, boat bob) and stops under `prefers-reduced-motion`. No video file, so no extra page weight.
- New "Only on the Inner Banks" section (static, crawlable): Chowan River, fishing and boating, Albemarle Sound, Great Dismal Swamp, Edenton Bay lighthouse, Edenton Tea Party. Facts are kept general; owner to confirm wording.
- Connect `og.png` redrawn in the same palette.
- **Dusk pass (mid-brightness):** the page background is now a muted dusk-water blue (`#a9c0cc`) instead of bright cream, cards are soft cream (`#f1efe4`), and the hero sky is a sunset (dusk blue to peach to gold) over the river with a warm sun reflection. Measured contrast on the dusk background: ink 7.6, secondary text 5.6, links 5.8, section labels 5.1 (all AA). Text that needs more room sits on the cream cards.
- **Twilight palette (from the owner's reference photo):** lavender-periwinkle page and sky, mauve-pink horizon, deep indigo silhouettes and header/footer, indigo buttons. Contrast re-measured: ink 7.7, secondary text 5.3, links 5.2, section labels 4.9 on the lavender background (all AA); cream cards are 9+. Superseded the blue-grey dusk values above.
- **Sunset hero (from the owner's Highway 17 sunset photo):** the hero sky is now slate cloud to ember red to orange to gold, with a near-black treeline, a red-orange river reflection, black cypress, and the angler's boat in silhouette. Hero type is cream on the dark upper sky (cream vs. slate 8+:1; cream vs. mid-sky red 5+:1), cream buttons with indigo text. The page below stays twilight lavender. Social card redrawn to match. Not deployed.
- Extra "Back roads" and "Light through the pines" cards added from the owner's road photos (illustrations only; no photos published). Pasquotank aerial map saved at `assets/pasquotank-aerial.jpg` (USGS imagery + Census boundary), not on the site.
- **Real photos (owner request: real trees, boats, historic places):** the illustrated place cards are replaced by 12 real, freely licensed photos from Wikimedia Commons in two sections, "Only on the Inner Banks" (Edenton Bay at dusk, Merchants Millpond cypress, Chowan River cypress, a sailboat on the Dismal Swamp Canal) and "Historic Edenton and the counties around it" (Cupola House, Chowan County Courthouse, St. Paul's Church, Barker House, the Edenton Tea Party teapot, Roanoke River Lighthouse replica, Hope Plantation in Bertie County, Hertford's S-curve bridge). Each card links the author and license; licenses are CC0, public domain, CC BY 2.0 and CC BY-SA 3.0/4.0, with a note that images are cropped and resized. Files: `connect/img/places/*.jpg` (about 1.7 MB total, lazy-loaded below the fold). The earlier "Back roads" and "Light through the pines" illustration cards were dropped. The owner's own photos are not published.
- **Facts to confirm before deploy:** Barker House as the town visitor center; St. Paul's "begun in 1736"; Courthouse "1767 ... often called one of the finest colonial courthouses"; Hope Plantation "1803 Federal-style, near Windsor"; Hertford bridge wording; sailboat caption (the Commons file is titled "Dismal Swamp Traffic").
- **IBX CONNECT lettering whispered into the hero (owner artwork):** the brush-stroke "IBX" was lifted from the owner's artwork as a transparent cutout (`connect/img/ibx-brush.png`, shown at about 13% opacity behind the headline). The neon "CONNECT" was recreated in a matching wide-italic outline style (`connect/img/connect-neon.png`, Orbitron Black, rendered once to PNG, so no font is loaded on the page) and sits in the river beside the boat. Hero scene unchanged. Both are decorative (`aria-hidden`), about 380 KB combined.
- **Frosted "Today on the Inner Banks" card:** 70% cream with a 14px blur, a soft light edge and shadow, so the sunset (and the faint IBX lettering) shows through. Contrast stays AA (7+:1 over most of the sky, 4.6:1 worst case over the darkest silhouettes). Falls back to a near-solid card in browsers without backdrop blur.
- **Clearer glass (less frosted):** the Today card is now 56% tint with a 5px blur (was 70% and 14px), and the hero buttons and trust chips use the same lighter glass (80% primary, 12% outline, 62% chips, 4px blur). Secondary text inside the card is darkened so contrast stays AA (5.0:1 worst case, 6+:1 for main text; primary button 10+:1). Opaque fallback where backdrop blur is unsupported.
