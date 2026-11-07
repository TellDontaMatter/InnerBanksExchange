// One-time patch: calm scene + six place cards into connect.template.html
import fs from "node:fs";
const f = new URL("./connect.template.html", import.meta.url);
let h = fs.readFileSync(f, "utf8");
const scene = `<div class="scene" aria-hidden="true">
      <svg viewBox="0 0 1200 270" preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs>
          <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f2e6" stop-opacity="0"/><stop offset=".6" stop-color="#fbeedd"/><stop offset="1" stop-color="#f6d9b8"/></linearGradient>
          <radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f7c98a" stop-opacity=".7"/><stop offset="1" stop-color="#f7c98a" stop-opacity="0"/></radialGradient>
          <linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3d9e3"/><stop offset=".5" stop-color="#8db3c8"/><stop offset="1" stop-color="#5f93b1"/></linearGradient>
          <symbol id="cy" viewBox="0 0 100 200"><path d="M30 200Q44 182 46 150L47 70H53L54 150Q56 182 70 200Z"/><ellipse cx="50" cy="62" rx="20" ry="38"/><ellipse cx="32" cy="98" rx="24" ry="24"/><ellipse cx="68" cy="104" rx="24" ry="22"/><ellipse cx="50" cy="126" rx="30" ry="18"/></symbol>
        </defs>
        <rect width="1200" height="192" fill="url(#sk)"/>
        <circle cx="880" cy="188" r="140" fill="url(#gl)"/>
        <path d="M842 192a38 38 0 0 1 76 0z" fill="#f8d08a"/>
        <g class="cloud" fill="#fffdf8" opacity=".7"><ellipse cx="220" cy="70" rx="100" ry="9"/><ellipse cx="280" cy="84" rx="64" ry="6"/><ellipse cx="720" cy="50" rx="120" ry="8"/><ellipse cx="660" cy="64" rx="62" ry="5"/></g>
        <path d="M0 192V176c70-8 130 2 200-4s140-8 220 0 150 6 230-2 170-6 260 0 160 6 240-2 50 0 50 0v24z" fill="#9db9c8" opacity=".6"/>
        <path d="M0 192V182c90-6 150 2 240-2s170-4 270 0 190 4 290-2 260 0 400 2v14z" fill="#7fa3b8" opacity=".55"/>
        <rect y="192" width="1200" height="78" fill="url(#rv)"/>
        <g fill="#f8dca8" opacity=".85"><rect class="gt g1" x="820" y="198" width="120" height="3" rx="1.5"/><rect class="gt g2" x="838" y="207" width="84" height="3" rx="1.5"/><rect class="gt g3" x="852" y="216" width="56" height="3" rx="1.5"/><rect class="gt g4" x="864" y="225" width="32" height="3" rx="1.5"/></g>
        <g class="ripple" fill="#fffdf8" opacity=".45"><rect x="120" y="206" width="170" height="2" rx="1"/><rect x="640" y="214" width="220" height="2" rx="1"/><rect x="1010" y="212" width="150" height="2" rx="1"/><rect x="420" y="242" width="200" height="2" rx="1"/></g>
        <g class="ripple r2" fill="#fffdf8" opacity=".35"><rect x="280" y="226" width="150" height="2" rx="1"/><rect x="720" y="238" width="190" height="2" rx="1"/><rect x="40" y="248" width="200" height="2" rx="1"/></g>
        <ellipse class="mist" cx="420" cy="192" rx="300" ry="13" fill="#fffdf8" opacity=".4"/>
        <g fill="#3a6580" opacity=".9"><use href="#cy" x="30" y="52" width="110" height="220"/><use href="#cy" x="140" y="112" width="64" height="128" opacity=".75"/><use href="#cy" x="1060" y="44" width="120" height="226"/><use href="#cy" x="1000" y="124" width="56" height="112" opacity=".7"/></g>
        <ellipse cx="510" cy="232" rx="62" ry="4" fill="#12344c" opacity=".12"/>
        <g class="boat"><path d="M448 214h124q-8 15-34 16h-54q-26-1-36-16z" fill="#12344c"/><path d="M500 214l4-22h12l4 22z" fill="#12344c"/><circle cx="510" cy="186" r="7" fill="#12344c"/><path d="M501 182q9-8 18 0z" fill="#12344c"/><path d="M518 196L596 158" stroke="#12344c" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
        <path d="M596 158L604 234" stroke="#12344c" stroke-width=".9" opacity=".6" fill="none"/>
        <circle class="bobber" cx="604" cy="234" r="3.2" fill="#e97d5a"/>
        <g class="reeds l" stroke="#3a6580" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M10 270V206M24 270V192M38 270V212"/><ellipse cx="24" cy="188" rx="4" ry="11" fill="#3a6580" stroke="none"/></g>
        <g class="reeds r" stroke="#3a6580" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M1166 270V200M1180 270V186M1192 270V210"/><ellipse cx="1180" cy="182" rx="4" ry="11" fill="#3a6580" stroke="none"/></g>
      </svg>
    </div>`;
h = h.replace(/<div class="scene" aria-hidden="true">[\s\S]*?<\/svg>\s*<\/div>/, () => scene);

