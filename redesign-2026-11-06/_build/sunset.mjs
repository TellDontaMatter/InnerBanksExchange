// Connect hero: real-sunset palette (slate cloud -> ember red -> orange -> gold, near-black treeline), from the owner's Highway 17 photo.
import fs from "node:fs";
const tf = new URL("./connect.template.html", import.meta.url);
let t = fs.readFileSync(tf, "utf8");

// deterministic treeline: pines and hardwoods along the horizon
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let d = "M0 192V182"; let x = 0;
while (x < 1200) {
  const w = 5 + rnd() * 9, h = 6 + rnd() * (rnd() > 0.82 ? 26 : 12);
  d += `L${(x + w / 2).toFixed(1)} ${(186 - h).toFixed(1)}L${(x + w).toFixed(1)} ${(184 - rnd() * 4).toFixed(1)}`;
  x += w;
}
d += "V192z";

const scene = `<div class="scene" aria-hidden="true">
      <svg viewBox="0 0 1200 270" preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs>
          <radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd36a" stop-opacity=".85"/><stop offset=".5" stop-color="#f58a2a" stop-opacity=".35"/><stop offset="1" stop-color="#f58a2a" stop-opacity="0"/></radialGradient>
          <linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9532b"/><stop offset=".35" stop-color="#9a4254"/><stop offset="1" stop-color="#343a62"/></linearGradient>
          <symbol id="cy" viewBox="0 0 100 200"><path d="M30 200Q44 182 46 150L47 70H53L54 150Q56 182 70 200Z"/><ellipse cx="50" cy="62" rx="20" ry="38"/><ellipse cx="32" cy="98" rx="24" ry="24"/><ellipse cx="68" cy="104" rx="24" ry="22"/><ellipse cx="50" cy="126" rx="30" ry="18"/></symbol>
          <g id="tl"><path d="${d}"/></g>
        </defs>
        <circle cx="300" cy="192" r="200" fill="url(#gl)"/>
        <g class="cloud"><ellipse cx="260" cy="64" rx="170" ry="9" fill="#3b3f50" opacity=".55"/><ellipse cx="320" cy="82" rx="110" ry="6" fill="#e2552a" opacity=".35"/><ellipse cx="840" cy="46" rx="190" ry="10" fill="#3b3f50" opacity=".5"/><ellipse cx="780" cy="66" rx="120" ry="6" fill="#e2552a" opacity=".3"/><ellipse cx="560" cy="108" rx="150" ry="6" fill="#c8432a" opacity=".35"/></g>
        <path d="M262 192a38 38 0 0 1 76 0z" fill="#ffd36a"/>
        <use href="#tl" fill="#14161f"/>
        <rect y="192" width="1200" height="78" fill="url(#rv)"/>
        <use href="#tl" fill="#14161f" opacity=".35" transform="translate(0 384) scale(1 -1)"/>
        <g fill="#ffc15a" opacity=".85"><rect class="gt g1" x="220" y="198" width="160" height="3" rx="1.5"/><rect class="gt g2" x="240" y="207" width="120" height="3" rx="1.5"/><rect class="gt g3" x="258" y="216" width="84" height="3" rx="1.5"/><rect class="gt g4" x="272" y="226" width="56" height="3" rx="1.5"/><rect class="gt g2" x="284" y="236" width="32" height="3" rx="1.5"/></g>
        <g class="ripple" fill="#ffd9a0" opacity=".3"><rect x="600" y="206" width="220" height="2" rx="1"/><rect x="980" y="214" width="170" height="2" rx="1"/><rect x="420" y="244" width="200" height="2" rx="1"/></g>
        <g class="ripple r2" fill="#ffd9a0" opacity=".22"><rect x="740" y="230" width="190" height="2" rx="1"/><rect x="60" y="238" width="170" height="2" rx="1"/></g>
        <ellipse class="mist" cx="700" cy="194" rx="300" ry="9" fill="#f6c27a" opacity=".22"/>
        <g fill="#14161f"><use href="#cy" x="40" y="52" width="110" height="220"/><use href="#cy" x="140" y="112" width="64" height="128" opacity=".8"/><use href="#cy" x="1060" y="44" width="120" height="226"/><use href="#cy" x="1000" y="124" width="56" height="112" opacity=".75"/></g>
        <g class="boat" fill="#14161f"><path d="M648 214h124q-8 15-34 16h-54q-26-1-36-16z"/><path d="M700 214l4-22h12l4 22z"/><circle cx="710" cy="186" r="7"/><path d="M701 182q9-8 18 0z"/><path d="M718 196L796 158" stroke="#14161f" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
        <path d="M796 158L804 234" stroke="#14161f" stroke-width=".9" opacity=".6" fill="none"/>
        <circle class="bobber" cx="804" cy="234" r="3.2" fill="#ff7a3d"/>
        <g class="reeds l" stroke="#14161f" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M10 270V206M24 270V192M38 270V212"/><ellipse cx="24" cy="188" rx="4" ry="11" fill="#14161f" stroke="none"/></g>
        <g class="reeds r" stroke="#14161f" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M1166 270V200M1180 270V186M1192 270V210"/><ellipse cx="1180" cy="182" rx="4" ry="11" fill="#14161f" stroke="none"/></g>
      </svg>
    </div>`;
t = t.replace(/<div class="scene" aria-hidden="true">[\s\S]*?<\/svg>\s*<\/div>/, () => scene);
fs.writeFileSync(tf, t);

// theme css: hero sky + cream text on it
const cf = new URL("../connect/connect-theme.css", import.meta.url);
let c = fs.readFileSync(cf, "utf8");
const marker = "/* ---- sunset hero (from the owner's Highway 17 photo) ---- */";
if (!c.includes(marker)) {
  c += `
${marker}
.hero { background: linear-gradient(180deg, #3b3f50 0%, #54485c 35%, #8d3f4a 55%, #c8432a 72%, #ea6a24 88%, #f2a63a 100%); }
.hero h1 { color: #f6efe9; }
.hero h1 em { color: #f6c27a; }
.hero .hero-sub { color: #ece6f0; }
.hero .eyebrow { color: #dcdff0; }
.hero .eyebrow::before { background: #f6c27a; }
.hero .btn { background: #f6efe9; color: #141f3d; }
.hero .btn:hover { background: #fff; }
.hero .btn.ghost { background: transparent; color: #f6efe9; box-shadow: inset 0 0 0 1.5px rgba(246, 239, 233, .75); }
.hero .btn.ghost:hover { background: rgba(246, 239, 233, .14); color: #fff; }
.hero .trust li { background: rgba(246, 239, 233, .9); color: #141f3d; box-shadow: none; }
.hero .trust li.plain { background: transparent; color: #f6efe9; box-shadow: inset 0 0 0 1px rgba(246, 239, 233, .6); }
`;
  fs.writeFileSync(cf, c);
}
console.log("sunset hero applied");
