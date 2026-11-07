// IBX news wire: pulls headlines for NC's Inner Banks, drops what is not local, sorts what is
// left into plain categories, and hides the noise (sports, crime, obituaries) by default.
// Writes connect/wire/stories.json (what the page shows) and connect/wire/status.json (what the
// intake dashboard shows). Headlines and links only; nothing is rewritten or copied.
// Usage: node wire-tools/ingest.mjs        (Node 18+, no dependencies)
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, "..", "connect", "wire");
const cfg = JSON.parse(await readFile(path.join(here, "sources.json"), "utf8"));
const UA = "IBXWire/0.1 (community headline index for NC Inner Banks)";
const KEEP_DAYS = 30;
const cutoff = Date.now() - KEEP_DAYS * 864e5;
const gnews = (q) => `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;

/* ---------- parsing ---------- */
function decode(s = "") {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}
const strip = (s) => decode(s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const pick = (b, tag) => { const m = b.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i")); return m ? m[1] : ""; };
function parse(xml) {
  const items = [];
  for (const m of xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi)) {
    const b = m[0];
    let link = strip(pick(b, "link")) || (b.match(/<link[^>]*href="([^"]+)"/i) || [])[1] || "";
    const t = Date.parse(strip(pick(b, "pubDate") || pick(b, "published") || pick(b, "updated") || pick(b, "sent")));
    items.push({
      title: strip(pick(b, "title")), url: decode(link), published: Number.isNaN(t) ? null : new Date(t).toISOString(),
      summary: strip(pick(b, "description") || pick(b, "summary")).slice(0, 300), area: strip(pick(b, "cap:areaDesc")),
      outlet: strip(pick(b, "source"))
    });
  }
  return items;
}
async function fetchText(url) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(url, { headers: { "user-agent": UA, accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" }, signal: ctl.signal, redirect: "follow" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally { clearTimeout(timer); }
}

/* ---------- place gate ---------- */
const NC = /\b(N\.C\.|NC|North Carolina)\b/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const strongRe = new RegExp(cfg.places.strong.map(esc).join("|"), "i");
const weakRe = new RegExp(cfg.places.weak.map(esc).join("|"), "i");
function placesIn(text) {
  text = text.replace(/Roanoke-Chowan/gi, "");
  const found = new Set();
  for (const [term, county] of Object.entries(cfg.places.countyOf)) if (new RegExp(`\\b${esc(term)}\\b`, "i").test(text)) found.add(county);
  return [...found];
}
function passesPlace(item, feed) {
  const text = `${item.title} ${item.summary} ${item.area || ""}`;
  if (feed.alerts) return new RegExp("\b(" + cfg.places.alertCounties.join("|") + ")\b", "i").test(item.area || text);
  if (feed.local) return strongRe.test(text) || (weakRe.test(text) && NC.test(text)) || NC.test(text);
  if (strongRe.test(text)) return true;
  if (weakRe.test(text) && (NC.test(text) || feed.sweep)) return true;
  return false;
}

/* ---------- categories and noise ---------- */
const RULES = [
  ["obituary", /obituar|passed away|funeral services|in memoriam|celebration of life/i, "drop"],
  ["alerts", /hurricane|tropical storm|nor'easter|flood|evacuat|boil water|water advisory|power outage|outages|road clos|bridge clos|ferry|shelter in place|state of emergency|curfew|tornado|storm surge|wind advisory|coastal flood|freeze warning|frost advisory|dense fog|rip current/i],
  ["crime", /arrest|charged with|sentenced|mugshot|shooting|shot |murder|homicide|stabb|indicted|pleads|drug bust|manslaughter|assault|suspect|deputies say|police say|jail|trial/i, "hidden"],
  ["sports", /\b(beats?|defeats?|falls? to|wins?|loses?|playoffs?|touchdown|football|basketball|baseball|softball|volleyball|soccer|wrestling|tournament|state championship|scoreboard)\b/i, "hidden"],
  ["resources", /food pantry|food bank|assistance|benefits|free (clinic|meals?|food|lunch|vaccin)|emergency aid|housing|rental|utility (help|bill)|snap\b|medicaid|health department|clinic|vaccin|donat|nonprofit|united way|211\b|help is available/i],
  ["youth", /school|student|youth|teen|4-h|scholarship|summer camp|graduat|college of the albemarle|board of education|kids|children|child care|daycare|after-school/i],
  ["jobs", /hiring|job fair|\bjobs?\b|employment|career|apprentice|workforce|ncworks/i],
  ["government", /commissioners|town council|city council|county board|hearing|ordinance|budget|rezoning|zoning|planning board|election|ballot|tax rate|water rate|public meeting|town hall|special meeting/i],
  ["events", /festival|\bfair\b|farmers market|market\b|parade|concert|fundraiser|workshop|open house|ribbon.cutting|ceremony|this weekend|tickets|exhibit|christmas|thanksgiving|holiday|reunion|race\b|5k\b|tour\b/i]
];
const VISIBLE = new Set(["alerts", "resources", "youth", "jobs", "government", "events"]);
function classify(item, feed) {
  const text = `${item.title} ${item.summary}`;
  if (feed.alerts) return { category: "alerts", action: "keep" };
  for (const [cat, re, act] of RULES) if (re.test(text)) return { category: cat, action: act || "keep" };
  return { category: "other", action: "hidden" };
}

/* ---------- scoring ---------- */
const TIER_W = { gov: 5, "local-tv": 3, "local-print": 3, grassroots: 3, independent: 2, "state-newsroom": 2, wire: 1 };
const CAT_W = { alerts: 10, resources: 6, events: 5, government: 4, youth: 4, jobs: 4, other: 1, crime: 0, sports: 0 };
function score(story) {
  const days = story.published ? Math.max(0, (Date.now() - Date.parse(story.published)) / 864e5) : 30;
  return Math.round((CAT_W[story.category] * 3 + (TIER_W[story.tier] || 1) * 2 + Math.max(0, 14 - days)) * 10) / 10;
}

/* ---------- run ---------- */
const jobs = [
  ...cfg.feeds.map((f) => ({ ...f, fetchUrl: f.via === "google" ? gnews(`site:${f.site} when:${KEEP_DAYS}d`) : f.url })),
  ...cfg.sweeps.map((s) => ({ ...s, sweep: true, via: "google", fetchUrl: gnews(`${s.query} when:${KEEP_DAYS}d`) }))
];
const status = [], all = [], dropped = { place: 0, obituary: 0, old: 0, duplicate: 0 };

async function run(job) {
  const st = { id: job.id, name: job.name, tier: job.tier, method: job.via === "google" ? "search" : "feed", ok: false, fetched: 0, kept: 0, error: null };
  try {
    const items = parse(await fetchText(job.fetchUrl));
    st.fetched = items.length;
    for (const it of items) {
      if (!it.title || !it.url) continue;
      if (it.published && Date.parse(it.published) < cutoff) { dropped.old++; continue; }
      if (!passesPlace(it, job)) { dropped.place++; continue; }
      let c = classify(it, job);
      if (c.category === "alerts" && !job.alerts && it.published && Date.now() - Date.parse(it.published) > 72 * 36e5) c = { category: "other", action: "hidden" };
      if (c.action === "drop") { dropped.obituary++; continue; }
      const title = (job.via === "google" ? it.title.replace(/\s+-\s+[^-]{2,50}$/, "") : it.title).replace(/^[-\s|]+/, "").trim();
      if (title.length < 20) continue;
      const story = {
        title, url: it.url, published: it.published, source: job.sweep ? (it.outlet || job.name) : job.name, sourceId: job.id, tier: job.tier,
        category: c.category, hidden: c.action === "hidden" || !VISIBLE.has(c.category), places: placesIn(`${it.title} ${it.summary} ${it.area || ""}`),
        summary: job.alerts ? it.summary : ""
      };
      story.score = score(story);
      all.push(story); st.kept++;
    }
    st.ok = true;
  } catch (e) { st.error = String(e.message || e); }
  status.push(st);
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await run(queue.shift()); }));

const seen = new Set(), perSource = {};
const stories = all.sort((a, b) => b.score - a.score).filter((s) => {
  const k = s.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 80);
  if (seen.has(k)) { dropped.duplicate++; return false; }
  seen.add(k);
  perSource[s.sourceId] = (perSource[s.sourceId] || 0) + 1;
  return perSource[s.sourceId] <= 40;
}).slice(0, 500);

const stamp = new Date().toISOString();
const shown = stories.filter((s) => !s.hidden);
const counts = {};
for (const s of stories) { const k = s.hidden ? "hidden" : s.category; counts[k] = (counts[k] || 0) + 1; }
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "stories.json"), JSON.stringify({ generated: stamp, tiers: cfg.tiers, count: stories.length, stories }, null, 1));
await writeFile(path.join(outDir, "status.json"), JSON.stringify({
  generated: stamp, sources_total: status.length, sources_ok: status.filter((s) => s.ok).length,
  stories_total: stories.length, stories_shown_by_default: shown.length, alerts_now: stories.filter((s) => s.category === "alerts" && !s.hidden && s.published && Date.now() - Date.parse(s.published) < 72 * 36e5).length,
  counts, dropped, top: shown.slice(0, 5).map((s) => ({ title: s.title, source: s.source, category: s.category, url: s.url })),
  failed: status.filter((s) => !s.ok).map((s) => ({ name: s.name, error: s.error })),
  sources: status.sort((a, b) => a.tier.localeCompare(b.tier) || a.name.localeCompare(b.name))
}, null, 1));
console.log(`sources ok ${status.filter((s) => s.ok).length}/${status.length}; kept ${stories.length}, shown by default ${shown.length}`);
console.log("by category:", JSON.stringify(counts), "| dropped:", JSON.stringify(dropped));
for (const s of status.filter((x) => !x.ok)) console.log(`  FAIL ${s.name}: ${s.error}`);