const card = (art, small, title, text) => `        <li class="place">\n          ${art}\n          <div><small>${small}</small><h3>${title}</h3><p>${text}</p></div>\n        </li>`;
const S = (inner, bg) => `<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="110" fill="${bg}"/>${inner}</svg>`;
const cyp = (x, s) => `<g fill="#3a6580" transform="translate(${x} 110) scale(${s}) translate(0 -110)"><path d="M-10 110Q0 98 2 80L3 40h4l1 40Q10 98 20 110z"/><ellipse cx="5" cy="34" rx="14" ry="24"/><ellipse cx="-6" cy="58" rx="16" ry="14"/><ellipse cx="16" cy="60" rx="16" ry="12"/></g>`;
const cards = [
  card(S(`<circle cx="230" cy="62" r="20" fill="#f8d08a"/><rect y="64" width="300" height="46" fill="#8db3c8"/><path d="M0 76c25-6 50 6 75 0s50 6 75 0 50 6 75 0 50 6 75 0v34H0z" fill="#6f9fba"/>${cyp(60, 1.1)}`, "#fbeedd"),
    "Edenton", "The Chowan River", "Edenton sits near where the Chowan River meets the Albemarle Sound, with bald cypress along the banks and slow, quiet water."),
  card(S(`<circle cx="70" cy="64" r="22" fill="#f8d08a"/><rect y="66" width="300" height="44" fill="#8db3c8"/><g><path d="M120 78h70q-5 10-20 10h-30q-14-1-20-10z" fill="#12344c"/><path d="M148 78l3-14h8l3 14z" fill="#12344c"/><circle cx="155" cy="58" r="5" fill="#12344c"/><path d="M160 70L220 40" stroke="#12344c" stroke-width="1.5"/><path d="M220 40L226 96" stroke="#12344c" stroke-width=".8"/></g><circle cx="226" cy="96" r="2.6" fill="#e97d5a"/><g fill="#fffdf8" opacity=".5"><rect x="30" y="92" width="90" height="2"/><rect x="170" y="100" width="100" height="2"/></g>`, "#fbeedd"),
    "On the water", "Fishing and boating", "Early mornings on the Chowan, a line in the water and a boat that barely moves. People come here for the quiet, and for the fishing and boating that go with it."),
  card(S(`<circle cx="210" cy="60" r="18" fill="#f8d08a" opacity=".9"/><rect y="62" width="300" height="48" fill="#a9c6d4"/><g><path d="M110 82h60l-8 8h-44z" fill="#12344c"/><path d="M140 80V34l-26 40z" fill="#fffdf8" stroke="#12344c" stroke-width="1.5"/><path d="M144 80V44l20 34z" fill="#fffdf8" stroke="#12344c" stroke-width="1.5"/></g><g fill="#fffdf8" opacity=".6"><rect x="20" y="88" width="110" height="2"/><rect x="170" y="96" width="110" height="2"/></g>`, "#e8f0f1"),
    "Wide open water", "The Albemarle Sound", "Wide, open water that ties the Inner Banks together, with sunrises that are worth getting up for."),
  card(S(`<rect y="62" width="300" height="48" fill="#6c8794"/><g fill="#3a6580"><path d="M36 62l4-50h4l4 50z"/><path d="M98 62l3-56h4l3 56z"/><path d="M170 62l4-44h4l4 44z"/><path d="M244 62l3-52h4l3 52z"/></g><g fill="#3a6580" opacity=".3"><path d="M36 62l4 40h4l4-40z"/><path d="M98 62l3 42h4l3-42z"/><path d="M170 62l4 34h4l4-34z"/><path d="M244 62l3 40h4l3-40z"/></g><ellipse cx="150" cy="62" rx="170" ry="9" fill="#fffdf8" opacity=".45"/>`, "#dfe9e8"),
    "Pasquotank &amp; Camden", "The Great Dismal Swamp", "A forested wetland on the North Carolina–Virginia line, with the Dismal Swamp Canal, often called the oldest continuously operating man-made canal in the country."),
  card(S(`<circle cx="70" cy="62" r="22" fill="#fbe3b0"/><rect y="62" width="300" height="48" fill="#8db3c8"/><g><path d="M170 62l-8 22M182 62v24M194 62l8 22" stroke="#12344c" stroke-width="2.4" fill="none"/><rect x="164" y="40" width="36" height="22" fill="#12344c"/><path d="M160 40l22-18 22 18z" fill="#12344c"/><rect x="178" y="12" width="8" height="10" fill="#f8d08a"/></g>`, "#f6d9b8"),
    "Edenton waterfront", "Edenton Bay lighthouse", "A replica of the Roanoke River screwpile lighthouse stands at the Edenton waterfront, a quiet place to watch the light go down over the bay."),
  card(S(`<g fill="#fffdf8" stroke="#12344c" stroke-width="2.5"><path d="M110 46h80v16a40 36 0 0 1-80 0z"/><path d="M190 52h14a10 10 0 0 1 0 20h-14" fill="none"/></g><g fill="none" stroke="#1b5a8c" stroke-width="2.5" stroke-linecap="round"><path d="M135 36c-6-8 6-12 0-20M150 36c-6-8 6-12 0-20M165 36c-6-8 6-12 0-20"/></g><rect x="100" y="94" width="100" height="5" rx="2.5" fill="#12344c"/>`, "#e8f0f1"),
    "History", "The Edenton Tea Party", "In 1774, 51 women of Edenton signed a pledge to boycott British tea, one of the earliest organized political actions by women in the colonies."),
].join("\n");
h = h.replace(/(<ul class="places">)[\s\S]*?(<\/ul>\s*<div class="share-cta">)/, (m, a, b) => `${a}\n${cards}\n      ${b}`);
h = h.replace("Cypress knees, black water, sunsets over the sound. A few of the places and stories that make this corner of North Carolina ours.", "Slow rivers, cypress shade and early mornings on the water. A few of the places and stories that make this corner of North Carolina ours.");
fs.writeFileSync(f, h);
console.log("patched", (h.match(/class="place"/g) || []).length, "cards");
