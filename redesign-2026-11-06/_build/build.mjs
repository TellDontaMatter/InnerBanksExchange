// Builds the three site folders from the templates + the ORIGINAL page logic (copied verbatim from the live files).
// Run from the redesign folder:  node _build/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, "..");
// SRC must be the PRISTINE pre-redesign pages. The build patches the page script, so reading the already-built live
// files makes patches stack (the #post snippet duplicated on earlier runs, 2026-11-07). Override with IBX_SRC if needed.
const SRC = process.env.IBX_SRC ? path.resolve(process.env.IBX_SRC) : path.resolve(OUT, "..", "_old-2026-11-06");
const read = (p) => fs.readFileSync(p, "utf8");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const TODAY = new Date(process.env.BUILD_DATE || Date.now());

/* ---- original inline script (the one that talks to Firestore) ---- */
function mainScript(file) {
  const html = read(path.join(SRC, file));
  const blocks = [...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  return blocks.sort((a, b) => b.length - a.length)[0].replace(/\s+$/, "");
}

/* ---- the curated STATIC list lives in the page JS; read it back so the static HTML can never drift ---- */
function staticList(js) {
  const m = js.match(/const STATIC = (\[[\s\S]*?\n  \])\.map/);
  return eval(m[1]);
}

const MARK = `<svg class="brand-mark" viewBox="0 0 48 48" role="img" aria-hidden="true"><path d="M8 4h32a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#f7f3e8"/><circle cx="38" cy="10" r="2.6" fill="#10222a"/><path d="M4 30c4-3 8-3 12 0s8 3 12 0 8-3 12 0 4 1 4 1v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#ff6a3d"/><path d="M11 11h4v13h-4zM18.5 11H22l3 5.2 3-5.2h3.5l-4.7 7 4.9 6.5h-3.7L25 19.1 21.5 24.5H18l4.9-6.5z" fill="#10222a"/></svg>`;
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M8 4h32a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#10222a"/><circle cx="38" cy="10" r="2.6" fill="#f7f3e8"/><path d="M4 30c4-3 8-3 12 0s8 3 12 0 8-3 12 0 4 1 4 1v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#ff6a3d"/><path d="M11 11h4v13h-4zM18.5 11H22l3 5.2 3-5.2h3.5l-4.7 7 4.9 6.5h-3.7L25 19.1 21.5 24.5H18l4.9-6.5z" fill="#f7f3e8"/></svg>`;

const COUNTIES = [
  ["Chowan", "Edenton"], ["Perquimans", "Hertford"], ["Pasquotank", "Elizabeth City"], ["Bertie", "Windsor"],
  ["Gates", "Gatesville"], ["Camden", "Camden"], ["Hertford", "Winton"], ["Martin", "Williamston"],
  ["Washington", "Plymouth"], ["Tyrrell", "Columbia"], ["Beaufort", "Washington, NC"], ["Pitt", "Greenville (western edge)"],
];
const countiesHtml = COUNTIES.map(([c, t]) => `<li><b>${c} County</b><span>${esc(t)}</span></li>`).join("\n        ");

const SITES = {
  connect: "https://ibxconnect.web.app/", shop: "https://ibxshop.web.app/", help: "https://ibxhelp.web.app/",
};
const ORG = {
  "@type": "Organization", "@id": "https://ibxconnect.web.app/#org", name: "Inner Banks Exchange",
  url: "https://ibxconnect.web.app/", logo: "https://ibxconnect.web.app/favicon.svg",
  description: "A small local project in Edenton, North Carolina: a community board, a help-wanted and services list, and a flat-priced shop for the Inner Banks.",
  areaServed: COUNTIES.map(([c]) => ({ "@type": "AdministrativeArea", name: `${c} County, North Carolina` })),
  address: { "@type": "PostalAddress", addressLocality: "Edenton", addressRegion: "NC", addressCountry: "US" },
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "opsteadyhome@outlook.com" },
};
const website = (key, name, desc) => ({
  "@type": "WebSite", "@id": SITES[key] + "#website", url: SITES[key], name, description: desc, inLanguage: "en-US", publisher: { "@id": ORG["@id"] },
});

const jsonld = (graph) => JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 1).replace(/</g, "\\u003c");

