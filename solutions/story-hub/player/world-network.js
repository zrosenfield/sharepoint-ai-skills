  /* ===================== world: NETWORK (an estate of connected nodes; agents, risk, rewind) ===================== */
  var NBEATS = ["overview", "incident", "investigate", "rewind", "protect", "govern", "prove", "restore", "close"];
  var NMAP = { intro: "overview", hook: "overview", tension: "incident", enrich: "investigate", lift: "investigate", everyday: "investigate", automate: "rewind", knowledge: "protect", publish: "protect", agents: "govern", trust: "prove", roi: "restore", doors: "close" };
  var NY = -20;
  function makeNetWorld(B, scene) {
    var bgc = hex(obj(TH.bg).base) || [11, 15, 30], LIGHT = (bgc[0] * .3 + bgc[1] * .59 + bgc[2] * .11) / 255 > .55;
    var C3 = function (c, k) { k = k == null ? 1 : k; return new B.Color3(Math.min(1, c[0] / 255 * k), Math.min(1, c[1] / 255 * k), Math.min(1, c[2] / 255 * k)); };
    var cust = window.SB_CUSTOMER || {}, brand = hex(cust.brandcolor) || PAL.blue;
    var CLEAN = LIGHT ? [20, 110, 190] : [70, 220, 255], RISK = PAL.red || [255, 70, 90], WARN = [255, 190, 60], DIM = LIGHT ? [170, 180, 196] : [70, 86, 120], GOLD = PAL.gold || [255, 200, 60], OK = [60, 225, 150];
    var glow = [], all = [];
    function mat(c, k, a) { var m = new B.StandardMaterial("nm", scene); m.disableLighting = true; m.diffuseColor = C3([0, 0, 0]); m.specularColor = C3([0, 0, 0]); m.emissiveColor = C3(c, k); m.fogEnabled = false; if (a != null) m.alpha = a; return m; }
    function keep(m, g) { m.isPickable = false; all.push(m); if (g) glow.push(m); return m; }
    function sc(m, c, k) { m.emissiveColor.copyFromFloats(Math.min(1, c[0] / 255 * k), Math.min(1, c[1] / 255 * k), Math.min(1, c[2] / 255 * k)); }
    function mixc(a, b, t) { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function V(x, y, z) { return new B.Vector3(x, y, z); }
    var r = rng(29);
    /* floor grid */
    var grid = B.MeshBuilder.CreateGround("ngrid", { width: 760, height: 760, subdivisions: 38 }, scene); grid.position.y = NY - 70;
    var gm = mat(LIGHT ? [150, 160, 180] : [40, 70, 120], 1, LIGHT ? .25 : .35); gm.wireframe = true; grid.material = gm; keep(grid);
    /* workloads (clusters) */
    var wl = wsList("districts", ["SharePoint", "OneDrive", "Teams", "Exchange", "Entra"]).filter(function (n) { return !/^agents?$/i.test(n); }).slice(0, 7);
    var K = wl.length, nodes = [], clusters = [];
    var SH = [function () { return B.MeshBuilder.CreateBox("n", { size: 5 }, scene); }, function () { return B.MeshBuilder.CreateCylinder("n", { diameter: 6, height: 2.2, tessellation: 18 }, scene); },
      function () { return B.MeshBuilder.CreateBox("n", { width: 7, height: 4.4, depth: 1 }, scene); }, function () { return B.MeshBuilder.CreateSphere("n", { diameter: 5.6, segments: 10 }, scene); },
      function () { return B.MeshBuilder.CreateTorus("n", { diameter: 5.6, thickness: 1.5, tessellation: 24 }, scene); }, function () { return B.MeshBuilder.CreatePolyhedron("n", { type: 2, size: 2.8 }, scene); },
      function () { return B.MeshBuilder.CreateCylinder("n", { diameter: 5, height: 5, tessellation: 6 }, scene); }];
    var PER = 22, RC = 175;
    wl.forEach(function (name, ci) {
      var a = -Math.PI / 2 + ci / K * Math.PI * 2, cx = Math.cos(a) * RC, cz = Math.sin(a) * RC, cy = NY + (ci % 2 ? 16 : -10), late = /teams|entra|identit/i.test(name);
      var cl = { name: name, x: cx, y: cy, z: cz, a: a, late: late, nodes: [] };
      var ring = B.MeshBuilder.CreateTorus("nring", { diameter: 112, thickness: .9, tessellation: 72 }, scene); ring.position.set(cx, cy - 24, cz); cl.ringMat = mat(GOLD, 1, 0); ring.material = cl.ringMat; keep(ring, true); cl.ring = ring;
      for (var j = 0; j < PER; j++) {
        var y1 = 1 - (j + .5) / PER * 2, rad = Math.sqrt(1 - y1 * y1), th = j * 2.39996 + ci, R = 34 + r() * 10;
        var m = SH[ci % SH.length](); m.position.set(cx + Math.cos(th) * rad * R, cy + y1 * R * .62, cz + Math.sin(th) * rad * R); m.rotation.y = r() * 3; m.rotation.x = r() * .5;
        var mm = mat(CLEAN, .9); m.material = mm; keep(m, true);
        var nd = { m: m, mat: mm, c: CLEAN.slice(), cl: cl, ci: ci, ph: r() * 6.28, touched: -1, wave: 0, home: [m.position.x, m.position.y, m.position.z], cur: [m.position.x, m.position.y, m.position.z] }; nodes.push(nd); cl.nodes.push(nd);
      }
      clusters.push(cl);
    });
    /* agents */
    var anames = wsList("agents", ["Contracts agent", "HR helper", "Sales assistant", "IT helpdesk agent", "Finance close agent", "Research agent"]);
    var agents = [], NA = Math.min(7, anames.length);
    for (var ai = 0; ai < NA; ai++) {
      var aa = -Math.PI / 2 + (ai + .5) / NA * Math.PI * 2, ax = Math.cos(aa) * 78, az = Math.sin(aa) * 78, ay = NY + 34 + (ai % 2) * 10;
      var am = B.MeshBuilder.CreatePolyhedron("nag", { type: 1, size: 5.5 }, scene); am.position.set(ax, ay, az); var amat = mat([235, 240, 255], 1); am.material = amat; keep(am, true);
      var halo = B.MeshBuilder.CreateTorus("nhalo", { diameter: 16, thickness: .5, tessellation: 40 }, scene); halo.position.set(ax, ay, az); var hmat = mat(CLEAN, .8, .7); halo.material = hmat; keep(halo, true);
      var reach = [];
      agents.push({ name: anames[ai], m: am, mat: amat, halo: halo, hmat: hmat, x: ax, y: ay, z: az, home: [ax, ay, az], reach: reach, col: [PAL.peri, PAL.teal, GOLD, PAL.coral || [255, 120, 120], PAL.violet, PAL.blue][ai % 6] });
    }
    /* the rogue agent touches nodes across the first four workloads; the story file is the first */
    var rogue = agents[0], touched = [];
    clusters.slice(0, 4).forEach(function (cl, ci) { cl.nodes.slice(0, 7).forEach(function (nd) { touched.push(nd); }); });
    touched.sort(function (p, q) { var dp = Math.hypot(p.m.position.x - rogue.x, p.m.position.z - rogue.z), dq = Math.hypot(q.m.position.x - rogue.x, q.m.position.z - rogue.z); return dp - dq; });
    touched.forEach(function (nd, i) { nd.touched = i; nd.wave = i < touched.length / 3 ? 0 : i < touched.length * 2 / 3 ? 1 : 2; });
    var fileNode = touched[0];
    var BZ = 150, BOARD = { agent: [62, NY + 40, BZ], cx: -40 }, colOf = {}, nCol = 0;
    touched.forEach(function (nd) { if (colOf[nd.ci] == null) colOf[nd.ci] = nCol++; });
    var rowN = {}; touched.forEach(function (nd) { var c = colOf[nd.ci]; rowN[c] = (rowN[c] || 0); nd.board = [18 - c * 44, NY + 66 - rowN[c] * 11, BZ]; nd.row = rowN[c]++; });
    BOARD.cols = Object.keys(colOf).map(function (ci) { return { cl: clusters[ci], x: 18 - colOf[ci] * 44, n: rowN[colOf[ci]] }; });
    var ITEMS = { sharepoint: ["Holiday pricing", "Store playbook", "Promo plans", "Supplier terms", "Ops wiki", "Pricing archive", "Store 112 site"], onedrive: ["Q4 markdowns.xlsx", "Price list v7.xlsx", "Promo calendar.docx", "Region notes.docx", "Vendor rates.xlsx", "Draft memo.docx", "Store map.pdf"],
      teams: ["#store-ops", "#pricing", "#holiday-war-room", "#merch", "#regional-leads", "#it-alerts", "#suppliers"], exchange: ["Store managers", "Pricing desk", "Regional VPs", "Supplier inbox", "Ops alerts", "Finance desk", "HR desk"], entra: ["Store ops group", "Pricing admins", "Agent ID", "Guest access", "Merch group", "Finance group", "HR group"] };
    var IT0 = wsList("items", null);
    touched.forEach(function (nd, i) { var k = String(nd.cl.name || "").replace(/[^A-Za-z0-9]/g, "").toLowerCase(), lst = ITEMS[k] || ITEMS.sharepoint; nd.item = IT0 && IT0[i] ? IT0[i] : lst[nd.row % lst.length]; });
    fileNode.item = storyFile();
    rogue.reach = touched.slice();
    agents.forEach(function (ag, i) { if (i) for (var k = 0; k < 14; k++) ag.reach.push(nodes[Math.floor(r() * nodes.length)]); });
    /* links: one line system per agent */
    agents.forEach(function (ag, i) {
      var lines = ag.reach.map(function (nd) { return [V(ag.x, ag.y, ag.z), nd.m.position.clone()]; });
      var ls = B.MeshBuilder.CreateLineSystem("nl" + i, { lines: lines, updatable: i === 0 }, scene); ls.color = C3(i ? ag.col : CLEAN, .9); ls.alpha = .5; ls.isPickable = false; all.push(ls); ag.ls = ls; ag.lines = lines;
    });
    /* packets travelling along links */
    var pkt = B.MeshBuilder.CreateSphere("npk", { diameter: 1.8, segments: 6 }, scene), pmat = mat([255, 255, 255], 1); pkt.material = pmat; keep(pkt, true);
    var rpkt = B.MeshBuilder.CreateSphere("nrpk", { diameter: 2.4, segments: 6 }, scene), rpmat = mat(RISK, 1.1); rpkt.material = rpmat; keep(rpkt, true);
    var packets = [];
    for (var pi = 0; pi < 48; pi++) { var isR = pi < 16, ag2 = isR ? rogue : agents[1 + (pi % (NA - 1))]; var im = pi === 0 ? rpkt : pi === 16 ? pkt : (isR ? rpkt : pkt).createInstance("npi"); im.isPickable = false;
      packets.push({ m: im, ag: ag2, nd: ag2.reach[Math.floor(r() * ag2.reach.length)], ph: r(), sp: .25 + r() * .3, rogue: isR }); }
    /* Agent 365 hub, shadow agents, registry ring */
    var hub = B.MeshBuilder.CreateIcoSphere("nhub", { radius: 12, subdivisions: 2 }, scene); hub.position.set(0, NY + 34, 0); var hubMat = mat(brand, .35); hub.material = hubMat; keep(hub, true);
    var reg = B.MeshBuilder.CreateTorus("nreg", { diameter: 190, thickness: .8, tessellation: 96 }, scene); reg.position.set(0, NY + 38, 0); var regMat = mat(brand, 1, 0); reg.material = regMat; keep(reg, true);
    var hubLines = B.MeshBuilder.CreateLineSystem("nhl", { lines: agents.map(function (ag) { return [V(0, NY + 34, 0), V(ag.x, ag.y, ag.z)]; }) }, scene); hubLines.color = C3(brand, 1); hubLines.alpha = 0; all.push(hubLines);
    var shadows = [0, 1].map(function (k) { var m = B.MeshBuilder.CreatePolyhedron("nsh", { type: 1, size: 5 }, scene); var sm = mat(DIM, 1); m.material = sm; keep(m, true);
      var a0 = k ? 2.4 : -.9; return { m: m, mat: sm, from: [Math.cos(a0) * 330, NY + 60, Math.sin(a0) * 330], to: [Math.cos(a0) * 95, NY + 38, Math.sin(a0) * 95] }; });
    var badges = agents.map(function (ag) { var b = B.MeshBuilder.CreateSphere("nbd", { diameter: 2.6, segments: 8 }, scene); b.material = mat(GOLD, 1); keep(b, true); return b; });
    /* proof lattice */
    var lat = B.MeshBuilder.CreateSphere("nlat", { diameter: 520, segments: 12 }, scene); lat.position.y = NY; var latMat = mat(GOLD, .8, 0); latMat.wireframe = true; lat.material = latMat; keep(lat);
    /* the customer's logo above the hub for the close */
    var logoCard = null;
    try { var svg = String(cust.logo || ""); if (/^\s*<svg[\s>]/i.test(svg)) {
      var lt = new B.DynamicTexture("nlogo", { width: 512, height: 256 }, scene, true), lg = lt.getContext(), im2 = new Image(); lg.fillStyle = "#fff"; lg.fillRect(0, 0, 512, 256); lt.update();
      if (!/xmlns=/.test(svg)) svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
      im2.onload = function () { try { var s2 = Math.min(440 / (im2.width || 440), 180 / (im2.height || 180)), w2 = (im2.width || 440) * s2, h2 = (im2.height || 180) * s2; lg.fillStyle = "#fff"; lg.fillRect(0, 0, 512, 256); lg.drawImage(im2, (512 - w2) / 2, (256 - h2) / 2, w2, h2); lt.update(); } catch (e) { } };
      im2.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      logoCard = B.MeshBuilder.CreatePlane("nlc", { width: 48, height: 24 }, scene); logoCard.position.set(0, NY + 70, 0); logoCard.billboardMode = 7;
      var lm = new B.StandardMaterial("nlcm", scene); lm.disableLighting = true; lm.emissiveTexture = lt; lm.diffuseColor = C3([0, 0, 0]); lm.specularColor = C3([0, 0, 0]); lm.backFaceCulling = false; logoCard.material = lm; keep(logoCard);
    } } catch (e) { }
    /* glow */
    var gl = null; try { if (B.GlowLayer) { gl = new B.GlowLayer("nglow", scene, { mainTextureFixedSize: 512, blurKernelSize: 32 }); gl.intensity = LIGHT ? .35 : .85; glow.forEach(function (m) { gl.addIncludedOnlyMesh(m); }); } } catch (e) { }
    if (!LIGHT) { var hl = new B.HemisphericLight("nhl2", V(0, 1, 0), scene); hl.intensity = .2; }
    /* the activity timeline (HTML, along the bottom of the 3D view) */
    var spikeT = WS.spike || "2:14 AM", goodT = WS.goodpoint || "2:13 AM", tl = null, tlBars = [], tlMark = null, tlNote = null;
    try {
      var st0 = document.createElement("style"); st0.setAttribute("data-looks", "net");
      var fg = LIGHT ? "#1b2440" : "#E6ECFF", bgp = LIGHT ? "rgba(255,255,255,.86)" : "rgba(6,12,28,.78)";
      st0.textContent = ".wtl{position:fixed;right:max(24px,4vw);bottom:104px;width:min(520px,44vw);z-index:9;padding:12px 14px 10px;border-radius:14px;background:" + bgp + ";-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 14px 40px -18px rgba(0,0,0,.6),inset 0 0 0 1px rgba(127,160,255,.25);color:" + fg + ";font:600 11px/1.3 'Segoe UI',sans-serif;opacity:0;transform:translateY(10px);transition:opacity .5s,transform .5s;pointer-events:none}" +
        ".wtl.on{opacity:1;transform:none}.wtl .hd{display:flex;justify-content:space-between;letter-spacing:.08em;text-transform:uppercase;opacity:.75;margin-bottom:22px}.wtl .hd .st{opacity:.9}.wtl .bars{position:relative;display:flex;align-items:flex-end;gap:2px;height:56px}" +
        ".wtl .bars i{flex:1;border-radius:2px 2px 0 0;background:rgb(" + CLEAN.join(",") + ");opacity:.55;transition:background .4s,opacity .4s}.wtl .bars i.sp{background:rgb(" + RISK.join(",") + ");opacity:1}.wtl .bars i.ok{background:rgb(" + OK.join(",") + ");opacity:.9}" +
        ".wtl .mk{position:absolute;top:-6px;bottom:-4px;width:2px;background:" + fg + ";box-shadow:0 0 10px " + fg + "}.wtl .mk b{position:absolute;top:-18px;right:6px;white-space:nowrap;font-size:10.5px;padding:1px 6px;border-radius:5px;background:"+bgp+"}.wtl .ax{display:flex;justify-content:space-between;opacity:.6;margin-top:5px;font-weight:500}.wtl .nt{margin-top:6px;font-weight:600}" +
        "@media (max-width:900px){.wtl{display:none}}";
      document.head.appendChild(st0);
      tl = document.createElement("div"); tl.className = "wtl"; tl.setAttribute("aria-hidden", "true");
      var days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], bh = "";
      for (var bi = 0; bi < 42; bi++) { var spk = bi === 37 || bi === 38, h0 = spk ? (bi === 37 ? 100 : 82) : 12 + ((bi * 37) % 23) + (bi % 6 === 2 ? 14 : 0); bh += '<i style="height:' + h0 + '%"' + (spk ? ' data-sp="1"' : "") + "></i>"; }
      tl.innerHTML = '<div class="hd"><span>' + esc(rogue.name) + ' \u00b7 7 days of activity</span><span class="st"></span></div><div class="bars">' + bh + '<span class="mk"><b></b></span></div><div class="ax">' + days.map(function (d) { return "<span>" + d + "</span>"; }).join("") + '</div><div class="nt"></div>';
      document.body.appendChild(tl); tlBars = Array.prototype.slice.call(tl.querySelectorAll(".bars i")); tlMark = tl.querySelector(".mk"); tlNote = tl.querySelector(".nt");
    } catch (e) { tl = null; }
    function tlSet(on, mode, u) {
      if (!tl) return; tl.classList.toggle("on", !!on); if (!on) return;
      var pos = mode === "rewind" ? 38 - u * 1.4 : 38.5, pct = (pos + .5) / 42 * 100;
      tlMark.style.left = pct + "%"; tlMark.style.display = mode === "overview" ? "none" : "";
      tlMark.querySelector("b").textContent = mode === "rewind" ? (u > .98 ? "Rewound to " + goodT : "Rewinding\u2026") : spikeT + " spike";
      tlBars.forEach(function (b, i) { var sp = b.getAttribute("data-sp"); b.className = sp ? (mode === "rewind" && u > .98 ? "ok" : (mode === "incident" && u < .5 ? "" : "sp")) : ""; });
      tl.querySelector(".st").textContent = "";
      tlNote.textContent = mode === "rewind" ? "Owners confirmed \u00b7 rewinding " + touched.length + " items to " + goodT : mode === "investigate" ? touched.length + " items touched across " + Math.min(4, K) + " workloads" : "";
    }
    try { var cst = document.createElement("style"); cst.setAttribute("data-looks", "netcap"); var pb = LIGHT ? "rgba(255,255,255,.84)" : "rgba(7,11,24,.74)";
      cst.textContent = "body.w-city:not(.at-open) #cap{padding:22px 26px;border-radius:18px;background:" + pb + ";-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 18px 50px -20px rgba(0,0,0,.45),inset 0 0 0 1px rgba(127,160,255,.18)}body.w-city #labels .lbl{text-shadow:0 1px 3px rgba(0,0,0,.8)}";
      document.head.appendChild(cst); document.body.classList.add("w-city"); } catch (e) { }
    /* state */
    var beat = "overview", tB = 0, past = {}, cam0 = null;
    all.forEach(function (m) { m.setEnabled(true); });
    var W = {
      kind: "network", clusters: clusters, agents: agents, rogue: rogue, board: BOARD, touched: touched, fileNode: fileNode, hubPos: [0, NY + 34, 0], tok: [0, 0, 0], home: [0, 0, 0], light: LIGHT, fam: "night",
      setKey: function (b, t, before) { beat = NBEATS.indexOf(b) >= 0 ? b : "overview"; tB = t; past = {}; arr(before).forEach(function (x) { past[x] = 1; }); },
      train: function (t) { var a = t * .5; return { th: a, p: [rogue.x + Math.cos(a) * 30, rogue.y, rogue.z + Math.sin(a) * 30] }; },
      drone: function (t) { return { p: [rogue.x, rogue.y, rogue.z], h: t * .3 }; },
      update: function (t, dt) {
        var el = t - tB, isI = beat === "incident", isV = beat === "investigate", isR = beat === "rewind", isRS = beat === "restore";
        var rewound = past.rewind || (isR && false), focus = (isV || isR) ? 1 : 0, onBoard = isV || isR;
        var spread = isI ? Math.min(1, el / 6) : (past.incident || isV || isR) ? 1 : 0, rw = isR ? Math.max(0, Math.min(1, (el - 1.5) / 6.5)) : (past.rewind ? 1 : 0);
        var protectedOn = past.protect || beat === "protect", governed = past.govern || beat === "govern";
        nodes.forEach(function (nd) {
          var c = CLEAN, k = .9, a = 1;
          if (nd.cl.late && !protectedOn) { c = DIM; k = .7; }
          if (nd.touched >= 0) {
            var hit = spread * touched.length > nd.touched, back = rw * touched.length > (touched.length - 1 - nd.touched);
            if (hit && !back && !past.rewind) { c = RISK; k = 1 + .25 * Math.sin(t * 6 + nd.ph); }
            else if (hit && (back || past.rewind) && (isR || past.rewind)) { c = isR && rw < 1 ? OK : CLEAN; k = 1; }
            if (isRS) { var wv = Math.max(0, Math.min(1, (el - 1 - nd.wave * 3) / 1.5)); c = mixc(DIM, OK, wv); k = .5 + .6 * wv; }
          } else if (focus) { a = .12; }
          if (beat === "close" || beat === "prove") { if (!(nd.cl.late && !protectedOn)) c = CLEAN; }
          sc(nd.mat, c, k); nd.mat.alpha = a;
          var tg = (onBoard && nd.board) ? nd.board : nd.home, ez = 1 - Math.pow(.08, dt);
          for (var q = 0; q < 3; q++) nd.cur[q] += (tg[q] - nd.cur[q]) * ez;
          var bob = onBoard && nd.board ? 0 : Math.sin(t * .8 + nd.ph) * 1.2; nd.m.position.set(nd.cur[0], nd.cur[1] + bob, nd.cur[2]); nd.m.rotation.y += dt * .3;
        });
        clusters.forEach(function (cl) { cl.ringMat.alpha = (cl.late && protectedOn) ? (beat === "protect" ? .9 : .4) : 0; cl.ring.rotation.y = t * .2; });
        var redRogue = (isI && el > .8) || ((past.incident || isV) && !past.rewind && !isR) || (isR && rw < .99);
        var ag0 = agents[0], tg0 = onBoard ? BOARD.agent : ag0.home, e0 = 1 - Math.pow(.08, dt);
        ag0.x += (tg0[0] - ag0.x) * e0; ag0.y += (tg0[1] - ag0.y) * e0; ag0.z += (tg0[2] - ag0.z) * e0; ag0.m.position.set(ag0.x, ag0.y, ag0.z); ag0.halo.position.set(ag0.x, ag0.y, ag0.z);
        ag0.lines.forEach(function (ln, k) { var nd = ag0.reach[k], back = isR ? rw * touched.length > (touched.length - 1 - nd.touched) : (past.rewind && !isRS && beat !== "overview"), u = back ? 0 : 1;
          ln[0].copyFromFloats(ag0.x, ag0.y, ag0.z); var p2 = nd.m.position; ln[1].copyFromFloats(ag0.x + (p2.x - ag0.x) * u, ag0.y + (p2.y - ag0.y) * u, ag0.z + (p2.z - ag0.z) * u); });
        try { B.MeshBuilder.CreateLineSystem("nl0", { lines: ag0.lines, instance: ag0.ls }); } catch (eL) { }
        agents.forEach(function (ag, i) {
          var rr2 = i === 0 && redRogue; sc(ag.mat, rr2 ? RISK : [235, 240, 255], rr2 ? 1.1 + .3 * Math.sin(t * 8) : 1); sc(ag.hmat, governed ? GOLD : (rr2 ? RISK : CLEAN), .9);
          ag.halo.rotation.x = t * .6 + i; ag.halo.rotation.z = t * .4; ag.ls.color = C3(rr2 ? RISK : (governed ? GOLD : (i ? ag.col : CLEAN)), .95);
          ag.ls.alpha = focus ? (i === 0 ? .95 : .03) : (i === 0 && (isI || redRogue) ? .9 : .5);
          var s2 = i === 0 && (isI || isV) ? 1.5 : 1; ag.m.scaling.set(s2, s2, s2); ag.m.rotation.y = t * (i === 0 && redRogue ? 2.5 : .8);
          badges[i].setEnabled(governed); badges[i].position.set(ag.x + Math.cos(t * 1.5 + i) * 9, ag.y + 6, ag.z + Math.sin(t * 1.5 + i) * 9);
        });
        packets.forEach(function (p) {
          var vis = p.rogue ? (isI || (isV && !past.rewind)) : !focus; p.m.setEnabled(vis); if (!vis) return;
          var sp = p.rogue && isI ? p.sp * 2.2 : p.sp, u = ((t * sp + p.ph) % 1); if (u < (p.lu || 0)) p.nd = p.ag.reach[Math.floor(Math.random() * p.ag.reach.length)]; p.lu = u;
          var q = p.nd.m.position; p.m.position.set(p.ag.x + (q.x - p.ag.x) * u, p.ag.y + (q.y - p.ag.y) * u, p.ag.z + (q.z - p.ag.z) * u);
        });
        var gv = beat === "govern" ? Math.min(1, el / 4) : governed ? 1 : 0;
        sc(hubMat, brand, .35 + .75 * (governed ? 1 : 0) + .15 * Math.sin(t * 2)); hub.rotation.y = t * .3; regMat.alpha = gv * .8; reg.rotation.y = -t * .1; hubLines.alpha = gv * .7;
        shadows.forEach(function (s, i) { var u = beat === "govern" ? Math.max(0, Math.min(1, (el - 1.5 - i) / 3)) : (governed ? 1 : 0); u = u * u * (3 - 2 * u);
          s.m.position.set(s.from[0] + (s.to[0] - s.from[0]) * u, s.from[1] + (s.to[1] - s.from[1]) * u, s.from[2] + (s.to[2] - s.from[2]) * u); sc(s.mat, u > .95 ? GOLD : DIM, 1); s.m.rotation.y = t; });
        latMat.alpha = beat === "prove" ? Math.min(.35, el / 6) : (past.prove ? .08 : 0); lat.rotation.y = t * .03;
        if (logoCard) logoCard.setEnabled(beat === "close" || beat === "overview");
        tlSet(isI || isV || isR, isR ? "rewind" : isI ? "incident" : "investigate", isR ? rw : (isI ? Math.min(1, el / 6) : 1));
        var fp = fileNode.m.position; W.tok[0] = fp.x; W.tok[1] = fp.y + 4; W.tok[2] = fp.z;
        if (gl) gl.intensity = LIGHT ? .35 : .85;
      }
    };
    return W;
  }
  function cpos(cl, dy) { return [cl.x, cl.y + (dy || 0), cl.z]; }
  var NLAYOUTS = {
    overview: function () {
      var labels = WORLD.clusters.map(function (cl) { return { t: cl.name, x: cl.x, y: cl.y + 46, z: cl.z }; });
      WORLD.agents.forEach(function (ag) { labels.push({ t: ag.name, sub: "touches " + ag.reach.length + " items", x: ag.home[0], y: ag.home[1] + 14, z: ag.home[2], cls: "floor" }); });
      arr(D.bigNumbers).slice(0, 3).forEach(function (b, i) { var cl = WORLD.clusters[(i * 2) % WORLD.clusters.length]; labels.push({ t: txt(b.v), sub: txt(b.l), x: cl.x * .55, y: NY + 90, z: cl.z * .55, cls: i ? "" : "hi" }); });
      return wL(labels, shot({ tgt: [0, NY, 0], d: 900, el: .75, yaw: -.6 }, { tgt: [0, NY, 0], d: 560, el: .42, yaw: .1 }, 12));
    },
    incident: function () {
      var g = WORLD.rogue, labels = [{ t: g.name, sub: WS.impact || (WORLD.touched.length + " items changed overnight"), x: g.x, y: g.y + 18, z: g.z, cls: "alert" }];
      return wL(labels, shot({ tgt: [g.x * .4, NY + 10, g.z * .4], d: 460, el: .4, yaw: yawFrom(-g.x, -g.z) - .5 }, { tgt: [g.x, g.y, g.z], d: 150, el: .22, yaw: yawFrom(-g.x, -g.z) }, 6), { key: "tension" });
    },
    investigate: function () {
      var g = WORLD.rogue, B0 = WORLD.board, labels = [{ t: g.name, sub: WORLD.touched.length + " items changed \u00b7 " + (WS.spike || "2:14 AM"), x: B0.agent[0], y: B0.agent[1] + 16, z: B0.agent[2], cls: "alert" }];
      B0.cols.forEach(function (c) { labels.push({ t: c.cl.name, sub: c.n + " touched", x: c.x, y: NY + 82, z: B0.agent[2], cls: "warn" }); });
      WORLD.touched.forEach(function (nd) { if (nd.row < 2 && nd !== WORLD.fileNode) labels.push({ t: nd.item, x: nd.board[0], y: nd.board[1] + 3, z: nd.board[2], cls: "tick" }); });
      return wL(labels, shot({ tgt: [-10, NY + 40, B0.agent[2]], d: 330, el: .3, yaw: Math.PI - .35 }, { tgt: [-15, NY + 42, B0.agent[2]], d: 250, el: .14, yaw: Math.PI - .08 }, 9));
    },
    rewind: function () {
      var B0 = WORLD.board, au = obj(D.automate), gates = arr(au.gates), labels = [];
      gates.slice(0, 4).forEach(function (gn, i) { labels.push({ t: (i + 1) + " \u00b7 " + txt(gn), x: 40 - i * 46, y: NY + 100, z: B0.agent[2], cls: i === 3 ? "gold" : "" }); });
      labels.push({ t: WORLD.rogue.name, sub: "rewinding to " + (WS.goodpoint || "2:13 AM"), x: B0.agent[0], y: B0.agent[1] + 16, z: B0.agent[2], cls: "gold" });
      return wL(labels, shot({ tgt: [-15, NY + 42, B0.agent[2]], d: 250, el: .14, yaw: Math.PI - .08 }, { tgt: [-15, NY + 45, B0.agent[2]], d: 290, el: .22, yaw: Math.PI + .12 }, 12));
    },
    protect: function () {
      var kb = obj(D.knowledge), late = WORLD.clusters.filter(function (c) { return c.late; }), labels = [{ t: txt(kb.center || "Backup"), x: 0, y: NY + 60, z: 0, cls: "hi" }];
      (late.length ? late : WORLD.clusters.slice(-2)).forEach(function (cl) { labels.push({ t: cl.name, sub: "now protected", x: cl.x, y: cl.y + 50, z: cl.z, cls: "gold" }); });
      var c0 = (late[0] || WORLD.clusters[0]);
      return wL(labels, shot({ tgt: [c0.x * .5, NY, c0.z * .5], d: 420, el: .35, yaw: yawFrom(-c0.x, -c0.z) - .8 }, { tgt: [c0.x * .5, NY, c0.z * .5], d: 380, el: .3, yaw: yawFrom(-c0.x, -c0.z) + .8 }, 16));
    },
    govern: function () {
      var ag = obj(D.agents), hub = splitSmall(ag.hub), labels = [{ t: hub.t || WS.hub || "Agent 365", sub: hub.sub || "every agent, one registry", x: 0, y: NY + 56, z: 0, cls: "hi" }];
      arr(ag.nodes).map(splitSmall).slice(0, 4).forEach(function (nd, i) { var a = WORLD.agents[(i * 2 + 1) % WORLD.agents.length]; labels.push({ t: nd.t, sub: nd.sub, x: a.x, y: a.y + 16, z: a.z }); });
      return wL(labels, shot({ tgt: [0, NY + 20, 0], d: 380, el: .5, yaw: .3 }, { tgt: [0, NY + 20, 0], d: 430, el: 1.25, yaw: 1.2 }, 12));
    },
    prove: function () {
      var spots = [[-230, NY + 40, 0], [230, NY + 60, 0], [0, NY + 140, -230], [0, NY + 10, 230]], labels = [];
      arr(D.trust).slice(0, 4).forEach(function (s2, i) { labels.push({ t: txt(s2), x: spots[i][0], y: spots[i][1], z: spots[i][2], cls: "gold" }); });
      return wL(labels, shot({ tgt: [0, NY, 0], d: 620, el: .3, yaw: 2.4 }, { tgt: [0, NY, 0], d: 820, el: .45, yaw: 3.0 }, 12));
    },
    restore: function () {
      var st = arr(obj(D.roi).stages), STG = wsList("stages", ["First", "Next", "Then"]), labels = [];
      [0, 1, 2].forEach(function (w) { var nd = WORLD.touched.filter(function (x) { return x.wave === w; })[0]; if (!nd) return; var p = nd.m.position, s2 = st[w] || {};
        labels.push({ t: (STG[w] || "") + (s2.name ? " \u00b7 " + txt(s2.name) : ""), sub: txt(s2.note), x: p.x, y: p.y + 22, z: p.z, cls: w === 0 ? "hi" : "" }); });
      var f = WORLD.fileNode.m.position;
      return wL(labels, shot({ tgt: [f.x, NY, f.z], d: 220, el: .3, yaw: yawFrom(-f.x, -f.z) - .4 }, { tgt: [f.x * .4, NY, f.z * .4], d: 420, el: .45, yaw: yawFrom(-f.x, -f.z) + .6 }, 12));
    },
    close: function () {
      var c0 = window.SB_CUSTOMER || {}, labels = [{ t: txt(WS.destination || "Back to work"), sub: txt((WS.destinationnote || "").replace(/\{\{\s*short\s*\}\}/g, c0.shortname || c0.title || "")), x: 0, y: NY + 96, z: 0, cls: "hi" }];
      return wL(labels, shot({ tgt: [0, NY + 30, 0], d: 360, el: .25, yaw: -.4 }, { tgt: [0, NY + 20, 0], d: 720, el: .5, yaw: .3 }, 13), { far: 2400 });
    }
  };
