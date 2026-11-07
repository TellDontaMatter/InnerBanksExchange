/* IBX news wire + "Ask the Inner Banks". Plain JS, no build, nothing sent anywhere.
 * Reads wire/stories.json and wire/status.json. The ask box searches only: the wire headlines, the
 * page's own curated resources (STATIC) and the approved board posts, all already in the page.
 * No model, no guessing: if nothing matches it says so and points to 2-1-1. */
(function () {
  "use strict";
  var root = document.getElementById("wire");
  if (!root) return;

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    if (props) for (var k in props) { if (k === "text") n.textContent = props[k]; else if (k === "class") n.className = props[k]; else n.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function safe(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function when(iso) { if (!iso) return ""; var d = new Date(iso); return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  function ageDays(iso) { return iso ? (Date.now() - Date.parse(iso)) / 864e5 : 99; }

  var CATS = [["top", "Top"], ["resources", "Help & resources"], ["events", "Events"], ["youth", "Youth & schools"], ["government", "Local government"], ["jobs", "Jobs"]];
  var CAT_LABEL = { alerts: "Alert", resources: "Resources", events: "Event", youth: "Youth", government: "Government", jobs: "Jobs", sports: "Sports", crime: "Crime & courts", other: "Other local" };
  var COUNTY_LIST = ["Bertie", "Beaufort", "Camden", "Chowan", "Gates", "Hertford", "Martin", "Pasquotank", "Perquimans", "Pitt", "Tyrrell", "Washington"];
  var CHIPS = ["Where can I get food help?", "Any alerts or road closures?", "What's happening this weekend?", "How do I reach the county?", "Help finding a job", "Programs for teens"];

  /* ---- search (same idea as the board search, with a few more word groups) ---- */
  var STOP = {}; "a an the for in of to near me my and or on at is are where how do i can get find need nearby local what whats any there about this that with reach call phone talk speak finding looking want know please".split(" ").forEach(function (w) { STOP[w] = 1; });
  var SYN = [["food", "pantry", "meals", "groceries", "nutrition", "snap", "hunger"], ["assistance", "aid", "help", "benefits", "support"], ["job", "jobs", "hiring", "career", "employment", "work", "wanted"],
    ["health", "clinic", "medical", "healthcare", "doctor", "nurse", "vaccine"], ["hall", "government", "council", "clerk", "county", "commissioners", "office"], ["kid", "kids", "youth", "children", "teens", "teen", "student", "students", "school"],
    ["housing", "rent", "shelter", "rental"], ["event", "events", "festival", "market", "calendar", "weekend", "tonight", "parade"], ["alert", "alerts", "warning", "advisory", "flood", "storm", "hurricane", "outage", "boil", "emergency"],
    ["road", "roads", "bridge", "ferry", "traffic", "closure", "closed", "detour"], ["vote", "voting", "election", "ballot", "voter", "polling", "results"], ["weather", "forecast", "rain", "wind", "storm"]];
  function groups(q) {
    var ws = String(q || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w && !STOP[w]; });
    if (ws.length > 1) ws = ws.filter(function (w) { return w !== "help"; });
    return ws.map(function (w) {
      var g = [w]; SYN.forEach(function (l) { if (l.indexOf(w) >= 0) l.forEach(function (x) { if (g.indexOf(x) < 0) g.push(x); }); }); return g;
    });
  }
  function score(gs, hay) { hay = String(hay).toLowerCase(); return gs.filter(function (g) { return g.some(function (w) { return hay.indexOf(w) >= 0; }); }).length; }
  function need(n) { return n <= 2 ? n : Math.ceil(n * 0.6); }
  function countyIn(q) { var out = []; COUNTY_LIST.concat(["Edenton", "Elizabeth City", "Ahoskie", "Windsor", "Williamston", "Plymouth", "Columbia"]).forEach(function (c) { if (new RegExp("\\b" + c + "\\b", "i").test(q)) out.push(c); }); return out; }
  var TOWN2COUNTY = { Edenton: "Chowan", "Elizabeth City": "Pasquotank", Ahoskie: "Hertford", Windsor: "Bertie", Williamston: "Martin", Plymouth: "Washington", Columbia: "Tyrrell" };

  var data = { stories: [], status: null }, state = { cat: "top", county: "", all: false, shown: 10 };

  /* ---- build the section ---- */
  var alertsBox = el("div", { class: "wire-alerts", "aria-live": "polite" });
  var qIn = el("input", { type: "search", id: "wireQ", placeholder: "Ask about the Inner Banks: food help, alerts, events, county offices", "aria-label": "Ask about the Inner Banks", maxlength: "100", autocomplete: "off" });
  var askForm = el("form", { class: "wire-ask", role: "search" }, [qIn, el("button", { type: "submit", text: "Ask" })]);
  var chips = el("div", { class: "wire-chips" });
  var answer = el("div", { class: "wire-answer", hidden: "", "aria-live": "polite" });
  var tabs = el("div", { class: "wire-tools", role: "group", "aria-label": "Show headlines about" });
  var countySel = el("select", { "aria-label": "County" }, [el("option", { value: "", text: "All counties" })].concat(COUNTY_LIST.map(function (c) { return el("option", { value: c, text: c }); })));
  var allBox = el("input", { type: "checkbox", id: "wireAll" });
  var list = el("ul", { class: "wire-list" });
  var more = el("button", { class: "wire-more", type: "button", text: "Show more", hidden: "" });
  var note = el("p", { class: "wire-note" });

  root.className = "wire-sec";
  root.setAttribute("aria-labelledby", "wireHeading");
  root.appendChild(el("div", { class: "wrap" }, [
    el("h2", { id: "wireHeading", text: "Inner Banks news wire" }),
    el("p", { class: "wire-lede", text: "Local headlines from TV, papers, county offices and community groups, sorted so what matters comes first. Sports, crime and everything else stay hidden until you ask for them." }),
    alertsBox, askForm, chips, answer, tabs, list, more, note
  ]));
  CHIPS.forEach(function (c) { var b = el("button", { type: "button", class: "wire-chip", text: c }); b.addEventListener("click", function () { qIn.value = c; ask(c); }); chips.appendChild(b); });
  CATS.forEach(function (c) { var b = el("button", { type: "button", class: "wire-tab", "aria-pressed": String(c[0] === state.cat), "data-cat": c[0], text: c[1] }); b.addEventListener("click", function () { state.cat = c[0]; state.shown = 10; drawTabs(); drawList(); }); tabs.appendChild(b); });
  tabs.appendChild(countySel);
  tabs.appendChild(el("label", { class: "all" }, [allBox, "Show everything (sports, crime, other)"]));
  countySel.addEventListener("change", function () { state.county = countySel.value; state.shown = 10; drawList(); });
  allBox.addEventListener("change", function () { state.all = allBox.checked; state.shown = 10; drawList(); });
  more.addEventListener("click", function () { state.shown += 10; drawList(); });
  askForm.addEventListener("submit", function (e) { e.preventDefault(); ask(qIn.value); });

  function drawTabs() { Array.prototype.forEach.call(tabs.querySelectorAll(".wire-tab"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === state.cat)); }); }

  /* ---- alerts strip ---- */
  function drawAlerts() {
    alertsBox.replaceChildren();
    var live = data.stories.filter(function (s) { return s.category === "alerts" && !s.hidden && ageDays(s.published) <= 3; }).slice(0, 3);
    live.forEach(function (s) {
      var a = el("a", { href: safe(s.url), text: s.title, rel: "noopener noreferrer", target: "_blank" });
      alertsBox.appendChild(el("div", { class: "wire-alert", role: "alert" }, [el("b", { text: "Alert · " + (s.source || "") + " · " + when(s.published) }), a, s.summary ? el("div", { text: s.summary.slice(0, 200), class: "wire-meta" }) : null]));
    });
    var nws = data.status && data.status.sources && data.status.sources.filter(function (x) { return x.id === "nws-nc"; })[0];
    if (!live.length && nws && nws.ok) alertsBox.appendChild(el("p", { class: "wire-calm", text: "No active National Weather Service alerts for the Inner Banks counties as of " + new Date(data.status.generated).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + "." }));
  }

  /* ---- list ---- */
  function visibleStories() {
    return data.stories.filter(function (s) {
      if (ageDays(s.published) > 21) return false;
      if (!state.all && s.hidden) return false;
      if (s.category === "alerts") return false; // shown in the strip
      if (state.cat !== "top" && s.category !== state.cat) return false;
      if (state.county && s.places.indexOf(state.county) < 0 && !(s.places.length === 0 && state.county === "")) return false;
      return true;
    });
  }
  function drawList() {
    list.replaceChildren();
    var rows = visibleStories(), perSource = {};
    if (state.cat === "top" && !state.all) rows = rows.filter(function (s) { perSource[s.sourceId] = (perSource[s.sourceId] || 0) + 1; return perSource[s.sourceId] <= 3; });
    rows.slice(0, state.shown).forEach(function (s) {
      list.appendChild(el("li", null, [
        el("div", null, [el("span", { class: "cat", text: CAT_LABEL[s.category] || s.category }), el("a", { href: safe(s.url), text: s.title, rel: "noopener noreferrer", target: "_blank" })]),
        el("div", { class: "wire-meta", text: [s.source, when(s.published), s.places.length ? s.places.join(", ") : ""].filter(Boolean).join(" · ") })
      ]));
    });
    if (!rows.length) list.appendChild(el("li", { class: "wire-meta", text: state.all ? "Nothing in this view." : "Nothing in this view right now. Try another tab, another county, or Show everything." }));
    more.hidden = rows.length <= state.shown;
    var g = data.status ? new Date(data.status.generated).toLocaleDateString("en-US", { month: "long", day: "numeric" }) : "";
    note.textContent = "Headlines link to the original outlet and are not edited here. Updated " + g + ". Not an endorsement, and not a substitute for official emergency notices: for storm and safety information use weather.gov or your county emergency management.";
  }

  /* ---- ask ---- */
  function corpus() {
    var out = [];
    if (typeof STATIC !== "undefined") STATIC.forEach(function (r) {
      out.push({ kind: "resource", title: r.title, desc: r.description || "", meta: [r.county && r.county !== "Region-wide" ? r.county + " County" : "Region-wide", r.contact].filter(Boolean).join(" · "), url: r.url, county: r.county, cat: r.category, hay: [r.title, r.description, r.contact, r.county, r.category].join(" ") });
    });
    if (typeof posts !== "undefined") posts.forEach(function (p) {
      if (p.status && p.status !== "approved") return;
      out.push({ kind: "post", title: p.title, desc: p.description || "", meta: [p.county, p.contact].filter(Boolean).join(" · "), url: "", county: p.county, cat: p.category, hay: [p.title, p.description, p.county, p.category].join(" ") });
    });
    data.stories.forEach(function (s) {
      if (ageDays(s.published) > 30 || s.category === "alerts" && ageDays(s.published) > 3) return;
      out.push({ kind: "news", title: s.title, desc: "", meta: [s.source, when(s.published), s.places.join(", ")].filter(Boolean).join(" · "), url: s.url, county: s.places[0], places: s.places, cat: s.category, hidden: s.hidden, hay: s.title + " " + s.places.join(" ") + " " + s.category + " " + s.source, fresh: 14 - Math.min(14, ageDays(s.published)) });
    });
    return out;
  }
  function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    var gs = groups(q), places = countyIn(q).map(function (c) { return TOWN2COUNTY[c] || c; }), wantsHidden = /arrest|police|shooting|crime|court|sheriff|football|basketball|game|score|sports/i.test(q);
    var rows = corpus().map(function (r) {
      if (r.hidden && !wantsHidden) return null;
      var sc = score(gs, r.hay);
      if (!gs.length || sc < need(gs.length)) return null;
      var bonus = (r.kind === "resource" ? 1.5 : r.kind === "post" ? 1 : 0) + (r.fresh || 0) / 14;
      if (places.length) { var inPlace = places.some(function (p) { return r.county === p || (r.places || []).indexOf(p) >= 0; }); if (inPlace) bonus += 2; else if (r.county && r.county !== "Region-wide" && r.kind !== "news") bonus -= 1.5; }
      return { r: r, s: sc * 3 + score(gs, r.title) * 2 + bonus };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 6);
    answer.hidden = false; answer.replaceChildren();
    var alertish = gs.some(function (g) { return g.indexOf("alert") >= 0 || g.indexOf("road") >= 0 || g.indexOf("weather") >= 0; });
    var nwsOk = data.status && data.status.sources && data.status.sources.some(function (x) { return x.id === "nws-nc" && x.ok; });
    if (!rows.length && alertish && nwsOk) {
      answer.appendChild(el("h3", { text: "Answer" }));
      answer.appendChild(el("p", { text: "No active National Weather Service alerts for the Inner Banks counties as of " + new Date(data.status.generated).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + ", and no road-closure headlines in the wire." }));
      var p2 = el("p", null, ["For live road conditions use ", el("a", { href: "https://drivenc.gov/", text: "DriveNC.gov", rel: "noopener noreferrer", target: "_blank" }), "; for forecasts and warnings use ", el("a", { href: "https://www.weather.gov/", text: "weather.gov", rel: "noopener noreferrer", target: "_blank" }), "."]);
      answer.appendChild(p2);
      return;
    }
    if (!rows.length) {
      answer.appendChild(el("h3", { text: "Answer" }));
      answer.appendChild(el("p", { text: "I don't have that yet." }));
      answer.appendChild(el("p", { text: "For help finding food, housing, health care or other local services, dial 2-1-1 (free, confidential). You can also search the community board below or post a request there." }));
      var a = el("a", { href: "https://nc211.org/", text: "NC 211", rel: "noopener noreferrer", target: "_blank" }); answer.lastChild.appendChild(document.createTextNode(" "));
      answer.lastChild.appendChild(a);
      return;
    }
    var nR = rows.filter(function (x) { return x.r.kind === "resource"; }).length, nN = rows.filter(function (x) { return x.r.kind === "news"; }).length, nP = rows.filter(function (x) { return x.r.kind === "post"; }).length;
    answer.appendChild(el("h3", { text: "Found " + rows.length + ": " + [nR ? nR + " local resource" + (nR > 1 ? "s" : "") : "", nP ? nP + " neighbor post" + (nP > 1 ? "s" : "") : "", nN ? nN + " headline" + (nN > 1 ? "s" : "") : ""].filter(Boolean).join(", ") }));
    rows.forEach(function (x) {
      var r = x.r, badge = el("span", { class: "wire-badge " + r.kind, text: r.kind === "resource" ? "Local resource" : r.kind === "post" ? "Neighbor post" : "News" });
      var title = r.url ? el("a", { href: safe(r.url), text: r.title, rel: "noopener noreferrer", target: "_blank" }) : document.createTextNode(r.title);
      answer.appendChild(el("div", { class: "wire-hit" }, [el("div", { class: "t" }, [badge, title]), r.desc ? el("div", { class: "d", text: r.desc.slice(0, 260) }) : null, r.meta ? el("div", { class: "wire-meta", text: r.meta }) : null]));
    });
    answer.appendChild(el("p", { class: "wire-meta", text: "From the wire, the curated resource list and approved board posts only. Call ahead to confirm hours and details. Dial 2-1-1 if this isn't it." }));
  }

  /* ---- load ---- */
  Promise.all([fetch("wire/stories.json").then(function (r) { return r.json(); }), fetch("wire/status.json").then(function (r) { return r.json(); }).catch(function () { return null; })])
    .then(function (d) { data.stories = d[0].stories || []; data.status = d[1]; drawAlerts(); drawList(); })
    .catch(function () { list.appendChild(el("li", { class: "wire-meta", text: "The news wire is not available right now. The community board below still works." })); });
})();
