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
  var MAP_LOOP = [[108, 120], [256, 88], [420, 82], [584, 88], [732, 124], [732, 266], [646, 348], [488, 358], [320, 358], [170, 332], [108, 228]];
  TT.art.MAP_LOOP = MAP_LOOP;

  function mapBackdropSVG() {
    defsAcc = [];
    var s = "";
    var i;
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
    s += pine(806, 90, 1.05) + cherry(802, 190, 1) + pine(812, 270, 1) + cherry(796, 322, 0.95);
    s += pine(214, 40, 0.8) + cherry(340, 36, 0.8) + pine(520, 30, 0.8) + cherry(660, 40, 0.8);
    /* interior details (kept soft & low so buildings read clearly) */
    s += cherry(420, 214, 1.15) + pine(300, 214, 0.9) + pine(548, 218, 0.9) + bush(360, 270, 0.9) + bush(480, 282, 0.9);
    s += flowerPatch(252, 262, 1) + flowerPatch(604, 270, 1, ["#fff", "#ffd23f", "#ff9ec0"]) + flowerPatch(340, 150, 0.9, ["#b388ff", "#fff", "#ff9ec0"]) + flowerPatch(520, 150, 0.9) + flowerPatch(110, 440, 0.9) + flowerPatch(760, 400, 0.9);
    s += bush(200, 400, 0.9) + bush(560, 462, 0.8, "#7ad98a") + bush(730, 466, 0.9);
    /* petals drifting */
    s += '<g fill="#ffc6dc" opacity=".85">';
    for (i = 0; i < 9; i++) s += '<ellipse class="petal" cx="' + (260 + i * 36) + '" cy="' + (150 + ((i * 53) % 110)) + '" rx="3.6" ry="2" transform="rotate(' + i * 30 + " " + (260 + i * 36) + " " + (150 + ((i * 53) % 110)) + ')" style="animation-delay:' + i * 0.6 + 's"/>';
    s += "</g>";
    return svgWrap("0 0 840 480", s, "map-svg map-backdrop");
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
  function skyInner(x, y, w, h, time, withTwinkle) {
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
      s += windowSVG(110, 70, 150, 110, time, false);
      s += R(360, 40, 180, 90, 8, "#f0d3a4", 3.2) + R(368, 48, 78, 74, 4, "#fff8e8", 2.4) + R(452, 48, 78, 74, 4, "#fff8e8", 2.4) + C(436, 86, 3.4, "#c98a52", 1.6) + C(462, 86, 3.4, "#c98a52", 1.6);
      s += L("M590 60 V100 M640 60 V108 M690 60 V96", OL, 2.4) + C(590, 112, 14, "#b8c4d8", 2.8) + C(640, 118, 16, "#ffb3c1", 2.8) + C(690, 108, 13, "#8fd0f5", 2.8) + R(570, 48, 140, 8, 4, "#c98a52", 2.6);
      s += P("M726 70 L790 70 L784 130 L732 130Z", "#fff", 2.8) + P(heartPath(758, 98, 10), "#ff7aa8", 2);
    } else if (roomId === "bedroom") {
      s += windowSVG(560, 64, 170, 130, time, true);
      s += bunting(30, 500, 40, 14, ["#ff9ec0", "#ffd23f", "#8fd9c4", "#b388ff", "#4db8ff"]);
      s += frameArt(120, 110, 70, 86, "star") + frameArt(210, 130, 56, 66, "heart") + '<g class="stars-deco">' + ST(330, 130, 12, "#ffd23f", 1.8) + ST(360, 170, 8, "#fff6b0", 1.4) + ST(300, 190, 7, "#ffb3cf", 1.4) + "</g>";
    } else {
      s += windowSVG(110, 66, 190, 130, time, true);
      s += bunting(310, 820, 36, 12, ["#ffd23f", "#ff9ec0", "#4db8ff", "#3ecf8e", "#b388ff"]);
      s += frameArt(430, 100, 80, 96, "sun") + frameArt(530, 120, 64, 76, "cat") + frameArt(620, 100, 76, 96, "heart") + P(heartPath(760, 150, 14), "#ffb3cf", 2.4);
    }
    return svgWrap("0 0 840 480", s, "room-svg room-" + roomId + " time-" + time);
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
        s += R(150, 110, 14, 14, 3, "none", 0) + bunting(180, 660, 106, 8, ["#ff9ec0", "#fff0b8", "#b388ff", "#8fd9c4"]).replace(/<path d="M(\d+(?:\.\d+)?) (\d+(?:\.\d+)?) L(\d+(?:\.\d+)?) (\d+(?:\.\d+)?) L(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)Z"/g, function (m) {
          return m;
        });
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
        break;
      case "furniture":
        s += windowSVG(40, 130, 90, 110, "day", true);
        s += R(704, 120, 100, 90, 6, "#f0d3a4", 3) + R(712, 128, 84, 74, 3, "#fff8e8", 2) + clip5() + P("M722 190 Q754 140 786 190Z", "#69db7c", 2.4) + C(780, 146, 8, "#ffd23f", 2) +
          R(704, 120, 100, 90, 6, "none", 3);
        s += L("M420 90 V122", OL, 2.4) + P("M394 122 L446 122 L436 146 L404 146Z", "#ffe8a0", 3) + L("M404 130 L416 128", "#fff", 3, 0.7);
        s += '<g transform="translate(730 300)">' + R(0, 0, 70, 12, 4, "#c98a52", 2.6) + R(6, 12, 8, 70, 2, "#8a5a3c", 2.2) + R(56, 12, 8, 70, 2, "#8a5a3c", 2.2) + R(10, -40, 24, 40, 5, "#e8845a", 2.6) + P("M22 -40 C10 -64 36 -66 30 -48 C44 -66 54 -38 22 -40Z", "#4fbf6b", 2.4) + "</g>";
        s += '<g transform="translate(34 320)">' + E(24, 70, 26, 6, OL, 0, 'opacity=".12"') + R(0, 6, 48, 60, 24, "#ff9ec0", 3) + E(24, 6, 24, 8, "#ffc6dc", 2.6) + L("M10 24 Q24 32 38 24", "#fff", 3, 0.5) + "</g>";
        break;
      case "petshop":
        s += R(20, 120, 130, 120, 8, "#e8f7ff", 3.2) + R(28, 128, 114, 80, 6, "#bfe9ff", 2) + L("M36 196 Q60 188 84 196 T132 194", "#f4dba0", 6) + P("M52 160 Q60 152 68 160 Q60 168 52 160Z", "#ff9a3c", 2) + P("M68 160 L74 154 L74 166Z", "#ffb25b", 1.8) + P("M96 176 Q103 169 110 176 Q103 183 96 176Z", "#ff6b9d", 2) + L("M110 146 Q114 136 110 128", "#fff", 3, 0.6) + R(20, 236, 130, 10, 4, "#c98a52", 2.6) + R(32, 246, 10, 20, 2, "#8a5a3c", 2) + R(128, 246, 10, 20, 2, "#8a5a3c", 2);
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
    var sp = [[420, 340], [500, 318], [620, 332], [690, 360], [560, 372], [470, 360], [730, 336]];
    for (i = 0; i < sp.length; i++) s += sparkle(sp[i][0], sp[i][1], 5 + (i % 3), "#fff", "sparkle-dot").replace("<path ", '<path style="animation-delay:' + i * 0.4 + 's" ');
    /* lily pads */
    s += E(450, 360, 14, 6, "#69d484", 2.2) + P("M450 360 L462 356", "none", 0) + E(660, 322, 12, 5, "#69d484", 2) + flower(662, 319, 3.6, "#ffb3cf", "#ffd23f");
    /* reeds */
    for (i = 0; i < 5; i++) s += L("M" + (316 + i * 7) + " 360 Q" + (314 + i * 7) + " 330 " + (320 + i * 7) + " 316", "#4fbf6b", 3.4) + E(320 + i * 7, 312, 3, 8, "#8a5a3c", 2);
    for (i = 0; i < 4; i++) s += L("M" + (748 + i * 7) + " 358 Q" + (746 + i * 7) + " 330 " + (752 + i * 7) + " 316", "#4fbf6b", 3.4) + E(752 + i * 7, 312, 3, 8, "#8a5a3c", 2);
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
    if (night) s += '<rect width="840" height="480" fill="#1c2556" opacity=".14"/>';
    return svgWrap("0 0 840 480", s, "park-svg time-" + time);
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
    /* menu board + wall shelf */
    s += R(560, 240, 60, 40, 4, "#4a3a38", 3) + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="10" fill="#fff" text-anchor="middle"><text x="590" y="256">BREAD</text></g>' + L("M570 264 H610 M570 270 H600", "#fff", 2, 0.6);
    s += sparkle(300, 180, 6, "#fff", "sparkle-dot");
    return svgWrap("0 0 840 480", s, "bakery-svg");
  }

  TT.art.mapBackdropSVG = mapBackdropSVG;
  TT.art.mapBuildingSVG = mapBuildingSVG;
  TT.art.roomBackdropSVG = roomBackdropSVG;
  TT.art.storeFixturesSVG = storeFixturesSVG;
  TT.art.parkBackdropSVG = parkBackdropSVG;
  TT.art.bakeryBackdropSVG = bakeryBackdropSVG;
})();
