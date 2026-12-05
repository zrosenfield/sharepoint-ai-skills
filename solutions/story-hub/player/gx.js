  /* ---------- Fictional recovery console, recreated in HTML (sharp at any size; illustrative data) ---------- */
  function gxIc(d) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function gxShell(inner) {
    var rail = ["M3 5h14v10H3zM8 5v10", "M10 4v12M4 10h12", "M9 15a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM13.5 13.5 17 17", "M4 4v12M8 4v12M12 4l4 12", "M7 6l-4 4 4 4M13 6l4 4-4 4", "M4 7h12v9H4zM7 7V5h6v2", "M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z"].map(function (d, i) { return '<i' + (i === 0 ? ' class="on"' : "") + ">" + gxIc(d) + "</i>"; }).join("");
    return '<div class="gx"><div class="gx-rail">' + rail + '</div><div class="gx-main"><div class="gx-bar"><span class="gx-tag">Illustrative</span></div>' +
      '<div class="gx-top"><span class="gx-logo">' + gxIc("M5 4h10v12H5zM8 8h4M8 11h4") + '</span><div><b>Fictional recovery console</b><small>Independent fictional demonstration</small></div></div>' + inner + "</div></div>";
  }
  function gxAgents() { return wsList("agents", ["Contracts agent", "HR helper", "Sales assistant", "IT helpdesk agent"]); }
  function gxRisky() {
    var a = gxAgents(), sp = WS.spike || "2:14 AM";
    var bars = function (spike) { var h = ""; for (var i = 0; i < 28; i++) { var v = spike && (i === 25 || i === 26) ? (i === 25 ? 100 : 80) : 14 + ((i * 37 + (spike ? 3 : 11)) % 28); h += '<i style="height:' + v + '%"' + (spike && v > 70 ? ' class="sp"' : "") + "></i>"; } return '<span class="gx-spark">' + h + "</span>"; };
    var rows = [[a[0], "High", "1,240", true], [a[3] || a[1], "Medium", "86", false], [a[1], "Low", "12", false]];
    return '<div class="gx-chat"><div class="gx-me">Agent rewind</div><div class="gx-bot"><p>These agents changed content in the last 7 days. One shows an unusual spike at <b>' + esc(sp) + "</b>.</p>" +
      '<div class="gx-tbl">' + rows.map(function (r, i) { return '<div class="gx-row' + (r[3] ? " sel" : "") + '" style="animation-delay:' + (.6 + i * .25).toFixed(2) + 's"><span class="gx-ag">' + gxIc("M10 3l6 3.5v7L10 17l-6-3.5v-7z") + "<b>" + esc(r[0]) + '</b></span><span class="gx-risk r' + i + '">' + r[1] + "</span>" + bars(r[3]) + "<em>" + r[2] + " items</em></div>"; }).join("") + "</div>" +
      '<div class="gx-btns"><span class="b1">Review ' + esc(a[0]) + '</span><span class="b2">Choose another agent</span></div></div></div>';
  }
  function gxRewind() {
    var a = gxAgents()[0], gp = WS.goodpoint || "2:13 AM", wl = wsList("districts", ["SharePoint", "OneDrive", "Teams", "Exchange"]).filter(function (x) { return !/agents?|entra/i.test(x); }).slice(0, 4), n = [612, 418, 3, 12];
    return '<div class="gx-chat"><div class="gx-me">Rewind ' + esc(a) + " to before the spike</div>" +
      '<div class="gx-bot"><p>Restore point <b>' + esc(gp) + "</b>, confirmed with the site and channel owners. Rewinding only what " + esc(a) + " changed:</p>" +
      '<div class="gx-tbl">' + wl.map(function (w, i) { return '<div class="gx-row rw" style="animation-delay:' + (.5 + i * .2).toFixed(2) + 's"><b>' + esc(w) + "</b><em>" + (n[i] || 5) + ' items</em><span class="gx-prog"><i style="animation-delay:' + (1.2 + i * .7).toFixed(2) + 's"></i></span><span class="gx-done" style="animation-delay:' + (2.6 + i * .7).toFixed(2) + 's">' + gxIc("M5 10l3 3 7-7") + "</span></div>"; }).join("") + "</div>" +
      '<p class="gx-note">Most recently edited sites first \u00b7 everything else keeps running</p></div></div>';
  }
