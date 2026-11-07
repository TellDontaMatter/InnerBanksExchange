// Adds two "back roads" cards (pine-lined road, sunbeams through pines) to the Connect place grid.
import fs from "node:fs";
const f = new URL("./connect.template.html", import.meta.url);
let h = fs.readFileSync(f, "utf8");
if (h.includes("Back roads")) { console.log("already added"); process.exit(0); }
const S = (inner, bg) => `<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="110" fill="${bg}"/>${inner}</svg>`;
const pine = (x, h, c = "#2f4a45") => { // simple loblolly: trunk + three boughs
  const w = h * 0.42;
  return `<g fill="${c}"><rect x="${x - 1.5}" y="${110 - h}" width="3" height="${h}"/><path d="M${x} ${110 - h} l${w / 2} ${h * 0.34} h${-w} z"/><path d="M${x} ${110 - h * 0.78} l${w * 0.62} ${h * 0.34} h${-w * 1.24} z"/><path d="M${x} ${110 - h * 0.52} l${w * 0.75} ${h * 0.36} h${-w * 1.5} z"/></g>`;
};
const road = S(`<rect y="60" width="300" height="50" fill="#6f8a7a"/><path d="M0 60h300v10H0z" fill="#8aa190" opacity=".6"/><path d="M186 60h12l102 38v12H212z" fill="#5d6384"/><path d="M190 60l66 50" stroke="#e6c46a" stroke-width="1.8"/><path d="M198 60l102 38" stroke="#efedf3" stroke-width="1.2" opacity=".9"/><g stroke="#141f3d" stroke-width="1.4" fill="none" opacity=".55"><path d="M100 60V6M90 14h20M0 12c40 10 70 6 100-6M100 6c50 8 70 24 90 52"/></g><rect x="98.5" y="8" width="3" height="56" fill="#141f3d" opacity=".75"/>${pine(40, 78)}${pine(14, 60, "#3a5650")}${pine(250, 70)}${pine(278, 56, "#3a5650")}${pine(226, 44, "#3a5650")}<g fill="#9fbf9a" opacity=".8"><path d="M0 110l6-14 4 14zM20 110l5-18 4 18zM60 110l5-12 4 12zM120 110l6-16 4 16z"/></g>`, "#cdd0e4");
const woods = S(`<rect y="70" width="300" height="40" fill="#8a8ea6"/><g fill="#2a3b3a"><rect x="30" y="0" width="7" height="86"/><rect x="62" y="0" width="5" height="82"/><rect x="104" y="0" width="8" height="90"/><rect x="236" y="0" width="6" height="84"/><rect x="268" y="0" width="8" height="88"/></g><g fill="#3d5a52" opacity=".9"><ellipse cx="34" cy="14" rx="30" ry="22"/><ellipse cx="108" cy="10" rx="34" ry="20"/><ellipse cx="240" cy="12" rx="30" ry="20"/><ellipse cx="270" cy="22" rx="28" ry="18"/></g><path d="M178 0h44l-80 110H96z" fill="#fffdf8" opacity=".38"/><path d="M200 0h16l-60 110h-14z" fill="#fffdf8" opacity=".25"/><path d="M120 110l34-40h60l40 40z" fill="#6c7096" opacity=".7"/><g fill="#9fbf9a" opacity=".85"><path d="M0 110l8-20 5 20zM16 110l6-26 6 26zM60 110l6-16 5 16z"/></g>`, "#b9c2c8");
const li = (art, small, title, text) => `        <li class="place">\n          ${art}\n          <div><small>${small}</small><h3>${title}</h3><p>${text}</p></div>\n        </li>`;
const cards = [
  li(road, "Anywhere in the counties", "Back roads", "Two-lane roads lined with tall pines, grass up to the shoulder, and a mailbox every half mile. The drive home is part of why people stay."),
  li(woods, "Pine woods", "Light through the pines", "Gravel roads, quiet woods and sunbeams coming down through the loblolly pines on a summer morning."),
].join("\n");
h = h.replace(/(<\/li>\s*)(<\/ul>\s*<div class="share-cta">)/, (m, a, b) => `${a}${cards}\n      ${b}`);
fs.writeFileSync(f, h);
console.log("roads added", (h.match(/class="place"/g) || []).length);
