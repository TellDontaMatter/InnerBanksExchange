// Downloads the chosen free-licensed Wikimedia Commons photos (1000px) into _build/raw and writes photos.json (credits).
import fs from "node:fs"; import { execSync } from "node:child_process";
const S = "C:/Users/bonil/AppData/Local/Temp/claude/e692fae9783e52e7/4aad84f5-aac9-427d-9467-21ef08cef482/scratchpad/img/";
const cands = JSON.parse(fs.readFileSync(S + "cands.json", "utf8")), picks = JSON.parse(fs.readFileSync(S + "picks.json", "utf8"));
const byTitle = {};
for (const o of cands) byTitle[o.t] = { title: o.t, thumb: o.thumb, page: o.page, lic: o.lic, licurl: o.licurl, artist: o.artist };
const LU = { "CC0": "https://creativecommons.org/publicdomain/zero/1.0/", "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0", "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0", "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0" };
for (const o of picks) byTitle[o.t] = { title: o.t, thumb: o.u, page: o.page, lic: o.lic, licurl: LU[o.lic] || "", artist: o.a };
const plan = [
  ["Edenton2015.jpg", "edenton-bay", "center"], ["Merchants Millpond SP NC 5581.jpg", "millpond", "center"],
  ["Chowan River Chowan Swamp Gamelands ncwetlands AM.jpg", "chowan-cypress", "center"], ["Dismal Swamp Traffic.jpg", "dismal-canal", "center"],
  ["Cupola House (1758).JPG", "cupola-house", "center"], ["Chowan County Courthouse.JPG", "courthouse", "center"],
  ["St. Paul's Church, Edenton (Chowan County, North Carolina).jpg", "st-pauls", "top"], ["Barker House, Home of Penelope Barker.JPG", "barker-house", "top"],
  ["Edenton Teapot.jpg", "teapot", "center"], ["Roanoke River Lighthouse.jpg", "lighthouse", "center"],
  ["Front of 1803 Hope Mansion.jpg", "hope", "center"], ["HertfordNC-SBridge.JPG", "hertford-bridge", "center"],
];
const out = [];
for (const [t, id, focus] of plan) {
  const m = byTitle[t]; if (!m) { console.log("MISSING", t); continue; }
  const url = m.thumb.replace(/\/\d+px-/, "/960px-"); const f = `_build/raw/${id}.jpg`;
  if (!fs.existsSync(f) || fs.statSync(f).size < 5000) { execSync(`curl -s -A "ibx-research/1.0" -o ${f} "${url}"`); await new Promise((r) => setTimeout(r, 2600)); }
  out.push({ id, focus, ...m, bytes: fs.statSync(f).size });
}
fs.writeFileSync("_build/photos.json", JSON.stringify(out, null, 1));
console.log(out.map((o) => `${o.id} ${o.bytes} ${o.lic} | ${o.artist.slice(0, 30)}`).join("\n"));
