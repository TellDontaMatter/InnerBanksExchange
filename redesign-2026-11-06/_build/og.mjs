// Writes the three og-card source pages (1200x630). Screenshot them with Chrome headless (see CHANGELOG, "Rebuild").
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const cards = {
  connect: { tag: "IBX CONNECT", h: "The community board for <em>North Carolina's Inner Banks</em>", sub: "Events · Jobs · Local help" },
  shop: { tag: "IBX SHOP", h: "Fair prices, close to home in the <em>Inner Banks</em>", sub: "One-of-a-kind lots from Edenton, NC · Flat prices · Graded in writing" },
  help: { tag: "IBX HELP", h: "Help wanted &amp; services offered in the <em>Inner Banks</em>", sub: "Local jobs in Chowan County · Neighbors offering their skills" },
};
const mark = `<svg viewBox="0 0 48 48" width="84" height="84"><path d="M8 4h32a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#f7f3e8"/><circle cx="38" cy="10" r="2.6" fill="#10222a"/><path d="M4 30c4-3 8-3 12 0s8 3 12 0 8-3 12 0 4 1 4 1v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#ff6a3d"/><path d="M11 11h4v13h-4zM18.5 11H22l3 5.2 3-5.2h3.5l-4.7 7 4.9 6.5h-3.7L25 19.1 21.5 24.5H18l4.9-6.5z" fill="#10222a"/></svg>`;
for (const [k, c] of Object.entries(cards)) {
  fs.writeFileSync(path.join(here, `og-${k}.html`), `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@600&display=swap" rel="stylesheet">
<style>
@font-face{font-family:"Big Shoulders Display";font-weight:700 900;src:url("../connect/fonts/big-shoulders-display-latin.woff2") format("woff2")}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#f7f3e8;color:#10222a;position:relative;overflow:hidden;font-family:"IBM Plex Mono",monospace}
.top{height:150px;background:#10222a;border-bottom:8px solid #ff6a3d;display:flex;align-items:center;gap:26px;padding:0 64px;color:#f7f3e8}
.word{font:900 56px/.85 "Big Shoulders Display",Impact,sans-serif;text-transform:uppercase}
.word small{display:block;font:600 17px/1 "IBM Plex Mono",monospace;letter-spacing:.2em;color:#b9c9c6;margin-top:10px}
.tag{margin-left:auto;background:#6fcf97;color:#10222a;font:600 24px/1 "IBM Plex Mono",monospace;letter-spacing:.14em;padding:14px 20px;border-radius:6px}
h1{font:900 88px/.92 "Big Shoulders Display",Impact,sans-serif;text-transform:uppercase;padding:36px 64px 0;max-width:1120px;text-wrap:balance}
h1 em{font-style:normal;background:linear-gradient(transparent 62%,#6fcf97 62% 94%,transparent 94%)}
.sub{position:absolute;left:64px;bottom:80px;font:600 24px/1.3 "IBM Plex Mono",monospace;color:#46595f}
.cty{position:absolute;left:0;right:0;bottom:0;height:56px;background:#10222a;color:#f7f3e8;font:600 14px/56px "IBM Plex Mono",monospace;letter-spacing:.03em;text-transform:uppercase;padding:0 64px;white-space:nowrap}
</style></head><body>
<div class="top">${mark}<div class="word">Inner Banks<small>EXCHANGE · NORTH CAROLINA</small></div><div class="tag">${c.tag}</div></div>
<h1>${c.h}</h1>
<div class="sub">${c.sub}</div>
<div class="cty">Chowan · Perquimans · Pasquotank · Bertie · Gates · Camden · Hertford · Martin · Washington · Tyrrell · Beaufort · Pitt</div>
</body></html>`);
}

