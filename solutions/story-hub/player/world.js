  /* ===================== the customer's world: one content city, every scene inside it (Babylon only) ===================== */
  var WORLD = null, GY = -96, SHOT = null, WKEY = "";
  function wmix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function wclamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function wsmooth(u) { u = wclamp(u, 0, 1); return u * u * (3 - 2 * u); }
  /* what the city shows in each scene; every value eases */
  var WBASE = { city: 1, win: .7, col: .15, alert: 0, wire: 0, spoke: .3, scan: 0, road: 0, beacon: .5, traffic: .6, fog: 0, gain: 0, rail: 0, kb: 0, pub: 0, drones: 0, dome: 0, ramp: 0 };
  /* what each scene leaves behind in the city, so it builds across the story */
  var WCARRY = { enrich: { col: .9, spoke: .8, win: .9 }, lift: { gain: 1 }, automate: { rail: .6 }, knowledge: { kb: .45 }, publish: { pub: .7 }, agents: { drones: .55 }, trust: { dome: .22 } };
  /* the storyline's own world settings (Storylines > World settings, one "name: value" per line) */
  var WS = (function () { var o = {}; (String(obj(window.SB_STORYLINE).worldsettings || "") + "\n" + String(window.SB_PACKWS || "") + "\n" + String(obj(window.SB_CUSTOMER).worldsettings || "")).split(/\r?\n/).forEach(function (ln) { var m = /^\s*([\w -]+?)\s*:\s*(.*)$/.exec(ln); if (m) o[m[1].replace(/[^a-z0-9]/gi, "").toLowerCase()] = m[2].trim(); }); return o; })();
  function wsList(k, d) { var v = WS[k]; return v ? v.split("|").map(function (x) { return x.trim(); }).filter(Boolean) : d; }
  function storyFile() {
    var c0 = window.SB_CUSTOMER || {}; if (c0.storyfile) return txt(c0.storyfile);
    var t0 = stepByKey("tension"), fnm = arr(obj(t0 && t0.data).fileNames); if (!fnm.length) fnm = arr(D.fileNames);
    return txt(fnm[0] || "Contract 2026.docx");
  }
  function wst(o) { var r = {}, k; for (k in WBASE) r[k] = WBASE[k]; for (k in o) r[k] = o[k]; return r; }
  var WSTATES = {
    intro: wst({}),
    hook: wst({ win: 1, traffic: 1, ramp: 1 }),
    tension: wst({ win: .3, col: 0, alert: 1, wire: 1, spoke: 0, beacon: .1, traffic: .12, fog: 1 }),
    enrich: wst({ win: 1, col: 1, spoke: 1, scan: 1, beacon: 1, traffic: .8 }),
    lift: wst({ win: .9, col: 1, spoke: .8, beacon: .8, gain: 1, traffic: .7 }),
    everyday: wst({ win: 1, col: .8, spoke: .6, beacon: .7, traffic: .7 }),
    automate: wst({ win: .8, col: .8, spoke: .5, beacon: .7, rail: 1, traffic: .6 }),
    knowledge: wst({ win: .85, col: .9, spoke: 1, beacon: 1, kb: 1, traffic: 1 }),
    publish: wst({ win: .9, col: .9, spoke: .7, beacon: .8, pub: 1, traffic: .7 }),
    agents: wst({ win: .85, col: .9, spoke: .9, beacon: 1, kb: .5, drones: 1, rail: .6, traffic: .8 }),
    trust: wst({ win: .9, col: .9, spoke: .8, beacon: 1, dome: 1, drones: .6, rail: .6, traffic: .7 }),
    roi: wst({ win: .95, col: 1, spoke: .85, beacon: 1, road: 1, traffic: .8, rail: .6, drones: .5 }),
    doors: wst({ win: 1, col: 1, spoke: 1, beacon: 1, road: 1, traffic: .8, rail: .6, drones: .6, dome: .35 })
  };
  function makeWorld(B, scene) {
    var bgc = hex(obj(TH.bg).base) || [11, 15, 30], LUM = (bgc[0] * .3 + bgc[1] * .59 + bgc[2] * .11) / 255, LIGHT = LUM > .55;
    var S0 = window.SB_SKIN || {}, SK = S0.parent || S0.key || "", CFAM = { night: "night", model: "model", poster: "graphic" }[S0.city || ""];
    /* city style: the look's own setting (list column City style), else inherited from its base look, else from the colours */
    var FAM = CFAM || (!LIGHT ? "night" : (/exuberant|disruption|geometric|typographic/.test(SK) ? "graphic" : "model"));
    var C3 = function (c, k) { k = k == null ? 1 : k; return new B.Color3(Math.min(1, c[0] / 255 * k), Math.min(1, c[1] / 255 * k), Math.min(1, c[2] / 255 * k)); };
    var cust = window.SB_CUSTOMER || {}, brand = hex(cust.brandcolor) || PAL.blue, accent = hex(cust.accentcolor) || PAL.peri, GREEN = [52, 214, 140], ink = FAM === "graphic" ? (hex(obj(TH.colors).ink) || [20, 20, 28]) : [20, 20, 28];
    var names = FN.length ? FN : (function () { var s0 = stepByKey("lift") || stepByKey("enrich"); try { return s0 && s0.data && s0.data.functions ? withData(s0, function () { return mkFN(); }) : []; } catch (e) { return []; } })();
    var dl = wsList("districts", null); if (dl) names = dl.map(function (n, i) { return { name: n, c: (names[i] && names[i].c) || [PAL.blue, PAL.teal, PAL.violet, PAL.coral, PAL.gold, PAL.peri][i % 6] }; });
    if (!names.length) names = ["Sales", "Finance", "Legal", "HR", "Operations", "Marketing"].map(function (n, i) { return { name: n, c: [PAL.blue, PAL.teal, PAL.violet, PAL.coral, PAL.gold, PAL.peri][i] }; });
    var nD = Math.max(3, Math.min(8, names.length)), G = { base: [], road: [], rail: [], drones: [], dome: [], kb: [], pub: [], wires: [], fog: [], gain: [], scan: [] }, glowOnly = [];
    function keep(m, grp, glow) { m.isPickable = false; (G[grp] || G.base).push(m); if (glow) glowOnly.push(m); return m; }
    function mat(name, o) {
      var m = new B.StandardMaterial(name, scene); m.specularColor = C3([0, 0, 0]); m.fogEnabled = false;
      if (o.emissive) { m.disableLighting = true; m.diffuseColor = C3([0, 0, 0]); m.emissiveColor = C3(o.emissive, o.k); }
      if (o.diffuse) { m.diffuseColor = C3(o.diffuse); if (o.self) m.emissiveColor = C3(o.diffuse, o.self); }
      if (o.alpha != null) m.alpha = o.alpha;
      if (o.twoSided) m.backFaceCulling = false;
      if (o.wire) m.wireframe = true;
      if (o.noDepth) m.disableDepthWrite = true;
      return m;
    }
    /* light */
    var hemi = new B.HemisphericLight("whl", new B.Vector3(.25, 1, -.45), scene); hemi.intensity = FAM === "night" ? .62 : (FAM === "graphic" ? .55 : .85); hemi.groundColor = C3(bgc, LIGHT ? .7 : .5); hemi.specular = C3([0, 0, 0]);
    var dirL = new B.DirectionalLight("wdl", new B.Vector3(-.5, -1, .55), scene); dirL.position = new B.Vector3(260, 420, -300); dirL.intensity = FAM === "night" ? .45 : (FAM === "graphic" ? .5 : .75); dirL.specular = C3([0, 0, 0]);
    /* window mask */
    var wt = new B.DynamicTexture("wwin", { width: 64, height: 64 }, scene, true), g = wt.getContext(), r = rng(5);
    g.clearRect(0, 0, 64, 64);
    for (var yy = 0; yy < 8; yy++) for (var xx = 0; xx < 4; xx++) { var on = r(); if (on < .16) continue; g.fillStyle = "rgba(255,255,255," + (on < .42 ? .42 : 1) + ")"; g.fillRect(xx * 16 + 4, yy * 8 + 2, 8, 4); }
    wt.update(); wt.hasAlpha = true;
    /* materials by look family: night glass, architect's model, graphic poster */
    var bodyC = FAM === "night" ? wmix(bgc, [70, 86, 128], .42) : FAM === "model" ? [246, 247, 250] : [255, 255, 255];
    /* building colour: the look's Building colour, else a tint of the look's first accent for list looks */
    var BLD = hex(S0.building), TNT = hex(S0.tint);
    if (BLD) bodyC = FAM === "night" ? wmix(BLD, bgc, .35) : BLD; else if (TNT) bodyC = wmix(bodyC, TNT, FAM === "night" ? .28 : .16);
    var bodyMat = mat("wbody", { diffuse: bodyC, self: FAM === "night" ? .22 : FAM === "model" ? .06 : .3 });
    var tileMat = mat("wtile", { diffuse: FAM === "night" ? wmix(bgc, [34, 44, 74], .6) : wmix(bgc, [214, 220, 232], .55), self: FAM === "night" ? .2 : .04 });
    var plateMat = mat("wplate", { diffuse: FAM === "night" ? wmix(bgc, [20, 28, 50], .55) : wmix(bgc, [232, 236, 244], .6), self: FAM === "night" ? .25 : .04 });
    function winMat(name) { var m = new B.StandardMaterial(name, scene); m.disableLighting = true; m.diffuseColor = C3([0, 0, 0]); m.specularColor = C3([0, 0, 0]); m.emissiveColor = C3([255, 220, 160]); m.opacityTexture = wt; m.fogEnabled = false; return m; }
    function faces(w, h, d) { var V = B.Vector4; return [new V(0, 0, w / 16, h / 24), new V(0, 0, w / 16, h / 24), new V(0, 0, d / 16, h / 24), new V(0, 0, d / 16, h / 24), new V(0, 0, .01, .01), new V(0, 0, .01, .01)]; }
    function box(o) { var m = B.MeshBuilder.CreateBox(o.n || "b", { width: o.w, height: o.h, depth: o.d, faceUV: o.uv ? faces(o.w, o.h, o.d) : undefined }, scene); m.position.set(o.x, o.y, o.z); if (o.ry) m.rotation.y = o.ry; return m; }
    function merge(list, name, material, grp, glow) { if (!list.length) return null; var m = B.Mesh.MergeMeshes(list, true, true); if (!m) return null; m.name = name; m.material = material; return keep(m, grp, glow); }
    var casters = [], receivers = [], outlined = [];

    /* the island */
    var plate = B.MeshBuilder.CreateCylinder("wplate", { diameter: 372, height: 6, tessellation: 80 }, scene); plate.position.y = GY - 3; plate.material = plateMat; keep(plate); receivers.push(plate);
    var rim = B.MeshBuilder.CreateTorus("wrim", { diameter: 372, thickness: 1.1, tessellation: 96 }, scene); rim.position.y = GY + .2; rim.material = mat("wrimm", { emissive: brand }); keep(rim, "base", true);

    /* districts */
    var districts = [], alerts = [], roofs = [], R0 = 108;
    for (var di = 0; di < nD; di++) {
      var a = Math.PI / 2 + (di + .5) / nD * Math.PI * 2, cx = Math.cos(a) * R0, cz = Math.sin(a) * R0, col = names[di % names.length].c || PAL.blue, rr = rng(31 + di * 7);
      var tile = box({ n: "wt" + di, w: 74, h: 1.4, d: 74, x: cx, y: GY + .7, z: cz, ry: -a }); tile.material = tileMat; keep(tile); receivers.push(tile);
      var edgeList = [], winList = [], alertList = [], bodyList = [], ca = Math.cos(-a), sa = Math.sin(-a), hero = null;
      [[0, 37, 74, .9], [0, -37, 74, .9], [37, 0, .9, 74], [-37, 0, .9, 74]].forEach(function (e) { var ex = cx + e[0] * ca + e[1] * sa, ez = cz - e[0] * sa + e[1] * ca; edgeList.push(box({ n: "we", w: e[2], h: .7, d: e[3], x: ex, y: GY + 1.6, z: ez, ry: -a })); });
      var edge = merge(edgeList, "wedge" + di, mat("wedgem" + di, { emissive: col }), "base", true);
      var nAl = 0;
      for (var gx = -1; gx <= 1; gx++) for (var gz = -1; gz <= 1; gz++) {
        if (rr() < .12 && !(gx === 0 && gz === 0)) continue;
        var w = 13 + rr() * 6, d = 13 + rr() * 6, inner = (gx * Math.cos(a) + gz * Math.sin(a)) < 0 ? 1 : .7, h = (14 + rr() * 52) * inner + (gx === 0 && gz === 0 ? 18 : 0);
        var lx = gx * 22 + (rr() - .5) * 3, lz = gz * 22 + (rr() - .5) * 3, bx = cx + lx * ca + lz * sa, bz = cz - lx * sa + lz * ca;
        bodyList.push(box({ n: "wb", w: w, h: h, d: d, x: bx, y: GY + 1.4 + h / 2, z: bz, ry: -a }));
        var isAlert = nAl < 2 && rr() < .3; if (isAlert) nAl++;
        (isAlert ? alertList : winList).push(box({ n: "ww", w: w + .5, h: h - 1.5, d: d + .5, x: bx, y: GY + 1.4 + h / 2 + .4, z: bz, ry: -a, uv: true }));
        roofs.push([bx, GY + 1.4 + h, bz, di]);
        if (isAlert) alerts.push([bx, GY + 1.4 + h, bz]);
        if (!hero || h > hero.h) hero = { x: bx, z: bz, h: h, top: GY + 1.4 + h, w: w, d: d };
      }
      var bm = FAM === "graphic" ? mat("wbodyd" + di, { diffuse: wmix(col, [255, 255, 255], .18), self: .38 }) : bodyMat;
      var bodies = merge(bodyList, "wbodies" + di, bm, "base", false); if (bodies) { casters.push(bodies); outlined.push(bodies); }
      var wm = winMat("wwin" + di), am = winMat("walert" + di);
      merge(winList, "wwins" + di, wm, "base", true); merge(alertList, "walerts" + di, am, "base", true);
      var spoke = box({ n: "wsp" + di, w: 1.2, h: .5, d: R0 - 52, x: Math.cos(a) * (R0 / 2 + 2), y: GY + .6, z: Math.sin(a) * (R0 / 2 + 2), ry: Math.PI / 2 - a }); spoke.material = mat("wspm" + di, { emissive: col }); keep(spoke, "base", true);
      /* the gain storeys for "better answers" */
      var gm = mat("wgainm" + di, { emissive: col, k: .6, alpha: .8 }); var gain = box({ n: "wgain" + di, w: hero.w - 1, h: 1, d: hero.d - 1, x: hero.x, y: hero.top + .5, z: hero.z, ry: -a }); gain.material = gm; keep(gain, "gain", true);
      /* a page billboard for "everyone publishes" */
      var bt = new B.DynamicTexture("wbt" + di, { width: 256, height: 160 }, scene, true), bg2 = bt.getContext(), cs = "rgb(" + col.map(function (v) { return v | 0; }).join(",") + ")";
      bg2.fillStyle = "#ffffff"; bg2.fillRect(0, 0, 256, 160); bg2.fillStyle = cs; bg2.fillRect(0, 0, 256, 38); bg2.fillStyle = "#1b2440"; bg2.fillRect(16, 52, 150, 10); bg2.fillStyle = "#9aa6bf"; bg2.fillRect(16, 70, 200, 6); bg2.fillRect(16, 82, 170, 6);
      for (var q = 0; q < 5; q++) { var hh = 20 + ((q * 37 + di * 13) % 40); bg2.fillStyle = q % 2 ? cs : "#c9d3e6"; bg2.fillRect(20 + q * 44, 148 - hh, 30, hh); }
      bt.update();
      var bb = B.MeshBuilder.CreatePlane("wbb" + di, { width: 26, height: 16 }, scene); bb.position.set(hero.x, hero.top + 13, hero.z); bb.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
      var bbm = new B.StandardMaterial("wbbm" + di, scene); bbm.disableLighting = true; bbm.emissiveTexture = bt; bbm.diffuseColor = C3([0, 0, 0]); bbm.specularColor = C3([0, 0, 0]); bbm.backFaceCulling = false; bbm.fogEnabled = false; bb.material = bbm; keep(bb, "pub", true);
      var post = box({ n: "wbp" + di, w: 1, h: 6, d: 1, x: hero.x, y: hero.top + 3, z: hero.z }); post.material = bodyMat; keep(post, "pub");
      districts.push({ name: names[di % names.length].name, c: col, x: cx, z: cz, a: a, wm: wm, am: am, edge: edge, spoke: spoke, hero: hero, gain: gain, gainH: 0 });
    }

    /* the hub tower */
    var tower = B.MeshBuilder.CreateCylinder("wtow", { diameterTop: 9, diameterBottom: 16, height: 118, tessellation: 24 }, scene); tower.position.y = GY + 59; tower.material = mat("wtowm", { diffuse: wmix(bodyC, brand, FAM === "night" ? .45 : .3), self: FAM === "night" ? .35 : .15 }); keep(tower); casters.push(tower); outlined.push(tower);
    var beaconMat = mat("wbeacon", { emissive: brand }), rings = [];
    [24, 54, 84, 112].forEach(function (y, i) { var t = B.MeshBuilder.CreateTorus("wr" + i, { diameter: 17 - i * 2, thickness: .9, tessellation: 40 }, scene); t.position.y = GY + y; rings.push(t); });
    var top = B.MeshBuilder.CreateSphere("wtop", { diameter: 7, segments: 16 }, scene); top.position.y = GY + 122; rings.push(top);
    merge(rings, "wbeacons", beaconMat, "base", true);
    /* knowledge: library floors of light around the hub */
    var kbr = []; for (var ki = 0; ki < 8; ki++) { var t2 = B.MeshBuilder.CreateTorus("wkb", { diameter: 34 - ki * 1.6, thickness: .7, tessellation: 48 }, scene); t2.position.y = GY + 14 + ki * 12; kbr.push(t2); }
    var kbMesh = merge(kbr, "wkbr", mat("wkbm", { emissive: PILL.knowledge }), "kb", true);

    /* tangled wiring */
    var wires = [], wr = rng(77);
    for (var k = 0; k < 28 && roofs.length > 3; k++) {
      var p0 = roofs[Math.floor(wr() * roofs.length)], p1 = roofs[Math.floor(wr() * roofs.length)]; if (p0 === p1 || p0[3] === p1[3]) continue;
      var path = [], sag = 18 + wr() * 30;
      for (var s = 0; s <= 14; s++) { var u = s / 14; path.push(new B.Vector3(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u - Math.sin(u * Math.PI) * sag, p0[2] + (p1[2] - p0[2]) * u)); }
      wires.push(B.MeshBuilder.CreateTube("wire", { path: path, radius: .35, tessellation: 5 }, scene));
    }
    var wireMat = mat("wwirem", { emissive: LIGHT ? [110, 116, 130] : [150, 160, 185], alpha: .75 });
    merge(wires, "wwires", wireMat, "wires", false);
    /* low fog for the mess */
    var fogMat = mat("wfogm", { emissive: LIGHT ? [200, 204, 214] : [120, 130, 160], alpha: 0, twoSided: true, noDepth: true });
    [8, 18, 30].forEach(function (y, i) { var f = B.MeshBuilder.CreateDisc("wfog" + i, { radius: 176, tessellation: 64 }, scene); f.rotation.x = Math.PI / 2; f.position.y = GY + y; f.material = fogMat; keep(f, "fog"); });
    /* the scan sweep */
    var scan = B.MeshBuilder.CreateDisc("wscan", { radius: 176, tessellation: 72 }, scene); scan.rotation.x = Math.PI / 2; scan.position.y = GY + 20;
    var scanMat = mat("wscanm", { emissive: PAL.peri, alpha: 0, twoSided: true, noDepth: true }); scan.material = scanMat; keep(scan, "scan");

    /* traffic: light on the streets into the hub */
    var carW = box({ n: "wcarw", w: 1.6, h: 1, d: 3.4, x: 0, y: GY - 50, z: 0 }); carW.material = mat("wcarwm", { emissive: LIGHT ? [255, 196, 90] : [255, 236, 200] }); keep(carW, "base", true);
    var carB = box({ n: "wcarb", w: 1.6, h: 1, d: 3.4, x: 0, y: GY - 50, z: 0 }); carB.material = mat("wcarbm", { emissive: brand }); keep(carB, "base", true);
    var cars = [];
    districts.forEach(function (D2, i) { for (var c = 0; c < 4; c++) { var src = c % 2 ? carB : carW, m = c < 2 ? src : src.createInstance("wci"); m.isPickable = false; cars.push({ m: m, d: D2, inb: c % 2 === 0, ph: (c * .27 + i * .13) % 1, sp: .09 + (c % 3) * .025 }); } });

    /* the rail line with checkpoint stations (automate) */
    var RR = 168, RY = GY + 18, rail = [B.MeshBuilder.CreateTorus("wrail", { diameter: RR * 2, thickness: 1.4, tessellation: 128 }, scene)]; rail[0].position.y = RY;
    for (var pi = 0; pi < 30; pi++) { var pa = pi / 30 * Math.PI * 2; rail.push(box({ n: "wpy", w: 1.4, h: 18, d: 1.4, x: Math.cos(pa) * RR, y: GY + 9, z: Math.sin(pa) * RR })); }
    merge(rail, "wrailm", mat("wrailmat", { diffuse: FAM === "night" ? [120, 132, 170] : [170, 178, 196], self: .3 }), "rail", false);
    var gates = arr(obj(D.automate).gates); if (!gates.length) { var sa0 = stepByKey("automate"); gates = arr(obj(obj(sa0 && sa0.data).automate).gates); } if (!gates.length) gates = ["Intake", "Check", "Approve", "File"];
    var stations = gates.slice(0, 4).map(function (gname, si) {
      var th = -Math.PI / 2 + (si + .5) / Math.min(4, gates.length) * Math.PI * 2 + .3, m = box({ n: "wst" + si, w: 6, h: 7, d: 16, x: Math.cos(th) * RR, y: RY + 2, z: Math.sin(th) * RR, ry: -th });
      m.material = mat("wstm" + si, { emissive: brand, k: .5 }); keep(m, "rail", true); return { th: th, m: m, name: gname, hot: si === 2 };
    });
    var trains = [], carProto = box({ n: "wtrain", w: 4, h: 3.2, d: 11, x: 0, y: GY - 50, z: 0 }); carProto.material = mat("wtrainm", { emissive: LIGHT ? [70, 90, 140] : [235, 240, 255] }); keep(carProto, "rail", true);
    for (var ti = 0; ti < 2; ti++) for (var tc = 0; tc < 3; tc++) { var mm = ti === 0 && tc === 0 ? carProto : carProto.createInstance("wtc"); mm.isPickable = false; trains.push({ m: mm, th0: ti * Math.PI, k: tc }); }
    function trainAngle(ti2, t) { return ti2 * Math.PI + t * .16; }

    /* agent drones */
    var dronePro = B.MeshBuilder.CreatePolyhedron("wdr", { type: 1, size: 2.4 }, scene); dronePro.material = mat("wdrm", { emissive: accent }); keep(dronePro, "drones", true);
    var drones = []; for (var dj = 0; dj < 8; dj++) { var dm = dj ? dronePro.createInstance("wdi") : dronePro; dm.isPickable = false; var A2 = districts[dj % nD], B2 = districts[(dj + 2 + (dj % 3)) % nD]; drones.push({ m: dm, a: A2, b: B2, ph: dj * .17, sp: .045 + (dj % 3) * .01 }); }
    function dronePos(dr, t) {
      var u = ((t * dr.sp + dr.ph) % 1 + 1) % 1, s0 = wsmooth(u < .5 ? u * 2 : 2 - u * 2), A3 = dr.a.hero, B3 = dr.b.hero, mx = (A3.x + B3.x) / 2 * .6, mz = (A3.z + B3.z) / 2 * .6, my = GY + 150;
      var ay = A3.top + 18, by = B3.top + 18, i1 = 1 - s0;
      return [i1 * i1 * A3.x + 2 * i1 * s0 * mx + s0 * s0 * B3.x, i1 * i1 * ay + 2 * i1 * s0 * my + s0 * s0 * by, i1 * i1 * A3.z + 2 * i1 * s0 * mz + s0 * s0 * B3.z];
    }

    /* the trust dome */
    var dome = B.MeshBuilder.CreateSphere("wdome", { diameter: 380, segments: 32, slice: .5 }, scene); dome.position.y = GY; dome.material = mat("wdomem", { emissive: PAL.gold, k: .7, alpha: .07, twoSided: true, noDepth: true }); keep(dome, "dome");
    var lat = B.MeshBuilder.CreateSphere("wlat", { diameter: 381, segments: 14, slice: .5 }, scene); lat.position.y = GY; lat.material = mat("wlatm", { emissive: PAL.gold, alpha: .3, wire: true }); keep(lat, "dome", true);

    /* the road to Frontier */
    var Z0 = 188, Z1 = 860, roadMat = mat("wroad", { diffuse: LIGHT ? wmix(bgc, [180, 188, 204], .7) : [24, 30, 48], self: LIGHT ? .05 : .3 });
    var surf = B.MeshBuilder.CreateGround("wsurf", { width: 30, height: Z1 - Z0 }, scene); surf.position.set(0, GY + .3, (Z0 + Z1) / 2); surf.material = roadMat; keep(surf, "road"); receivers.push(surf);
    var lEdge = box({ n: "wle", w: .9, h: .5, d: Z1 - Z0, x: -14, y: GY + .7, z: (Z0 + Z1) / 2 }); lEdge.material = mat("wlem", { emissive: brand }); keep(lEdge, "road", true);
    var rEdge = box({ n: "wre", w: .9, h: .5, d: Z1 - Z0, x: 14, y: GY + .7, z: (Z0 + Z1) / 2 }); rEdge.material = mat("wrem", { emissive: accent }); keep(rEdge, "road", true);
    var dashes = []; for (var z = Z0 + 6; z < Z1 - 8; z += 16) dashes.push(box({ n: "wd", w: .8, h: .4, d: 7, x: 0, y: GY + .7, z: z }));
    merge(dashes, "wdash", mat("wdashm", { emissive: PAL.gold }), "road", true);
    var GZ = [300, 455, 610], gant = [];
    GZ.forEach(function (z, i) {
      merge([box({ n: "gp", w: 1.6, h: 36, d: 1.6, x: -18, y: GY + 18, z: z }), box({ n: "gp", w: 1.6, h: 36, d: 1.6, x: 18, y: GY + 18, z: z })], "wgp" + i, mat("wgpm" + i, { emissive: i === 2 ? accent : brand }), "road", true);
      var sign = box({ n: "wgs" + i, w: 38, h: 8, d: 1.2, x: 0, y: GY + 38, z: z }); sign.material = mat("wgsm" + i, { diffuse: LIGHT ? [255, 255, 255] : wmix(bgc, brand, .25), self: LIGHT ? .3 : .6 }); keep(sign, "road"); outlined.push(sign);
      gant.push({ z: z, y: GY + 38 });
    });
    var roadCars = []; for (var rc = 0; rc < 10; rc++) { var rm = carW.createInstance("wrc"); rm.isPickable = false; G.road.push(rm); roadCars.push({ m: rm, ph: rc / 10, out: rc % 2 === 0 }); }
    var FZ = 800, fT = [];
    var ftower = B.MeshBuilder.CreateCylinder("wft", { diameterTop: 8, diameterBottom: 30, height: 170, tessellation: 6 }, scene); ftower.position.set(0, GY + 85, FZ); ftower.material = bodyMat; keep(ftower, "road"); outlined.push(ftower); casters.push(ftower);
    [30, 70, 110, 150].forEach(function (y) { var t = B.MeshBuilder.CreateTorus("wfr", { diameter: 30 - y / 7, thickness: 1.4, tessellation: 6 }, scene); t.position.set(0, GY + y, FZ); fT.push(t); });
    var ftop = B.MeshBuilder.CreateSphere("wfs", { diameter: 12, segments: 16 }, scene); ftop.position.set(0, GY + 178, FZ); fT.push(ftop);
    merge(fT, "wfrings", mat("wfrm", { emissive: brand }), "road", true);
    try {
      var svg = String(cust.logo || "");
      if (/^\s*<svg[\s>]/i.test(svg)) {
        var lt = new B.DynamicTexture("wlogo", { width: 512, height: 256 }, scene, true), lg = lt.getContext(), im = new Image();
        lg.fillStyle = "#ffffff"; lg.fillRect(0, 0, 512, 256); lt.update();
        if (!/xmlns=/.test(svg)) svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
        im.onload = function () { try { var s2 = Math.min(440 / (im.width || 440), 180 / (im.height || 180)), w2 = (im.width || 440) * s2, h2 = (im.height || 180) * s2; lg.fillStyle = "#ffffff"; lg.fillRect(0, 0, 512, 256); lg.drawImage(im, (512 - w2) / 2, (256 - h2) / 2, w2, h2); lt.update(); } catch (e) { } };
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        var logoCard = B.MeshBuilder.CreatePlane("wlc", { width: 64, height: 32 }, scene); logoCard.position.set(0, GY + 212, FZ); logoCard.billboardMode = 2;
        var hubCard = B.MeshBuilder.CreatePlane("whc", { width: 40, height: 20 }, scene); hubCard.position.set(0, GY + 146, 0); hubCard.billboardMode = 2;
        var lm = new B.StandardMaterial("wlcm", scene); lm.disableLighting = true; lm.emissiveTexture = lt; lm.diffuseColor = C3([0, 0, 0]); lm.specularColor = C3([0, 0, 0]); lm.backFaceCulling = false; lm.fogEnabled = false; logoCard.material = lm;
        keep(logoCard, "road"); hubCard.material = lm; keep(hubCard, "base");
      }
    } catch (e) { }

    /* stays live: one source at the hub, a link to every rooftop page, updates pulse out together */
    var linkMat = mat("wlinkm", { emissive: PILL.publish, alpha: .55 }), links = [], HUBTOP = [0, GY + 128, 0];
    districts.forEach(function (D2, i) {
      var h = D2.hero, end = [h.x, h.top + 13, h.z], path = [];
      for (var s5 = 0; s5 <= 16; s5++) { var u5 = s5 / 16; path.push(new B.Vector3(HUBTOP[0] + (end[0] - HUBTOP[0]) * u5, HUBTOP[1] + (end[1] - HUBTOP[1]) * u5 + Math.sin(u5 * Math.PI) * 26, HUBTOP[2] + (end[2] - HUBTOP[2]) * u5)); }
      var tube = B.MeshBuilder.CreateTube("wlink" + i, { path: path, radius: .45, tessellation: 6 }, scene); tube.material = linkMat; keep(tube, "pub", true);
      links.push({ path: path, d: D2 });
    });
    var pulsePro = B.MeshBuilder.CreateSphere("wpulse", { diameter: 3.2, segments: 8 }, scene); pulsePro.material = mat("wpulsem", { emissive: [255, 255, 255] }); keep(pulsePro, "pub", true);
    var pulses = links.map(function (L5, i) { var m = i ? pulsePro.createInstance("wpi") : pulsePro; m.isPickable = false; return m; });
    var bbs = districts.map(function (D2, i) { return scene.getMeshByName("wbb" + i); });
    /* the story file: one file the audience follows through every scene */
    var tokMat = mat("wtokm", { emissive: red0() }), tok = B.MeshBuilder.CreateBox("wtok", { width: 6, height: 8, depth: .8 }, scene); tok.material = tokMat; tok.billboardMode = 2; keep(tok, "base", true);
    var beam = B.MeshBuilder.CreateCylinder("wbeam", { diameter: .9, height: 60, tessellation: 8 }, scene); var beamMat = mat("wbeamm", { emissive: red0(), alpha: .35, noDepth: true }); beam.material = beamMat; keep(beam, "base", true);
    function red0() { return PAL.red || [255, 77, 106]; }
    var home = alerts.length ? alerts[0] : [districts[0].hero.x, districts[0].hero.top, districts[0].hero.z], homeD = districts[0];
    districts.forEach(function (D2) { if (Math.abs(D2.hero.x - home[0]) < 60 && Math.abs(D2.hero.z - home[2]) < 60) homeD = D2; });
    var tokP = [home[0], home[1] + 8, home[2]], tokC = red0().slice();
    /* finish by family: glow for night, soft shadows for the model, outlines for graphic */
    var gl = null, GLOW = FAM === "night" ? .9 : FAM === "graphic" ? .35 : .3;
    try {
      if (B.GlowLayer) {
        gl = new B.GlowLayer("wglow", scene, { mainTextureFixedSize: 512, blurKernelSize: FAM === "night" ? 40 : 24 }); gl.intensity = GLOW;
        glowOnly.forEach(function (m) { gl.addIncludedOnlyMesh(m); });
        gl.customEmissiveTextureSelector = function (mesh, sub, m) { return m && m.opacityTexture === wt ? wt : null; };
      }
    } catch (e) { gl = null; }
    if (FAM === "model") try {
      var sg = new B.ShadowGenerator(1024, dirL); sg.useBlurExponentialShadowMap = true; sg.blurKernel = 16; sg.darkness = .35;
      casters.forEach(function (m) { sg.addShadowCaster(m); }); receivers.forEach(function (m) { m.receiveShadows = true; });
    } catch (e) { }
    if (FAM === "graphic") try { outlined.forEach(function (m) { m.enableEdgesRendering(.95); m.edgesWidth = 5; m.edgesColor = new B.Color4(ink[0] / 255, ink[1] / 255, ink[2] / 255, 1); }); } catch (e) { }

    try {
      var cst = document.createElement("style"); cst.setAttribute("data-looks", "city");
      var pb = LIGHT ? "rgba(255,255,255,.84)" : "rgba(7,11,24,.74)", pl = LIGHT ? "rgba(17,24,39,.10)" : "rgba(255,255,255,.12)";
      cst.textContent = "body.w-city:not(.at-open) #cap{padding:22px 26px;border-radius:" + (FAM === "graphic" ? "0" : "18px") + ";background:" + pb + ";-webkit-backdrop-filter:blur(12px) saturate(1.1);backdrop-filter:blur(12px) saturate(1.1);box-shadow:0 18px 50px -20px rgba(0,0,0,.45),inset 0 0 0 1px " + pl + (FAM === "graphic" ? ";border:3px solid rgb(" + ink.join(",") + ")" : "") + "}" +
        "body.w-city #labels .lbl.file{border-left:4px solid rgb(" + brand.map(function (v) { return v | 0; }).join(",") + ")!important}body.w-city #labels .lbl.file b::before,body.w-city #labels .lbl.alert b::before{content:\"\\1F4C4  \";font-weight:400}" + "body.w-city:not(.at-open) #cap .src{opacity:.8}body.w-city #labels .lbl{text-shadow:0 1px 3px " + (LIGHT ? "rgba(255,255,255,.9)" : "rgba(0,0,0,.85)") + "}";
      document.head.appendChild(cst); document.body.classList.add("w-city");
    } catch (eC) { }
    var cur = {}, tgt = WSTATES.intro, tKey = 0, en = {}, sKey = "intro"; for (var kk in WBASE) cur[kk] = 0;
    var neutral = FAM === "night" ? [255, 214, 150] : FAM === "model" ? [120, 140, 180] : [40, 44, 60], red = PAL.red || [255, 77, 106];
    function group(name, v) {
      var on = v > .01; G[name].forEach(function (m) { if (en[m.uniqueId] !== on) { m.setEnabled(on); en[m.uniqueId] = on; } if (on && !m.sourceMesh) m.visibility = Math.min(1, v); });
    }
    function sc(m, c, k) { m.emissiveColor.copyFromFloats(Math.min(1, c[0] / 255 * k), Math.min(1, c[1] / 255 * k), Math.min(1, c[2] / 255 * k)); }
    var W0 = {
      districts: districts, alerts: alerts, gantries: gant, stations: stations, frontier: { x: 0, y: GY + 212, z: FZ }, light: LIGHT, fam: FAM, RR: RR, RY: RY,
      tok: tokP, home: home,
      setKey: function (k, t, before) {
        var s0 = WSTATES[k] || WSTATES.intro, o = {}, kk; for (kk in s0) o[kk] = s0[kk];
        arr(before).forEach(function (b) { var c = WCARRY[b]; if (c) for (kk in c) o[kk] = Math.max(o[kk], c[kk]); });
        if (k === "tension") { o.col = 0; o.gain = 0; }
        tgt = o; tKey = t; sKey = WSTATES[k] ? k : "intro";
      },
      setGains: function (list) { districts.forEach(function (D2, i) { var f = list[i]; f = f && isFinite(f.after) && isFinite(f.before) ? f : null; D2.gainH = f ? Math.max(4, (f.after - f.before) * 1.7) : 0; D2.gainV = f; }); },
      train: function (t) { var th = trainAngle(0, t); return { th: th, p: [Math.cos(th) * RR, RY, Math.sin(th) * RR] }; },
      drone: function (t) { var p = dronePos(drones[0], t), q = dronePos(drones[0], t + .5); return { p: p, h: Math.atan2(q[2] - p[2], q[0] - p[0]) }; },
      update: function (t, dt) {
        var e = 1 - Math.pow(.18, dt);
        for (var kk in cur) cur[kk] += (tgt[kk] - cur[kk]) * e;
        group("base", 1); group("road", cur.road); group("rail", cur.rail); group("drones", cur.drones); group("dome", cur.dome); group("kb", cur.kb); group("pub", cur.pub); group("wires", cur.wire); group("fog", cur.fog); group("gain", cur.gain); group("scan", cur.scan);
        var pulse = .65 + .35 * Math.sin(t * 4.2);
        districts.forEach(function (D2, i) {
          var ramp = 1 - cur.ramp * (1 - wclamp((t - tKey - .6 - i * .5) / .9, .12, 1));
          var wc = wmix(neutral, D2.c, cur.col), k = (FAM === "night" ? 1 : .85) * (.15 + .85 * cur.win) * ramp;
          sc(D2.wm, wc, k);
          var ac = wmix(wc, red, cur.alert); sc(D2.am, ac, cur.alert > .05 ? (.5 + .5 * cur.alert * pulse) * 1.1 : k);
          var sk = cur.spoke; if (D2.edge) sc(D2.edge.material, D2.c, .12 + .88 * sk); sc(D2.spoke.material, D2.c, sk);
          var gh = Math.max(.01, D2.gainH * cur.gain); D2.gain.scaling.y = gh; D2.gain.position.y = D2.hero.top + gh / 2;
        });
        fogMat.alpha = cur.fog * (LIGHT ? .1 : .07);
        scanMat.alpha = cur.scan * (LIGHT ? .12 : .16); scan.position.y = GY + 6 + (Math.sin(t * 1.1) * .5 + .5) * 84;
        sc(beaconMat, brand, .25 + .75 * cur.beacon);
        if (kbMesh) kbMesh.rotation.y = t * .4;
        /* traffic */
        var jam = cur.alert;
        sc(carW.material, wmix(LIGHT ? [255, 196, 90] : [255, 236, 200], red, jam), 1);
        cars.forEach(function (c) { var u = ((t * c.sp * (.15 + .85 * cur.traffic) + c.ph) % 1 + 1) % 1, rr2 = c.inb ? 84 - 56 * u : 28 + 56 * u, lat = c.inb ? -1.6 : 1.6, a3 = c.d.a;
          c.m.position.set(Math.cos(a3) * rr2 - Math.sin(a3) * lat, GY + 1.3, Math.sin(a3) * rr2 + Math.cos(a3) * lat); c.m.rotation.y = Math.PI / 2 - a3; });
        roadCars.forEach(function (c) { var u = ((t * .03 + c.ph) % 1 + 1) % 1, zz = c.out ? Z0 + (Z1 - Z0 - 60) * u : Z1 - 60 - (Z1 - Z0 - 60) * u; c.m.position.set(c.out ? 5 : -5, GY + 1.3, zz); });
        /* trains and stations */
        trains.forEach(function (tr) { var th = trainAngle(tr.th0 / Math.PI, t) - tr.k * .072; tr.m.position.set(Math.cos(th) * RR, RY + 2.6, Math.sin(th) * RR); tr.m.rotation.y = -th; });
        stations.forEach(function (st2) { var near = 0; [0, 1].forEach(function (ti3) { var th = trainAngle(ti3, t), dd = Math.atan2(Math.sin(th - st2.th), Math.cos(th - st2.th)); if (dd > -.05 && dd < .45) near = 1; });
          sc(st2.m.material, near ? (st2.hot ? PAL.gold : GREEN) : brand, near ? 1.1 : .45); });
        /* drones */
        drones.forEach(function (dr, j) { var p = dronePos(dr, t); dr.m.position.set(p[0], p[1], p[2]); dr.m.rotation.y = t * 2 + j; var s3 = 1 + .25 * Math.sin(t * 6 + j); dr.m.scaling.set(s3, s3, s3); });
        /* live updates: every 3.2 s a pulse leaves the source and reaches every page at once */
        if (cur.pub > .01) {
          var ph5 = ((t / 3.2) % 1 + 1) % 1, u6 = wsmooth(Math.min(1, ph5 / .7)), arrive = ph5 > .7 ? 1 - (ph5 - .7) / .3 : 0;
          links.forEach(function (L5, i) { var pth = L5.path, f6 = u6 * (pth.length - 1), i6 = Math.min(pth.length - 2, Math.floor(f6)), r6 = f6 - i6, A6 = pth[i6], B6 = pth[i6 + 1];
            pulses[i].position.set(A6.x + (B6.x - A6.x) * r6, A6.y + (B6.y - A6.y) * r6, A6.z + (B6.z - A6.z) * r6);
            var s6 = ph5 > .7 ? .01 : 1; pulses[i].scaling.set(s6, s6, s6);
            if (bbs[i]) { var k6 = 1 + .14 * arrive * (sKey === "publish" ? 1 : 0); bbs[i].scaling.set(k6, k6, k6); } });
          linkMat.alpha = .25 + .35 * cur.pub * (sKey === "publish" ? 1 : .4);
        }
        /* the story file */
        var tp = [home[0], home[1] + 9 + Math.sin(t * 2) * .8, home[2]], tc = cur.col > .5 ? homeD.c : red0(), el = t - tKey;
        if (sKey === "tension") tc = red0();
        else if (sKey === "automate") { var tr0 = trains[0].m.position; tp = [tr0.x, tr0.y + 6, tr0.z]; tc = PAL.gold; }
        else if (sKey === "knowledge") { var ka = t * .4; tp = [Math.cos(ka) * 19, GY + 62 + Math.sin(t) * 2, Math.sin(ka) * 19]; tc = PILL.knowledge; }
        else if (sKey === "agents") { var dp = drones[0].m.position; tp = [dp.x, dp.y - 6, dp.z]; tc = accent; }
        else if (sKey === "publish") { tp = [0, GY + 132 + Math.sin(t * 2) * .8, 0]; tc = PILL.publish; }
        else if (sKey === "trust") tc = PAL.gold;
        else if (sKey === "roi") { var u5 = wsmooth(el / 14); tp = [5, GY + 6, Z0 + 20 + u5 * (GZ[2] + 30 - Z0 - 20)]; tc = homeD.c; }
        else if (sKey === "doors") { tp = [52, GY + 150, FZ]; tc = brand; }
        var te = (sKey === "automate" || sKey === "agents" || sKey === "knowledge") ? (1 - Math.pow(.002, dt)) : (1 - Math.pow(.25, dt));
        for (var q5 = 0; q5 < 3; q5++) { tokP[q5] += (tp[q5] - tokP[q5]) * te; tokC[q5] += (tc[q5] - tokC[q5]) * (1 - Math.pow(.2, dt)); }
        tok.position.set(tokP[0], tokP[1], tokP[2]); var tk = sKey === "tension" ? .7 + .5 * pulse : 1.05; sc(tokMat, tokC, tk);
        var showTok = sKey !== "intro" && sKey !== "hook"; tok.setEnabled(showTok); beam.setEnabled(showTok);
        beam.position.set(tokP[0], tokP[1] - 34, tokP[2]); sc(beamMat, tokC, 1); beamMat.alpha = (sKey === "roi" || sKey === "doors") ? .12 : .3;
        if (gl) gl.intensity = GLOW;
      }
    };
    try { W0.setGains(names.filter(function (f) { return isFinite(f.after) && isFinite(f.before); }).length ? names : []); } catch (eG) { }
    return W0;
  }

  /* every scene is a shot inside the same city: a camera move from a to b, or a follow */
  function shot(a, b, dur) { return { a: a, b: b, dur: dur }; }
  function hidden() { var o = []; for (var i = 0; i < N; i++) o.push(P(0, GY, 0, PAL.dim, 0, .01)); return o; }
  function yawFrom(x, z) { return -Math.PI / 2 - Math.atan2(z, x); }
  var TOKSUB = { tension: "", enrich: "Tagged in the fictional workflow", lift: "Now found, and cited, in answers", everyday: "Used to draft the work", automate: "In review: on the line, every step checked", knowledge: "Part of the knowledge base", publish: "The one copy every page reads from", agents: "An agent answers from it", trust: "Labelled, permissions kept", roi: "First on the road", doors: "Ready for every agent" };
  function wL(labels, s, extra) {
    var k0 = (extra && extra.key) || WKEY, fc = txt(obj(D.__step).fileCaption); if (k0 && TOKSUB[k0] != null) { labels = (labels || []).slice(); labels.push({ t: storyFile(), sub: fc || (k0 === "tension" ? txt(D.alert || WS.alert || "Overshared") : TOKSUB[k0]), tok: true, cls: k0 === "tension" ? "alert" : "file" }); } var L = { pts: hidden(), labels: labels || [], shot: s, cam: { d: s.a.d, el: s.a.el, yaw: s.a.yaw, tgt: s.a.tgt } }; for (var k in extra || {}) L[k] = extra[k]; return L; }
  var WLAYOUTS = {
    intro: function () { return wL([], shot({ tgt: [0, -40, 0], d: 640, el: .8, yaw: -.7 }, { tgt: [0, -30, 0], d: 430, el: .42, yaw: -.15 }, 9)); },
    hook: function () {
      var ds = WORLD.districts, lb = [];
      arr(D.bigNumbers).slice(0, 3).forEach(function (b, i) { var d2 = ds[(i * 2) % ds.length]; lb.push({ t: txt(b.v), sub: txt(b.l), x: d2.hero.x, y: d2.hero.top + 30, z: d2.hero.z, cls: i ? "" : "hi" }); });
      return wL(lb, shot({ tgt: [-70, -66, -30], d: 300, el: .34, yaw: .2 }, { tgt: [70, -66, -10], d: 250, el: .26, yaw: .95 }, 11));
    },
    tension: function () {
      var labels = [], al = WORLD.alerts, nm = arr(D.fileNames);
      al.slice(1, 4).forEach(function (q, i) { if (nm[i + 1]) labels.push({ t: txt(nm[i + 1]), x: q[0], y: q[1] + 16, z: q[2], cls: "warn" }); });
      var h0 = WORLD.home; return wL(labels, shot({ tgt: [h0[0] * .4, -60, h0[2] * .4], d: 300, el: .42, yaw: yawFrom(-h0[0], -h0[2]) - .6 }, { tgt: [h0[0], h0[1] - 6, h0[2]], d: 190, el: .36, yaw: yawFrom(-h0[0], -h0[2]) }, 11), { key: "tension" });
    },
    enrich: function () {
      var labels = WORLD.districts.map(function (d2) { return { t: d2.name, x: d2.hero.x, y: d2.hero.top + 12, z: d2.hero.z }; });
      labels.push({ t: txt((window.SB_STORYLINE || {}).product || "Demo assistant"), x: 0, y: GY + 136, z: 0, cls: "hi" });
      return wL(labels, shot({ tgt: [0, -88, 0], d: 280, el: .06, yaw: .9 }, { tgt: [0, -30, 0], d: 400, el: .55, yaw: 1.5 }, 9));
    },
    lift: function () {
      if (FN.length) WORLD.setGains(FN); var labels = [];
      WORLD.districts.forEach(function (d2) { var f = d2.gainV; if (!f) return; var dd = f.after - f.before;
        labels.push({ t: (dd >= 0 ? "+" : "") + fmt(dd), sub: d2.name + " \u00b7 " + fmt(f.before) + " \u2192 " + fmt(f.after), x: d2.hero.x, y: d2.hero.top + d2.gainH + 8, z: d2.hero.z, cls: f.name === txt(D.topFn) ? "hi" : "" }); });
      return wL(labels, shot({ tgt: [-90, -55, 20], d: 300, el: .16, yaw: -.5 }, { tgt: [90, -55, 20], d: 300, el: .24, yaw: .25 }, 11));
    },
    everyday: function () {
      var hm = WORLD.home, h = { x: hm[0], z: hm[2], top: hm[1] }, y = yawFrom(-h.x, -h.z), ev = obj(D.everyday), labels = [];
      if (ev.prompt) labels.push({ t: "\u201C" + txt(ev.prompt) + "\u201D", x: h.x, y: h.top + 34, z: h.z, cls: "prompt" });
      return wL(labels, shot({ tgt: [h.x * .5, -40, h.z * .5], d: 380, el: .62, yaw: y - .4 }, { tgt: [h.x, h.top - 6, h.z], d: 165, el: .34, yaw: y }, 7));
    },
    automate: function () {
      var labels = WORLD.stations.map(function (s2) { return { t: txt(s2.name), x: Math.cos(s2.th) * WORLD.RR, y: WORLD.RY + 16, z: Math.sin(s2.th) * WORLD.RR, cls: s2.hot ? "gold" : "" }; });
      var L = wL(labels, shot({ tgt: [0, -60, 0], d: 420, el: .5, yaw: 0 }, { tgt: [0, -60, 0], d: 420, el: .5, yaw: 0 }, 1));
      L.shot.follow = function (t) { var tr = WORLD.train(t); return { tgt: [tr.p[0], tr.p[1] + 6, tr.p[2]], d: 175, el: .5, yaw: -Math.PI / 2 - (tr.th - Math.PI / 5) }; };
      return L;
    },
    knowledge: function () {
      var kb = obj(D.knowledge), ds = WORLD.districts, labels = [{ t: txt(kb.center || "Knowledge base"), x: 0, y: GY + 132, z: 0, cls: "hi" }];
      arr(kb.sources).slice(0, 3).forEach(function (s2, i) { var d2 = ds[i % ds.length]; labels.push({ t: txt(s2), sub: "in", x: d2.hero.x, y: d2.hero.top + 10, z: d2.hero.z }); });
      arr(kb.outputs).slice(0, 3).forEach(function (s2, i) { var d2 = ds[(i + 3) % ds.length]; labels.push({ t: txt(s2), sub: "out", x: d2.hero.x, y: d2.hero.top + 10, z: d2.hero.z }); });
      return wL(labels, shot({ tgt: [0, -40, 0], d: 210, el: .22, yaw: -.2 }, { tgt: [0, -30, 0], d: 190, el: .3, yaw: 1.7 }, 16));
    },
    publish: function () {
      var labels = [], ex = txt(D.publishExample || "");
      WORLD.districts.slice(0, 4).forEach(function (d2, i) { labels.push({ t: wsList("pages", ["Page", "Newsletter", "Dashboard", "Agent answer"])[i] || "", sub: "live", x: d2.hero.x, y: d2.hero.top + 26, z: d2.hero.z }); });
      return wL(labels, shot({ tgt: [0, 20, 0], d: 120, el: .25, yaw: 2.2 }, { tgt: [0, -30, 0], d: 360, el: .5, yaw: 3.3 }, 12));
    },
    agents: function () {
      var ag = obj(D.agents), nodes = arr(ag.nodes).map(splitSmall), ds = WORLD.districts, labels = [];
      nodes.forEach(function (nd, i) { var d2 = ds[i % ds.length]; labels.push({ t: nd.t, sub: nd.sub, x: d2.hero.x, y: d2.hero.top + 34, z: d2.hero.z, cls: nd.sub && /soon/i.test(nd.sub) ? "soon" : "" }); });
      var hub = splitSmall(ag.hub); if (hub.t) labels.push({ t: hub.t, sub: hub.sub, x: 0, y: GY + 136, z: 0, cls: "hi" });
      var L = wL(labels, shot({ tgt: [0, -40, 0], d: 400, el: .45, yaw: 0 }, { tgt: [0, -40, 0], d: 400, el: .45, yaw: 0 }, 1));
      L.shot.follow = function (t) { var dr = WORLD.drone(t); return { tgt: [dr.p[0] * .55, dr.p[1] - 10, dr.p[2] * .55], d: 230, el: .3, yaw: -Math.PI / 2 - (dr.h + Math.PI) }; };
      return L;
    },
    trust: function () {
      var spots = [[-150, -10, 0], [150, 10, 0], [0, 60, -150], [0, -20, 150]], labels = [];
      arr(D.trust).slice(0, 4).forEach(function (s2, i) { labels.push({ t: txt(s2), x: spots[i][0], y: spots[i][1], z: spots[i][2], cls: "gold" }); });
      return wL(labels, shot({ tgt: [0, -50, 0], d: 300, el: .3, yaw: 3.1 }, { tgt: [0, -40, 0], d: 720, el: .55, yaw: 3.8 }, 9));
    },
    roi: function () {
      var labels = [], st = arr(obj(D.roi).stages), STG = wsList("stages", ["Crawl", "Walk", "Run"]);
      WORLD.gantries.forEach(function (g2, i) { var s2 = st[i] || {}; labels.push({ t: STG[i] + (s2.name ? " \u00b7 " + txt(s2.name) : ""), sub: txt(s2.note), x: 0, y: g2.y + 8, z: g2.z, cls: i === 2 ? "hi" : "" }); });
      var F = WORLD.frontier, c0 = window.SB_CUSTOMER || {};
      labels.push({ t: txt(obj(D.roi).frontier || WS.destination || "Frontier"), sub: txt(obj(D.roi).frontierNote || (WS.destinationnote ? WS.destinationnote.replace(/\{\{\s*short\s*\}\}/g, c0.shortname || c0.title || "") : (c0.shortname || c0.title ? (c0.shortname || c0.title) + ", as a Frontier firm" : ""))), x: F.x, y: F.y + 58, z: F.z, cls: "hi" });
      return wL(labels, shot({ tgt: [0, -50, 260], d: 330, el: .3, yaw: -.15 }, { tgt: [0, -10, 520], d: 560, el: .24, yaw: .1 }, 15), { far: 2400 });
    },
    doors: function () { return wL([], shot({ tgt: [0, -40, 120], d: 620, el: .62, yaw: -.6 }, { tgt: [0, 40, 760], d: 430, el: .12, yaw: .25 }, 13), { far: 2400 }); }
  };
  /* drives camT from the active shot; called every frame */
  function runShot(t) {
    if (!SHOT) return;
    var s = SHOT, f = s.follow ? s.follow(t) : null, v;
    if (f) v = f;
    else { var u = wsmooth((t - s.t0) / s.dur); v = { tgt: [0, 1, 2].map(function (i) { return s.a.tgt[i] + (s.b.tgt[i] - s.a.tgt[i]) * u; }), d: s.a.d + (s.b.d - s.a.d) * u, el: s.a.el + (s.b.el - s.a.el) * u, yaw: s.ya + (s.yb - s.ya) * u }; }
    camT.tx = v.tgt[0]; camT.ty = v.tgt[1]; camT.tz = v.tgt[2]; camT.d = v.d; camT.el = v.el; camT.spin = 0; camT.sway = .03;
    var y = v.yaw; if (f) { while (y - cam.yaw > Math.PI) y -= 6.283185; while (cam.yaw - y > Math.PI) y += 6.283185; }
    camT.yaw = y; yawBase = y;
  }
