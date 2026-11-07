// Replaces the illustrated "Only on the Inner Banks" cards with real, freely licensed photos (credited) in connect.template.html.
import fs from "node:fs";
const tf = new URL("./connect.template.html", import.meta.url);
let t = fs.readFileSync(tf, "utf8");
const meta = JSON.parse(fs.readFileSync(new URL("./photos.json", import.meta.url), "utf8"));
const by = Object.fromEntries(meta.map((m) => [m.id, m]));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const text = {
  "edenton-bay": ["Edenton", "Edenton Bay at dusk", "Sailboats at the town docks as the sky turns lavender and pink over the water."],
  "millpond": ["Gates County", "Merchants Millpond", "Bald cypress turning copper in the fall at Merchants Millpond State Park."],
  "chowan-cypress": ["Chowan River", "Cypress on the Chowan", "Bald cypress standing in the water along the Chowan River, in the Chowan Swamp Gamelands."],
  "dismal-canal": ["Great Dismal Swamp", "The Dismal Swamp Canal", "A sailboat motoring up the canal. It is part of the Intracoastal Waterway, often called the oldest continuously operating man-made canal in the country."],
  "cupola-house": ["Edenton", "Cupola House", "Built in 1758 and still standing in Edenton's historic district."],
  "courthouse": ["Edenton", "Chowan County Courthouse", "The 1767 courthouse on the Edenton green, often called one of the finest colonial courthouses in the country."],
  "st-pauls": ["Edenton", "St. Paul's Episcopal Church", "A colonial-era church in Edenton, begun in 1736. Photographed by Frances Benjamin Johnston."],
  "barker-house": ["Edenton waterfront", "The Barker House", "The home of Penelope Barker, who organized the Edenton Tea Party in 1774. Today it is the town's visitor center."],
  "teapot": ["Edenton", "The Edenton Tea Party", "In 1774, 51 women of Edenton signed a pledge to boycott British tea, one of the earliest organized political actions by women in the colonies. A teapot marks the spot."],
  "lighthouse": ["Edenton waterfront", "Roanoke River Lighthouse", "A replica of the Roanoke River screwpile lighthouse stands at the Edenton waterfront."],
  "hope": ["Bertie County", "Hope Plantation", "An 1803 Federal-style house near Windsor in Bertie County."],
  "hertford-bridge": ["Perquimans County", "Hertford's S-curve bridge", "The old steel bridge over the Perquimans River that has carried traffic through Hertford for generations."],
};
const card = (id) => {
  const m = by[id]; const [small, title, p] = text[id];
  const lic = m.lic === "Public domain" ? "Public domain" : (m.licurl ? `<a href="${esc(m.licurl)}" target="_blank" rel="noopener noreferrer">${esc(m.lic)}</a>` : esc(m.lic));
  return `        <li class="place photo">
          <img src="img/places/${id}.jpg" alt="${esc(title)}, ${esc(small)}, North Carolina" width="800" height="600" loading="lazy" decoding="async">
          <div><small>${esc(small)}</small><h3>${esc(title)}</h3><p>${esc(p)}</p>
          <p class="credit">Photo: <a href="${esc(m.page)}" target="_blank" rel="noopener noreferrer">${esc(m.artist.replace(/ from .*$/, ""))}</a> · ${lic}</p></div>
        </li>`;
};
const sec = `<section class="here-sec" id="only-here" aria-labelledby="hereHeading">
    <div class="wrap">
      <h2 id="hereHeading">Only on the Inner Banks</h2>
      <p>Cypress in still water, sailboats on the canal and the docks at dusk. Real places in the counties this board serves.</p>
      <ul class="places">
${["edenton-bay", "millpond", "chowan-cypress", "dismal-canal"].map(card).join("\n")}
      </ul>
    </div>
  </section>

  <section class="here-sec history" id="history" aria-labelledby="histHeading">
    <div class="wrap">
      <h2 id="histHeading">Historic Edenton and the counties around it</h2>
      <p>Edenton was one of North Carolina's first colonial towns, and the history is still standing. A few places worth the drive.</p>
      <ul class="places">
${["cupola-house", "courthouse", "st-pauls", "barker-house", "teapot", "lighthouse", "hope", "hertford-bridge"].map(card).join("\n")}
      </ul>
      <p class="fine">Photos are used under their Creative Commons or public-domain licenses, cropped and resized for this page. Select a name for the original on Wikimedia Commons. Know a place that should be here? <a href="#post">Pin it to the board</a>.</p>
    </div>
  </section>`;
const re = /<section class="here-sec" id="only-here"[\s\S]*?<\/section>/;
if (!re.test(t)) throw new Error("here-sec not found");
t = t.replace(re, () => sec);
fs.writeFileSync(tf, t);

const cf = new URL("../connect/connect-theme.css", import.meta.url);
let c = fs.readFileSync(cf, "utf8");
if (!c.includes(".place.photo")) {
  c += `
/* ---- real-photo place cards ---- */
.place.photo img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; background: #8d93b6; }
.place .credit { margin-top: 10px; font-size: 12.5px; line-height: 1.4; color: var(--ink-2); }
.place .credit a { color: var(--link); text-underline-offset: 2px; }
.here-sec.history { background: linear-gradient(180deg, #aeb1cf, #b9bcd6); padding-top: 12px; }
.here-sec .fine a { color: var(--link); }
`;
  fs.writeFileSync(cf, c);
}
console.log("photo sections built");
