// Test harness only (not deployed): renders the Shop page with real inventory fetched from Firestore REST,
// because headless Chrome cannot open Firestore's live listener channel.
import fs from "node:fs";
const inv = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).filter((x) => x.document).map((x) => {
  const f = x.document.fields, o = {};
  for (const k in f) { const v = f[k]; o[k] = v.stringValue ?? (v.integerValue !== undefined ? Number(v.integerValue) : v.booleanValue ?? v.timestampValue); }
  return { id: x.document.name.split("/").pop(), d: o };
});
let h = fs.readFileSync("shop/index.html", "utf8");
const stub = "<script>const __D=" + JSON.stringify(inv) + ";window.firebase={apps:[],initializeApp(){},firestore(){return{collection(){return{where(){return{onSnapshot(ok){setTimeout(()=>ok({docs:__D.map(x=>({id:x.id,data(){const d={...x.d};d.created_at={toDate:()=>new Date(x.d.created_at)};return d}}))}),50)}}}}}}}};</script>";
h = h.replace(/<script src="https:\/\/www.gstatic[^>]*><\/script>\n<script src="https:\/\/www.gstatic[^>]*><\/script>/, stub).replace("<head>", '<head><base href="/shop/">');
fs.writeFileSync("_build/shop-stub.html", h);
console.log(inv.length, "lots");
