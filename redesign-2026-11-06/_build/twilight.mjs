// One-time re-tint: Connect "twilight" palette (lavender sky, mauve horizon, deep indigo silhouettes).
import fs from "node:fs";
const apply = (s, pairs) => { for (const [a, b] of pairs) { if (!s.includes(a)) console.log("  (not found)", a.slice(0, 60)); s = s.split(a).join(b); } return s; };

// --- template (hero scene + place cards) ---
let t = fs.readFileSync(new URL("./connect.template.html", import.meta.url), "utf8");
t = apply(t, [
  ['class="cloud" fill="#e9e6da" opacity=".7"', 'class="cloud" fill="#7f84ad" opacity=".4"'],
  ['stop-color="#e2c2a4" stop-opacity="0"/><stop offset=".55" stop-color="#e2c2a4"/><stop offset="1" stop-color="#eab978"', 'stop-color="#cdb0c4" stop-opacity="0"/><stop offset=".55" stop-color="#cdb0c4"/><stop offset="1" stop-color="#dcb4b4"'],
  ['stop-color="#f6c777" stop-opacity=".8"', 'stop-color="#f0b9a6" stop-opacity=".7"'],
  ['fill="#f6c777"/>', 'fill="#f0b9a6"/>'],
  ['stop-color="#c4aa84"/><stop offset=".45" stop-color="#7e9fb0"', 'stop-color="#b9a3bd"/><stop offset=".45" stop-color="#7d86ad"'],
  ['stop-color="#46718f"', 'stop-color="#4c5a8a"'],
  ['#86a3b3', '#8890b3'], ['#6a8da1', '#6f799f'], ['#ecc88e', '#f0cbb8'],
  ['#2c516a', '#1f2a52'], ['#12344c', '#141f3d'],
  ['#8db3c8', '#8c93bd'], ['#6f9fba', '#6c76a6'], ['#a9c6d4', '#a3a9cc'], ['#fbeedd', '#e6d0d6'], ['#f6d9b8', '#dfc3c4'],
  ['#e8f0f1', '#dcdcec'], ['#dfe9e8', '#d3d5e6'], ['#6c8794', '#6d7699'], ['#f8d08a', '#f0c3b0'], ['#fbe3b0', '#f3d0c4'], ['#1b5a8c', '#26437a'],
  ['content="#10222a"', 'content="#1b2748"'],
]);
fs.writeFileSync(new URL("./connect.template.html", import.meta.url), t);

// --- theme css ---
let c = fs.readFileSync(new URL("../connect/connect-theme.css", import.meta.url), "utf8");
c = apply(c, [
  ['--paper: #a9c0cc;      /* dusk water: the page background */', '--paper: #aeb1cf;      /* twilight lavender: the page background */'],
  ['--paper-2: #b3c8d3;    /* lighter mist */', '--paper-2: #b9bcd6;    /* lighter lavender */'],
  ['--card: #f1efe4;', '--card: #efedf3;'], ['--lift: #f3f1e7;', '--lift: #f3f1f6;'],
  ['--ink: #0f2c42;', '--ink: #141f3d;'], ['--ink-2: #26424f;', '--ink-2: #2d3a5c;'],
  ['--link: #123f66;', '--link: #1f3a78;'], ['--sea: #164a60;', '--sea: #2a3f6e;'], ['--green: #1f5f8f;', '--green: #26437a;'], ['--cta: #1f5f8f;', '--cta: #26437a;'],
  ['--mint: #bfd3dc;', '--mint: #d4d6e8;'], ['--sand: #e0d6b8;', '--sand: #dcd0df;'],
  ['--line: rgba(15, 44, 66, .24);', '--line: rgba(20, 31, 61, .24);'],
  ['linear-gradient(180deg, #a9c0cc 0%, #b3c8d3 60%, #a9c0cc 100%)', 'linear-gradient(180deg, #aeb1cf 0%, #b9bcd6 60%, #aeb1cf 100%)'],
  ['linear-gradient(180deg, #bccad2 0%, #d8c4ae 42%, #e2c2a4 70%, #eab978 100%)', 'linear-gradient(180deg, #a9acca 0%, #b4a9c6 42%, #cdb0c4 72%, #dcb4b4 100%)'],
  ['linear-gradient(180deg, #b3c8d3, #a9c0cc)', 'linear-gradient(180deg, #b9bcd6, #aeb1cf)'],
  ['.reach { background: #b3c8d3;', '.reach { background: #b9bcd6;'],
  ['#174d75', '#1b3366'], ['#9bbfd1', '#c9cbe3'], ['#8ba3b0', '#8c92b4'], ['#7f9fb2', '#8a90b4'], ['#9db5c1', '#9aa0c0'],
  ['.network { background: #0d2a3f; }', '.network { background: #141d38; }'],
  ['.masthead { background: #12344c; border-bottom: 0; }', '.masthead { background: #1b2748; border-bottom: 0; }'],
  ['footer { background: #12344c; border-top: 0; }', 'footer { background: #1b2748; border-top: 0; }'],
  ['#cfe3ec', '#d5d8ec'], ['#c3d9e4', '#cfd3ea'], ['#e9f1f4', '#eceef8'],
  ['rgba(241, 239, 228, .94)', 'rgba(239, 237, 243, .94)'], ['rgba(243, 241, 231, .6)', 'rgba(243, 241, 246, .6)'],
  ['.masthead, .network, footer { color: #f1efe4; }', '.masthead, .network, footer { color: #efedf3; }'],
]);
fs.writeFileSync(new URL("../connect/connect-theme.css", import.meta.url), c);

// --- og (connect block only) ---
let o = fs.readFileSync(new URL("./og.mjs", import.meta.url), "utf8");
const i = o.indexOf("// Connect uses the calm");
let head = o.slice(0, i), blk = o.slice(i);
blk = apply(blk, [
  ['#bccad2 0%,#e2c2a4 70%,#eab978 100%', '#a9acca 0%,#cdb0c4 70%,#dcb4b4 100%'],
  ["'#12344c'", "'#141f3d'"], ["'#9bbfd1'", "'#c9cbe3'"], ["'#d3e5ec'", "'#d4d6e8'"], ["'#e3e4d9'", "'#aeb1cf'"], ['#1b5a8c', '#26437a'],
  ['#8db3c8', '#8c93bd'], ['#6f9fba', '#6c76a6'], ['#f7c98a', '#f0b9a6'], ['#f8d08a', '#f0c3b0'], ['#f8dca8', '#f0cbb8'], ['#3a6580', '#1f2a52'],
]);
blk = blk.replace("h = h.replace('</body>'", "h = h.replace(/color:#46595f/g, 'color:#2d3a5c').replace('</body>'");
fs.writeFileSync(new URL("./og.mjs", import.meta.url), head + blk);
console.log("twilight applied");
