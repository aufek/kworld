/* Tiny Prototype - storybook scene art: map, buildings, room / store / park / bakery
   backdrops and playground equipment.  Plain browser JS (no modules). */
(function () {
  var TT = (window.TT = window.TT || {});
  TT.art = TT.art || {};

  var uid = 0;
  var OL = "#3d2c29";
  var defsAcc = [];

  /* ---------- helpers ---------- */
  function f(n) {
    return Math.round(n * 10) / 10;
  }
  function hex2rgb(h) {
    h = String(h || "#888888").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) n = 0x888888;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    var A = hex2rgb(a);
    var B = hex2rgb(b);
    var s = "#";
    for (var i = 0; i < 3; i++) {
      var v = Math.max(0, Math.min(255, Math.round(A[i] + (B[i] - A[i]) * t)));
      s += (v < 16 ? "0" : "") + v.toString(16);
    }
    return s;
  }
  function lighten(c, t) {
    return mix(c, "#ffffff", t);
  }
  function darken(c, t) {
    return mix(c, "#3d2c29", t);
  }
  function nid() {
    uid += 1;
    return "sc" + uid;
  }
  function addDef(s) {
    defsAcc.push(s);
  }
  function lg(c1, c2, x2, y2) {
    var id = nid();
    addDef('<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 == null ? 1 : y2) + '"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>');
    return "url(#" + id + ")";
  }
  function lg3(c1, c2, c3) {
    var id = nid();
    addDef('<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".55" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></linearGradient>');
    return "url(#" + id + ")";
  }
  function rg(c1, c2, op1, op2) {
    var id = nid();
    addDef('<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c1 + '" stop-opacity="' + (op1 == null ? 1 : op1) + '"/><stop offset="1" stop-color="' + c2 + '" stop-opacity="' + (op2 == null ? 0 : op2) + '"/></radialGradient>');
    return "url(#" + id + ")";
  }
  function P(d, fill, sw, extra) {
    return '<path d="' + d + '" fill="' + (fill || "none") + '" stroke="' + (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra ? " " + extra : "") + "/>";
  }
  function L(d, col, w, op, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (op != null ? ' opacity="' + op + '"' : "") + (extra ? " " + extra : "") + "/>";
  }
  function C(cx, cy, r, fill, sw, extra) {
    return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + fill + '" stroke="' + (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) + '"' + (extra ? " " + extra : "") + "/>";
  }
  function E(cx, cy, rx, ry, fill, sw, extra) {
    return '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '" stroke="' + (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) + '"' + (extra ? " " + extra : "") + "/>";
  }
  function R(x, y, w, h, rx, fill, sw, extra) {
    return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + (rx || 0) + '" fill="' + fill + '" stroke="' + (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) + '" stroke-linejoin="round"' + (extra ? " " + extra : "") + "/>";
  }
  function starPath(cx, cy, Ro, ri, n) {
    n = n || 5;
    var d = "";
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + (i * Math.PI) / n;
      var r = i % 2 === 0 ? Ro : ri;
      d += (i === 0 ? "M" : "L") + f(cx + Math.cos(a) * r) + " " + f(cy + Math.sin(a) * r);
    }
    return d + "Z";
  }
  function ST(cx, cy, Ro, fill, sw) {
    return P(starPath(cx, cy, Ro, Ro * 0.45, 5), fill, sw == null ? 1.6 : sw);
  }
  function sparkle(cx, cy, r, fill, cls) {
    return '<path ' + (cls ? 'class="' + cls + '" ' : "") + 'd="M' + cx + " " + (cy - r) + " Q" + cx + " " + cy + " " + (cx + r) + " " + cy + " Q" + cx + " " + cy + " " + cx + " " + (cy + r) + " Q" + cx + " " + cy + " " + (cx - r) + " " + cy + " Q" + cx + " " + cy + " " + cx + " " + (cy - r) + 'Z" fill="' + (fill || "#fff") + '"/>';
  }
  function heartPath(cx, cy, s) {
    return "M" + cx + " " + f(cy + s * 0.9) + " C" + f(cx - s * 1.5) + " " + f(cy - s * 0.1) + " " + f(cx - s * 0.7) + " " + f(cy - s * 1.1) + " " + cx + " " + f(cy - s * 0.3) + " C" + f(cx + s * 0.7) + " " + f(cy - s * 1.1) + " " + f(cx + s * 1.5) + " " + f(cy - s * 0.1) + " " + cx + " " + f(cy + s * 0.9) + "Z";
  }
  function flower(cx, cy, r, petal, center) {
    var s = "";
    for (var i = 0; i < 5; i++) {
      var a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      s += C(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.72, petal, 1.6);
    }
    return s + C(cx, cy, r * 0.6, center || "#ffd23f", 1.6);
  }
  function cloud(x, y, s, op) {
    return (
      '<g class="cloud" opacity="' + (op == null ? 0.95 : op) + '">' +
      E(x, y, 34 * s, 13 * s, "#fff", 0) + E(x - 20 * s, y + 4 * s, 22 * s, 11 * s, "#fff", 0) + E(x + 22 * s, y + 4 * s, 24 * s, 11 * s, "#fff", 0) + E(x + 4 * s, y - 8 * s, 18 * s, 11 * s, "#fff", 0) + "</g>"
    );
  }
  function closedSpline(pts) {
    var n = pts.length;
    var d = "M" + pts[0][0] + " " + pts[0][1];
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n];
      var p1 = pts[i];
      var p2 = pts[(i + 1) % n];
      var p3 = pts[(i + 2) % n];
      d += " C" + f(p1[0] + (p2[0] - p0[0]) / 6) + " " + f(p1[1] + (p2[1] - p0[1]) / 6) + " " + f(p2[0] - (p3[0] - p1[0]) / 6) + " " + f(p2[1] - (p3[1] - p1[1]) / 6) + " " + p2[0] + " " + p2[1];
    }
    return d + "Z";
  }
  function pine(x, y, s) {
    s = s || 1;
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + E(0, 2, 16, 4, OL, 0, 'opacity=".14"') + R(-3, -6, 6, 10, 1.5, "#8a5a3c", 2.2) +
      P("M-17 -4 L0 -26 L17 -4Z", "#3fa465", 2.6) + P("M-14 -18 L0 -38 L14 -18Z", "#4fbf6b", 2.6) + P("M-10 -30 L0 -48 L10 -30Z", "#69d484", 2.6) + L("M-4 -34 L-1 -42", "#fff", 2, 0.35) + "</g>"
    );
  }
  function cherry(x, y, s) {
    s = s || 1;
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + E(0, 2, 22, 5, OL, 0, 'opacity=".14"') + P("M-4 4 L-3 -18 Q-2 -26 -10 -34 M3 4 L2 -18 Q2 -26 10 -34 M-3 -18 L3 -18", "#8a5a3c", 5) + P("M-4 4 L-3 -18 L3 -18 L4 4Z", "#8a5a3c", 2.4) +
      C(-16, -36, 15, "#ffb3cf", 2.6) + C(16, -36, 15, "#ffb3cf", 2.6) + C(0, -48, 17, "#ffc6dc", 2.6) + C(-8, -30, 13, "#ffc6dc", 0) + C(8, -30, 13, "#ffc6dc", 0) + L("M-8 -54 Q0 -60 8 -54", "#fff", 3, 0.55) +
      '<g fill="#fff" opacity=".85"><circle cx="-12" cy="-40" r="2"/><circle cx="10" cy="-44" r="2"/><circle cx="0" cy="-34" r="2"/><circle cx="18" cy="-34" r="1.6"/></g></g>'
    );
  }
  function bush(x, y, s, c) {
    s = s || 1;
    c = c || "#6fcf7e";
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + C(-10, 0, 10, c, 2.4) + C(10, 0, 10, c, 2.4) + C(0, -6, 12, lighten(c, 0.1), 2.4) + L("M-6 -12 Q-2 -14 2 -12", "#fff", 2, 0.4) + "</g>";
  }
  function flowerPatch(x, y, s, cols) {
    cols = cols || ["#ff9ec0", "#ffd23f", "#fff", "#b388ff"];
    var s2 = "";
    var pos = [[-12, 2], [0, -4], [12, 2], [-5, 8], [7, 9]];
    for (var i = 0; i < pos.length; i++) {
      s2 += L("M" + pos[i][0] + " " + pos[i][1] + " L" + pos[i][0] + " " + (pos[i][1] + 8), "#4fbf6b", 2) + flower(pos[i][0], pos[i][1], 4, cols[i % cols.length], i % 2 ? "#ffd23f" : "#ff9ec0");
    }
    return '<g transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')">' + s2 + "</g>";
  }
  /* soft round light halo */
  function halo(cx, cy, r, color, op, cls) {
    return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + rg(color, color, op == null ? 0.6 : op, 0) + '"' + (cls ? ' class="' + cls + '"' : "") + "/>";
  }
  /* sagging garland of little glowing bulbs */
  function fairyString(x1, y1, x2, y2, sag, n, cols, glow) {
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2 + sag * 2;
    var s = L("M" + x1 + " " + y1 + " Q" + f(mx) + " " + f(my) + " " + x2 + " " + y2, OL, 1.6, 0.6);
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      var u = 1 - t;
      var px = u * u * x1 + 2 * u * t * mx + t * t * x2;
      var py = u * u * y1 + 2 * u * t * my + t * t * y2;
      var c = cols[i % cols.length];
      if (glow) s += '<g class="twinkle" style="animation-delay:' + ((i * 0.29) % 2).toFixed(2) + 's">' + halo(px, py + 7, 12, c, 0.75) + "</g>";
      s += R(px - 2, py - 1, 4, 4, 1, "#8e8680", 1.2) + E(px, py + 7, 3.6, 4.8, c, 1.6) + C(px - 1.1, py + 5.4, 1, "#fff", 0, 'opacity=".85"');
    }
    return s;
  }
  function steamCurl(x, y, h, delay, op) {
    return (
      '<g class="cloud" style="animation-duration:' + (3 + delay) + "s;animation-delay:-" + delay + 's">' +
      L("M" + x + " " + y + " C" + (x - 9) + " " + f(y - h * 0.25) + " " + (x + 9) + " " + f(y - h * 0.45) + " " + x + " " + f(y - h * 0.65) + " C" + (x - 7) + " " + f(y - h * 0.8) + " " + (x + 2) + " " + f(y - h * 0.95) + " " + (x + 7) + " " + (y - h), "#fff", 5, op == null ? 0.7 : op) +
      "</g>"
    );
  }
  function svgWrap(vb, inner, cls, opts) {
    opts = opts || {};
    var d = defsAcc.join("");
    defsAcc = [];
    return (
      '<svg viewBox="' + vb + '" class="' + cls + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="' + (opts.par || "xMidYMid slice") + '"' +
      (opts.w ? ' width="' + opts.w + '"' : "") + (opts.h ? ' height="' + opts.h + '"' : "") + ' aria-hidden="true" focusable="false">' + (d ? "<defs>" + d + "</defs>" : "") + inner + "</svg>"
    );
  }

  /* =====================================================
     MAP BACKDROP
     ===================================================== */
  /* the road is drawn from the same list the traveller walks along */
  function mapLoop() {
    return TT.WORLD.ROAD_LOOP.map(function (p) {
      return [p.x, p.y];
    });
  }

  function mapBackdropSVG() {
    defsAcc = [];
    var s = "";
    var i;
    var MAP_LOOP = mapLoop();
    TT.art.MAP_LOOP = MAP_LOOP;
    s += '<rect width="840" height="480" fill="' + lg3("#cfeefc", "#d8f3d0", "#a8e0a0") + '"/>';
    /* distant hills */
    s += P("M0 150 Q90 70 210 130 Q300 60 420 120 Q560 50 680 118 Q770 70 840 120 L840 220 L0 220Z", "#bfe8b4", 0);
    s += P("M0 200 Q120 120 250 190 Q380 110 520 190 Q660 120 840 190 L840 480 L0 480Z", "#a8e0a0", 0);
    s += P("M0 300 Q140 240 300 300 Q460 250 640 300 Q760 260 840 290 L840 480 L0 480Z", "#98d890", 0);
    s += P("M0 380 Q200 330 420 380 Q640 340 840 380 L840 480 L0 480Z", "#8dd186", 0);
    /* soft clouds */
    s += cloud(120, 40, 1.1, 0.95) + cloud(430, 26, 0.8, 0.85) + cloud(700, 46, 1, 0.92);
    /* river */
    var river = "M860 330 C790 350 770 410 690 424 C600 440 540 420 470 438 C390 458 330 440 250 448 C170 458 90 436 -20 458";
    s += L(river, "#5aaee0", 56) + L(river, "#8fd0f5", 46) + L(river, "#b8e6ff", 30, 0.7);
    s += L("M840 352 C780 368 760 420 686 432", "#fff", 3, 0.5, 'stroke-dasharray="6 14"') + L("M560 438 C500 430 470 450 400 452", "#fff", 3, 0.5, 'stroke-dasharray="6 14"') + L("M240 454 C170 462 90 446 20 460", "#fff", 3, 0.5, 'stroke-dasharray="6 14"');
    var sp = [[700, 420], [560, 428], [420, 446], [300, 446], [160, 450], [60, 452], [790, 372]];
    for (i = 0; i < sp.length; i++) s += sparkle(sp[i][0], sp[i][1], 5 + (i % 3), "#fff", "sparkle-dot").replace("<path ", '<path style="animation-delay:' + i * 0.35 + 's" ');
    /* the river opens into a sandy bay on the right: the beach */
    s += E(838, 352, 100, 84, "#f6dfa4", 0) + E(838, 352, 100, 84, "none", 0) + P("M740 312 Q790 300 840 306 L840 420 Q790 404 744 372 Q728 344 740 312Z", "#f6dfa4", 0);
    s += P("M758 322 Q800 308 840 312 L840 410 Q800 396 762 366 Q748 342 758 322Z", "#5aaee0", 0) + P("M766 326 Q802 314 840 318 L840 404 Q804 392 770 362 Q758 342 766 326Z", "#8fd0f5", 0) + P("M778 332 Q806 322 840 326 L840 396 Q810 386 782 360 Q772 344 778 332Z", "#b8e6ff", 0, 'opacity=".7"');
    s += L("M764 336 Q752 350 770 368 Q790 390 840 402", "#fff", 4, 0.85, 'stroke-dasharray="2 9"');
    /* river shimmer lines */
    s += '<g class="river-shimmer">';
    var sh = [[796, 366, 16], [744, 404, 20], [650, 428, 24], [604, 440, 14], [512, 432, 22], [446, 446, 12], [350, 450, 24], [284, 440, 14], [208, 450, 18], [124, 448, 22], [48, 456, 14]];
    for (i = 0; i < sh.length; i++) s += '<g class="twinkle" style="animation-delay:' + ((i * 0.43) % 2).toFixed(2) + 's">' + L("M" + (sh[i][0] - sh[i][2] / 2) + " " + sh[i][1] + " q" + sh[i][2] / 2 + " -4 " + sh[i][2] + " 0", "#fff", 2.2, 0.75) + "</g>";
    s += "</g>";
    /* extra gentle clouds */
    s += cloud(268, 18, 0.55, 0.7) + cloud(590, 14, 0.6, 0.72) + cloud(812, 20, 0.5, 0.65);
    /* bridge */
    s += '<g transform="translate(396 392)">' + P("M0 40 Q40 -6 80 40 L80 56 L0 56Z", "#c98a52", 3) + P("M6 40 Q40 4 74 40", "none", 3) + L("M14 36 V54 M30 24 V54 M50 24 V54 M66 36 V54", "#8a5a3c", 3) + L("M2 40 Q40 -4 78 40", "#f0c48a", 4) + "</g>";
    /* road loop */
    var road = closedSpline(MAP_LOOP);
    s += '<path d="' + road + '" fill="none" stroke="#c99a5c" stroke-width="44" stroke-linejoin="round" opacity=".28" transform="translate(0 4)"/>';
    s += '<path class="map-road" d="' + road + '" fill="none" stroke="#a8794a" stroke-width="40" stroke-linejoin="round"/>';
    s += '<path d="' + road + '" fill="none" stroke="#f7dca8" stroke-width="33" stroke-linejoin="round"/>';
    s += '<path d="' + road + '" fill="none" stroke="#fff3d6" stroke-width="21" stroke-linecap="round" stroke-dasharray="4 15" opacity=".9"/>';
    s += '<path d="' + road + '" fill="none" stroke="#e6c18a" stroke-width="11" stroke-linecap="round" stroke-dasharray="3 10" stroke-dashoffset="6" opacity=".95"/>';
    s += '<path d="' + road + '" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="1 24" stroke-linecap="round" opacity=".6"/>';
    /* trees outside the loop */
    s += cherry(34, 110, 1) + pine(52, 190, 1) + cherry(40, 276, 1.05) + pine(62, 340, 0.95) + pine(30, 396, 1);
    s += pine(806, 90, 1.05) + cherry(802, 170, 1) + pine(812, 262, 1);
    s += pine(214, 40, 0.8) + cherry(340, 36, 0.8) + pine(520, 30, 0.8) + cherry(660, 40, 0.8);
    /* interior details (kept soft & low so buildings read clearly) */
    s += cherry(420, 214, 1.15) + pine(300, 214, 0.9) + pine(548, 218, 0.9) + bush(360, 270, 0.9) + bush(480, 282, 0.9);
    s += flowerPatch(252, 262, 1) + flowerPatch(604, 270, 1, ["#fff", "#ffd23f", "#ff9ec0"]) + flowerPatch(340, 150, 0.9, ["#b388ff", "#fff", "#ff9ec0"]) + flowerPatch(520, 150, 0.9) + flowerPatch(110, 440, 0.9) + flowerPatch(760, 400, 0.9);
    s += bush(200, 400, 0.9) + bush(560, 462, 0.8, "#7ad98a") + bush(730, 466, 0.9);
    /* stepping stones & tiny roadside signposts (all clear of the road loop) */
    var stones = [[386, 232], [372, 244], [358, 252], [342, 256], [454, 232], [468, 244], [482, 252], [498, 256], [436, 388], [437, 376]];
    for (i = 0; i < stones.length; i++) s += E(stones[i][0], stones[i][1], 6.5, 3.6, i % 2 ? "#e9e2d4" : "#f6efe0", 1.8);
    s += signpost(232, 148, "#ffb3cf", 1) + signpost(600, 150, "#bfe6ff", -1) + signpost(238, 306, "#fff0a0", -1) + signpost(596, 306, "#c8f0c0", 1);
    /* petals drifting */
    s += '<g fill="#ffc6dc" opacity=".85">';
    for (i = 0; i < 9; i++) s += '<ellipse class="petal" cx="' + (260 + i * 36) + '" cy="' + (150 + ((i * 53) % 110)) + '" rx="3.6" ry="2" transform="rotate(' + i * 30 + " " + (260 + i * 36) + " " + (150 + ((i * 53) % 110)) + ')" style="animation-delay:' + i * 0.6 + 's"/>';
    s += "</g>";
    var petals = [[96, 66], [178, 54], [292, 62], [468, 50], [632, 56], [766, 140], [70, 232], [786, 244], [150, 420], [640, 466]];
    s += '<g fill="#ffd9e8" opacity=".9">';
    for (i = 0; i < petals.length; i++) s += '<ellipse class="petal" cx="' + petals[i][0] + '" cy="' + petals[i][1] + '" rx="3" ry="1.8" transform="rotate(' + i * 37 + " " + petals[i][0] + " " + petals[i][1] + ')" style="animation-delay:' + (i * 0.7).toFixed(1) + 's"/>';
    s += "</g>";
    return svgWrap("0 0 840 480", s, "map-svg map-backdrop");
  }
  function signpost(x, y, c, dir) {
    var board = dir > 0 ? "M-10 -22 L8 -22 L14 -17 L8 -12 L-10 -12Z" : "M10 -22 L-8 -22 L-14 -17 L-8 -12 L10 -12Z";
    return '<g transform="translate(' + x + " " + y + ')">' + E(0, 1, 9, 2.6, OL, 0, 'opacity=".14"') + R(-2, -20, 4, 21, 1.5, "#a8794a", 1.8) + P(board, c, 2) + P(heartPath(0, -17, 2.4), "#ff7aa8", 0) + flower(6, -1, 2.4, "#fff", "#ffd23f") + "</g>";
  }

  /* =====================================================
     MAP BUILDINGS (viewBox 0 0 80 80)
     ===================================================== */
  function awning(x, y, w, h, c1, c2, n) {
    var s = "";
    var sw = w / n;
    for (var i = 0; i < n; i++) s += P("M" + f(x + i * sw) + " " + y + " L" + f(x + (i + 1) * sw) + " " + y + " L" + f(x + (i + 1) * sw) + " " + (y + h - 3) + " Q" + f(x + (i + 0.5) * sw) + " " + (y + h + 4) + " " + f(x + i * sw) + " " + (y + h - 3) + "Z", i % 2 ? c2 : c1, 2.2);
    return s;
  }
  function win(x, y, w, h, glass) {
    return R(x, y, w, h, 3, glass || "#bfe6ff", 2.4) + L("M" + (x + w / 2) + " " + y + " V" + (y + h) + " M" + x + " " + (y + h / 2) + " H" + (x + w), OL, 1.6, 0.7) + L("M" + (x + 3) + " " + (y + 4) + " L" + (x + 6) + " " + (y + 4), "#fff", 2, 0.8);
  }
  var BUILD = {
    home: function () {
      return (
        R(14, 36, 52, 34, 4, "#fff1d6", 3) + P("M8 40 L40 12 L72 40Z", "#ff7d6b", 3) + L("M18 38 L40 18", "#fff", 2.6, 0.4) + R(52, 14, 8, 16, 2, "#c96a4a", 2.6) + L("M54 8 Q58 4 56 0", "#fff", 3, 0.7) +
        R(34, 48, 14, 22, 5, "#ff9ec0", 2.6) + C(44, 60, 1.4, "#ffd23f", 0) + win(18, 44, 12, 12, "#bfe6ff") + win(52, 44, 10, 12, "#bfe6ff") + C(40, 30, 5, "#fff", 2.2) + L("M40 26 V34 M36 30 H44", OL, 1.2, 0.6) + flowerBox(18, 58) + flowerBox(52, 58)
      );
    },
    hair: function () {
      return (
        R(12, 30, 56, 40, 4, "#ffd3e2", 3) + awning(10, 24, 60, 12, "#ff7aa8", "#fff", 6) + R(18, 42, 20, 28, 3, "#bfe6ff", 2.6) + L("M22 46 L26 46", "#fff", 2, 0.8) + R(44, 46, 16, 24, 3, "#c98a52", 2.6) + C(55, 58, 1.4, "#ffd23f", 0) +
        R(4, 38, 6, 28, 3, "#fff", 2.4) + L("M4 44 L10 40 M4 52 L10 48 M4 60 L10 56", "#ff4f6e", 2.4) + C(7, 36, 3.4, "#4db8ff", 2) +
        C(30, 12, 4.2, "none", 2.6) + C(40, 12, 4.2, "none", 2.6) + L("M32 15 L46 4 M38 15 L24 4", OL, 2.6) + C(56, 14, 7, "#fff", 2.4) + L("M52 14 H60", "#ff7aa8", 2.2)
      );
    },
    clothing: function () {
      return (
        R(12, 30, 56, 40, 4, "#e4d4ff", 3) + P("M10 30 L70 30 L66 20 L14 20Z", "#b388ff", 3) + win(16, 38, 26, 22, "#fff3fa") + P("M24 60 L26 42 L32 42 L34 60Z", "#ff8fb1", 1.8) + C(29, 38, 2.4, "#ffd9bf", 1.4) + R(48, 44, 14, 26, 3, "#c98a52", 2.6) + C(58, 58, 1.4, "#ffd23f", 0) +
        L("M40 10 Q40 4 46 6 Q50 8 46 12 L40 16 M30 17 L50 17", OL, 3) + L("M30 17 L40 11 L50 17", "#ffd23f", 2, 0.9) + dotsRow(16, 26, 4, "#ffd23f")
      );
    },
    bike: function () {
      return (
        R(12, 34, 56, 36, 4, "#cfeaff", 3) + P("M8 34 L72 34 L66 22 L14 22Z", "#4db8ff", 3) + R(18, 44, 30, 26, 3, "#fff", 2.6) + C(26, 62, 7, "none", 2.8) + C(42, 62, 7, "none", 2.8) + L("M26 62 L33 50 L42 62 M33 50 L30 46", "#ff6b9d", 2.4) + R(52, 46, 12, 24, 3, "#c98a52", 2.6) +
        C(40, 12, 8, "none", 3) + C(40, 12, 3, "#ffd23f", 1.8) + L("M32 12 L48 12 M40 4 V20", "#4db8ff", 1.6, 0.8)
      );
    },
    petshop: function () {
      return (
        R(12, 32, 56, 38, 4, "#d6f5e6", 3) + awning(10, 26, 60, 12, "#3ecf8e", "#fff", 6) + win(16, 44, 24, 20, "#fff8e0") + E(28, 58, 7, 5, "#e6b87a", 1.8) + C(28, 51, 5.4, "#e6b87a", 1.8) + P("M22 48 L20 54 L25 51Z", "#a87a4a", 1.4) + C(26, 51, 0.9, OL, 0) + C(30, 51, 0.9, OL, 0) + R(48, 46, 14, 24, 3, "#c98a52", 2.6) + C(58, 58, 1.4, "#ffd23f", 0) +
        C(40, 14, 9, "#fff", 2.6) + C(40, 16, 3.4, "#ff9ec0", 1.6) + C(33, 12, 2, "#ff9ec0", 1.4) + C(37, 8, 2, "#ff9ec0", 1.4) + C(43, 8, 2, "#ff9ec0", 1.4) + C(47, 12, 2, "#ff9ec0", 1.4)
      );
    },
    car: function () {
      return (
        R(8, 34, 64, 36, 4, "#dfe6f0", 3) + P("M6 34 L40 18 L74 34Z", "#8e9bb3", 3) + R(16, 44, 48, 26, 3, "#b8c4d8", 2.6) + L("M16 50 H64 M16 56 H64 M16 62 H64", "#8e9bb3", 1.6) +
        '<g transform="translate(22 60)">' + R(0, 0, 36, 8, 3, "#e8454f", 2.2) + P("M6 0 Q10 -8 18 -8 Q26 -8 30 0Z", "#ff7d86", 2) + C(8, 9, 4, "#4a3a38", 2) + C(28, 9, 4, "#4a3a38", 2) + "</g>" + R(26, 24, 28, 8, 3, "#fff", 2.2) + L("M30 28 H50", "#e8454f", 2.4)
      );
    },
    bakery: function () {
      return (
        R(12, 32, 56, 38, 4, "#ffe2c0", 3) + R(52, 12, 10, 18, 2, "#c96a4a", 2.6) + L("M54 8 Q58 2 56 -2 M60 8 Q64 4 62 0", "#fff", 3, 0.7) + awning(10, 26, 60, 12, "#ff9a5b", "#fff3dc", 6) + win(16, 44, 24, 18, "#fff3d6") +
        E(24, 58, 6, 3, "#e8a33a", 1.6) + P("M30 58 Q34 48 40 58Z", "#e8a33a", 1.6) + R(46, 46, 14, 24, 3, "#c98a52", 2.6) + C(56, 58, 1.4, "#ffd23f", 0) + R(26, 12, 20, 11, 4, "#fff3dc", 2.4) + L("M30 18 H42", "#ff9a5b", 2.4) + C(36, 12, 0.1, "none", 0)
      );
    },
    furniture: function () {
      return (
        R(10, 30, 60, 40, 4, "#f0d3a4", 3) + P("M8 30 L40 14 L72 30Z", "#b87a45", 3) + win(14, 38, 30, 24, "#fff8ea") + R(18, 50, 22, 10, 4, "#7ed8c0", 2) + R(16, 46, 6, 14, 3, "#5bbfa6", 1.8) + R(36, 46, 6, 14, 3, "#5bbfa6", 1.8) + R(50, 44, 14, 26, 3, "#c98a52", 2.6) + C(60, 58, 1.4, "#ffd23f", 0) +
        L("M40 4 V12", OL, 2) + P("M32 12 L48 12 L44 22 L36 22Z", "#ffe8a0", 2.2)
      );
    },
    shop: function () {
      return (
        R(10, 30, 60, 40, 4, "#fff0b8", 3) + awning(8, 24, 64, 14, "#ff5d7a", "#fff", 8) + R(14, 42, 28, 18, 3, "#fff8e8", 2.6) + P("M18 58 L22 48 L30 48 L34 58Z", "#ff9ec0", 1.8) + C(38, 52, 4, "#ffd23f", 1.8) + R(48, 44, 14, 26, 3, "#c98a52", 2.6) + C(58, 58, 1.4, "#ffd23f", 0) +
        R(22, 8, 36, 14, 5, "#fff", 2.6) + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="9" fill="#ff5d7a" text-anchor="middle"><text x="40" y="18">SHOP</text></g>' + ST(14, 14, 5, "#ffd23f", 1.4) + ST(66, 14, 5, "#ffd23f", 1.4)
      );
    },
    park: function () {
      return (
        P("M2 66 Q40 56 78 66 L78 74 L2 74Z", "#8dd186", 2.6) + R(36, 36, 8, 32, 2, "#8a5a3c", 2.6) + C(40, 28, 16, "#4fbf6b", 3) + C(28, 36, 11, "#69d484", 2.6) + C(52, 36, 11, "#69d484", 2.6) + L("M32 20 Q38 16 44 18", "#fff", 2.4, 0.4) +
        R(6, 56, 24, 4, 2, "#c98a52", 2.2) + R(8, 60, 3, 8, 1, "#8a5a3c", 1.6) + R(25, 60, 3, 8, 1, "#8a5a3c", 1.6) + flower(62, 62, 3.4, "#ff9ec0", "#ffd23f") + flower(70, 66, 3, "#fff", "#ffd23f") + C(18, 14, 4, "#ffd23f", 2) + C(62, 18, 3, "#fff", 0)
      );
    },
    beach: function () {
      return (
        P("M0 68 Q40 56 80 68 L80 76 L0 76Z", "#f8e5b0", 2.6) + L("M4 72 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0", "#4db8ff", 3) +
        R(38, 26, 3.6, 44, 1.5, "#fff", 2.4) + P("M12 34 Q40 2 68 34Z", "#ff6b8a", 3) + P("M26 21 Q40 10 54 21 L50 34 H30Z", "#fff", 0) + L("M12 34 Q40 2 68 34", OL, 2.6) + L("M26 21 L30 34 M40 12 V34 M54 21 L50 34", OL, 1.6, 0.5) +
        E(22, 64, 8, 3, "#ffb3cf", 2) + C(58, 62, 5.5, "#4db8ff", 2.2) + L("M54 60 Q58 56 62 60", "#fff", 2, 0.8) + ST(12, 56, 4.5, "#ff8f66", 1.4)
      );
    },
    school: function () {
      return (
        R(8, 34, 64, 36, 3, "#ff9a7a", 3) + clip8() + R(30, 14, 20, 22, 3, "#ff8a6a", 3) + P("M28 14 L40 4 L52 14Z", "#8a5a3c", 3) + C(40, 24, 6, "#fff", 2.4) + L("M40 24 V20 M40 24 H44", OL, 1.6) +
        win(12, 42, 14, 12, "#bfe6ff") + win(54, 42, 14, 12, "#bfe6ff") + R(32, 48, 16, 22, 3, "#8a5a3c", 2.6) + C(44, 60, 1.4, "#ffd23f", 0) + L("M40 4 V-6", OL, 2.4) + P("M40 -6 L52 -2 L40 2Z", "#ff5d7a", 1.8) + L("M14 62 H26 M54 62 H66", "#fff", 2, 0.5)
      );
    }
  };
  function clip8() {
    return L("M8 40 H72", "#e0715a", 1.6, 0.6);
  }
  function flowerBox(x, y) {
    return R(x - 1, y, 14, 5, 2, "#c96a4a", 1.6) + C(x + 2, y - 1, 2.2, "#ff9ec0", 1) + C(x + 6, y - 2, 2.2, "#ffd23f", 1) + C(x + 10, y - 1, 2.2, "#fff", 1);
  }
  function dotsRow(x, y, n, c) {
    var s = "";
    for (var i = 0; i < n; i++) s += C(x + i * 8, y, 1.4, c, 0);
    return s;
  }
  function mapBuildingSVG(placeKey) {
    defsAcc = [];
    var fn = BUILD[placeKey] || BUILD.home;
    var inner = E(40, 73, 32, 4.5, OL, 0, 'opacity=".16"') + fn();
    return svgWrap("-2 -10 84 88", inner, "map-bld map-bld-" + placeKey, { par: "xMidYMax meet", w: 64, h: 64 });
  }

  /* =====================================================
     WINDOW + SKY helpers
     ===================================================== */
  function normTime(t) {
    return t === "night" || t === "sunset" ? t : "day";
  }
  /* current weather (sunny | cloudy | rainy | snowy); windows & sky read it */
  var WX = "sunny";
  TT.art.setWeather = function (w) {
    WX = w === "cloudy" || w === "rainy" || w === "snowy" ? w : "sunny";
  };
  function wxSky(x, y, w, h, time) {
    if (WX === "sunny") return "";
    var night = normTime(time) === "night";
    var s = "";
    var i;
    var base = night ? "#2a2f55" : WX === "snowy" ? "#dfe8f3" : WX === "rainy" ? "#7d8aa3" : "#a9b6c8";
    s += R(x, y, w, h, 0, base, 0, 'opacity="' + (WX === "cloudy" ? 0.62 : 0.8) + '"');
    var cc = night ? "#59608f" : WX === "snowy" ? "#ffffff" : WX === "rainy" ? "#9aa6bb" : "#d3dbe6";
    s += cloud(x + w * 0.26, y + h * 0.26, w / 120, 0.98).replace(/#fff/g, cc) + cloud(x + w * 0.72, y + h * 0.16, w / 150, 0.95).replace(/#fff/g, cc);
    if (WX === "cloudy") s += cloud(x + w * 0.5, y + h * 0.5, w / 170, 0.9).replace(/#fff/g, cc);
    if (WX === "rainy") {
      for (i = 0; i < 11; i++) {
        var rx = x + ((i * 47 + 9) % 100) / 100 * w;
        var ry = y + h * 0.3 + ((i * 29) % 40) / 100 * h;
        s += L("M" + f(rx) + " " + f(ry) + " l-4 12", night ? "#a9c4ff" : "#e8f5ff", 2, 0.9, 'class="wx-streak" style="animation-delay:' + ((i * 0.13) % 0.8).toFixed(2) + 's"');
      }
    }
    if (WX === "snowy") {
      for (i = 0; i < 12; i++) {
        var fx = x + ((i * 41 + 13) % 100) / 100 * w;
        var fy = y + h * 0.3 + ((i * 31) % 55) / 100 * h;
        s += C(fx, fy, 2.2 + (i % 3) * 0.6, "#fff", 0, 'class="wx-flake-dot" style="animation-delay:' + ((i * 0.31) % 2).toFixed(2) + 's"');
      }
      s += P("M" + x + " " + (y + h) + " Q" + (x + w * 0.3) + " " + (y + h * 0.8) + " " + (x + w * 0.6) + " " + (y + h * 0.9) + " T" + (x + w) + " " + (y + h * 0.84) + " V" + (y + h) + "Z", "#fdfdff", 0);
    }
    return s;
  }
  function skyInner(x, y, w, h, time, withTwinkle) {
    return skyBase(x, y, w, h, time, withTwinkle) + wxSky(x, y, w, h, time);
  }
  function skyBase(x, y, w, h, time, withTwinkle) {
    var s = "";
    var i;
    time = normTime(time);
    if (time === "night") {
      s += R(x, y, w, h, 0, lg("#1c2556", "#3b3a7a"), 0);
      for (i = 0; i < 9; i++) {
        var sx = x + ((i * 53 + 11) % 100) / 100 * w;
        var sy = y + ((i * 37 + 7) % 70) / 100 * h;
        s += '<g class="twinkle" style="animation-delay:' + ((i * 0.37) % 2).toFixed(2) + 's">' + sparkle(f(sx), f(sy), 3 + (i % 3), "#fff6b0") + "</g>";
      }
      s += C(x + w * 0.72, y + h * 0.28, w * 0.13, "#fff4c2", 0) + C(x + w * 0.72 + w * 0.05, y + h * 0.28 - h * 0.02, w * 0.11, "#2a3170", 0);
      s += P("M" + x + " " + (y + h) + " Q" + (x + w * 0.3) + " " + (y + h * 0.7) + " " + (x + w * 0.6) + " " + (y + h * 0.86) + " T" + (x + w) + " " + (y + h * 0.78) + " V" + (y + h) + "Z", "#232a60", 0);
    } else if (time === "sunset") {
      s += R(x, y, w, h, 0, lg3("#ff9aa2", "#ffc08a", "#ffe7a8"), 0);
      s += C(x + w * 0.5, y + h * 0.72, w * 0.2, "#fff0a8", 0, 'opacity=".95"') + C(x + w * 0.5, y + h * 0.72, w * 0.3, "#ffd27a", 0, 'opacity=".35"');
      s += cloud(x + w * 0.25, y + h * 0.3, w / 140, 0.75).replace(/#fff/g, "#ffd9d0") + cloud(x + w * 0.78, y + h * 0.2, w / 190, 0.7).replace(/#fff/g, "#ffd9d0");
      s += P("M" + x + " " + (y + h) + " Q" + (x + w * 0.3) + " " + (y + h * 0.66) + " " + (x + w * 0.6) + " " + (y + h * 0.84) + " T" + (x + w) + " " + (y + h * 0.74) + " V" + (y + h) + "Z", "#e86f6b", 0, 'opacity=".75"');
    } else {
      s += R(x, y, w, h, 0, lg("#8fd2ff", "#dff3ff"), 0);
      s += C(x + w * 0.76, y + h * 0.26, w * 0.12, "#ffe680", 0) + C(x + w * 0.76, y + h * 0.26, w * 0.2, "#fff2a0", 0, 'opacity=".4"');
      s += cloud(x + w * 0.3, y + h * 0.32, w / 150, 0.95) + cloud(x + w * 0.62, y + h * 0.5, w / 220, 0.9);
      s += P("M" + x + " " + (y + h) + " Q" + (x + w * 0.3) + " " + (y + h * 0.66) + " " + (x + w * 0.6) + " " + (y + h * 0.84) + " T" + (x + w) + " " + (y + h * 0.74) + " V" + (y + h) + "Z", "#9be08f", 0);
    }
    return s;
  }
  function windowSVG(x, y, w, h, time, curtain) {
    var id = nid();
    addDef('<clipPath id="' + id + '"><rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (w - 12) + '" height="' + (h - 12) + '" rx="6"/></clipPath>');
    var s = R(x - 8, y - 8, w + 16, h + 16, 12, "#fffaf0", 4) + '<g clip-path="url(#' + id + ')">' + skyInner(x + 6, y + 6, w - 12, h - 12, time) + "</g>";
    s += L("M" + (x + w / 2) + " " + (y + 6) + " V" + (y + h - 6) + " M" + (x + 6) + " " + (y + h / 2) + " H" + (x + w - 6), "#fffaf0", 7) + L("M" + (x + w / 2) + " " + (y + 6) + " V" + (y + h - 6) + " M" + (x + 6) + " " + (y + h / 2) + " H" + (x + w - 6), OL, 1.4, 0.4);
    s += L("M" + (x + 14) + " " + (y + 18) + " L" + (x + 30) + " " + (y + 12), "#fff", 5, 0.55);
    s += R(x - 14, y + h + 6, w + 28, 10, 5, "#e0b88a", 3);
    if (curtain) {
      var cc = normTime(time) === "night" ? "#b79bdc" : "#ffb3cf";
      s += P("M" + (x - 10) + " " + (y - 6) + " Q" + (x + 8) + " " + (y + h * 0.5) + " " + (x - 10) + " " + (y + h + 4) + " L" + (x - 22) + " " + (y + h + 4) + " L" + (x - 22) + " " + (y - 6) + "Z", cc, 3) + P("M" + (x + w + 10) + " " + (y - 6) + " Q" + (x + w - 8) + " " + (y + h * 0.5) + " " + (x + w + 10) + " " + (y + h + 4) + " L" + (x + w + 22) + " " + (y + h + 4) + " L" + (x + w + 22) + " " + (y - 6) + "Z", cc, 3);
      s += L("M" + (x - 18) + " " + y + " V" + (y + h), "#fff", 2, 0.35) + L("M" + (x + w + 18) + " " + y + " V" + (y + h), "#fff", 2, 0.35) + R(x - 28, y - 16, w + 56, 8, 4, "#c98a52", 3);
    }
    return s;
  }
  function frameArt(x, y, w, h, kind) {
    var s = R(x, y, w, h, 6, "#fff", 3.2) + R(x + 5, y + 5, w - 10, h - 10, 3, "#fff6dc", 2);
    var cx = x + w / 2;
    var cy = y + h / 2;
    if (kind === "heart") s += P(heartPath(cx, cy - 2, w * 0.18), "#ff7aa8", 2);
    else if (kind === "sun") s += C(cx, cy, w * 0.2, "#ffd23f", 2) + L("M" + (cx - w * 0.3) + " " + (cy + h * 0.28) + " H" + (cx + w * 0.3), "#7ed88a", 4);
    else if (kind === "cat") s += C(cx, cy + 2, w * 0.2, "#ffb25b", 2) + P("M" + (cx - w * 0.17) + " " + (cy - w * 0.08) + " L" + (cx - w * 0.15) + " " + (cy - w * 0.28) + " L" + (cx - w * 0.04) + " " + (cy - w * 0.14) + "Z", "#ffb25b", 1.6) + P("M" + (cx + w * 0.17) + " " + (cy - w * 0.08) + " L" + (cx + w * 0.15) + " " + (cy - w * 0.28) + " L" + (cx + w * 0.04) + " " + (cy - w * 0.14) + "Z", "#ffb25b", 1.6) + C(cx - 5, cy, 1.6, OL, 0) + C(cx + 5, cy, 1.6, OL, 0);
    else s += ST(cx, cy, w * 0.22, "#ffd23f", 2) + C(x + w * 0.24, y + h * 0.28, 2, "#ff9ec0", 0) + C(x + w * 0.78, y + h * 0.72, 2, "#4db8ff", 0);
    return s;
  }
  function bunting(x1, x2, y, sag, cols) {
    var n = 9;
    var s = L("M" + x1 + " " + y + " Q" + (x1 + x2) / 2 + " " + (y + sag * 2) + " " + x2 + " " + y, OL, 2.4, 0.7);
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      var px = x1 + (x2 - x1) * t;
      var py = y + sag * 2 * 2 * t * (1 - t);
      s += P("M" + f(px - 12) + " " + f(py) + " L" + f(px + 12) + " " + f(py) + " L" + f(px) + " " + f(py + 28) + "Z", cols[i % cols.length], 2.2);
    }
    return s;
  }

  /* =====================================================
     ROOM BACKDROPS (840 x 480)
     ===================================================== */
  function roomBackdropSVG(roomId, wallpaperKey, timeOfDay) {
    defsAcc = [];
    var time = normTime(timeOfDay);
    var s = "";
    var wallFill = TT.art._wall;
    var i;
    if (roomId === "garden") {
      s += skyInner(0, 0, 840, 300, time);
      s += P("M0 260 Q120 200 260 250 Q380 190 520 245 Q680 190 840 250 L840 330 L0 330Z", time === "night" ? "#2f6a58" : time === "sunset" ? "#c5b86a" : "#8dd186", 0);
      s += R(0, 300, 840, 180, 0, time === "night" ? "#3d7e62" : time === "sunset" ? "#b4c26a" : "#a8e6a0", 0);
      for (i = 0; i < 12; i++) s += R(i * 74 - 10, 330, 44, 150, 0, time === "night" ? "#378059" : "#98d890", 0, 'opacity=".55"');
      /* fence */
      s += R(0, 292, 840, 8, 2, "#fff", 2.6) + R(0, 318, 840, 8, 2, "#fff", 2.6);
      for (i = 0; i < 17; i++) s += P("M" + (i * 52 + 6) + " 332 L" + (i * 52 + 6) + " 280 L" + (i * 52 + 17) + " 268 L" + (i * 52 + 28) + " 280 L" + (i * 52 + 28) + " 332Z", "#fffaf0", 2.8);
      /* trees */
      s += cherry(70, 300, 2) + pine(776, 304, 1.9) + bush(190, 330, 1.4) + bush(660, 332, 1.5) + bush(420, 332, 1.2);
      /* flower beds */
      s += R(80, 410, 150, 44, 22, "#b88458", 3) + R(610, 410, 150, 44, 22, "#b88458", 3);
      for (i = 0; i < 6; i++) s += L("M" + (100 + i * 22) + " 424 V412", "#4fbf6b", 3) + flower(100 + i * 22, 408, 8, ["#ff9ec0", "#ffd23f", "#fff", "#b388ff"][i % 4], "#ffd23f") + L("M" + (630 + i * 22) + " 424 V412", "#4fbf6b", 3) + flower(630 + i * 22, 408, 8, ["#ffd23f", "#ff7aa8", "#fff", "#ff9ec0"][i % 4], "#ff9ec0");
      s += R(360, 340, 120, 140, 0, "#f3d7a0", 0, 'opacity=".55"');
      for (i = 0; i < 8; i++) s += E(380 + (i % 2) * 40, 360 + i * 16, 14, 5, "#e6c18a", 0, 'opacity=".8"');
      if (time === "night") s += '<rect width="840" height="480" fill="#1c2556" opacity=".12"/>';
      if (time === "sunset") s += '<ellipse cx="420" cy="262" rx="440" ry="150" fill="' + rg("#ffd98a", "#ffb46a", 0.42, 0) + '"/>';
      if (time === "night") {
        /* string fairy lights + fireflies, drawn above the night tint so they glow */
        var bulbs = ["#fff0a0", "#ffb3cf", "#b8f0d8", "#cfe4ff"];
        s += L("M18 332 V196 M822 332 V196 M420 268 V204", "#8a5a3c", 6);
        s += fairyString(18, 198, 420, 206, 26, 11, bulbs, true) + fairyString(420, 206, 822, 198, 26, 11, bulbs, true);
        var flies = [[120, 250], [172, 372], [246, 230], [310, 300], [96, 396], [378, 258], [498, 300], [556, 228], [618, 372], [676, 262], [734, 388], [790, 292], [280, 398], [536, 396]];
        for (i = 0; i < flies.length; i++) {
          s += '<g class="firefly twinkle" style="animation-delay:' + ((i * 0.41) % 2.2).toFixed(2) + 's">' + halo(flies[i][0], flies[i][1], 10 + (i % 3) * 2, "#f4ff9a", 0.8) + C(flies[i][0], flies[i][1], 2.2, "#fffbd0", 0) + "</g>";
        }
      }
      if (WX === "snowy") s += R(0, 250, 840, 230, 0, "#f6f9ff", 0, 'opacity=".55"') + R(0, 292, 840, 8, 2, "#fff", 2.6);
      else if (WX !== "sunny") s += R(0, 0, 840, 480, 0, "#52677a", 0, 'opacity="' + (WX === "rainy" ? 0.22 : 0.12) + '"');
      return svgWrap("0 0 840 480", s, "room-svg room-garden time-" + time);
    }
    /* indoor */
    var wp = roomId === "kitchen" && !wallpaperKey ? "mint" : wallpaperKey || "blossom";
    s += wallFill ? wallFill(wp, 840, 480, 26) : R(0, 0, 840, 480, 0, "#ffe2ea", 0);
    s += R(0, 330, 840, 8, 0, "#fff", 0, 'opacity=".5"');
    s += L("M0 336 H840", OL, 2.6, 0.25);
    if (roomId === "kitchen") {
      for (i = 0; i < 28; i++) for (var j = 0; j < 5; j++) s += R(i * 30, 222 + j * 22, 30, 22, 0, "#fff", 1.4, 'opacity=".5" stroke-opacity=".12"');
      s += R(0, 200, 840, 10, 0, "#f3d9b0", 0, 'opacity=".9"') + R(0, 326, 840, 10, 0, "#e0c4a0", 0);
      s += windowSVG(110, 90, 150, 100, time, false);
      s += R(360, 40, 180, 90, 8, "#f0d3a4", 3.2) + R(368, 48, 78, 74, 4, "#fff8e8", 2.4) + R(452, 48, 78, 74, 4, "#fff8e8", 2.4) + C(436, 86, 3.4, "#c98a52", 1.6) + C(462, 86, 3.4, "#c98a52", 1.6);
      s += L("M590 60 V100 M640 60 V108 M690 60 V96", OL, 2.4) + C(590, 112, 14, "#b8c4d8", 2.8) + C(640, 118, 16, "#ffb3c1", 2.8) + C(690, 108, 13, "#8fd0f5", 2.8) + R(570, 48, 140, 8, 4, "#c98a52", 2.6);
      s += P("M726 70 L790 70 L784 130 L732 130Z", "#fff", 2.8) + P(heartPath(758, 98, 10), "#ff7aa8", 2);
    } else if (roomId === "bedroom") {
      s += windowSVG(560, 86, 170, 118, time, true);
      s += bunting(30, 500, 40, 14, ["#ff9ec0", "#ffd23f", "#8fd9c4", "#b388ff", "#4db8ff"]);
      s += frameArt(120, 126, 70, 86, "star") + frameArt(210, 146, 56, 66, "heart") + '<g class="stars-deco">' + ST(330, 130, 12, "#ffd23f", 1.8) + ST(360, 170, 8, "#fff6b0", 1.4) + ST(300, 190, 7, "#ffb3cf", 1.4) + "</g>";
    } else {
      s += windowSVG(116, 90, 184, 118, time, true);
      s += bunting(310, 820, 36, 12, ["#ffd23f", "#ff9ec0", "#4db8ff", "#3ecf8e", "#b388ff"]);
      s += frameArt(430, 112, 80, 96, "sun") + frameArt(530, 132, 64, 76, "cat") + frameArt(620, 112, 76, 96, "heart") + P(heartPath(760, 150, 14), "#ffb3cf", 2.4);
    }
    s += woodAccents();
    /* window light: x, y, w, h of the room's window and which way the beams fall */
    var wb = roomId === "kitchen" ? [110, 90, 150, 100, 1] : roomId === "bedroom" ? [560, 86, 170, 118, -1] : [116, 90, 184, 118, 1];
    s += windowLight(wb[0], wb[1], wb[2], wb[3], wb[4], time);
    return svgWrap("0 0 840 480", s, "room-svg room-" + roomId + " time-" + time);
  }
  /* faint grain strokes and knots on the floor */
  function woodAccents() {
    var s = '<g class="wood-accents">';
    for (var i = 0; i < 16; i++) {
      var x = (i * 139 + 24) % 800;
      var y = 354 + ((i * 47) % 114);
      s += L("M" + x + " " + y + " q14 -3 28 0 t24 0", "#8a5a3c", 1.6, 0.2);
      if (i % 4 === 0) s += E(x + 62, y - 1, 4, 2, "none", 0, 'style="stroke:#8a5a3c;stroke-width:1.4;opacity:.22"');
    }
    return s + "</g>";
  }
  /* soft diagonal beams through the window (day) / golden glow (sunset) */
  function windowLight(x, y, w, h, dir, time) {
    if (time === "night" || WX !== "sunny") return "";
    var warm = time === "sunset" ? "#ffbf66" : "#fff3b8";
    var id = nid();
    addDef('<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + (y + 10) + '" x2="0" y2="468"><stop offset="0" stop-color="' + warm + '" stop-opacity="' + (time === "sunset" ? 0.42 : 0.5) + '"/><stop offset="1" stop-color="' + warm + '" stop-opacity="0"/></linearGradient>');
    var fill = "url(#" + id + ")";
    var drop = 190;
    var run = dir * drop;
    var s = '<g class="sunbeams" pointer-events="none">';
    if (time === "sunset") s += '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + w * 1.25 + '" ry="' + h * 1.35 + '" fill="' + rg("#ffc46a", "#ff9a5a", 0.4, 0) + '"/><rect width="840" height="480" fill="#ff9a4a" opacity=".07"/>';
    [[0.08, 0.3, 1], [0.44, 0.18, 0.7], [0.7, 0.24, 0.85]].forEach(function (b) {
      var x0 = x + w * b[0];
      var x1 = x0 + w * b[1];
      s += '<path d="M' + f(x0) + " " + (y + 12) + " L" + f(x1) + " " + (y + 12) + " L" + f(x1 + run + dir * 40) + " " + (y + 12 + drop + 130) + " L" + f(x0 + run - dir * 10) + " " + (y + 12 + drop + 130) + 'Z" fill="' + fill + '" opacity="' + b[2] + '"/>';
    });
    for (var i = 0; i < 6; i++) {
      var px = x + w * 0.4 + dir * (24 + i * 24) + (i % 2) * 14;
      var py = y + h * 0.7 + ((i * 41) % 130);
      s += '<g class="twinkle" style="animation-delay:' + ((i * 0.5) % 2).toFixed(1) + 's">' + C(px, py, 1.8, "#fffbe0", 0, 'opacity=".9"') + "</g>";
    }
    return s + "</g>";
  }

  /* =====================================================
     STORE FIXTURES (840 x 480) - kept on the margins & upper wall
     ===================================================== */
  function storeFixturesSVG(placeKey) {
    defsAcc = [];
    var s = "";
    var i;
    switch (placeKey) {
      case "hair":
        s += P("M40 128 C20 128 20 250 40 250 C60 250 60 128 40 128Z", "#fff6f0", 3.4) + P("M40 140 C28 140 28 238 40 238 C52 238 52 140 40 140Z", "#bfe6ff", 2) + L("M32 152 Q34 146 40 146", "#fff", 3, 0.7) + dotRing(40, 128, 6, "#fff2a0") + R(32, 250, 16, 18, 3, "#e0b88a", 2.6);
        s += P("M800 128 C780 128 780 250 800 250 C820 250 820 128 800 128Z", "#fff6f0", 3.4) + P("M800 140 C788 140 788 238 800 238 C812 238 812 140 800 140Z", "#bfe6ff", 2) + L("M792 152 Q794 146 800 146", "#fff", 3, 0.7) + dotRing(800, 128, 6, "#fff2a0") + R(792, 250, 16, 18, 3, "#e0b88a", 2.6);
        s += R(84, 160, 70, 8, 3, "#e0b88a", 2.6) + R(92, 134, 14, 26, 4, "#ff9ec0", 2.2) + R(110, 140, 12, 20, 4, "#8fd9c4", 2.2) + R(128, 130, 14, 30, 4, "#ffd23f", 2.2) + R(690, 160, 70, 8, 3, "#e0b88a", 2.6) + R(698, 138, 14, 22, 4, "#b388ff", 2.2) + R(716, 130, 14, 30, 4, "#4db8ff", 2.2) + R(734, 142, 12, 18, 4, "#ff9ec0", 2.2);
        s += '<g transform="translate(590 322)">' + R(0, 40, 54, 14, 6, "#4a3a38", 2.6) + P("M10 40 L14 8 Q28 -2 42 8 L46 40Z", "#ff7aa8", 3) + R(8, 18, 38, 12, 5, "#ff9ec0", 2.4) + R(20, 52, 14, 28, 3, "#b8b0a4", 2.4) + E(27, 82, 20, 6, "#4a3a38", 2.6) + "</g>";
        s += '<g transform="translate(756 340)">' + P("M0 0 L22 0 L24 18 L-2 18Z", "#ffd9e4", 2.6) + L("M6 20 V36 M12 20 V36 M18 20 V36", "#e0b88a", 3) + "</g>";
        /* round vanity mirrors ringed with glowing bulbs */
        [70, 770].forEach(function (mx) {
          s += C(mx, 82, 30, "#ffd9e8", 3.2) + C(mx, 82, 21, "#cdeeff", 2.4) + L("M" + (mx - 13) + " 76 Q" + (mx - 8) + " 66 " + (mx + 2) + " 65", "#fff", 3.4, 0.75) + sparkle(mx + 8, 90, 5, "#fff");
          for (var b = 0; b < 10; b++) {
            var a = (b * Math.PI) / 5;
            var bx = mx + Math.cos(a) * 30;
            var by = 82 + Math.sin(a) * 30;
            s += '<g class="twinkle" style="animation-delay:' + ((b * 0.2) % 2).toFixed(1) + 's">' + halo(bx, by, 11, "#fff2a0", 0.9) + "</g>" + C(bx, by, 4, "#fff8c8", 1.6);
          }
        });
        /* pastel perfume bottles */
        s += R(84, 224, 74, 8, 3, "#e0b88a", 2.6) + C(98, 214, 10, "#d8c4ff", 2.4) + R(94, 199, 8, 7, 2, "#ffd23f", 1.8) + L("M92 212 Q93 208 97 207", "#fff", 2.2, 0.8) +
          P("M114 224 L118 204 L130 204 L134 224Z", "#ffc2d9", 2.4) + R(120, 196, 8, 8, 2, "#b388ff", 1.8) + P(heartPath(124, 214, 3.4), "#fff", 0) +
          R(138, 208, 16, 16, 6, "#b8f0d8", 2.4) + C(146, 202, 5, "#ff9ec0", 1.8) + sparkle(160, 196, 5, "#fff");
        s += R(682, 224, 74, 8, 3, "#e0b88a", 2.6) + P(heartPath(698, 213, 10), "#ffb3cf", 2.4) + R(694, 198, 8, 7, 2, "#ffd23f", 1.8) +
          R(714, 204, 14, 20, 6, "#bfe6ff", 2.4) + R(717, 196, 8, 8, 2, "#ff9ec0", 1.8) + L("M718 208 V218", "#fff", 2, 0.8) +
          C(744, 214, 10, "#fff0b8", 2.4) + R(740, 199, 8, 7, 2, "#8fd9c4", 1.8) + L("M752 200 Q760 196 758 206", "#ff7aa8", 2.4) + sparkle(680, 196, 5, "#fff");
        break;
      case "clothing":
        for (var side = 0; side < 2; side++) {
          var ox = side ? 718 : 14;
          s += L("M" + ox + " 150 H" + (ox + 108), "#c98a52", 6) + L("M" + (ox + 6) + " 150 V300 M" + (ox + 102) + " 150 V300", "#c98a52", 5) + R(ox - 2, 296, 114, 8, 4, "#a8794a", 2.6);
          var cols = side ? ["#ff7aa8", "#7ed8c0", "#ffd23f", "#b388ff"] : ["#4db8ff", "#ff9ec0", "#fff0b8", "#3ecf8e"];
          for (i = 0; i < 4; i++) {
            var hx = ox + 18 + i * 24;
            s += L("M" + hx + " 150 V158", OL, 2) + L("M" + (hx - 11) + " 166 L" + hx + " 158 L" + (hx + 11) + " 166", "#b0a8a0", 2.4) + P("M" + (hx - 11) + " 166 L" + (hx + 11) + " 166 L" + (hx + 13) + " 204 Q" + hx + " 210 " + (hx - 13) + " 204Z", cols[i], 2.6) + P("M" + (hx - 11) + " 166 L" + (hx - 17) + " 178 L" + (hx - 11) + " 180Z", cols[i], 2) + P("M" + (hx + 11) + " 166 L" + (hx + 17) + " 178 L" + (hx + 11) + " 180Z", cols[i], 2);
          }
        }
        s += bunting(180, 660, 106, 8, ["#ff9ec0", "#fff0b8", "#b388ff", "#8fd9c4"]);
        /* boutique fairy lights */
        s += fairyString(8, 100, 180, 104, 14, 7, ["#fff0a0", "#ffc6dc", "#fff8e0"], true) + fairyString(660, 104, 832, 100, 14, 7, ["#fff0a0", "#ffc6dc", "#fff8e0"], true);
        /* velvet display cushion on a little pedestal */
        s += '<g transform="translate(46 322)">' + E(26, 92, 30, 5, OL, 0, 'opacity=".14"') + R(8, 46, 36, 46, 5, "#f6e0c0", 2.8) + R(2, 40, 48, 10, 4, "#e0b88a", 2.6) +
          P("M2 40 Q-4 26 8 24 Q26 18 44 24 Q56 26 50 40 Q26 46 2 40Z", "#a8446e", 3) + L("M8 28 Q26 22 44 28", "#e88ab0", 3, 0.8) + C(2, 40, 3, "#ffd23f", 1.6) + C(50, 40, 3, "#ffd23f", 1.6) +
          P("M14 26 L16 10 L22 18 L26 6 L30 18 L36 10 L38 26 Q26 30 14 26Z", "#ffd23f", 2.4) + C(26, 22, 2.4, "#ff6b9d", 1.2) + sparkle(46, 10, 6, "#fff") + sparkle(6, 14, 4, "#fff2a0") + "</g>";
        s += '<g transform="translate(640 330)">' + E(24, 96, 20, 5, OL, 0, 'opacity=".14"') + R(22, 44, 4, 52, 2, "#8e8680", 2) + P("M8 44 Q8 20 24 18 Q40 20 40 44Z", "#f6d9bf", 2.6) + P("M10 44 L38 44 L36 66 L12 66Z", "#ff9ec0", 2.4) + "</g>";
        s += '<g transform="translate(130 340)">' + P("M0 0 L50 0 L50 8 L0 8Z", "#c98a52", 2.6) + R(0, 8, 50, 40, 3, "#e0b88a", 2.6) + L("M0 24 H50", "#a8794a", 2) + C(25, 16, 2, "#ffd23f", 1) + C(25, 36, 2, "#ffd23f", 1) + "</g>";
        break;
      case "bike":
        s += R(20, 120, 130, 100, 6, "#f0d3a4", 3.2) + R(26, 126, 118, 88, 3, "#fff8ea", 2) + '<g>';
        for (i = 0; i < 7; i++) s += C(44 + (i % 4) * 28, 148 + Math.floor(i / 4) * 30, 3, OL, 0, 'opacity=".25"');
        s += L("M40 150 L62 150 M40 180 L62 180", "#8e8680", 5) + L("M82 144 V176 M104 144 L120 170", "#ff7aa8", 5) + C(52, 196, 8, "none", 2.4) + "</g>";
        s += C(756, 160, 32, "#4a3a38", 3.4) + C(756, 160, 22, "#8e8680", 2) + C(756, 160, 6, "#ffd23f", 2) + C(790, 240, 22, "#4a3a38", 3.4) + C(790, 240, 14, "#8e8680", 2) + C(730, 238, 24, "#4a3a38", 3.4) + C(730, 238, 15, "#8e8680", 2);
        s += R(210, 100, 74, 8, 4, "#c98a52", 2.6) + P("M222 100 Q222 70 246 68 Q270 70 270 100Z", "#ff6b6b", 3) + L("M230 82 Q240 74 252 74", "#fff", 3, 0.5) + P("M296 100 Q296 74 318 72 Q340 74 340 100Z", "#4db8ff", 3) + L("M304 84 Q312 78 322 78", "#fff", 3, 0.5);
        s += bunting(360, 700, 104, 8, ["#ff6b6b", "#ffd23f", "#4db8ff", "#3ecf8e"]);
        s += '<g transform="translate(24 320)">' + R(0, 0, 80, 10, 4, "#c98a52", 2.6) + R(6, 10, 8, 56, 2, "#8a5a3c", 2.2) + R(66, 10, 8, 56, 2, "#8a5a3c", 2.2) + L("M24 -6 L34 -26 M40 -6 L40 -30", "#8e8680", 5) + C(54, -10, 7, "#ffd23f", 2.4) + "</g>";
        /* colourful pennants */
        [["M168 130 L214 142 L168 154Z", "#ff7aa8", 168], ["M672 130 L626 142 L672 154Z", "#4db8ff", 672]].forEach(function (pn) {
          s += L("M" + pn[2] + " 124 V190", "#8a5a3c", 4) + C(pn[2], 123, 3.6, "#ffd23f", 1.8) + P(pn[0], pn[1], 2.6) + ST(pn[2] + (pn[2] < 420 ? 14 : -14), 142, 5.5, "#fff", 1.2);
        });
        /* spoked wheel hanging on the wall */
        s += L("M280 114 V128", OL, 2.4) + C(280, 156, 28, "#4a3a38", 3.2) + C(280, 156, 21, "#fff8ea", 2.4);
        for (i = 0; i < 12; i++) s += L("M280 156 L" + f(280 + Math.cos((i * Math.PI) / 6) * 20) + " " + f(156 + Math.sin((i * Math.PI) / 6) * 20), "#8e8680", 1.4);
        s += C(280, 156, 6, "#ffd23f", 2) + C(280, 156, 2, OL, 0) + L("M258 146 Q264 134 276 131", "#fff", 2.6, 0.5);
        break;
      case "car":
        for (i = 0; i < 14; i++) s += R(i * 60, 96, 30, 14, 0, i % 2 ? "#fff" : "#3d2c29", 0, 'opacity=".9"') + R(i * 60 + 30, 96, 30, 14, 0, i % 2 ? "#3d2c29" : "#fff", 0, 'opacity=".9"');
        s += R(0, 96, 840, 14, 0, "none", 2.6);
        s += R(20, 128, 124, 118, 6, "#cfd6e4", 3.2) + '<g>';
        for (i = 0; i < 4; i++) s += L("M" + (40 + i * 24) + " 146 V" + (210 + (i % 2) * 10), "#8e9bb3", 4) + C(40 + i * 24, 150 + (i % 2) * 6, 7, ["#ff6b6b", "#ffd23f", "#4db8ff", "#3ecf8e"][i], 2.2);
        s += "</g>" + R(30, 226, 104, 7, 3, "#8e9bb3", 2.2);
        s += E(766, 300, 30, 10, "#4a3a38", 3) + E(766, 280, 30, 10, "#4a3a38", 3) + E(766, 260, 30, 10, "#4a3a38", 3) + R(736, 260, 60, 40, 0, "#4a3a38", 0) + E(766, 260, 30, 10, "#6a5a58", 3) + E(766, 260, 14, 4, "#8e8680", 1.6) + E(766, 300, 30, 10, "none", 3);
        s += P("M684 340 L700 296 L716 340Z", "#ff8a3c", 3) + R(676, 338, 48, 8, 3, "#ff8a3c", 2.6) + L("M690 322 H710", "#fff", 4);
        s += R(610, 130, 120, 70, 8, "#fff8e0", 3) + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="22" fill="#e8454f" text-anchor="middle"><text x="670" y="176">GARAGE</text></g>';
        /* cozy checkered racing banner */
        s += L("M168 118 L180 128 M392 118 L380 128", OL, 2.4) + R(176, 124, 208, 36, 6, "#fff8ea", 3);
        for (i = 0; i < 6; i++) for (var cr = 0; cr < 3; cr++) {
          var dk = (i + cr) % 2 === 0;
          s += R(180 + i * 9, 128 + cr * 9.3, 9, 9.3, 0, dk ? "#3d2c29" : "#fff", 0) + R(326 + i * 9, 128 + cr * 9.3, 9, 9.3, 0, dk ? "#fff" : "#3d2c29", 0);
        }
        s += ST(262, 142, 9, "#ffd23f", 1.8) + P(heartPath(298, 142, 7), "#ff7aa8", 1.8) + ST(280, 134, 4, "#4db8ff", 1.2) + R(176, 124, 208, 36, 6, "none", 3);
        /* polished floor reflections */
        s += '<g class="floor-shine" opacity=".5">';
        [[46, 78], [168, 46], [290, 64], [468, 52], [572, 72], [746, 56]].forEach(function (g, k) {
          s += '<path d="M' + g[0] + " 372 l" + g[1] * 0.4 + " 0 l-" + g[1] * 0.7 + " 96 l-" + g[1] * 0.4 + ' 0Z" fill="#fff" opacity="' + (k % 2 ? 0.2 : 0.32) + '"/>';
        });
        s += L("M120 438 H186 M420 456 H500 M640 430 H690", "#fff", 3, 0.7) + "</g>";
        break;
      case "furniture":
        s += windowSVG(40, 130, 90, 110, "day", true);
        s += R(704, 120, 100, 90, 6, "#f0d3a4", 3) + R(712, 128, 84, 74, 3, "#fff8e8", 2) + clip5() + P("M722 190 Q754 140 786 190Z", "#69db7c", 2.4) + C(780, 146, 8, "#ffd23f", 2) +
          R(704, 120, 100, 90, 6, "none", 3);
        s += L("M420 90 V122", OL, 2.4) + P("M394 122 L446 122 L436 146 L404 146Z", "#ffe8a0", 3) + L("M404 130 L416 128", "#fff", 3, 0.7);
        s += '<g transform="translate(730 300)">' + R(0, 0, 70, 12, 4, "#c98a52", 2.6) + R(6, 12, 8, 70, 2, "#8a5a3c", 2.2) + R(56, 12, 8, 70, 2, "#8a5a3c", 2.2) + R(10, -40, 24, 40, 5, "#e8845a", 2.6) + P("M22 -40 C10 -64 36 -66 30 -48 C44 -66 54 -38 22 -40Z", "#4fbf6b", 2.4) + "</g>";
        s += '<g transform="translate(34 320)">' + E(24, 70, 26, 6, OL, 0, 'opacity=".12"') + R(0, 6, 48, 60, 24, "#ff9ec0", 3) + E(24, 6, 24, 8, "#ffc6dc", 2.6) + L("M10 24 Q24 32 38 24", "#fff", 3, 0.5) + "</g>";
        /* framed cozy rug & cushion art */
        s += L("M212 106 L230 94 L248 106", OL, 1.8) + R(188, 106, 84, 66, 6, "#c98a52", 3) + R(195, 113, 70, 52, 3, "#fff6e6", 2) +
          E(230, 139, 30, 20, "#ff9ec0", 2.2) + E(230, 139, 22, 14, "#fff3b0", 1.8) + E(230, 139, 14, 8.5, "#8fd9c4", 1.8) + flower(230, 139, 3.4, "#ff6b9d", "#ffd23f");
        s += L("M592 106 L610 94 L628 106", OL, 1.8) + R(568, 106, 84, 66, 6, "#c98a52", 3) + R(575, 113, 70, 52, 3, "#eef8ff", 2) +
          P("M590 128 Q588 122 596 121 Q610 117 624 121 Q632 122 630 128 Q634 139 628 148 Q610 154 592 148 Q586 139 590 128Z", "#b9a0ff", 2.4) + P(heartPath(610, 135, 7), "#fff", 1.6) +
          R(582, 148, 28, 12, 6, "#ffd23f", 2) + sparkle(634, 120, 5, "#ffd23f");
        break;
      case "petshop":
        /* glowing bubbly wall aquarium */
        s += '<ellipse class="aqua-glow" cx="85" cy="176" rx="100" ry="92" fill="' + rg("#9fe4ff", "#9fe4ff", 0.7, 0) + '"/>';
        s += R(20, 120, 130, 120, 8, "#e8f7ff", 3.2) + R(28, 128, 114, 80, 6, lg("#c8efff", "#7fcdf2"), 2) + L("M36 196 Q60 188 84 196 T132 194", "#f4dba0", 6) + L("M40 194 C36 182 46 176 40 164", "#4fbf6b", 3.4) + L("M128 194 C134 180 122 172 130 156", "#3ecf8e", 3.4) + L("M118 196 C114 188 122 184 118 176", "#69db7c", 3);
        s += fishy(60, 158, 1, "#ff9a3c", 1) + fishy(104, 176, 0.85, "#ff6b9d", -1) + fishy(96, 142, 0.7, "#ffd23f", 1) + fishy(58, 183, 0.65, "#b388ff", -1);
        s += '<g class="bubbles" fill="#fff" fill-opacity=".6" stroke="#fff"><circle cx="76" cy="180" r="3"/><circle cx="80" cy="166" r="2.2"/><circle cx="73" cy="154" r="2.6"/></g>';
        s += C(122, 142, 2.4, "#fff", 0, 'opacity=".7"') + C(128, 134, 1.6, "#fff", 0, 'opacity=".7"') + L("M34 134 V158", "#fff", 3.4, 0.6) + R(28, 128, 114, 80, 6, "none", 2) +
          R(30, 215, 110, 14, 6, "#fff", 2) + pawPrint(52, 222, 0.4, "#ff9ec0") + pawPrint(85, 222, 0.4, "#8fd9c4") + pawPrint(118, 222, 0.4, "#ffd23f") +
          R(20, 236, 130, 10, 4, "#c98a52", 2.6) + R(32, 246, 10, 20, 2, "#8a5a3c", 2) + R(128, 246, 10, 20, 2, "#8a5a3c", 2);
        /* cozy pet house */
        s += '<g transform="translate(36 332)">' + E(34, 74, 40, 6, OL, 0, 'opacity=".14"') + R(8, 30, 52, 44, 5, "#fff1d6", 3) + P("M0 34 L34 4 L68 34Z", "#ff7d6b", 3) + L("M10 31 L34 10", "#fff", 3, 0.45) +
          P("M22 74 V56 Q22 42 34 42 Q46 42 46 56 V74Z", "#6b4328", 2.8) + C(34, 61, 9, "#ffd9a8", 2) + P("M27 56 L26 48 L33 53Z", "#ffd9a8", 1.6) + P("M41 56 L42 48 L35 53Z", "#ffd9a8", 1.6) + C(31, 60, 1.4, OL, 0) + C(37, 60, 1.4, OL, 0) + L("M32 65 Q34 67 36 65", OL, 1.4) +
          C(34, 25, 5, "#fff", 2) + P(heartPath(34, 25, 3), "#ff7aa8", 0) + "</g>";
        s += R(704, 118, 100, 80, 6, "#fff", 3) + L("M740 132 L740 150", OL, 0.01) + pawPrint(730, 164, 1.3, "#ff9ec0") + pawPrint(770, 150, 1, "#ffb3cf") + pawPrint(756, 180, 0.9, "#ffb3cf");
        s += '<g transform="translate(704 300)">' + R(0, 0, 100, 10, 4, "#c98a52", 2.6) + R(8, 10, 8, 60, 2, "#8a5a3c", 2.2) + R(84, 10, 8, 60, 2, "#8a5a3c", 2.2) + R(14, -34, 72, 34, 8, "#fff8e8", 2.8) + L("M26 -34 V0 M38 -34 V0 M50 -34 V0 M62 -34 V0 M74 -34 V0", "#c9a66b", 2) + E(40, -14, 10, 8, "#ffb25b", 2) + "</g>";
        s += bunting(180, 660, 100, 8, ["#ffb3cf", "#8fd9c4", "#ffd23f", "#b9a0ff"]) + L("M620 112 V136", OL, 2) + P("M608 136 L632 136 L632 160 L608 160Z", "#fff", 2) + P("M610 146 Q620 140 630 150Q620 158 610 146Z", "#ff9a3c", 1.4);
        break;
      default:
        break;
    }
    return svgWrap("0 0 840 480", s, "store-fixtures-svg store-fx-" + (placeKey || "none"));
  }
  function dotRing(cx, cy, n, c) {
    var s = "";
    for (var i = 0; i < n; i++) s += C(cx - 20 + i * 8, cy - 8 + Math.abs(i - 2.5) * -0.2, 2.2, c, 0);
    return s;
  }
  function clip5() {
    return "";
  }
  /* little side-view fish, dir 1 faces left, -1 faces right */
  function fishy(x, y, k, c, dir) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + k * dir + " " + k + ')">' + P("M6 0 L15 -8 L15 8Z", lighten(c, 0.25), 2) + P("M-12 0 Q-2 -11 9 0 Q-2 11 -12 0Z", c, 2.2) + C(-6, -2, 1.8, OL, 0) + L("M-2 -6 Q2 0 -2 6", "#fff", 1.6, 0.6) + "</g>";
  }
  function pawPrint(x, y, k, c) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + E(0, 8, 10, 8, c, 0) + E(-12, -4, 4.6, 6, c, 0, 'transform="rotate(-20 -12 -4)"') + E(-4, -10, 4.6, 6.4, c, 0) + E(5, -10, 4.6, 6.4, c, 0) + E(13, -4, 4.6, 6, c, 0, 'transform="rotate(20 13 -4)"') + "</g>";
  }

  /* =====================================================
     PLAYGROUND EQUIPMENT
     ===================================================== */
  var playground = {
    slide: function () {
      defsAcc = [];
      var s = '<ellipse cx="100" cy="150" rx="86" ry="7" fill="#3d2c29" opacity=".14"/>';
      s += P("M126 150 L138 62 L156 62 L168 150Z", "none", 0) + L("M148 60 V150 M170 60 V150", "#4db8ff", 7) + L("M144 60 L172 60", "#2f8fd6", 8);
      s += L("M146 78 H172 M146 100 H172 M146 122 H172", "#2f8fd6", 5);
      s += P("M142 60 L28 138 Q20 146 30 148 L60 148 Q72 146 80 138 L156 66Z", "#ffd23f", 3.2) + L("M40 140 L146 68", "#fff", 4, 0.5) + L("M142 56 L28 134", "#ff8a5b", 4.4);
      s += R(138, 50, 40, 8, 4, "#ff6b9d", 3) + C(144, 40, 0.1, "none", 0) + P("M138 50 V30 Q138 22 148 22 H168 Q178 22 178 30 V50", "none", 3.4);
      s += E(30, 150, 14, 5, "#f4dba0", 2.4);
      return svgWrap("0 0 200 160", s, "pg-svg pg-slide", { par: "xMidYMax meet" });
    },
    swing: function (swinging) {
      defsAcc = [];
      var s = '<ellipse cx="100" cy="150" rx="78" ry="6" fill="#3d2c29" opacity=".14"/>';
      s += L("M30 150 L58 20 M170 150 L142 20", OL, 11) + L("M30 150 L58 20 M170 150 L142 20", "#4db8ff", 6.5) + L("M54 20 H146", OL, 11) + L("M54 20 H146", "#2f8fd6", 6.5);
      s += '<g class="swing-move' + (swinging ? " swinging" : "") + '" style="transform-origin:100px 20px">' + L("M86 20 V112 M114 20 V112", "#8e8680", 3.4) + R(76, 110, 48, 12, 6, "#ff7aa8", 3.2) + L("M82 114 H118", "#fff", 2.6, 0.5) + C(86, 22, 3, "#ffd23f", 1.6) + C(114, 22, 3, "#ffd23f", 1.6) + "</g>";
      s += E(60, 150, 16, 4, "#f4dba0", 2.2) + E(140, 150, 16, 4, "#f4dba0", 2.2);
      return svgWrap("0 0 200 160", s, "pg-svg pg-swing", { par: "xMidYMax meet" });
    },
    seesaw: function (tilting) {
      defsAcc = [];
      var s = '<ellipse cx="100" cy="150" rx="84" ry="6" fill="#3d2c29" opacity=".14"/>';
      s += '<g class="seesaw-plank' + (tilting ? " tilting" : "") + '" style="transform-origin:100px 110px">' + R(14, 100, 172, 12, 6, "#ffd23f", 3.2) + L("M26 104 H174", "#fff", 2.4, 0.5) + R(16, 90, 6, 12, 2, "#ff6b6b", 2.2) + R(178, 90, 6, 12, 2, "#ff6b6b", 2.2) + L("M16 90 H22 M178 90 H184", OL, 1.6) + C(24, 112, 5, "#4a3a38", 2) + C(176, 112, 5, "#4a3a38", 2) + "</g>";
      s += P("M100 106 L122 150 L78 150Z", "#4db8ff", 3.2) + C(100, 108, 7, "#ffd23f", 2.6) + L("M86 140 L114 140", "#fff", 2.4, 0.5);
      return svgWrap("0 0 200 160", s, "pg-svg pg-seesaw", { par: "xMidYMax meet" });
    },
    sandbox: function (level) {
      defsAcc = [];
      level = Math.max(0, Math.min(3, parseInt(level, 10) || 0));
      var s = '<ellipse cx="100" cy="146" rx="90" ry="7" fill="#3d2c29" opacity=".14"/>';
      s += P("M20 96 L180 96 L196 140 L4 140Z", "#e8c27a", 3.2) + P("M20 96 L180 96 L186 114 L14 114Z", "#f4dba0", 0);
      s += R(8, 120, 184, 20, 6, "#c98a52", 3.2) + L("M16 126 H184", "#f0c48a", 3, 0.6) + R(2, 112, 196, 12, 6, "#d9a066", 3.2);
      if (level >= 1) s += P("M60 112 Q100 82 140 112Z", "#f0cf8a", 2.6);
      if (level >= 2) s += R(78, 76, 44, 30, 4, "#f4dba0", 2.8) + L("M86 76 V106 M100 76 V106 M114 76 V106", "#d9b56a", 1.6, 0.8) + R(74, 70, 52, 8, 3, "#f4dba0", 2.6);
      if (level >= 3) s += R(86, 52, 28, 26, 3, "#f4dba0", 2.8) + P("M84 52 L116 52 L116 46 L110 46 L110 42 L104 42 L104 46 L96 46 L96 42 L90 42 L90 46 L84 46Z", "#f4dba0", 2.4) + R(94, 62, 12, 16, 6, "#9a7a4a", 2) + L("M100 42 V24", OL, 2.6) + P("M100 24 L116 30 L100 36Z", "#ff5d7a", 2);
      s += '<g transform="translate(26 92)">' + P("M0 0 L18 0 L16 18 L2 18Z", "#ff6b6b", 2.6) + L("M2 4 H16", "#fff", 2, 0.5) + P("M2 0 Q9 -10 16 0", "none", 2.4) + "</g>";
      s += '<g transform="translate(150 90)">' + L("M0 20 L10 0", "#ffd23f", 3.4) + P("M8 -4 L20 0 L12 8Z", "#4db8ff", 2.4) + "</g>";
      return svgWrap("0 0 200 160", s, "pg-svg pg-sandbox sand-" + level, { par: "xMidYMax meet" });
    },
    trampoline: function () {
      defsAcc = [];
      var s = '<ellipse cx="100" cy="146" rx="84" ry="7" fill="#3d2c29" opacity=".14"/>';
      s += L("M40 96 L34 146 M160 96 L166 146 M70 112 L66 148 M130 112 L134 148", OL, 8) + L("M40 96 L34 146 M160 96 L166 146 M70 112 L66 148 M130 112 L134 148", "#4db8ff", 4);
      s += E(100, 92, 76, 20, "#3d2c29", 3.4) + E(100, 90, 70, 16, "#8fd0f5", 0) + E(100, 90, 60, 12, "#4db8ff", 2.6) + E(100, 89, 38, 7, "#2f8fd6", 0) + L("M46 84 Q70 78 96 80", "#fff", 3, 0.5);
      for (var i = 0; i < 14; i++) {
        var a = (i * Math.PI * 2) / 14;
        s += L("M" + f(100 + Math.cos(a) * 70) + " " + f(92 + Math.sin(a) * 20) + " L" + f(100 + Math.cos(a) * 60) + " " + f(90 + Math.sin(a) * 12), "#fff", 1.6, 0.7);
      }
      s += E(100, 90, 76, 20, "none", 3.4) + R(24, 90, 8, 12, 3, "#ff6b9d", 2) + R(168, 90, 8, 12, 3, "#ff6b9d", 2);
      return svgWrap("0 0 200 160", s, "pg-svg pg-trampoline", { par: "xMidYMax meet" });
    },
    butterfly: function (color) {
      defsAcc = [];
      var c = color || "#ff9ec0";
      var s = '<g class="bf-body">' + '<g class="wing wing-l" style="transform-origin:20px 16px">' + P("M20 16 C6 -2 -2 6 4 16 C-2 24 8 34 20 20Z", c, 2.2) + C(8, 12, 3, "#fff", 0, 'opacity=".7"') + "</g>" +
        '<g class="wing wing-r" style="transform-origin:20px 16px">' + P("M20 16 C34 -2 42 6 36 16 C42 24 32 34 20 20Z", lighten(c, 0.15), 2.2) + C(32, 12, 3, "#fff", 0, 'opacity=".7"') + "</g>" +
        E(20, 18, 2.4, 8, OL, 0) + L("M19 10 Q16 4 13 4 M21 10 Q24 4 27 4", OL, 1.4) + "</g>";
      return svgWrap("-4 -4 48 44", s, "pg-svg butterfly", { par: "xMidYMid meet" });
    }
  };
  TT.art.playgroundSVG = playground;

  /* =====================================================
     PARK
     ===================================================== */
  function parkBackdropSVG(timeOfDay) {
    defsAcc = [];
    var time = normTime(timeOfDay);
    var s = "";
    var i;
    var night = time === "night";
    s += skyInner(0, 0, 840, 290, time);
    s += P("M0 210 Q110 140 240 200 Q360 130 500 195 Q650 130 840 200 L840 300 L0 300Z", night ? "#2f6a58" : time === "sunset" ? "#d1b86a" : "#bfe8b4", 0);
    s += R(0, 250, 840, 230, 0, night ? "#3d7e62" : time === "sunset" ? "#b4c26a" : "#a8e6a0", 0);
    s += P("M0 290 Q200 250 420 290 Q640 252 840 290 L840 480 L0 480Z", night ? "#43906b" : time === "sunset" ? "#bfd070" : "#98d890", 0);
    /* pond */
    s += E(540, 342, 238, 76, night ? "#3b6a8f" : "#6bb6e8", 3.2);
    s += E(540, 342, 226, 66, night ? "#2f5a82" : "#8fd0f5", 0) + E(540, 346, 190, 48, night ? "#2a4f78" : "#a8dcfa", 0, 'opacity=".7"');
    s += L("M370 330 Q420 320 470 330 M560 312 Q610 304 660 316 M430 370 Q500 380 580 372 M650 352 Q690 346 720 354", "#fff", 3, night ? 0.25 : 0.55);
    /* layered shimmering reflections */
    var refl = night ? "#e8e4ff" : time === "sunset" ? "#ffd9a0" : "#ffffff";
    s += E(540, 372, 150, 18, night ? "#5a6aa8" : time === "sunset" ? "#ffc49a" : "#d6f1ff", 0, 'opacity=".4"');
    var rip = [[384, 354, 30], [404, 316, 22], [470, 296, 34], [530, 340, 46], [546, 352, 28], [534, 362, 18], [612, 294, 26], [640, 372, 38], [692, 330, 30], [736, 352, 20], [500, 390, 34], [590, 398, 24]];
    for (i = 0; i < rip.length; i++) s += '<g class="twinkle" style="animation-delay:' + ((i * 0.47) % 2.1).toFixed(2) + 's">' + L("M" + (rip[i][0] - rip[i][2] / 2) + " " + rip[i][1] + " q" + rip[i][2] / 4 + " -3.5 " + rip[i][2] / 2 + " 0 t" + rip[i][2] / 2 + " 0", refl, 2.2, night ? 0.45 : 0.75) + "</g>";
    var sp = [[420, 340], [500, 318], [620, 332], [690, 360], [560, 372], [470, 360], [730, 336]];
    for (i = 0; i < sp.length; i++) s += sparkle(sp[i][0], sp[i][1], 5 + (i % 3), "#fff", "sparkle-dot").replace("<path ", '<path style="animation-delay:' + i * 0.4 + 's" ');
    /* lily pads */
    s += E(450, 360, 14, 6, "#69d484", 2.2) + P("M450 360 L462 356", "none", 0) + E(660, 322, 12, 5, "#69d484", 2) + flower(662, 319, 3.6, "#ffb3cf", "#ffd23f");
    /* reeds */
    for (i = 0; i < 5; i++) s += L("M" + (316 + i * 7) + " 360 Q" + (314 + i * 7) + " 330 " + (320 + i * 7) + " 316", "#4fbf6b", 3.4) + E(320 + i * 7, 312, 3, 8, "#8a5a3c", 2);
    for (i = 0; i < 4; i++) s += L("M" + (748 + i * 7) + " 358 Q" + (746 + i * 7) + " 330 " + (752 + i * 7) + " 316", "#4fbf6b", 3.4) + E(752 + i * 7, 312, 3, 8, "#8a5a3c", 2);
    /* gentle cattails along the near bank */
    s += cattails(372, 410, 0.9) + cattails(716, 404, 1.05) + cattails(768, 382, 0.8);
    /* dock */
    s += R(188, 330, 210, 30, 4, "#c98a52", 3.2);
    for (i = 0; i < 8; i++) s += L("M" + (214 + i * 24) + " 332 V358", "#8a5a3c", 2.2, 0.7);
    s += R(194, 358, 10, 36, 2, "#8a5a3c", 2.6) + R(380, 358, 10, 36, 2, "#8a5a3c", 2.6) + R(300, 358, 10, 30, 2, "#8a5a3c", 2.6);
    s += L("M194 332 V304 M388 332 V304", "#8a5a3c", 7) + C(194, 302, 5, "#e0b88a", 2.4) + C(388, 302, 5, "#e0b88a", 2.4);
    /* trees */
    s += cherry(70, 270, 1.9) + pine(148, 262, 1.5) + pine(790, 258, 1.7) + cherry(742, 270, 1.5) + pine(620, 244, 1.1) + cherry(250, 240, 1.2);
    s += bush(40, 330, 1.3) + bush(800, 330, 1.2) + bush(130, 300, 1.1);
    /* grass tufts */
    for (i = 0; i < 12; i++) s += L("M" + (40 + i * 70) + " " + (440 + (i % 3) * 12) + " l4 -12 l4 12 l4 -10", "#6fcf7e", 3, 0.7);
    s += blossomBranch();
    if (night) s += '<rect width="840" height="480" fill="#1c2556" opacity=".14"/>';
    /* wooden lantern post on the dock (above the night tint so it glows) */
    var lit = time !== "day";
    if (lit) s += halo(214, 270, night ? 52 : 36, "#ffdf8a", night ? 0.85 : 0.6, "lamp-glow");
    s += R(196, 254, 6, 80, 2, "#8a5a3c", 2.4) + L("M199 256 H216", "#8a5a3c", 5) + L("M214 256 V261", OL, 1.8) +
      P("M204 266 L214 259 L224 266Z", "#8a5a3c", 2.2) + R(206, 266, 16, 20, 3, lit ? "#fff0a0" : "#fff6d6", 2.4) + L("M214 266 V286", "#8a5a3c", 1.8) + R(205, 285, 18, 4, 2, "#8a5a3c", 1.8) +
      (lit ? C(210, 276, 3, "#fffdf0", 0) : L("M209 270 V276", "#fff", 2, 0.9)) + R(192, 330, 14, 6, 2, "#a8794a", 2);
    if (night) {
      var pf = [[300, 270], [352, 300], [672, 268], [720, 296], [110, 372], [806, 380]];
      for (i = 0; i < pf.length; i++) s += '<g class="firefly twinkle" style="animation-delay:' + ((i * 0.39) % 2).toFixed(2) + 's">' + halo(pf[i][0], pf[i][1], 10, "#f4ff9a", 0.8) + C(pf[i][0], pf[i][1], 2, "#fffbd0", 0) + "</g>";
    }
    return svgWrap("0 0 840 480", s, "park-svg time-" + time);
  }
  function cattails(x, y, k) {
    var s = "";
    var pos = [[-12, -34], [-2, -48], [9, -38]];
    for (var i = 0; i < pos.length; i++) {
      s += L("M" + pos[i][0] * 0.5 + " 0 Q" + pos[i][0] * 0.4 + " " + pos[i][1] * 0.5 + " " + pos[i][0] + " " + pos[i][1], "#4fbf6b", 3) + L("M" + pos[i][0] + " " + pos[i][1] + " v-12", "#4fbf6b", 1.8) + R(pos[i][0] - 3.4, pos[i][1] - 7, 6.8, 15, 3.4, "#9a6a44", 1.8);
    }
    s += L("M-4 0 Q-18 -12 -22 -28 M4 0 Q16 -10 22 -24", "#69d484", 3.4) + E(0, 1, 16, 3.6, "#fff", 0, 'opacity=".45"');
    return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + s + "</g>";
  }
  /* blossom branch reaching in from the top-left corner */
  function blossomBranch() {
    var s = L("M-8 52 Q46 56 88 80 Q112 94 144 92", OL, 11) + L("M-8 52 Q46 56 88 80 Q112 94 144 92", "#8a5a3c", 6.5) + L("M52 62 Q66 46 86 40 M96 86 Q102 104 118 112", OL, 7) + L("M52 62 Q66 46 86 40 M96 86 Q102 104 118 112", "#8a5a3c", 3.6);
    [[30, 50, 7], [62, 68, 6], [86, 40, 8], [100, 82, 6.5], [118, 112, 7], [144, 90, 8], [70, 46, 5]].forEach(function (b, k) {
      s += flower(b[0], b[1], b[2], k % 2 ? "#ffc6dc" : "#ffb3cf", "#fff0a0");
    });
    s += E(46, 72, 6, 3, "#69d484", 1.6, 'transform="rotate(30 46 72)"') + E(128, 82, 6, 3, "#69d484", 1.6, 'transform="rotate(-30 128 82)"');
    [[130, 130], [76, 108], [164, 112]].forEach(function (p, k) {
      s += '<ellipse class="petal" cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="2.4" fill="#ffc6dc" style="animation-delay:' + k * 1.7 + 's"/>';
    });
    return s;
  }
  /* top-down fish silhouette swimming under the pond surface before a bite */
  function fishShadowSVG() {
    defsAcc = [];
    var body = "#1f4a63";
    var s =
      '<g class="fish-shadow-body" opacity=".72">' +
      '<g class="fish-shadow-tail">' +
      '<animateTransform attributeName="transform" type="rotate" values="-13 15 12;13 15 12;-13 15 12" dur="0.7s" repeatCount="indefinite"/>' +
      '<path d="M16 12 Q9 9 2 3 Q7 12 2 21 Q9 15 16 12Z" fill="' + body + '"/></g>' +
      '<path d="M25 7 Q22 1 18 2 Q21 6 21 9Z M25 17 Q22 23 18 22 Q21 18 21 15Z" fill="' + body + '"/>' +
      '<path d="M13 12 Q22 4 34 5 Q46 6 46 12 Q46 18 34 19 Q22 20 13 12Z" fill="' + body + '"/>' +
      '<path d="M22 12 Q30 10 38 12" fill="none" stroke="#12324a" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="40" cy="8.6" r="1.2" fill="#cfeeff" opacity=".8"/><circle cx="40" cy="15.4" r="1.2" fill="#cfeeff" opacity=".8"/>' +
      "</g>";
    return svgWrap("0 0 48 24", s, "fish-shadow-svg", { par: "xMidYMid meet", w: 48, h: 24 });
  }

  /* =====================================================
     PARK POND COLLECTIBLES (viewBox 0 0 64 64)
     ===================================================== */
  function eye(cx, cy, r) {
    return C(cx, cy, r, OL, 0) + C(cx + r * 0.32, cy - r * 0.36, r * 0.36, "#fff", 0);
  }
  function blush(cx, cy) {
    return E(cx, cy, 3.4, 2.2, "#ff7f9e", 0, 'opacity=".65"');
  }
  var CATCH = {
    goldfish: function () {
      var body = "M9 33 Q12 17 30 18 Q43 20 45 32 Q43 44 30 46 Q12 47 9 33Z";
      return (
        P("M42 32 Q50 18 61 15 Q57 26 55 32 Q58 40 61 50 Q49 46 42 32Z", "#ffb86b", 2.6) + L("M47 29 L56 21 M48 36 L56 44", "#e8742a", 1.6, 0.6) +
        P("M22 20 Q27 6 40 12 Q36 18 35 21Z", "#ffb86b", 2.4) + P(body, "#ff8f33", 2.8) + P("M12 38 Q24 48 40 40 Q36 45 30 46 Q18 47 12 38Z", "#ffd08a", 0) +
        L("M30 26 Q34 29 30 32 M36 30 Q40 33 36 36 M30 35 Q34 38 30 41", "#e8742a", 1.6, 0.7) + P("M25 39 Q34 40 32 50 Q26 47 25 39Z", "#ffb86b", 2) +
        eye(19, 29, 4) + blush(21, 37) + L("M10 35 Q12 37 15 36", OL, 1.6) + L("M17 23 Q22 20 28 21", "#fff", 2.4, 0.65) + C(8, 18, 2.6, "#e4f6ff", 1.4) + C(13, 10, 1.8, "#e4f6ff", 1.2)
      );
    },
    koi: function () {
      var body = "M8 34 Q14 16 32 19 Q44 22 47 33 Q44 42 32 45 Q16 48 8 34Z";
      var id = nid();
      addDef('<clipPath id="' + id + '"><path d="' + body + '"/></clipPath>');
      return (
        P("M45 33 Q52 22 61 18 Q57 28 58 33 Q60 42 62 50 Q50 46 45 33Z", "#fff0e4", 2.6) + P("M52 24 Q58 20 61 18 Q58 25 57 28Z", "#ff6a3d", 0) +
        P("M24 21 Q30 8 42 15 Q38 20 37 23Z", "#ffd9c4", 2.4) + P(body, "#fffaf2", 0) +
        '<g clip-path="url(#' + id + ')">' + E(24, 22, 12, 8, "#ff6a3d", 0) + E(40, 36, 8, 7, "#ff6a3d", 0) + E(33, 42, 5, 4, "#4a3a48", 0) + E(35, 26, 3.4, 2.8, "#4a3a48", 0) + E(11, 30, 5, 4, "#ff6a3d", 0) + "</g>" +
        P(body, "none", 2.8) + P("M24 40 Q34 41 31 53 Q23 50 24 40Z", "#ffd9c4", 2) + eye(17, 31, 3.4) + blush(19, 38) +
        L("M9 33 Q3 31 3 26 M10 38 Q5 40 5 45", OL, 1.8) + L("M18 24 Q24 20 31 22", "#fff", 2.2, 0.55)
      );
    },
    turtle: function () {
      return (
        E(17, 47, 7, 5, "#a8e08a", 2.4) + E(46, 48, 7, 5, "#a8e08a", 2.4) + P("M52 40 L62 43 L52 47Z", "#a8e08a", 2.2) +
        P("M15 43 Q13 15 35 15 Q57 15 55 43 Q35 52 15 43Z", "#3fae6c", 2.8) + P("M28 22 L41 22 L46 31 L41 40 L28 40 L23 31Z", "#69d484", 2) +
        L("M28 22 L23 17 M41 22 L47 18 M46 31 L55 31 M41 40 L44 46 M28 40 L25 46 M23 31 L15 33", "#2d7f50", 2) + P("M15 43 Q35 52 55 43 L55 46 Q35 57 15 46Z", "#ffe9a8", 2.2) + L("M21 24 Q26 18 33 18", "#fff", 2.6, 0.55) +
        C(14, 31, 11, "#a8e08a", 2.8) + eye(10, 29, 2.8) + eye(19, 28, 2.8) + blush(8, 35) + blush(20, 35) + L("M11 35 Q14 38 17 35", OL, 1.6)
      );
    },
    frog: function () {
      return (
        E(32, 56, 27, 7, "#4fbf6b", 2.6) + P("M32 56 L58 50 L56 58Z", "#bfeaff", 0) + L("M32 56 L12 54 M32 56 L22 61 M32 56 L44 61", "#2d9b66", 1.6, 0.7) +
        E(13, 48, 8, 6, "#5ecb62", 2.4) + E(51, 48, 8, 6, "#5ecb62", 2.4) + E(32, 40, 20, 15, "#77d96f", 2.8) + E(32, 45, 11, 8, "#e4f9b8", 0) +
        C(21, 24, 9.5, "#77d96f", 2.8) + C(43, 24, 9.5, "#77d96f", 2.8) + C(21, 24, 6, "#fff", 1.8) + C(43, 24, 6, "#fff", 1.8) + eye(22, 25, 3.4) + eye(42, 25, 3.4) +
        L("M23 37 Q32 45 41 37", OL, 2.4) + blush(17, 37) + blush(47, 37) + E(27, 52, 4.4, 3, "#77d96f", 2) + E(37, 52, 4.4, 3, "#77d96f", 2) + flower(52, 56, 3.4, "#ffb3cf", "#ffd23f")
      );
    },
    starfish: function () {
      return (
        P("M32 5 Q36 5 40 22 Q42 25 58 25 Q63 28 59 32 L47 40 Q45 43 51 55 Q51 61 45 59 L32 49 L19 59 Q13 61 13 55 Q19 43 17 40 L5 32 Q1 28 6 25 Q22 25 24 22 Q28 5 32 5Z", "#ff8f66", 2.8) +
        C(32, 13, 1.8, "#ffd0b8", 0) + C(32, 20, 2.2, "#ffd0b8", 0) + C(11, 29, 1.8, "#ffd0b8", 0) + C(18, 31, 2.2, "#ffd0b8", 0) + C(53, 29, 1.8, "#ffd0b8", 0) + C(46, 31, 2.2, "#ffd0b8", 0) + C(18, 54, 1.8, "#ffd0b8", 0) + C(46, 54, 1.8, "#ffd0b8", 0) +
        eye(27, 34, 2.8) + eye(37, 34, 2.8) + L("M29 40 Q32 43 35 40", OL, 1.8) + blush(22, 39) + blush(42, 39) + sparkle(54, 11, 5, "#ffd23f")
      );
    },
    rainbowfish: function () {
      var body = "M8 33 Q13 15 31 17 Q45 20 47 32 Q45 44 31 47 Q13 49 8 33Z";
      var id = nid();
      addDef('<clipPath id="' + id + '"><path d="' + body + '"/></clipPath>');
      var cols = ["#ff7a8a", "#ffb25b", "#ffe066", "#69db7c", "#4db8ff", "#b388ff"];
      var bands = "";
      for (var i = 0; i < 6; i++) bands += L("M" + (17 + i * 6) + " 10 Q" + (26 + i * 6) + " 32 " + (17 + i * 6) + " 54", cols[i], 6.4);
      return (
        P("M45 32 Q51 17 62 14 Q58 24 56 32 Q59 41 62 51 Q50 47 45 32Z", "#d8c4ff", 2.6) + L("M49 29 L58 21", "#ff9ec0", 2.2) + L("M49 36 L58 44", "#4db8ff", 2.2) +
        P("M21 19 Q27 3 42 12 Q37 17 36 21Z", "#ffc6dc", 2.4) + P(body, "#bfeaff", 0) + '<g clip-path="url(#' + id + ')">' + bands + C(15, 32, 11, "#bfeaff", 0) + "</g>" + P(body, "none", 2.8) +
        P("M24 40 Q35 40 32 53 Q24 50 24 40Z", "#ffe066", 2) + eye(17, 30, 4.2) + blush(18, 39) + L("M9 36 Q11 38 14 37", OL, 1.6) + L("M20 22 Q28 18 36 21", "#fff", 2.4, 0.7) + sparkle(10, 13, 6, "#ffd23f") + sparkle(50, 55, 5, "#fff") + sparkle(39, 8, 3.6, "#ff9ec0")
      );
    },
    pearl: function () {
      return (
        P("M32 34 Q6 34 6 20 Q8 6 20 10 Q24 2 32 6 Q40 2 44 10 Q56 6 58 20 Q58 34 32 34Z", "#ffc6dc", 2.8) + L("M32 33 V9 M30 33 L19 13 M34 33 L45 13 M28 33 L10 20 M36 33 L54 20", "#e89ab8", 1.8, 0.8) +
        P("M6 38 Q32 30 58 38 Q56 56 32 58 Q8 56 6 38Z", "#f7b6cf", 2.8) + P("M10 39 Q32 33 54 39 Q50 48 32 49 Q14 48 10 39Z", "#fff0f6", 2) + L("M14 49 Q32 56 50 49 M24 50 L22 56 M40 50 L42 56 M32 51 V58", "#e89ab8", 1.6, 0.7) +
        halo(32, 34, 20, "#ffffff", 0.95) + C(32, 35, 10.5, "#fffdfb", 2.6) + C(35, 38, 5, "#ece4ff", 0, 'opacity=".8"') + C(28.4, 31.4, 3.2, "#fff", 0) + sparkle(50, 8, 5, "#ffd23f") + sparkle(13, 33, 4, "#fff")
      );
    },
    paperboat: function () {
      return (
        E(32, 52, 29, 8, "#a8dcfa", 0) + P("M32 6 L32 36 L14 36Z", "#ffd9e4", 2.6) + P("M32 6 L50 36 L32 36Z", "#fff6e8", 2.6) + L("M32 8 V36", OL, 1.6) +
        P("M5 34 L18 36 L46 36 L59 34 L47 51 L17 51Z", "#fffdf8", 2.8) + P("M18 36 L32 51 L46 36Z", "#eef2f8", 2) + P(heartPath(32, 41, 4), "#ff7aa8", 1.4) +
        L("M32 6 V2", OL, 1.8) + P("M32 2 L42 5 L32 8Z", "#ff6b6b", 1.6) + L("M4 54 Q11 49 18 54 Q25 59 32 54 Q39 49 46 54 Q53 59 60 54", "#4aa8e0", 3.2) + L("M12 60 Q18 57 24 60 M40 60 Q46 57 52 60", "#8fd0f5", 2.4)
      );
    },
    seahorse: function () {
      return (
        P("M39 24 Q52 22 53 30 Q47 30 49 36 Q43 35 42 42 Q38 36 38 30Z", "#ffd23f", 2.2) +
        P("M24 10 Q36 4 42 14 Q47 23 39 29 Q45 40 37 48 Q32 53 33 56 Q35 60 39 57 Q41 54 38 53 Q44 49 44 56 Q43 63 34 62 Q24 60 26 50 Q28 45 31 42 Q20 40 22 32 Q23 27 27 25 Q26 23 22 23 L9 24 Q6 20 9 18 L21 16 Q21 12 24 10Z", "#ff9ec0", 2.8) +
        P("M26 28 Q20 34 27 40 Q32 41 33 40 Q38 33 33 28Z", "#ffe3ee", 0) + L("M25 31 H34 M24 35 H35 M27 39 H33 M31 45 L37 47 M28 50 L33 52", "#e86a98", 1.6, 0.8) +
        C(29, 9, 3, "#ffd23f", 1.8) + C(36, 8, 3.4, "#ffd23f", 1.8) + eye(29, 17, 3.4) + blush(34, 23) + L("M28 13 Q33 10 37 14", "#fff", 2.2, 0.6) + C(10, 40, 2.8, "#e4f6ff", 1.4) + C(14, 50, 1.9, "#e4f6ff", 1.2) + sparkle(53, 12, 5, "#ffd23f")
      );
    },
    crystalstar: function () {
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + (i * Math.PI) / 5;
        var r = i % 2 === 0 ? 27 : 12.5;
        pts.push([f(32 + Math.cos(a) * r), f(33 + Math.sin(a) * r)]);
      }
      var s = halo(32, 33, 34, "#bfeaff", 0.95);
      s += P(starPath(32, 33, 27, 12.5, 5), "#a8e4ff", 2.8);
      var shades = ["#eafaff", "#7fcdf2", "#d8c4ff", "#b6ecff", "#ffd9ee"];
      for (var k = 0; k < 5; k++) s += '<path d="M32 33 L' + pts[k * 2][0] + " " + pts[k * 2][1] + " L" + pts[k * 2 + 1][0] + " " + pts[k * 2 + 1][1] + 'Z" fill="' + shades[k] + '"/>';
      for (var m = 0; m < 5; m++) s += L("M32 33 L" + pts[m * 2][0] + " " + pts[m * 2][1], "#fff", 1.6, 0.9);
      s += P(starPath(32, 33, 27, 12.5, 5), "none", 2.8) + eye(27, 33, 2.6) + eye(37, 33, 2.6) + L("M29 39 Q32 41.5 35 39", OL, 1.6) + blush(23, 38) + blush(41, 38);
      return s + sparkle(53, 13, 6, "#fff") + sparkle(10, 17, 4.5, "#ffd23f") + sparkle(54, 52, 4, "#fff");
    },
    lotusduck: function () {
      return (
        E(32, 55, 29, 7, "#a8dcfa", 0) +
        P("M15 51 Q2 44 5 32 Q16 36 20 48Z", "#ff9ec0", 2.4) + P("M49 51 Q62 44 59 32 Q48 36 44 48Z", "#ff9ec0", 2.4) +
        E(31, 40, 17, 11, "#ffe45c", 2.8) + P("M17 38 Q10 34 13 29 Q18 32 21 35Z", "#ffe45c", 2.2) + C(38, 23, 11.5, "#ffe45c", 2.8) + P("M47 23 Q58 23 56 28 Q52 30 46 28Z", "#ff9a3c", 2.2) + eye(41, 21, 2.6) + blush(40, 27.5) + L("M24 40 Q30 36 36 42", "#e8bd1d", 2.4) +
        flower(32, 10, 4.2, "#ffb3cf", "#ffd23f") + P("M18 52 Q14 40 25 40 Q28 46 26 53Z", "#ffc6dc", 2.4) + P("M46 52 Q50 40 39 40 Q36 46 38 53Z", "#ffc6dc", 2.4) + P("M24 53 Q24 39 32 38 Q40 39 40 53Z", "#ff8fb8", 2.4) +
        P("M12 51 Q32 62 52 51 Q42 50 32 54 Q22 50 12 51Z", "#ffd9e8", 2.4) + L("M6 58 Q13 55 20 58 M44 59 Q51 56 58 59", "#4aa8e0", 2.6) + sparkle(12, 18, 5, "#ffd23f")
      );
    },
    luckybottle: function () {
      return (
        E(32, 57, 26, 5, "#a8dcfa", 0) + '<g transform="rotate(18 32 34)">' +
        R(26, 4, 12, 9, 3, "#c98a52", 2.4) + P("M27 12 L37 12 L37 19 Q47 23 47 32 L47 52 Q47 58 40 58 L24 58 Q17 58 17 52 L17 32 Q17 23 27 19Z", "#cdf3ee", 2.8) +
        P("M19 46 Q32 42 45 46 L45 52 Q45 56 40 56 L24 56 Q19 56 19 52Z", "#f4dba0", 0) + R(25, 27, 15, 21, 2, "#fff6dc", 2.2) + R(23, 25, 19, 5, 2.5, "#f6e2b4", 1.8) + R(23, 45, 19, 5, 2.5, "#f6e2b4", 1.8) + R(25, 35, 15, 5, 0, "#ff6b6b", 0) + P(heartPath(32.5, 37.5, 3.6), "#ff6b9d", 1.2) +
        E(24, 52, 3.4, 2.4, "#ffc6dc", 1.4) + E(40, 52.5, 3, 2.2, "#fff", 1.4) + L("M21 30 Q20 40 21 48", "#fff", 3, 0.85) + R(25, 13, 14, 4, 2, "#ff9ec0", 1.8) + "</g>" +
        ST(10, 22, 5, "#ffd23f", 1.4) + sparkle(55, 16, 6, "#ffd23f") + sparkle(53, 44, 3.6, "#fff") + L("M4 58 Q11 54 18 58 M46 59 Q53 55 60 59", "#4aa8e0", 2.6)
      );
    }
  };
  function parkCatchSVG(key, size) {
    defsAcc = [];
    var k = Object.prototype.hasOwnProperty.call(CATCH, key) ? key : "goldfish";
    var w = size || 64;
    var inner = CATCH[k]();
    return svgWrap("-2 -2 68 68", inner, "park-catch-svg catch-" + k, { par: "xMidYMid meet", w: w, h: w });
  }
  function duckSVG() {
    defsAcc = [];
    var s =
      '<g class="duck-body">' + E(24, 30, 18, 11, "#ffe14d", 2.8) + P("M36 28 Q46 24 44 34 Q38 36 34 34Z", "#ffd23f", 2.2) + C(34, 16, 9, "#ffe14d", 2.8) + P("M41 16 L50 18 L41 22Z", "#ff9a3c", 2.2) + C(36, 14, 1.8, OL, 0) + E(31, 18, 2.6, 1.6, "#ff9ec0", 0, 'opacity=".7"') + L("M16 30 Q24 26 30 32", "#e8bd1d", 2.4) + L("M8 24 Q4 18 8 16", "#ffe14d", 4) + "</g>" +
      '<path class="duck-wave" d="M4 40 Q14 44 24 40 T44 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>';
    return svgWrap("0 0 56 48", s, "duck-svg", { par: "xMidYMid meet", w: 48, h: 41 });
  }
  function flowerPatchSVG(bloomed) {
    defsAcc = [];
    var s = E(60, 54, 52, 9, OL, 0, 'opacity=".12"');
    var pos = [[22, 40], [44, 32], [66, 38], [88, 32], [100, 44], [34, 50], [78, 50], [56, 48]];
    var cols = ["#ff9ec0", "#ffd23f", "#fff", "#b388ff", "#ff7aa8", "#4db8ff", "#ffb3cf", "#fff0a0"];
    for (var i = 0; i < pos.length; i++) {
      var x = pos[i][0];
      var y = pos[i][1];
      s += L("M" + x + " " + (y + 10) + " Q" + (x + 2) + " " + (y + 4) + " " + x + " " + y, "#4fbf6b", 3);
      if (bloomed) s += '<g class="bloom" style="animation-delay:' + i * 0.08 + 's">' + flower(x, y, 6.4, cols[i], i % 2 ? "#ffd23f" : "#ff9ec0") + "</g>";
      else s += P("M" + x + " " + y + " Q" + (x - 4) + " " + (y - 6) + " " + x + " " + (y - 10) + " Q" + (x + 4) + " " + (y - 6) + " " + x + " " + y, "#8fd68a", 2);
      s += P("M" + x + " " + (y + 8) + " Q" + (x - 8) + " " + (y + 2) + " " + (x - 10) + " " + (y + 8) + " Q" + (x - 4) + " " + (y + 10) + " " + x + " " + (y + 8) + "Z", "#69d484", 1.6);
    }
    return svgWrap("0 -4 120 66", s, "flowerpatch-svg " + (bloomed ? "bloomed" : "buds"), { par: "xMidYMax meet", w: 120, h: 66 });
  }
  TT.art.duckSVG = duckSVG;
  TT.art.flowerPatchSVG = flowerPatchSVG;

  /* =====================================================
     BAKERY
     ===================================================== */
  function bakeryBackdropSVG() {
    defsAcc = [];
    var s = "";
    var i;
    s += R(0, 0, 840, 480, 0, "#ffe9c9", 0);
    for (i = 0; i < 21; i++) s += R(i * 42, 0, 21, 340, 0, "#ffdcb0", 0, 'opacity=".55"');
    s += R(0, 280, 840, 70, 0, "#f6c58c", 0) + L("M0 282 H840", "#fff6e6", 4, 0.6);
    for (i = 0; i < 28; i++) for (var j = 0; j < 3; j++) s += R(i * 30, 292 + j * 18, 30, 18, 0, "none", 1.2, 'stroke-opacity=".18"');
    /* floor checker */
    for (i = 0; i < 28; i++) for (var k = 0; k < 4; k++) s += R(i * 30, 350 + k * 32, 30, 32, 0, (i + k) % 2 ? "#fff6e6" : "#f0c9a0", 0);
    s += R(0, 346, 840, 6, 0, "#a8794a", 0);
    /* brick oven */
    s += '<g transform="translate(56 90)">' + P("M0 260 V120 Q0 20 100 20 Q200 20 200 120 V260Z", "#d98a62", 3.4);
    for (i = 0; i < 9; i++) s += L("M" + (6 + (i % 2) * 14) + " " + (60 + i * 22) + " H" + 194, "#a85a3a", 2, 0.5);
    s += P("M40 260 V160 Q40 100 100 100 Q160 100 160 160 V260Z", "#4a2d28", 3) + '<path d="M54 260 V172 Q54 120 100 120 Q146 120 146 172 V260Z" fill="' + rg("#ffd36b", "#ff7a2a", 1, 0.9) + '" class="oven-glow"/>';
    s += '<g class="flame">' + P("M100 250 Q78 230 90 200 Q94 214 102 210 Q100 190 114 176 Q124 210 118 232 Q112 250 100 250Z", "#ff9a3c", 2) + P("M100 250 Q92 238 98 224 Q106 232 108 240 Q106 250 100 250Z", "#fff2a0", 0) + "</g>";
    s += R(86, 28, 28, 18, 4, "#8a4a30", 2.6) + P("M92 20 Q96 4 100 -6 Q104 4 108 20Z", "#d98a62", 0) + L("M96 -8 Q100 -22 96 -34 M104 -6 Q110 -18 104 -28", "#fff", 5, 0.5) + "</g>";
    /* display shelf & window */
    s += R(330, 90, 200, 130, 8, "#c98a52", 3.4) + R(338, 98, 184, 114, 4, "#fff4de", 2.6);
    s += R(338, 140, 184, 6, 0, "#a8794a", 2) + R(338, 184, 184, 6, 0, "#a8794a", 2);
    s += E(370, 134, 14, 7, "#e8a33a", 2.2) + E(404, 134, 14, 7, "#d98a3a", 2.2) + E(438, 134, 14, 7, "#e8a33a", 2.2) + P("M470 134 Q480 114 496 134Z", "#f0c27a", 2.2);
    s += C(372, 176, 12, "#ffc6dc", 2.4) + C(372, 176, 4, "#fff", 1.4) + C(404, 176, 12, "#fff", 2.4) + C(404, 176, 5, "#ff9ec0", 0) + C(436, 176, 12, "#e8b469", 2.4) + C(436, 176, 4, "#fff", 1.4) + E(480, 172, 14, 10, "#f0c27a", 2.4) + L("M468 172 H492", "#c98a3a", 2);
    s += R(350, 192, 40, 16, 4, "#ffe8a0", 2.2) + R(398, 194, 30, 14, 6, "#ff9ec0", 2.2) + C(460, 202, 8, "#fff", 2.2) + C(490, 202, 8, "#ffd23f", 2.2);
    s += L("M344 106 L360 100", "#fff", 4, 0.6);
    /* window */
    s += windowSVG(620, 90, 150, 112, "day", false);
    /* bunting + lamps */
    s += bunting(20, 820, 20, 16, ["#ff9ec0", "#ffd23f", "#8fd9c4", "#ffb25b", "#b388ff"]);
    s += L("M300 0 V44 M560 0 V44", OL, 2.4) + P("M280 44 Q300 28 320 44 L316 66 L284 66Z", "#ffe8a0", 3) + P("M540 44 Q560 28 580 44 L576 66 L544 66Z", "#ffe8a0", 3) + '<circle cx="300" cy="62" r="30" fill="' + rg("#fff2a0", "#ffd36b", 0.55, 0) + '"/><circle cx="560" cy="62" r="30" fill="' + rg("#fff2a0", "#ffd36b", 0.55, 0) + '"/>';
    /* warm pendant halos */
    s += halo(300, 60, 62, "#ffe08a", 0.55, "lamp-glow") + halo(560, 60, 62, "#ffe08a", 0.55, "lamp-glow") + E(300, 66, 14, 5, "#fffbe0", 0) + E(560, 66, 14, 5, "#fffbe0", 0);
    /* rising warm steam from the oven and the fresh bread */
    s += steamCurl(120, 188, 42, 0.4, 0.75) + steamCurl(156, 182, 52, 1.3, 0.7) + steamCurl(192, 190, 40, 0.8, 0.65) + steamCurl(404, 124, 22, 1.7, 0.85) + steamCurl(438, 124, 20, 0.6, 0.85);
    /* pastel pastry menu doodles */
    s += doodleCard(332, 232, "#ffe3ee") + doodleCard(392, 232, "#e6f7ea") + doodleCard(452, 232, "#fff3c4");
    /* cupcake */
    s += P("M348 258 L352 270 L368 270 L372 258Z", "#8fd0f5", 2) + P("M346 258 Q346 250 352 250 Q354 242 360 242 Q366 242 368 250 Q374 250 374 258Z", "#ffb3cf", 2) + C(360, 241, 3, "#e63950", 1.4);
    /* donut */
    s += C(420, 256, 13, "#e8b469", 2.2) + C(420, 255, 10, "#ff9ec0", 0) + C(420, 256, 4, "#e6f7ea", 1.8) + L("M413 251 l3 -2 M424 249 l3 2 M427 259 l1 3 M414 261 l3 2", "#fff", 2);
    /* croissant */
    s += P("M466 262 Q468 248 480 247 Q492 248 494 262 Q488 258 486 262 Q480 256 474 262 Q472 258 466 262Z", "#f0b45a", 2.2) + L("M475 251 L478 258 M485 251 L482 258", "#b87a2a", 1.6);
    /* menu board + wall shelf */
    s += R(560, 240, 60, 40, 4, "#4a3a38", 3) + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="10" fill="#fff" text-anchor="middle"><text x="590" y="256">BREAD</text></g>' + L("M570 264 H610 M570 270 H600", "#fff", 2, 0.6);
    s += sparkle(300, 180, 6, "#fff", "sparkle-dot");
    return svgWrap("0 0 840 480", s, "bakery-svg");
  }
  function doodleCard(x, y, c) {
    return L("M" + (x + 14) + " " + (y + 2) + " L" + (x + 28) + " " + (y - 8) + " L" + (x + 42) + " " + (y + 2), OL, 1.6, 0.7) + R(x, y, 56, 52, 7, c, 2.6) + C(x + 28, y - 8, 2.2, "#ffd23f", 1.2) + L("M" + (x + 14) + " " + (y + 45) + " h28", "#c98a52", 2.4, 0.7);
  }

  /* =====================================================
     BEACH
     ===================================================== */
  /* sea creatures that are only found at the beach (viewBox 0 0 64 64) */
  CATCH.crab = function () {
    return (
      L("M13 40 L5 46 M14 45 L8 54 M51 40 L59 46 M50 45 L56 54", "#d9483a", 4) + L("M16 33 Q8 29 9 22 M48 33 Q56 29 55 22", "#e8574a", 5) +
      P("M4 21 Q1 8 12 11 Q10 15 14 18 Q10 25 4 21Z", "#ff7a6b", 2.6) + P("M60 21 Q63 8 52 11 Q54 15 50 18 Q54 25 60 21Z", "#ff7a6b", 2.6) +
      L("M26 30 L25 23 M38 30 L39 23", "#e8574a", 3) + E(32, 40, 21, 14, "#ff6b5d", 2.8) + E(32, 46, 13, 6, "#ffb3a6", 0) +
      C(25, 20, 5.4, "#fff", 2.4) + C(39, 20, 5.4, "#fff", 2.4) + C(26, 21, 2.5, OL, 0) + C(38, 21, 2.5, OL, 0) +
      L("M27 43 Q32 48 37 43", OL, 2.2) + blush(19, 41) + blush(45, 41) + L("M20 32 Q26 29 33 29", "#fff", 2.4, 0.6) + sparkle(55, 9, 5, "#fff")
    );
  };
  CATCH.jellyfish = function () {
    var t = "";
    for (var i = 0; i < 5; i++) t += L("M" + (18 + i * 7) + " 40 q-5 7 0 13 q5 6 0 11", "#c9a3f5", 3.6);
    return (
      halo(32, 28, 30, "#efe0ff", 0.9) + t + P("M10 38 Q10 8 32 8 Q54 8 54 38 Q48 42 43 38 Q38 43 32 38 Q26 43 21 38 Q16 42 10 38Z", "#d8b4ff", 2.8) +
      L("M16 29 Q18 18 27 14", "#fff", 3, 0.7) + eye(24, 28, 3) + eye(40, 28, 3) + L("M29 33 Q32 36 35 33", OL, 2) + blush(19, 33) + blush(45, 33) + sparkle(56, 12, 5, "#fff") + sparkle(8, 50, 4, "#ffd23f")
    );
  };
  CATCH.pufferfish = function () {
    var sp = "";
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      sp += L("M" + f(30 + Math.cos(a) * 19) + " " + f(34 + Math.sin(a) * 19) + " L" + f(30 + Math.cos(a) * 26) + " " + f(34 + Math.sin(a) * 26), "#e8a93a", 3);
    }
    return (
      P("M48 34 Q57 25 62 28 Q58 34 62 40 Q57 44 48 34Z", "#ffb84d", 2.4) + sp + C(30, 34, 20, "#ffd86b", 2.8) + E(30, 43, 13, 8, "#fff3c4", 0) +
      E(36, 35, 6, 4, "#ffb84d", 2) + eye(21, 28, 3.8) + E(11, 37, 3, 2.6, "#ff9e7a", 1.8) + blush(22, 38) + L("M27 22 Q33 19 39 23", "#fff", 2.4, 0.7) + sparkle(54, 12, 5, "#fff") + C(8, 22, 2.4, "#e4f6ff", 1.2)
    );
  };
  CATCH.seashell = function () {
    return (
      E(32, 57, 26, 5, "#a8dcfa", 0, 'opacity=".6"') + P("M32 52 L8 38 Q4 20 18 12 Q32 4 46 12 Q60 20 56 38Z", "#ffb3cf", 2.8) +
      L("M32 52 L14 22 M32 52 L24 12 M32 52 L32 8 M32 52 L40 12 M32 52 L50 22", "#e8749e", 2.2, 0.8) + P("M22 52 H42 L40 58 H24Z", "#ffd9e8", 2.4) +
      L("M15 22 Q21 13 30 10", "#fff", 3, 0.7) + sparkle(53, 10, 5, "#ffd23f") + sparkle(9, 45, 4, "#fff")
    );
  };

  function beachBackdropSVG(timeOfDay) {
    defsAcc = [];
    var time = normTime(timeOfDay);
    var night = time === "night";
    var sunset = time === "sunset";
    var s = "";
    var i;
    if (time === "day") {
      /* clear summer sky with a few small clouds (the shared sky has huge ones) */
      s += R(0, 0, 840, 232, 0, lg("#7fcdf8", "#dff3ff"), 0) + C(690, 70, 50, "#fff2a0", 0, 'opacity=".45"') + C(690, 70, 32, "#ffe680", 0);
      s += cloud(150, 70, 1.5, 0.95) + cloud(420, 110, 1.1, 0.9) + cloud(560, 44, 1.25, 0.92) + cloud(790, 130, 0.9, 0.85);
    } else {
      s += skyInner(0, 0, 840, 232, time);
    }
    /* sea */
    var seaTop = night ? "#27407a" : sunset ? "#e98aa0" : "#4fbdea";
    var seaBot = night ? "#1d3470" : sunset ? "#b9669f" : "#8fdcf2";
    s += R(0, 188, 840, 170, 0, lg(seaTop, seaBot), 0) + L("M0 190 H840", lighten(seaTop, 0.55), 3, 0.7);
    /* distant sailboat + gentle waves */
    s += '<g class="boat-bob">' + P("M560 196 L560 170 L582 192Z", "#fff6e8", 2.2) + P("M556 196 H590 L584 204 H562Z", "#ff6b8a", 2.2) + L("M560 170 V162", OL, 1.8) + "</g>";
    var wv = [[70, 224, 40], [210, 240, 52], [340, 222, 44], [470, 252, 56], [620, 232, 48], [760, 250, 40], [120, 280, 56], [290, 292, 46], [430, 286, 40], [560, 296, 58], [700, 288, 44], [800, 308, 36]];
    for (i = 0; i < wv.length; i++) s += '<g class="twinkle" style="animation-delay:' + ((i * 0.37) % 2).toFixed(2) + 's">' + L("M" + wv[i][0] + " " + wv[i][1] + " q" + wv[i][2] / 4 + " -5 " + wv[i][2] / 2 + " 0 t" + wv[i][2] / 2 + " 0", night ? "#9fb6ff" : "#fff", 2.6, night ? 0.4 : 0.75) + "</g>";
    var sp = [[100, 210], [330, 262], [520, 214], [660, 270], [760, 222], [210, 300]];
    for (i = 0; i < sp.length; i++) s += sparkle(sp[i][0], sp[i][1], 5 + (i % 3), "#fff", "sparkle-dot").replace("<path ", '<path style="animation-delay:' + i * 0.4 + 's" ');
    /* sand with a wavy shoreline, wet sand and foam */
    var shore = "M-10 340 Q60 322 140 338 T290 334 T440 340 T590 330 T740 340 T850 330";
    var sand = night ? "#b5a27c" : sunset ? "#f0cc98" : "#f8e6b2";
    var wet = night ? "#8c7b5e" : sunset ? "#d9ae82" : "#e9cf94";
    s += P(shore + " V480 H-10Z", sand, 0);
    s += L("M-10 348 Q60 330 140 346 T290 342 T440 348 T590 338 T740 348 T850 338", wet, 18, 0.9);
    s += L(shore, "#ffffff", 7, 0.95, 'class="foam"') + L("M-10 332 Q60 314 140 330 T290 326 T440 332 T590 322 T740 332 T850 322", "#fff", 3, 0.6, 'class="foam foam2"');
    for (i = 0; i < 14; i++) s += E(30 + i * 62, 396 + ((i * 37) % 70), 16 + (i % 3) * 6, 3, lighten(sand, 0.4), 0, 'opacity=".55"');
    /* pier: a wooden walkway that leads out over the water */
    var ytop = 238;
    var ybot = 482;
    function edgeL(y) { return 40 + (126 - 40) * ((ybot - y) / (ybot - ytop)); }
    function edgeR(y) { return 218 + (160 - 218) * ((ybot - y) / (ybot - ytop)); }
    s += E(144, 252, 40, 8, "#1d4f78", 0, 'opacity=".25"');
    s += P("M" + edgeL(ybot) + " " + ybot + " L" + edgeL(ytop) + " " + ytop + " L" + edgeR(ytop) + " " + ytop + " L" + edgeR(ybot) + " " + ybot + "Z", "#d39a5f", 3.2);
    for (var py = ytop + 8; py < ybot; py += 8 + (py - ytop) * 0.085) s += L("M" + f(edgeL(py)) + " " + f(py) + " H" + f(edgeR(py)), "#a8794a", 2.2, 0.8);
    s += L("M" + edgeL(ytop + 4) + " " + (ytop + 4) + " H" + edgeR(ytop + 4), "#f0c48a", 2.4, 0.8);
    [0.06, 0.3, 0.58, 0.88].forEach(function (t) {
      var y = ytop + (ybot - ytop) * t;
      var k = 0.5 + t * 0.7;
      s += R(edgeL(y) - 4 * k, y - 30 * k, 8 * k, 32 * k, 2, "#8a5a3c", 2.4) + R(edgeR(y) - 4 * k, y - 30 * k, 8 * k, 32 * k, 2, "#8a5a3c", 2.4) + C(edgeL(y), y - 30 * k, 4.6 * k, "#e0b88a", 2) + C(edgeR(y), y - 30 * k, 4.6 * k, "#e0b88a", 2);
    });
    s += L("M" + edgeL(ytop + 40) + " " + (ytop + 40 - 15) + " L" + edgeL(ybot - 20) + " " + (ybot - 20 - 29), "#fff", 2.6, 0.8) + L("M" + edgeR(ytop + 40) + " " + (ytop + 40 - 15) + " L" + edgeR(ybot - 20) + " " + (ybot - 20 - 29), "#fff", 2.6, 0.8);
    /* palm tree + rocks + parasol + ball */
    s += '<g transform="translate(776 352)">' + E(0, 4, 26, 6, OL, 0, 'opacity=".14"') + P("M-4 4 Q6 -40 -2 -88 L10 -88 Q16 -40 8 4Z", "#b07a48", 3);
    for (i = 0; i < 4; i++) s += L("M-3 " + (-14 - i * 18) + " H9", "#8a5a3c", 2, 0.6);
    var fr = [[-62, -70, "M3 -90 Q-30 -118 -62 -92 Q-30 -104 3 -86Z"], [62, -70, "M5 -90 Q38 -120 70 -90 Q38 -104 5 -86Z"], [-34, -120, "M3 -92 Q-24 -138 -50 -128 Q-24 -120 3 -86Z"], [36, -122, "M5 -92 Q30 -140 58 -126 Q30 -118 5 -86Z"], [0, -130, "M2 -90 Q-2 -132 4 -146 Q12 -130 8 -88Z"]];
    for (i = 0; i < fr.length; i++) s += P(fr[i][2], i % 2 ? "#4fbf6b" : "#3fae6c", 2.6);
    s += C(2, -88, 6, "#8a5a3c", 2.2) + C(12, -84, 5.4, "#8a5a3c", 2.2) + "</g>";
    s += E(470, 430, 34, 5, OL, 0, 'opacity=".12"') + C(470, 418, 16, "#fff", 2.8) + P("M470 402 A16 16 0 0 1 484 410 L470 418Z", "#ff6b8a", 0) + P("M470 434 A16 16 0 0 1 456 426 L470 418Z", "#4db8ff", 0) + P("M454 412 A16 16 0 0 1 470 402 L470 418Z", "#ffd23f", 0) + C(470, 418, 16, "none", 2.8) + C(470, 418, 3, "#fff", 2);
    s += E(660, 346, 28, 7, "#8c8f9a", 2.4) + E(646, 340, 16, 8, "#a9adba", 2.4) + E(676, 342, 12, 6, "#9a9ead", 2.4);
    s += '<g transform="translate(590 374)">' + E(0, 52, 44, 6, OL, 0, 'opacity=".12"') + R(-2, -10, 5, 62, 2, "#fff", 2.6) + P("M-48 -6 Q0 -54 48 -6Z", "#ff6b8a", 3) + P("M-30 -26 Q0 -46 30 -26 L24 -6 H-24Z", "#fff", 0) + L("M-48 -6 Q0 -54 48 -6", OL, 2.8) + L("M-30 -26 L-24 -6 M0 -40 V-6 M30 -26 L24 -6", OL, 1.8, 0.5) + P("M-48 -6 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0", "#ff6b8a", 2.4) + "</g>";
    /* gulls (gentle drift) */
    s += '<g class="gull" style="animation-delay:-2s">' + L("M300 84 q10 -12 20 0 q10 -12 20 0", OL, 3.4) + "</g>" + '<g class="gull" style="animation-delay:-6s">' + L("M470 52 q8 -10 16 0 q8 -10 16 0", OL, 3) + "</g>";
    if (night) s += '<rect width="840" height="480" fill="#1c2556" opacity=".16"/>';
    return svgWrap("0 0 840 480", s, "beach-svg time-" + time);
  }
  function sandcastleSVG(built) {
    defsAcc = [];
    var s = E(60, 70, 54, 7, OL, 0, 'opacity=".14"');
    s += P("M14 70 Q60 62 106 70 L106 76 L14 76Z", "#e9cf94", 2.6);
    if (!built) {
      s += P("M30 68 Q60 36 90 68Z", "#f4dba0", 2.8) + L("M42 56 Q60 46 78 56", "#fff", 2.4, 0.5) + C(60, 40, 2, "#e9cf94", 0) + sparkle(100, 26, 5, "#ffd23f");
    } else {
      s += R(26, 38, 68, 32, 3, "#f4dba0", 2.8) + R(14, 24, 24, 46, 3, "#f0d295", 2.8) + R(82, 24, 24, 46, 3, "#f0d295", 2.8) + R(46, 14, 28, 56, 3, "#f6e0ac", 2.8);
      for (var k = 0; k < 3; k++) s += R(14 + k * 9, 18, 6, 7, 1, "#f0d295", 2) + R(82 + k * 9, 18, 6, 7, 1, "#f0d295", 2) + R(46 + k * 11, 8, 7, 8, 1, "#f6e0ac", 2);
      s += P("M54 70 V54 Q60 44 66 54 V70Z", "#b88a4a", 2.4) + R(22, 36, 6, 9, 3, "#b88a4a", 0) + R(92, 36, 6, 9, 3, "#b88a4a", 0) + L("M60 8 V-4", OL, 2) + P("M60 -4 L74 0 L60 4Z", "#ff6b8a", 1.8) + sparkle(100, 14, 5, "#ffd23f") + sparkle(12, 50, 4, "#fff");
    }
    return svgWrap("-4 -10 128 94", s, "sandcastle-svg", { par: "xMidYMax meet" });
  }
  function beachTowelSVG() {
    defsAcc = [];
    var s = E(60, 40, 56, 8, OL, 0, 'opacity=".12"') + P("M10 14 H110 L120 40 H0Z", "#ff9ec0", 3);
    for (var i = 0; i < 6; i++) s += P("M" + (14 + i * 17) + " 14 H" + (26 + i * 17) + " L" + (22 + i * 20) + " 40 H" + (8 + i * 20) + "Z", i % 2 ? "#fff" : "#ff9ec0", 0, 'opacity=".9"');
    s += P("M10 14 H110 L120 40 H0Z", "none", 3) + L("M8 22 H112", "#fff", 2, 0.4) + sparkle(104, 8, 5, "#ffd23f");
    return svgWrap("-4 0 128 48", s, "towel-svg", { par: "xMidYMid meet" });
  }
  TT.art.beachBackdropSVG = beachBackdropSVG;
  TT.art.sandcastleSVG = sandcastleSVG;
  TT.art.beachTowelSVG = beachTowelSVG;

  /* =====================================================
     MY SHOP (same wall, window, lamps and counter language as the bakery)
     ===================================================== */
  function shopBackdropSVG() {
    defsAcc = [];
    var s = "";
    var i;
    s += R(0, 0, 840, 480, 0, "#fff0dc", 0);
    for (i = 0; i < 21; i++) s += R(i * 42, 0, 21, 340, 0, "#ffd9d0", 0, 'opacity=".45"');
    s += R(0, 280, 840, 70, 0, "#f6c58c", 0) + L("M0 282 H840", "#fff6e6", 4, 0.6);
    for (i = 0; i < 28; i++) for (var j = 0; j < 3; j++) s += R(i * 30, 292 + j * 18, 30, 18, 0, "none", 1.2, 'stroke-opacity=".18"');
    for (i = 0; i < 28; i++) for (var k = 0; k < 4; k++) s += R(i * 30, 350 + k * 32, 30, 32, 0, (i + k) % 2 ? "#fff6e6" : "#f0c9a0", 0);
    s += R(0, 346, 840, 6, 0, "#a8794a", 0);
    /* window (shows the current weather) */
    s += windowSVG(46, 112, 124, 112, "day", false);
    /* wall decor under the shelf */
    s += frameArt(236, 212, 62, 62, "heart") + frameArt(312, 200, 74, 74, "sun") + frameArt(400, 214, 58, 58, "cat");
    s += C(520, 246, 28, "#fffaf0", 3) + C(520, 246, 22, "#fff", 1.6) + L("M520 246 V232 M520 246 L530 252", OL, 3) + C(520, 246, 2.6, OL, 0);
    s += R(588, 216, 96, 62, 4, "#4a3a38", 3) + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="15" fill="#fff" text-anchor="middle"><text x="636" y="240">OPEN</text></g>' + L("M604 252 H668 M604 262 H654", "#fff", 2.4, 0.6);
    s += L("M600 216 L612 206 M672 216 L660 206", OL, 2, 0.6);
    /* pendant lamps with a warm glow */
    s += L("M215 40 V84 M730 40 V84", OL, 2.4) + P("M195 84 Q215 68 235 84 L231 104 L199 104Z", "#ffe8a0", 3) + P("M710 84 Q730 68 750 84 L746 104 L714 104Z", "#ffe8a0", 3);
    s += halo(215, 100, 56, "#ffe08a", 0.5, "lamp-glow") + halo(730, 100, 56, "#ffe08a", 0.5, "lamp-glow") + E(215, 104, 14, 5, "#fffbe0", 0) + E(730, 104, 14, 5, "#fffbe0", 0);
    s += sparkle(430, 190, 6, "#fff", "sparkle-dot");
    return svgWrap("0 0 840 480", s, "shop-svg");
  }
  TT.art.shopBackdropSVG = shopBackdropSVG;
  TT.art.fishShadowSVG = fishShadowSVG;
  TT.art.parkCatchSVG = parkCatchSVG;
  TT.art.mapBackdropSVG = mapBackdropSVG;
  TT.art.mapBuildingSVG = mapBuildingSVG;
  TT.art.roomBackdropSVG = roomBackdropSVG;
  TT.art.storeFixturesSVG = storeFixturesSVG;
  TT.art.parkBackdropSVG = parkBackdropSVG;
  TT.art.bakeryBackdropSVG = bakeryBackdropSVG;
})();
