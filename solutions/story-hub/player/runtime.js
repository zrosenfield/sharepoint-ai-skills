/* Story Hub runtime: builds the story for one customer from the hub's lists, then hands it to the 3D player.
   Storylines and Scenes come from marketing; Customers and Customer Changes come from sellers.
   With list access the page reads the lists live; without it (a customer link) it uses the copy baked into the page. */
window.__sbRuntime = function () {
  "use strict";
  var HUB = __HUB__;
  var SNAP = __SNAP__;
  var SK = __SKINS__, ALIASES = __ALIASES__, HEROES = __HEROES__, SCREENS = __SCREENS__, TYPES = __TYPES__; window.SB_SCREENS = SCREENS;
  /* full-quality landing images: SharePoint's page host rewrites each static <img> in #sb-heroes to an address the page may load (or inlines it); use those elements */
  var HEROEL = {};
  try { Array.prototype.forEach.call(document.querySelectorAll('#sb-heroes img[data-hero]'), function (im) { var k = im.getAttribute('data-hero'), s = im.getAttribute('src') || '';
    if (/^data:image\/(jpe?g|png|webp)/i.test(s) && s.length > 2000) HEROES[k] = s;
    else if (s && s !== im.getAttribute('data-orig') && !/^data:image\/(gif|svg)/i.test(s)) { HEROEL[k] = im; HEROES[k] = 'el:' + k; } }); } catch (eH) { }
  var CFG = {};
  try { CFG = JSON.parse((document.getElementById("sb-config") || {}).textContent || "{}"); } catch (e) {}
  function nk(x) { return String(x == null ? "" : x).replace(/_x([0-9a-fA-F]{4})_/g, function (s, c) { return String.fromCharCode(parseInt(c, 16)); }).replace(/[^A-Za-z0-9]/g, "").toLowerCase(); }
  function val(v) { if (v == null) return ""; if (Array.isArray(v)) return v.map(val).join(", "); if (typeof v === "object") return val(v.Value != null ? v.Value : (v.LookupValue != null ? v.LookupValue : (v.Label || ""))); return String(v); }
  function norm(o) { var r = {}; Object.keys(o || {}).forEach(function (k) { r[nk(k)] = val(o[k]).trim(); }); return r; }
  function yes(v) { return /^(1|true|yes)$/i.test(String(v || "").trim()); }
  function live(key) {
    try {
      var R = window.__LD_RESULTS__ || {}, r = R[key];
      if (!r || r.format !== "rows" || r.content == null) return null;
      var p = typeof r.content === "string" ? JSON.parse(r.content) : r.content, h = p.headers || [];
      return (p.rows || []).map(function (a) { var o = {}; for (var i = 0; i < h.length; i++) o[h[i]] = a[i]; return norm(o); });
    } catch (e) { return null; }
  }
  var L = {}, SRC = {};
  ["storylines", "scenes", "customers", "changes", "looks", "packs"].forEach(function (k) {
    var l = HUB.lists[k] ? live(HUB.lists[k].key) : null;
    SRC[k] = l ? "live" : "saved";
    L[k] = l || (SNAP[k] || []).map(norm);
  });
  window.SB_SOURCE = SRC;
  var STORYLINES = L.storylines, SCENES = L.scenes, LOOKS = L.looks, PACKS = L.packs;
  var CUSTS = L.customers.filter(function (c) { return c.slug; }).map(function (c) { c.title = String(c.title || "").replace(/\s+\u00b7\s+.*$/, ""); return c; }), CHANGES = L.changes;
  function eq(a, b) { return nk(a) === nk(b) && nk(a) !== ""; }
  function bySlug(s) { for (var i = 0; i < CUSTS.length; i++) if (eq(CUSTS[i].slug, s)) return CUSTS[i]; return null; }
  function storyline(s) { for (var i = 0; i < STORYLINES.length; i++) if (eq(STORYLINES[i].slug, s) || eq(STORYLINES[i].title, s)) return STORYLINES[i]; return null; }
  function official() { for (var i = 0; i < STORYLINES.length; i++) if (/official/i.test(STORYLINES[i].status)) return STORYLINES[i]; return STORYLINES[0] || {}; }

  /* ---------- who is this for ---------- */
  var HRAW = String(location.hash || "").replace(/^#/, ""), HP = /^d=/.test(HRAW) ? [""] : decodeURIComponent(HRAW).split("/"), hs = HP[0];
  var EDIT = HP.slice(1).indexOf("edit") >= 0;
  function b64(s) { var b = s.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; return decodeURIComponent(escape(atob(b))); }
  function fromLink() {
    var m = /^#?d=([^\/]+)/.exec(String(location.hash || "")); if (!m) return null;
    try {
      var raw = m[1], t = decodeURIComponent(raw); if (!/^\s*\{/.test(t)) t = b64(raw);
      var j = JSON.parse(t), str = function (x) { return x == null ? "" : String(x).trim(); };
      var c = { title: str(j.n), shortname: str(j.s) || str(j.n), slug: "", industry: str(j.i), department: str(j.d), priority: str(j.p), pain: str(j.h),
        goal: str(j.g), hookline: str(j.o), closeline: str(j.c), brandcolor: str(j.b), accentcolor: str(j.a), logo: str(j.m), storystyle: str(j.y), storyline: str(j.t), storyfile: str(j.f), worldsettings: str(j.w), __changes: [] };
      (Array.isArray(j.x) ? j.x : []).forEach(function (x) { if (Array.isArray(x)) c.__changes.push({ scenekey: str(x[0]), change: str(x[1]), heading: str(x[2]), body: str(x[3]), narration: str(x[4]), stat1value: str(x[5]), stat1label: str(x[6]), scenetype: str(x[7]), kicker: str(x[8]), visual: str(x[9]) }); });
      if (!c.title) return null;
      if (!/^\s*<svg[\s>]/i.test(c.logo)) c.logo = "";
      return c;
    } catch (e) { return null; }
  }
  function badge(c) {
    var b = /^#[0-9a-f]{6}$/i.test(c.brandcolor) ? c.brandcolor : "#0078D4", a = /^#[0-9a-f]{6}$/i.test(c.accentcolor) ? c.accentcolor : "#FFFFFF";
    var nm = String(c.shortname || c.title).replace(/[<>&"]/g, ""), ini = nm.split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
    var w = Math.round(62 + nm.length * 13.5);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' 48" height="48"><rect x="2" y="2" width="44" height="44" rx="12" fill="' + b + '"/><text x="24" y="31" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="18" font-weight="700" fill="' + a + '">' + ini + '</text><text x="54" y="31" font-family="Segoe UI,Arial,sans-serif" font-size="22" font-weight="700" fill="currentColor">' + nm + "</text></svg>";
  }
  var LINKED = fromLink();
  if (LINKED) EDIT = false;
  var SLQ = /^~/.test(hs) ? hs.slice(1) : "";
  var cust = LINKED || (SLQ ? null : bySlug(hs) || bySlug(CFG.slug) || (EDIT ? CUSTS[0] : null));
  var GENERIC = !cust;
  var SL = (cust && storyline(cust.storyline)) || storyline(SLQ) || storyline(CFG.storyline) || official();
  var DEF = {};
  String(SL.defaults || "").split(/\r?\n/).forEach(function (ln) { var m = /^\s*([\w-]+)\s*:\s*(.*)$/.exec(ln); if (m) DEF[nk(m[1])] = m[2].trim(); });
  var GEN = SL.genericname || "your organization";
  if (GENERIC) cust = { title: GEN, shortname: GEN, slug: "", industry: "", department: "", hookline: "", closeline: "" };
  if (!GENERIC && !/^\s*<svg[\s>]/i.test(cust.logo || "")) cust.logo = badge(cust);
  var short = cust.shortname || cust.title;
  function pack(t) { t = nk(t); var any = null; for (var i = 0; i < PACKS.length; i++) if (nk(PACKS[i].title) === t && t) { var s0 = PACKS[i].storyline; if (s0 && (eq(s0, SL.slug) || eq(s0, SL.title))) return PACKS[i]; if (!s0 && !any) any = PACKS[i]; } return any || {}; }
  var ind = pack(cust.industry), dep = pack(cust.department); window.SB_PACKWS = [ind.worldsettings, dep.worldsettings].filter(Boolean).join("\n");
  function phrases(p) { var o = {}; String(p.phrases || "").split(/\r?\n/).forEach(function (ln) { var m = /^\s*([\w-]+)\s*:\s*(.*)$/.exec(ln); if (m) o[nk(m[1])] = m[2].trim(); }); return o; }
  var depP = phrases(dep), indP = phrases(ind);

  /* ---------- the scenes: marketing's storyline, then this customer's changes ---------- */
  var TYPEK = {}; TYPES.forEach(function (t) { TYPEK[nk(t.name)] = t; TYPEK[nk(t.key)] = t; });
  function typeOf(x) { return TYPEK[nk(x)] || null; }
  var rows = SCENES.filter(function (r) { return eq(r.storyline, SL.slug) || eq(r.storyline, SL.title); })
    .sort(function (a, b) { return (parseFloat(a.sceneorder) || 0) - (parseFloat(b.sceneorder) || 0); })
    .map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; }); return o; });
  function slOk(c) { return !c.storyline || eq(c.storyline, SL.slug) || eq(c.storyline, SL.title); }
  var INDCH = GENERIC ? [] : CHANGES.filter(function (c) { var m = /^\s*industry\s*:\s*(.+)$/i.exec(c.customer || ""); return m && eq(m[1], cust.industry) && slOk(c); });
  var MINE = LINKED ? LINKED.__changes : CHANGES.filter(function (c) { return eq(c.customer, cust.slug) && slOk(c); });
  var ALLCH = INDCH.filter(function (c) { return !LINKED || !LINKED.__changes.some(function (x) { return eq(x.scenekey, c.scenekey); }); }).concat(MINE);
  var FIELDS = ["kicker", "heading", "body", "narration", "stat1value", "stat1label", "stat2value", "stat2label", "source", "visual"];
  ALLCH.forEach(function (c) {
    var ix = -1; rows.forEach(function (r, i) { if (eq(r.scenekey, c.scenekey)) ix = i; });
    var act = nk(c.change);
    if (act === "hide" || act === "hidescene") { if (ix >= 0 && (yes(rows[ix].optional) || EDIT || LINKED)) rows.splice(ix, 1); return; }
    if (act === "addafter" || act === "addsceneafter" || act === "add") {
      var nr = { scenekey: "c-" + nk(c.heading).slice(0, 12), scenetype: c.scenetype || "Big numbers", kicker: c.kicker || "", heading: c.heading || "", body: c.body || "", narration: c.narration || "", stat1value: c.stat1value || "", stat1label: c.stat1label || "", visual: c.visual || "", screen: "None", added: true };
      rows.splice(ix >= 0 ? ix + 1 : rows.length - 1, 0, nr); return;
    }
    if (ix < 0) return;
    FIELDS.forEach(function (f) { if (c[f]) { rows[ix][f] = c[f]; rows[ix].changed = true; } });
  });
  window.SB_CHANGES = MINE;

  /* ---------- words: {{tokens}} from the customer, their audience packs and the storyline defaults ---------- */
  var CF = { hook: "hookline", close: "closeline", customer: "title", short: "shortname" };
  function punct(x, q) { x = String(x || "").trim(); return !x || /[.?!\u2026]["\u201d']?$/.test(x) ? x : x + (q && /^(what|how|why|who|when|where|could|can|is|are|do|does|imagine if)\b/i.test(x) ? "?" : "."); }
  var special = {};
  function tok(name) {
    var k = nk(name);
    if (special[k] != null) return special[k];
    if (k === "short") return short;
    var cv = cust[CF[name] || k] || cust[k];
    if (cv && k !== "logo") return cv;
    return dep[k] || ind[k] || depP[k] || indP[k] || DEF[k] || "";
  }
  function sub(s) {
    s = String(s == null ? "" : s);
    for (var n = 0; n < 3 && /\{\{\s*\w+\s*\}\}/.test(s); n++) s = s.replace(/\{\{\s*(\w+)\s*\}\}/g, function (m, k) { var v = tok(k); return /^(hook|close|priority|pain|goal)$/i.test(k) ? punct(v, /hook/i.test(k)) : v; });
    if (GENERIC) s = s.replace(new RegExp(GEN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "'s", "gi"), "your").replace(/^\s*\u00b7\s*$/, "").replace(/At your, /g, "At your organization, ");
    return s.replace(/s's\b/g, "s'").replace(/[ \t]{2,}/g, " ").replace(/\s+([.,])/g, "$1").trim();
  }
  /* visual lines: "key: value" settings and "a | b | c" rows, one per line */
  function lines(v) { return String(v || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function parseVis(t, v, st) {
    var d = {}, kv = {}, rowsV = [];
    lines(v).forEach(function (ln) { var m = /^(alert|axis|prompt|step|in|out|center|page|min|max)\s*:\s*(.*)$/i.exec(ln); if (m) { var k = m[1].toLowerCase(); (kv[k] = kv[k] || []).push(sub(m[2])); } else rowsV.push(ln.split("|").map(function (x) { return sub(x.trim()); })); });
    var one = function (k) { return (kv[k] || [])[0]; };
    switch (t) {
      case "hook": d.bigNumbers = rowsV.slice(0, 3).map(function (r) { return { v: r[0], l: r[1] || "" }; }); break;
      case "tension": if (rowsV.length) d.fileNames = rowsV.map(function (r) { return r[0]; }); if (one("alert") != null) d.alert = one("alert"); break;
      case "enrich": if (rowsV.length) d.functions = rowsV.map(function (r) { return { name: r[0], before: 0, after: 0 }; }); break;
      case "lift":
        if (rowsV.length) d.functions = rowsV.map(function (r) { return { name: r[0], before: parseFloat(r[1]) || 0, after: parseFloat(r[2]) || 0 }; });
        if (one("axis") != null) d.axis = one("axis");
        if (d.functions) {
          var vs = []; d.functions.forEach(function (f) { vs.push(f.before, f.after); });
          var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
          if (!(lo >= 50 && hi <= 100)) { var mx = hi <= 0 ? 1 : hi * 1.08, p = Math.pow(10, Math.floor(Math.log(mx) / Math.LN10)), top = Math.ceil(mx / p) * p; d.min = 0; d.max = top; d.ticks = [top / 3, top * 2 / 3, top].map(function (x) { return Math.round(x * 10) / 10; }); }
          if (one("min") != null) d.min = parseFloat(one("min")); if (one("max") != null) d.max = parseFloat(one("max"));
          var best = null; d.functions.forEach(function (f) { if (!best || f.after - f.before > best.after - best.before) best = f; });
          if (best) { d.topFn = best.name; d.topLift = Math.round((best.after - best.before) * 10) / 10; }
        }
        break;
      case "everyday": d.everyday = { prompt: one("prompt") || "", outputs: rowsV.slice(0, 3).map(function (r) { return r[0]; }) }; break;
      case "automate":
        d.automate = { gates: (kv.step || []).slice(0, 4) };
        rowsV.slice(0, 2).forEach(function (r, i) { var b = parseFloat(r[1]) || 1, a = parseFloat(r[2]) || 0, o = { label: r[0], beforeLabel: r[3] || r[1] || "", afterLabel: r[4] || r[2] || "" };
          if (i === 0) { o.beforeDays = b; o.afterDays = a; d.automate.rfp = o; } else { o.beforeWeeks = b / 168; o.afterHours = a; d.automate.earnings = o; } });
        break;
      case "knowledge": d.knowledge = { sources: kv["in"] || [], outputs: kv.out || [], center: one("center") || "", pages: kv.page || ["Overview", "Decisions", "Timeline", "Risks", "People", "FAQ"] }; break;
      case "agents": var c0 = (one("center") || "").split("|"); d.agents = { hub: c0[0].trim() + (c0[1] ? "<small>" + c0[1].trim() + "</small>" : ""), nodes: rowsV.map(function (r) { return r[0] + (r[1] ? "<small>" + r[1] + "</small>" : ""); }) }; break;
      case "trust": d.trust = rowsV.map(function (r) { return r[0]; }); break;
      case "roi": d.roi = { stages: rowsV.slice(0, 3).map(function (r) { return { name: r[0], note: r[1] || "" }; }) }; break;
      case "doors": st.doors = rowsV.slice(0, 4).map(function (r) { return { label: r[0], url: r[1] || "", color: r[2] || "" }; }); break;
    }
    return d;
  }
  var SCR = { "none": "", "documentlibrary": "library", "assistantchat": "chat", "recoveryconsole": "govagent", "recoverypreview": "rewind", "copilotinalibrary": "library", "copilotchat": "chat", "approval": "approval", "knowledgebase": "kb", "livepage": "page", "image": "image", "governanceagentrewind": "rewind", "governanceagent": "govagent" };
  var PALC = ["#7C8CFF", "#FFB900", "#00A2AE", "#0194EC", "#AA59F8", "#FA686B"];
  var D = { fnColors: ["#0194EC", "#00B4BE", "#B068FA", "#FA686B", "#FFBE28", "#5AD6A0"] }, steps = [];
  /* the first before-and-after scene feeds the shared data (sorted columns, the page, the focus line) */
  var firstLift = null;
  rows.forEach(function (r) { var t = typeOf(r.scenetype); if (t && t.key === "lift" && !firstLift) firstLift = parseVis("lift", r.visual, {}); });
  if (firstLift) { D.functions = firstLift.functions; D.topFn = firstLift.topFn; D.topLift = firstLift.topLift; }
  var focus = [dep.focusfunction, ind.focusfunction, depP.focus, indP.focus].filter(function (x) { return x && x !== "None"; })[0] || "", f = null, fi = -1;
  (D.functions || []).forEach(function (x, i) { if (nk(x.name) === nk(focus)) { f = x; fi = i; } });
  var lift = f ? Math.round((f.after - f.before) * 10) / 10 : null;
  special.focusfn = focus;
  special.focusliftsigned = lift != null ? (lift >= 0 ? "+" : "") + lift : (D.topLift != null ? "+" + D.topLift : "");
  special.focuslabel = f ? focus + " answers" : (D.topFn ? D.topFn + ", the biggest lift" : "");
  special.liftline = f ? focus + " answers improved by " + lift + " points." : "";
  rows.forEach(function (r, i) {
    var t = typeOf(r.scenetype) || TYPES[0], st = { key: t.key, kicker: sub(r.kicker), heading: sub(r.heading), color: /^#[0-9a-f]{6}$/i.test(r.accent || "") ? r.accent : PALC[i % PALC.length],
      body: String(sub(r.body)).split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean), stats: [], links: [], source: sub(r.source), doors: [], voice: sub(r.narration), sceneKey: r.scenekey, fileCaption: sub(r.filecaption || ""), camera: r.camera || "", beat: r.beat || "" };
    [1, 2].forEach(function (n) { var v = sub(r["stat" + n + "value"]), l = sub(r["stat" + n + "label"]); if (v) st.stats.push({ v: v, l: l }); });
    if (r.linkurl) st.links.push({ text: sub(r.linktext) || r.linkurl, url: r.linkurl });
    var scr = SCR[nk(r.screen || "none")]; st.screen = scr == null ? "" : scr;
    if (st.screen === "image") { var si = String(r.screenimage || "").trim(), am = /^asset:\s*(.+)$/i.exec(si); st.screenImage = am ? (SCREENS[am[1].trim()] || "") : (/^(https?:|data:image\/)/i.test(si) ? si : ""); if (!st.screenImage) st.screen = ""; }
    st.data = parseVis(t.key, r.visual, st);
    if (t.key === "tension") { var mf = String(ind.messyfiles || "").split("|").map(function (x) { return x.trim(); }).filter(Boolean); if (mf.length) st.data.fileNames = mf; }
    steps.push(st);
  });
  var tables = [];
  steps.forEach(function (st) { var fx = st.data && st.key === "lift" && st.data.functions; if (fx) tables.push({ caption: st.data.axis || st.heading, headers: ["", "Before", "After", "Change"], rows: fx.map(function (q) { var dd = Math.round((q.after - q.before) * 10) / 10; return [q.name, String(q.before), String(q.after), (dd >= 0 ? "+" : "") + dd]; }) }); });
  var S = {
    hero: { kicker: GENERIC ? (SL.product || "") : short + " \u00d7 " + (SL.sellername || "Story Hub demo"), title: [sub(SL.headlineline1), sub(SL.headlineline2)], lede: sub(SL.lede), voice: GENERIC ? sub(SL.openingnarration) : (sub(SL.headlineline1) + " " + sub(SL.headlineline2) + " " + sub(SL.lede).replace(/Scroll at your own pace[^.]*\./i, "")).replace(/\s+/g, " ").trim(),
      play: "Play the story", skip: "Skip the story", introHeading: SL.introvideourl ? "New here? See it in action first." : "", shot: { alt: (SL.product || "") + " in a document library", caption: "Fictional document-library example" } },
    figAlt: sub(SL.summary), steps: steps, data: D, voice: {}, tables: tables, startHere: { more: [] },
    notes: { heading: "Sources and notes", itemsHtml: lines(SL.sources).concat(GENERIC ? [] : lines(cust.sources).map(function (x) { return "<b>About " + strip2(short) + ":</b> " + x; })).concat(MINE.filter(function (c) { return c.reason; }).map(function (c) { return "<b>" + strip2(short) + " version, " + strip2(c.scenekey) + ":</b> " + c.reason; })) },
    intro: { title: SL.introvideotitle || "", url: SL.introvideourl || "" },
    player: { stepSeconds: 4, labels: { play: "Play", pause: "Pause", slower: "Slower", faster: "Faster" } },
    links: { base: HUB.site + "/SitePages/" }, nav: []
  };

  /* ---------- the look: eight built in, plus marketing's own (Looks list) ---------- */
  var SKN = {};
  function reg(s) { SKN[s.key] = s; SKN[nk(s.key)] = s; SKN[nk(s.name)] = s; }
  SK.forEach(reg);
  Object.keys(ALIASES).forEach(function (a) { SKN[nk(a)] = SKN[ALIASES[a]]; });
  function skinOf(x) { x = String(x || "").trim(); return x ? (SKN[x.toLowerCase()] || SKN[nk(x)] || null) : null; }
  function hx(c) { return /^#[0-9a-f]{6}$/i.test(String(c || "").trim()) ? String(c).trim() : ""; }
  var FONTS = { "serif": 'Georgia,"Times New Roman",serif', "condensed": '"Bahnschrift","Segoe UI Variable Display","Arial Narrow",sans-serif', "rounded": '"Segoe UI Variable Display","Nunito","Segoe UI",sans-serif', "mono": '"Cascadia Code",Consolas,monospace' };
  var LOOKCSS = "", CITYOF = { "nightcity": "night", "night": "night", "architectsmodel": "model", "model": "model", "poster": "poster" };
  function cityOf(v) { return CITYOF[nk(v)] || ""; }
  function boolOf(v, d) { v = nk(v); return v === "" ? d : !/^(0|no|false|off)$/.test(v); }
  function lookType(r) { var t = nk(r.looktype); return /shared/.test(t) ? "shared" : /full/.test(t) ? "full" : "variation"; }
  /* a style block the list owns: replace the built-in one with the same key, or add it */
  function styleBlock(attr, key, css) {
    var el = null; Array.prototype.forEach.call(document.querySelectorAll("style[" + attr + "]"), function (x) { if (x.getAttribute(attr) === key) el = x; });
    if (!el) { el = document.createElement("style"); el.setAttribute(attr, key); el.media = "not all"; (document.head || document.documentElement).appendChild(el); }
    el.textContent = css;
  }
  /* colour, font and building overrides any list look may carry (variations always; full looks optionally) */
  function overrides(th, r, key) {
    var a1 = hx(r.accent1), a2 = hx(r.accent2) || a1, a3 = hx(r.accent3) || a2, a4 = hx(r.accent4) || a3, bg = hx(r.background);
    if (bg) { th.bg = th.bg || {}; th.bg.base = bg; if (th.fog) th.fog.c = bg; }
    if (th.bg && th.bg.orbs) [a1, a2, a3, a4].forEach(function (c, i) { if (c && th.bg.orbs[i + 1]) th.bg.orbs[i + 1][0] = c; });
    if (th.colors && a1) { th.colors.blue = a1; th.colors.violet = a2; th.colors.teal = a3; th.colors.gold = a4; th.colors.peri = a2; }
    if (a1) th.fnColors = [a1, a2, a3, a4, a1, a2];
    var B = "body.lk-" + key, fnt = FONTS[nk(r.headingfont)] || "";
    LOOKCSS += (bg ? B + "{background:" + bg + "!important}" + B + " #stage{background:" + bg + "}" : "") +
      (a1 ? B + " .kicker," + B + " #cap .kicker{color:" + a1 + "!important}" + B + " #cap .grad{background:linear-gradient(90deg," + a1 + "," + a2 + ")!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important}" +
        B + " .btn.primary{background:" + a1 + "!important;border-color:" + a1 + "!important;color:#fff!important}" + B + " #segs .seg.on i," + B + " #segs .seg.done i{background:" + a1 + "!important}" : "") +
      (fnt ? B + " #cap h1," + B + " #cap h2," + B + " .title{font-family:" + fnt + "!important}" : "");
    return { a1: a1, a2: a2, bg: bg, any: !!(a1 || bg || fnt) };
  }
  /* 1. shared styles rows replace the shared style sheets (keys pre and sig, or new ones) */
  var SHARED = { presentation: "pre", pre: "pre", signature: "sig", sig: "sig" };
  LOOKS.forEach(function (r) { if (lookType(r) !== "shared" || !r.styles) return; var k = nk(r.key || r.title) || "pre"; SHARED[k] = k; SHARED[nk(r.title)] = k; styleBlock("data-base", k, r.styles); });
  /* 2. full looks: the whole look lives in the row (settings JSON + styles); they replace the built-in look with the same key */
  var LISTFULL = [];
  LOOKS.forEach(function (r, ri) {
    if (lookType(r) !== "full") return;
    var key = nk(r.key || r.title); if (!key) return;
    var old = null; for (var i = 0; i < SK.length; i++) if (SK[i].key === key) old = SK[i];
    var th = null; try { th = r.themesettings ? JSON.parse(r.themesettings) : null; } catch (e) { th = null; }
    if (!th || typeof th !== "object") th = JSON.parse(JSON.stringify((old || SK[0]).theme));
    var sw = String(r.swatch || "").split(/[,\s]+/).map(hx).filter(Boolean);
    var s = { key: key, name: r.title || (old && old.name) || key, note: r.menunote || (old && old.note) || "", scheme: /light/i.test(r.scheme) ? "light" : /dark/i.test(r.scheme) ? "dark" : ((old && old.scheme) || "dark"),
      base: SHARED[nk(r.sharedstyles)] || (old && old.base) || "pre", theme: th, swatch: sw.length >= 3 ? sw.slice(0, 3) : (old ? old.swatch : ["#0B0F1E", "#35B6FF", "#B880FF"]),
      city: cityOf(r.citystyle) || (old && old.city) || "", building: hx(r.buildingcolor), order: num0(r.sortorder, 100 + ri), hidden: boolOf(r.hidefrommenu, false), listed: true };
    if (r.styles != null && r.styles !== "") styleBlock("data-skin", key, r.styles);
    var ov = overrides(s.theme, r, key); if (ov.any) { s.parent = key; s.custom = true; s.tint = ov.a1; s.key = key; }
    if (old) SK[SK.indexOf(old)] = s; else SK.push(s);
    reg(s); LISTFULL.push(s);
  });
  function num0(v, d) { var x = parseFloat(v); return isFinite(x) ? x : d; }
  /* 3. variations: a base look plus colours, font, city style and building colour */
  LOOKS.forEach(function (r, ri) {
    if (lookType(r) !== "variation") return;
    var base = skinOf(r.baselook) || SK[0], key = "x-" + (nk(r.key || r.title) || "look");
    if (!hx(r.accent1) && !hx(r.background) && !hx(r.buildingcolor) && !cityOf(r.citystyle)) return;
    var th = JSON.parse(JSON.stringify(base.theme)), ov = overrides(th, r, key);
    reg({ key: key, name: r.title || "Custom look", note: r.menunote || ("Custom look on " + base.name), scheme: base.scheme, base: base.base, parent: base.parent || base.key, theme: th,
      swatch: [ov.bg || base.swatch[0], ov.a1 || base.swatch[1], ov.a2 || base.swatch[2]], custom: true,
      city: cityOf(r.citystyle) || base.city || "", building: hx(r.buildingcolor) || base.building || "", tint: ov.a1, order: num0(r.sortorder, 500 + ri), hidden: boolOf(r.hidefrommenu, false), listed: true });
  });
  /* the menu: when the list holds full looks it is the source of truth (built-ins it leaves out stay reachable for old links) */
  var ALL = []; Object.keys(SKN).forEach(function (k) { var s = SKN[k]; if (s && ALL.indexOf(s) < 0 && (LISTFULL.length ? s.listed : true) && !s.hidden) ALL.push(s); });
  window.SB_LOOKS = ALL;
  ALL.sort(function (a, b) { var oa = a.order != null ? a.order : SK.indexOf(a) * 10, ob = b.order != null ? b.order : SK.indexOf(b) * 10; return oa - ob; });
  var hskin = null; HP.slice(1).forEach(function (x) { if (x !== "edit" && skinOf(x)) hskin = skinOf(x); });
  if (!hskin) { var ql = /[?&]look=([\w-]+)/.exec(location.search || ""); if (ql) hskin = skinOf(ql[1]); }
  var skin = hskin || skinOf(cust.storystyle) || skinOf(CFG.skin) || skinOf(SL.defaultlook) || SK[0];
  function applySkin(s) {
    var pk = s.parent || s.key;
    Array.prototype.forEach.call(document.querySelectorAll("style[data-skin]"), function (x) { x.media = x.getAttribute("data-skin") === pk ? "all" : "not all"; });
    Array.prototype.forEach.call(document.querySelectorAll("style[data-base]"), function (x) { x.media = x.getAttribute("data-base") === s.base ? "all" : "not all"; });
    var m = document.querySelector('meta[name="color-scheme"]'); if (m) m.setAttribute("content", s.scheme);
  }
  function bodyCls(base, s) { return String(base || "").replace(/\b(t|lk)-[\w-]+/g, "").replace(/\bpi-\w+/g, "").trim() + " t-" + (s.parent || s.key) + (s.custom ? " lk-" + s.key : "") + (/storyhub/i.test(nk(SL.producticon || "")) ? " pi-storyhub" : " pi-none"); }
  if (!window.__sbTheme0) window.__sbTheme0 = window.THEME || {};
  function themeFor(s) { var T0 = window.__sbTheme0, T = {}; Object.keys(T0).forEach(function (k) { T[k] = T0[k]; }); Object.keys(s.theme).forEach(function (k) { T[k] = JSON.parse(JSON.stringify(s.theme[k])); }); return T; }
  function tint(T) { if (T.id === "signature-3d" && T.bg && T.bg.orbs && !skin.custom) { var bb = hx(cust.brandcolor) || "#0194EC", aa = hx(cust.accentcolor) || "#8C9AFF"; if (T.bg.orbs[1]) T.bg.orbs[1][0] = bb; if (T.bg.orbs[3]) T.bg.orbs[3][0] = aa; } }
  function custTheme(T) {
    T.brand = SL.product || ""; T.disclaimer = SL.disclaimer || ""; T.screensNote = SL.notes || "";
    var logo = GENERIC ? "" : window.SB_LOGO_HTML(cust.logo);
    T.cust = GENERIC ? {} : { name: cust.title, logo: logo, heroLogo: logo, badge: "", hello: "Hello, " + short + "." };
    if (fi >= 0 && !skin.custom) T.fnColors = (D.fnColors || []).map(function (c, i) { return i === fi ? (hx(cust.accentcolor) || "#8C9AFF") : "#55608F"; });
    T.self = selfUrl();
  }
  if (LOOKCSS) { var lk = document.createElement("style"); lk.setAttribute("data-looks", ""); lk.textContent = LOOKCSS; (document.head || document.documentElement).appendChild(lk); }
  applySkin(skin);
  var BODYCLS = (document.body && document.body.className) || "";
  if (document.body) document.body.className = bodyCls(BODYCLS, skin);
  window.SB_SKIN = skin;

  /* ---------- links ---------- */
  var PAGE = HUB.site + "/SitePages/" + (CFG.file || "Storyboard.html"), HOME = HUB.site + "/SitePages/Home.html";
  function selfUrl() { return LINKED ? PAGE + location.hash : PAGE + "#" + (GENERIC ? "~" + SL.slug : cust.slug) + (EDIT ? "/edit" : "") + (hskin ? "/" + skin.key : ""); }
  var HOST = (/^(https?:\/\/[^\/]+)/.exec(HUB.site) || [])[1] || "";
  function cleanForCustomer(o, keep) {
    var pub = SL.publicurl || "";
    (function walk(x) { if (!x || typeof x !== "object") return; Object.keys(x).forEach(function (k) { var v = x[k];
      if (typeof v === "string") { if (HOST && v.indexOf(HOST + "/") === 0 && v !== keep) x[k] = pub; }
      else walk(v); }); })(o);
    o.nav = []; o.intro.url = /^https?:/.test(o.intro.url) ? o.intro.url : "";
  }
  S.links.home = selfUrl();
  if (EDIT) S.nav = [{ label: "Story hub", url: HOME }, { label: GENERIC ? SL.title : short, url: selfUrl(), current: true }];
  else cleanForCustomer(S, S.links.home);
  window.STORY = S;
  (function () { var T = themeFor(skin); tint(T); custTheme(T); window.THEME = T; })();
  document.title = strip2(S.hero.title.join(" ")) + " | " + (SL.product || "Story");
  function strip2(x) { return String(x || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(); }
  document.documentElement.style.setProperty("--cust", hx(cust.brandcolor) || "#0194EC"); document.documentElement.style.setProperty("--cust2", hx(cust.accentcolor) || "#8C9AFF");
  window.SB_CUSTOMER = cust; window.SB_STORYLINE = SL;

  /* ---------- the opening: an industry photo and the customer x seller lockup ---------- */
  var IK = String(cust.industry || "").toLowerCase();
  var IKEY = /retail|consumer|grocery|food/.test(IK) ? "retail" : /life|pharma|bio/.test(IK) ? "life-sciences" : /financ|bank|insur/.test(IK) ? "financial-services" : /manufact|industr|energy|auto/.test(IK) ? "manufacturing" : /health|hospital|care/.test(IK) ? "healthcare" : "generic";
  /* landing image: Storylines > Hero images ("<industry>: <image>" lines, "default: <image>"), then heroes/<storyline>/<industry>, heroes/<storyline>/generic, heroes/<industry>, heroes/generic */
  var HMAP = {}; String(SL.heroimages || "").split(/\r?\n/).forEach(function (ln) { var m = /^\s*([^:]+?)\s*:\s*(.+)$/.exec(ln); if (m) HMAP[nk(m[1])] = m[2].trim(); });
  function heroRef(v) { v = String(v || "").trim(); if (!v) return ""; if (/^data:image\//i.test(v)) return v; return HEROES[v.replace(/^asset:\s*/i, "")] || ""; }
  var heroImg = heroRef(HMAP[nk(cust.industry)]) || heroRef(HMAP[nk(IKEY)]) || heroRef(HEROES[SL.slug + "/" + IKEY] ? SL.slug + "/" + IKEY : "") || heroRef(HMAP["default"]) || heroRef(HEROES[SL.slug + "/generic"] ? SL.slug + "/generic" : "") || HEROES[IKEY] || HEROES.generic;
  var SELLER = SL.sellername || "Story Hub demo";
  function html(value) { return String(value || "").replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  window.SB_OPEN = function () {
    var ms = '<span class="ms"><b>' + html(SELLER) + "</b></span>";
    if (GENERIC) return '<div class="sblock">' + ms + "</div>";
    return '<div class="sblock" role="img" aria-label="' + html(cust.title + " and " + SELLER) + '"><span class="cl">' + (window.SB_LOGO_HTML(cust.logo) || "<b>" + html(short) + "</b>") + '</span><span class="sbx" aria-hidden="true">&times;</span>' + ms + "</div>";
  };
  (function heroMount() {
    if (!document.body) return setTimeout(heroMount, 30);
    if (document.getElementById("sbhero")) return;
    var h = document.createElement("div"); h.id = "sbhero"; h.setAttribute("aria-hidden", "true"); if (/^el:/.test(heroImg) && HEROEL[heroImg.slice(3)]) { var hi = HEROEL[heroImg.slice(3)]; hi.removeAttribute("hidden"); hi.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center"; h.appendChild(hi); } else h.style.backgroundImage = "url(" + heroImg + ")";
    document.body.insertBefore(h, document.body.firstChild);
  })();

  /* ---------- in-place look switching (SharePoint's frame blocks reloads) ---------- */
  var SNAPIDS = ["stage", "labels", "nofig", "top", "main", "chapters", "sources", "foot", "alltext"], SNAPHTML = window.__sbSnap || {};
  if (!window.__sbSnap) { SNAPIDS.forEach(function (id) { var el = document.getElementById(id); if (el) SNAPHTML[id] = el.outerHTML; }); window.__sbSnap = SNAPHTML; }
  function switchSkin(k) {
    var ns = SKN[k]; if (!ns || ns === skin || !window.__sbPlayer) return false;
    document.documentElement.classList.add("sb-wait");
    try { if (window.__sbKill) window.__sbKill(); } catch (e) {}
    skin = ns; hskin = ns; window.SB_SKIN = skin; applySkin(skin);
    var T = themeFor(skin); tint(T); custTheme(T); window.THEME = T;
    SNAPIDS.forEach(function (id) { var el = document.getElementById(id); if (el && SNAPHTML[id]) { var w = document.createElement("div"); w.innerHTML = SNAPHTML[id]; el.parentNode.replaceChild(w.firstElementChild || w.firstChild, el); } });
    document.body.className = bodyCls(document.body.className, skin);
    try { window.__sbPlayer(); } catch (e) {}
    try { if (window.__sbDockPlace) window.__sbDockPlace(); } catch (e) {}
    try { history.replaceState(null, "", "#" + (LINKED ? String(location.hash).replace(/^#/, "") : encodeURIComponent(GENERIC ? "~" + SL.slug : cust.slug) + (EDIT ? "/edit" : "") + "/" + skin.key)); } catch (e) {}
    setTimeout(function () { document.documentElement.classList.remove("sb-wait"); }, 250);
    return true;
  }
  window.SB_SWITCH = switchSkin;

  /* ---------- the customer link: one customer, their changes and the look; no list access needed ---------- */
  function custLink() {
    var d = { n: cust.title, s: cust.shortname, i: cust.industry, d: cust.department, p: cust.priority, h: cust.pain, g: cust.goal,
      o: cust.hookline, c: cust.closeline, b: cust.brandcolor, a: cust.accentcolor, y: skin.key, t: SL.slug, f: cust.storyfile, w: cust.worldsettings };
    if (/^\s*<svg[\s>]/i.test(cust.logo || "") && cust.logo.length < 2500 && !/<text x="54"/.test(cust.logo)) d.m = cust.logo;
    var x = MINE.map(function (c) { return [c.scenekey || "", c.change || "", c.heading || "", c.body || "", c.narration || "", c.stat1value || "", c.stat1label || "", c.scenetype || "", c.kicker || "", c.visual || ""]; });
    if (x.length) d.x = x;
    Object.keys(d).forEach(function (k) { if (!d[k]) delete d[k]; });
    var j = JSON.stringify(d), b = btoa(unescape(encodeURIComponent(j))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return PAGE + "#d=" + b;
  }
  window.SB_LINK = custLink;

  /* ---------- presenter dock (only in the presenter view) ---------- */
  function mount() {
    if (!document.body) return setTimeout(mount, 30);
    var st = document.createElement("style");
    st.textContent = '.sbdock{position:relative;flex:none;z-index:30}.sbdock.float{position:fixed;right:18px;top:86px;z-index:2147483000}' +
      '.sbdock>button.tg{cursor:pointer}.sbdock>button.tg .lk{white-space:nowrap}.sbdock>button.tg .sw{width:22px;height:16px;border-radius:5px}' +
      '.sbdock .menu{font:600 13px "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;color:#E6ECFF;text-align:left}' +
      '@media (max-width:760px){.sbdock>button.tg .lk{display:none}}' +
      '.sbdock .lgo{display:inline-flex;align-items:center;background:#fff;border-radius:8px;padding:3px 6px;color:#141A31}.sbdock .lgo svg{height:20px;width:auto;display:block}' +
      '.sbdock .sn{opacity:.75;font-weight:500}.sbdock .cv{opacity:.7;transition:transform .2s}.sbdock.open .cv{transform:rotate(180deg)}' +
      '.sbdock .menu{margin:0;padding:6px;position:absolute;right:0;top:100%;margin-top:8px;width:310px;max-height:calc(100vh - 230px);overflow:auto;border-radius:14px;background:rgba(11,15,30,.96);border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 50px -15px rgba(0,0,0,.6);display:none}' +
      '.sbdock.open .menu{display:block}.sbdock ul{list-style:none;margin:0;padding:0}.sbdock li a{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:9px;text-decoration:none;color:#E6ECFF}.sbdock li a:hover{background:rgba(255,255,255,.08)}' +
      '.sbdock li a span{display:flex;flex-direction:column}.sbdock li a small{font-weight:400;opacity:.6;font-size:11.5px}.sbdock li a[aria-current]{background:rgba(124,140,255,.2)}' +
      '.sbdock .sw{display:flex;flex:none;width:30px;height:22px;border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.25)}.sbdock .sw i{flex:1}' +
      '.sbdock .hd{padding:6px 10px 4px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.55}.sbdock .info{padding:4px 10px 8px;font-weight:400;font-size:12px;opacity:.75;line-height:1.45}' +
      '.sbdock .cp{display:flex;flex-wrap:wrap;gap:8px;padding:8px 6px 4px;border-top:1px solid rgba(255,255,255,.12);margin-top:6px}.sbdock .cp button{flex:none;padding:8px 12px;border-radius:9px;border:0;background:#fff;color:#0B0F1E;font:600 12.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.sbdock .cp input{flex:1 1 100%;width:100%;min-width:0;height:30px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#E6ECFF;font:12px Consolas,monospace;padding:0 8px}';
    document.head.appendChild(st);
    var d = document.createElement("div"); d.className = "sbdock";
    function swHtml(x) { return '<span class="sw" aria-hidden="true">' + (x.swatch || []).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</span>"; }
    var items = ALL.map(function (x) { return '<li><a href="#" data-k="' + x.key + '"' + (x.key === skin.key ? ' aria-current="page"' : "") + '><span class="sw">' + x.swatch.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</span><span>" + strip2(x.name) + "<small>" + strip2(x.note) + "</small></span></a></li>"; }).join("");
    var nch = MINE.filter(function (c) { return /hide|add/i.test(c.change) || FIELDS.some(function (f) { return c[f]; }); }).length, info = strip2(SL.title) + (SL.version ? " &middot; v" + strip2(SL.version) : "") + (GENERIC ? "" : " &middot; " + (nch ? nch + " seller change" + (nch > 1 ? "s" : "") : "official story as is"));
    function refreshDock() {
      Array.prototype.forEach.call(d.querySelectorAll("a[data-k]"), function (a) { if (a.getAttribute("data-k") === skin.key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      var sn = d.querySelector(".tg .sn"); if (sn) sn.innerHTML = strip2(skin.name); var osw = d.querySelector(".tg .sw"); if (osw) osw.outerHTML = swHtml(skin);
      var inp = d.querySelector(".cp input"); if (inp) { inp.hidden = true; inp.style.display = ""; }
    }
    d.innerHTML = '<div class="menu"><div class="hd">Storyline</div><div class="info">' + info + '</div><div class="hd">Same story, another look</div><ul role="menu">' + items + "</ul>" +
      (GENERIC ? "" : '<div class="cp"><button type="button" class="cpb">Copy customer link</button><input readonly aria-label="Customer link in this look" hidden></div>') + "</div>" +
      '<button type="button" class="hb tg" aria-haspopup="true" aria-expanded="false" title="Change the look">' + swHtml(skin) + '<span class="lk sn">' + strip2(skin.name) + '</span><span class="cv" aria-hidden="true">&#9662;</span></button>';
    d.querySelector(".tg").addEventListener("click", function (e) { e.stopPropagation(); var o = d.classList.toggle("open"); this.setAttribute("aria-expanded", o ? "true" : "false"); });
    d.querySelector(".menu").addEventListener("click", function (e) {
      e.stopPropagation();
      var a = e.target.closest ? e.target.closest("a[data-k]") : null; if (!a) return;
      e.preventDefault(); d.classList.remove("open");
      if (switchSkin(a.getAttribute("data-k"))) refreshDock();
    });
    ["wheel", "touchmove", "keydown", "pointerdown", "mousedown"].forEach(function (t) { d.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    var cpb = d.querySelector(".cpb");
    if (cpb) cpb.addEventListener("click", function () {
      var u = custLink(), inp = d.querySelector(".cp input"), b = this; inp.hidden = false; inp.style.display = "block"; inp.value = u; try { inp.focus(); inp.select(); } catch (e) {}
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy customer link"; }, 1800); };
      try { navigator.clipboard.writeText(u).then(done, function () { try { document.execCommand("copy"); done(); } catch (e) {} }); } catch (e) { try { document.execCommand("copy"); done(); } catch (e2) {} }
    });
    document.addEventListener("click", function () { d.classList.remove("open"); });
    function place() { d.classList.remove("open", "float"); var hc = document.querySelector("#top .hcap"), pl = document.getElementById("play");
      if (hc && pl && pl.parentNode === hc) hc.insertBefore(d, pl); else { d.classList.add("float"); document.body.appendChild(d); } }
    window.__sbDockPlace = place; place();
  }
  if (EDIT) mount();
  if (/debug/.test(String(location.hash)) || /debug/.test(String(location.search))) (function dbg() { if (!document.body) return setTimeout(dbg, 50); var d = document.createElement("pre"); d.className = "sbdbg"; d.style.cssText = "position:fixed;left:10px;bottom:90px;z-index:2147483001;background:#000;color:#0f0;font:11px monospace;padding:8px;max-width:60vw;white-space:pre-wrap";
    var R = window.__LD_RESULTS__ || {}; d.textContent = "hash=" + location.hash + "\nhref=" + String(location.href).slice(0, 120) + "\nsrc=" + JSON.stringify(SRC) + "\nLD keys=" + Object.keys(R).map(function (k) { var r = R[k]; return k.slice(-12) + ":" + (r && r.format) + ":" + (r && r.content ? String(r.content).length : 0) + (r && r.error ? " err " + r.error : ""); }).join(", ") + "\ncusts=" + CUSTS.length + " edit=" + EDIT; document.body.appendChild(d); })();
  document.documentElement.classList.remove("sb-wait");
  window.__sbHash = String(location.hash || "");
};
window.__sbRuntime();
/* SharePoint's viewer can hand the page its #address after it has loaded; rebuild in place when it does (reloads are blocked) */
window.addEventListener("hashchange", function () {
  var h = String(location.hash || "");
  if (h === window.__sbHash || !window.__sbPlayer) return;
  var p = h.replace(/^#/, "").split("/"), w = String(window.__sbHash).replace(/^#/, "").split("/");
  if (/^#?d=/.test(h) === /^#?d=/.test(window.__sbHash) && p[0] === w[0] && (p.indexOf("edit") >= 0) === (w.indexOf("edit") >= 0) && !/debug/.test(h)) {
    var lk = p.slice(1).filter(function (x) { return x !== "edit"; })[0]; window.__sbHash = h; if (lk && window.SB_SWITCH) window.SB_SWITCH(lk); return;
  }
  document.documentElement.classList.add("sb-wait");
  try { if (window.__sbKill) window.__sbKill(); } catch (e) {}
  window.__sbResume = null;
  var snap = window.__sbSnap || {};
  Object.keys(snap).forEach(function (id) { var el = document.getElementById(id); if (el) { var w2 = document.createElement("div"); w2.innerHTML = snap[id]; el.parentNode.replaceChild(w2.firstElementChild || w2.firstChild, el); } });
  ["sbhero"].forEach(function (id) { var el = document.getElementById(id); if (el) el.parentNode.removeChild(el); });
  Array.prototype.forEach.call(document.querySelectorAll(".sbdock,style[data-looks],pre.sbdbg,.wtl"), function (el) { el.parentNode.removeChild(el); });
  window.THEME = window.__sbTheme0; window.STORY = {};
  try { window.__sbRuntime(); window.__sbPlayer(); } catch (e) {}
  setTimeout(function () { document.documentElement.classList.remove("sb-wait"); }, 250);
});