// Connect uses the calm blue-and-cream theme (early morning on the Chowan River).
{
  const f = path.join(here, 'og-connect.html');
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/#f7f3e8/g, '#aeb1cf').replace(/#10222a/g, '#141f3d').replace(/#ff6a3d/g, '#c9cbe3').replace(/#6fcf97/g, '#d4d6e8')
    .replace('background:#e3e4d9;color', 'background:linear-gradient(180deg,#a9acca 0%,#cdb0c4 70%,#dcb4b4 100%);color')
    .replace('<link href=', '<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@600&display=swap" rel="stylesheet"><link href=')
    .replace('h1{font:900 88px/.92 "Big Shoulders Display",Impact,sans-serif;text-transform:uppercase', 'h1{font:600 74px/1.08 "Instrument Sans",sans-serif;letter-spacing:-.02em;text-transform:none')
    .replace(/h1 em\{[^}]*\}/, 'h1 em{font-style:normal;color:#26437a}');
  const art = '<svg style="position:absolute;right:0;bottom:56px;filter:saturate(.85) brightness(.92)" width="600" height="260" viewBox="0 0 600 260"><circle cx="400" cy="180" r="120" fill="#f0b9a6" opacity=".4"/><path d="M362 180a38 38 0 0 1 76 0z" fill="#f0c3b0"/><rect y="180" width="600" height="80" fill="#8c93bd"/><rect y="214" width="600" height="46" fill="#6c76a6"/><g fill="#f0cbb8"><rect x="350" y="188" width="100" height="4" rx="2"/><rect x="368" y="198" width="64" height="4" rx="2"/></g><g fill="#12344c"><path d="M130 222h110q-8 14-30 15h-50q-24-1-30-15z"/><path d="M170 222l4-22h12l4 22z"/><circle cx="180" cy="194" r="7"/><path d="M188 204L262 166" stroke="#12344c" stroke-width="2" fill="none"/></g><circle cx="268" cy="240" r="3.5" fill="#e97d5a"/><g fill="#1f2a52"><path d="M500 260Q514 236 516 200L518 80h8l2 120Q530 236 546 260z"/><ellipse cx="522" cy="74" rx="32" ry="54"/><ellipse cx="496" cy="122" rx="36" ry="28"/><ellipse cx="550" cy="126" rx="34" ry="26"/></g></svg>';
  h = h.replace(/color:#46595f/g, 'color:#2d3a5c').replace('</body>', art + '</body>');
  fs.writeFileSync(f, h);
}

// Connect card: real-sunset sky (slate -> ember -> gold) with cream type.
{
  const f = path.join(here, "og-connect.html");
  let h = fs.readFileSync(f, "utf8");
  h = h.replace("linear-gradient(180deg,#a9acca 0%,#cdb0c4 70%,#dcb4b4 100%)", "linear-gradient(180deg,#3b3f50 0%,#54485c 35%,#8d3f4a 58%,#c8432a 76%,#f2a63a 100%)")
    .replace("overflow:hidden;font-family", "overflow:hidden;font-family")
    .replace(/body\{width:1200px;height:630px;([^}]*?)color:#141f3d/, "body{width:1200px;height:630px;$1color:#f6efe9")
    .replace("h1 em{font-style:normal;color:#26437a}", "h1 em{font-style:normal;color:#f6c27a}")
    .replace(/\.sub\{([^}]*)color:#2d3a5c/, ".sub{$1color:#ece6f0");
  fs.writeFileSync(f, h);
}

// Connect card, pass 2: gradient + ember river/sun colors in the art.
{
  const f = path.join(here, "og-connect.html");
  let h = fs.readFileSync(f, "utf8");
  h = h.replace("background:#aeb1cf;color", "background:linear-gradient(180deg,#3b3f50 0%,#54485c 35%,#8d3f4a 58%,#c8432a 76%,#f2a63a 100%);color")
    .split("#8c93bd").join("#c8432a").split("#6c76a6").join("#343a62").split("#f0b9a6").join("#ffd36a").split("#f0c3b0").join("#ffd36a").split("#1f2a52").join("#14161f").split("#141f3d").join("#14161f");
  h = h.replace("filter:saturate(.85) brightness(.92)", "");
  fs.writeFileSync(f, h);
}