/* ======================= CONNECT ======================= */
{
  let js = mainScript("connect/index.html");
  const STATIC = staticList(js);

  // 1) Today-panel ticker: one static list of links (the old marquee rendered every link twice).
  const a = js.indexOf("function buildTicker() {"), b = js.indexOf("function buildNotes()");
  if (a < 0 || b < 0) throw new Error("ticker markers not found");
  js = js.slice(0, a) + `function buildTicker() {
      const live = posts.filter(p => ALLOWED.has(p.category)).slice(0, 3);
      const fixed = STATIC.filter(s => s.category === 'events' && ALLOWED.has(s.category)).slice(0, 4 - live.length);
      const items = [...live, ...fixed].map(p => ({ tag: LABELS[p.category] || p.category, text: p.title }));
      const sig = JSON.stringify(items);
      if (sig === tickSig) return;
      tickSig = sig;
      const list = $id('tickTrack');
      list.textContent = '';
      if (!items.length) { const li = document.createElement('li'); li.className = 'val'; li.textContent = 'Nothing new on the board yet.'; list.appendChild(li); return; }
      items.forEach(it => {
        const li = document.createElement('li');
        const a = document.createElement('a'); a.href = '#board';
        const b = document.createElement('b'); b.textContent = it.tag;
        a.append(b, document.createTextNode(it.text));
        li.appendChild(a); list.appendChild(li);
      });
    }

    ` + js.slice(b);

  // 2) Resources block (static, crawlable copy of the curated list)
  const groups = [["resources", "Help and resources"], ["events", "Events"], ["jobs", "Jobs and work"], ["kids", "Kids and youth"]];
  const resHtml = groups.map(([cat, label]) => {
    const items = STATIC.filter((s) => s.category === cat);
    if (!items.length) return "";
    return `<h3 class="vh">${label}</h3>\n      <div class="cols">\n` + items.map((s) =>
      `        <article><h3>${esc(s.title)}</h3><p>${esc(s.description).replace(/\\n/g, "<br>").replace(/\n/g, "<br>")}</p>` +
      `<p class="meta">${esc(s.contact)}</p>` +
      (s.url ? `<a class="more" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title.length > 36 ? "More info" : "More about " + s.title)}<span class="vh"> (opens in a new tab)</span></a>` : "") + `</article>`
    ).join("\n") + "\n      </div>";
  }).join("\n      ");
  // category sub-headings visible: replace vh h3 with visible label
  const resHtmlVisible = resHtml.replace(/<h3 class="vh">([^<]+)<\/h3>/g, '<h3 class="eyebrow" style="margin-top:26px">$1</h3>');

  // 3) Structured data
  const itemList = {
    "@type": "ItemList", "@id": SITES.connect + "#resources", name: "Local resources in Edenton and Chowan County, NC",
    itemListElement: STATIC.filter((s) => s.category === "resources" || s.category === "jobs" || s.category === "kids").map((s, i) => ({
      "@type": "ListItem", position: i + 1, name: s.title, url: s.url, description: s.description.replace(/\n/g, " "),
    })),
  };
  const farm = { "@type": "Organization", name: "Edenton Farmers Market", url: "https://www.edentonfarmersmarket.org/" };
  const place = { "@type": "Place", name: "Edenton Farmers Market, downtown Edenton", address: { "@type": "PostalAddress", addressLocality: "Edenton", addressRegion: "NC", addressCountry: "US" } };
  const ev = (name, start, end, desc) => ({
    "@type": "Event", name, startDate: start, ...(end ? { endDate: end } : {}), eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", location: place, organizer: farm, description: desc, url: "https://www.edentonfarmersmarket.org/",
  });
  const events = [
    ev("Edenton Farmers Market Thanksgiving Market", "2026-11-25T12:00:00-05:00", "2026-11-25T15:00:00-05:00", "Thanksgiving Market at the Edenton Farmers Market, 12-3pm."),
    ev("Edenton Farmers Market Christmas Festival", "2026-12-12", null, "Christmas Festival at the Edenton Farmers Market."),
    ev("Edenton Farmers Market Christmas Market", "2026-12-23T12:00:00-05:00", "2026-12-23T15:00:00-05:00", "Christmas Market at the Edenton Farmers Market, 12-3pm."),
  ].filter((e) => new Date((e.endDate || e.startDate).slice(0, 10) + "T23:59:59-05:00") >= TODAY);
  const graph = [ORG,
    website("connect", "IBX Connect", "Community board for North Carolina's Inner Banks: events, jobs, youth programs and local help."),
    { "@type": "WebPage", "@id": SITES.connect + "#page", url: SITES.connect, name: "IBX Connect — Inner Banks NC Community Board: Events, Jobs & Local Help", isPartOf: { "@id": SITES.connect + "#website" }, about: { "@id": ORG["@id"] }, inLanguage: "en-US", mainEntity: { "@id": SITES.connect + "#resources" } },
    itemList, ...events];

  let tpl = read(path.join(here, "connect.template.html"));
  tpl = tpl.replace("@@JSONLD@@", () => jsonld(graph)).replace(/@@MARK@@/g, () => MARK).replace("@@COUNTIES@@", () => countiesHtml)
    .replace("@@RESOURCES@@", () => resHtmlVisible).replace("@@SCRIPT@@", () => js);
  fs.writeFileSync(path.join(OUT, "connect/index.html"), tpl);

  // about.html: new shell around the original body copy, moderation line corrected
  const about = read(path.join(SRC, "connect/about.html"));
  const body = about.match(/<article class="about">[\s\S]*?<\/article>/)[0]
    .replace("<li>New posts and comments are reviewed before they appear.</li>",
      "<li>Events, kids and neighbor-request posts that pass our automatic checks (no links, no scam or rude wording, a phone or email to reach you) go live right away. Anything that doesn't pass waits for a person to review it. Help-wanted and service listings, and all comments, are reviewed before they appear.</li>")
    .replace("Once a post is approved it is public", "Once a post is live or approved it is public")
    .replace("<strong>Comments.</strong> An optional name and your comment. Public once approved.", "<strong>Comments.</strong> An optional name and your comment. Public once approved.");
  let ab = read(path.join(here, "connect.template.html"));
  // reuse chrome from the connect template (everything before <main> and after </main>)
  const head = ab.slice(0, ab.indexOf("<main id=\"top\">"));
  const tail = ab.slice(ab.indexOf("</main>") + 7);
  let aboutHtml = head + `<main id="top">
  <section class="hero"><div class="wrap solo"><div>
    <div class="eyebrow">About &middot; Contact &middot; Policies</div>
    <h1>About <em>Inner Banks Exchange</em></h1>
    <p class="hero-sub">Inner Banks Exchange is a small local project in Edenton, North Carolina: a community board, a help-wanted and services list, and a shop with flat prices.</p>
  </div></div></section>
  <section class="board-sec"><div class="wrap">
    ${body}
  </div></section>
</main>` + tail;
  aboutHtml = aboutHtml
    .replace(/<title>[\s\S]*?<\/title>/, "<title>About &amp; Contact — Inner Banks Exchange, Edenton NC</title>")
    .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="About Inner Banks Exchange, a small local project in Edenton, North Carolina: how the community board is moderated, how to contact us, and our privacy practices.">')
    .replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://ibxconnect.web.app/about.html">')
    .replace(/<meta property="og:url"[^>]*>/, '<meta property="og:url" content="https://ibxconnect.web.app/about.html">')
    .replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="About &amp; Contact — Inner Banks Exchange">')
    .replace(/<meta property="og:description"[^>]*>/, '<meta property="og:description" content="How Inner Banks Exchange works, how to reach us, and our privacy practices.">')
    .replace(/<meta name="twitter:title"[^>]*>/, '<meta name="twitter:title" content="About &amp; Contact — Inner Banks Exchange">')
    .replace(/<meta name="twitter:description"[^>]*>/, '<meta name="twitter:description" content="How Inner Banks Exchange works, how to reach us, and our privacy practices.">')
    .replace(/<link rel="stylesheet" href="wire\/wire.css">\n/, "")
    .replace(/<a class="skip"[^>]*>[^<]*<\/a>/, '<a class="skip" href="#top">Skip to the content</a>')
    .replace(/<script src="https:\/\/www.gstatic[\s\S]*<\/script>(?=\s*<\/body>)/, "")
    .replace(/@@MARK@@/g, () => MARK)
    .replace(/<nav class="nav"[\s\S]*?<\/nav>/, `<nav class="nav" aria-label="Primary">
      <a href="/">Community Board</a>
      <a href="https://ibxhelp.web.app/">Help Wanted</a>
      <a href="https://ibxshop.web.app/">Shop</a>
      <a href="about.html" class="on" aria-current="page">About</a>
    </nav>`)
    .replace(/<a href="https:\/\/ibxconnect.web.app\/" class="here" aria-current="page">/, '<a href="https://ibxconnect.web.app/" class="here">')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${jsonld([ORG, { "@type": "AboutPage", url: SITES.connect + "about.html", name: "About & Contact — Inner Banks Exchange", about: { "@id": ORG["@id"] }, isPartOf: { "@id": SITES.connect + "#website" } }, website("connect", "IBX Connect", "Community board for North Carolina's Inner Banks.")])}\n</script>`);
  fs.writeFileSync(path.join(OUT, "connect/about.html"), aboutHtml);

  // community.html redirect stub kept as-is (old shared links)
  fs.copyFileSync(path.join(SRC, "connect/community.html"), path.join(OUT, "connect/community.html"));
  fs.cpSync(path.join(SRC, "connect/wire"), path.join(OUT, "connect/wire"), { recursive: true });
}

/* ======================= SHOP ======================= */
{
  // Cosmetic: long category names ("HOME DECOR") overflowed the photo-pending stencil; size the word to fit.
  const js = mainScript("shop/index.html").replace('font-size="74" fill="#e8d8ad" letter-spacing="3">${word}', 'font-size="${word.length > 9 ? 54 : word.length > 7 ? 64 : 74}" fill="#e8d8ad" letter-spacing="3">${word}');
  if (!js.includes("word.length > 9")) throw new Error("stencil patch missed");
  const graph = [ORG,
    website("shop", "IBX Shop", "Flat-priced local goods in Edenton and the Inner Banks of North Carolina."),
    { "@type": "WebPage", "@id": SITES.shop + "#page", url: SITES.shop, name: "IBX Shop — Flat-Priced Local Goods in Edenton & the Inner Banks, NC", isPartOf: { "@id": SITES.shop + "#website" }, about: { "@id": ORG["@id"] }, inLanguage: "en-US" }];
  let tpl = read(path.join(here, "shop.template.html"));
  tpl = tpl.replace("@@JSONLD@@", () => jsonld(graph)).replace(/@@MARK@@/g, () => MARK).replace("@@COUNTIES@@", () => countiesHtml).replace("@@SCRIPT@@", () => js);
  fs.writeFileSync(path.join(OUT, "shop/index.html"), tpl);
}

/* ======================= HELP ======================= */
{
  const js = mainScript("help/index.html");
  const STATIC = staticList(js);
  const jobs = STATIC.filter((s) => s.category === "jobs");
  const graph = [ORG,
    website("help", "IBX Help", "Help wanted and services offered across North Carolina's Inner Banks."),
    { "@type": "WebPage", "@id": SITES.help + "#page", url: SITES.help, name: "IBX Help — Help Wanted & Services Offered in Chowan County & the Inner Banks, NC", isPartOf: { "@id": SITES.help + "#website" }, about: { "@id": ORG["@id"] }, inLanguage: "en-US", mainEntity: { "@id": SITES.help + "#jobs" } },
    { "@type": "ItemList", "@id": SITES.help + "#jobs", name: "Job help in Chowan County, NC", itemListElement: jobs.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.title, url: s.url, description: s.description })) }];
  let tpl = read(path.join(here, "help.template.html"));
  tpl = tpl.replace("@@JSONLD@@", () => jsonld(graph)).replace(/@@MARK@@/g, () => MARK).replace("@@COUNTIES@@", () => countiesHtml).replace("@@SCRIPT@@", () => js);
  fs.writeFileSync(path.join(OUT, "help/index.html"), tpl);
}

/* ======================= shared files ======================= */
const robots = (host) => `User-agent: *\nAllow: /\n\nSitemap: ${host}sitemap.xml\n`;
const sitemap = (urls) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>2026-11-06</lastmod></url>`).join("\n")}\n</urlset>\n`;
for (const k of ["connect", "shop", "help"]) {
  fs.copyFileSync(path.join(OUT, "connect/ibx.css"), path.join(OUT, k, "ibx.css"));
  fs.writeFileSync(path.join(OUT, k, "favicon.svg"), FAVICON);
  fs.writeFileSync(path.join(OUT, k, "robots.txt"), robots(SITES[k]));
  fs.writeFileSync(path.join(OUT, k, "sitemap.xml"), sitemap(k === "connect" ? [SITES.connect, SITES.connect + "about.html"] : [SITES[k]]));
}
console.log("built", TODAY.toISOString());
