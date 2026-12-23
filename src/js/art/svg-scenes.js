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
  /* A flat top-down town: grass, a street grid, a park and a coast. There is
     deliberately no sky or horizon, so everything sits on the ground. */
  function mapBackdropSVG() {
    defsAcc = [];
    var s = "";
    var W = TT.WORLD;
    var rows = W.MAP_ROWS;
    var lanes = W.MAP_LANES;
    var H = W.MAP_VIEW.h;
    var i;
    s += R(0, 0, 840, H, 0, "#a9e09a", 0);
    [[130, 168, 150, 40], [470, 318, 190, 46], [300, 460, 200, 34], [560, 30, 170, 36], [80, 330, 90, 40], [260, 560, 180, 30]].forEach(function (g) {
      s += E(g[0], g[1], g[2], g[3], "#9fd990", 0, 'opacity=".7"');
    });

    /* the coast */
    var sandEdge = "M690 -10 C674 80 706 150 684 240 C666 330 702 400 680 490 C670 540 690 570 684 " + (H + 10);
    var seaEdge = "M790 -10 C770 80 802 160 780 250 C764 340 796 420 774 490 C766 540 792 570 786 " + (H + 10);
    s += P(sandEdge + " H850 V-10Z", "#f8e3ac", 0) + L(sandEdge, "#e6c986", 4);
    s += P(seaEdge + " H850 V-10Z", "#6cc4ee", 0) + L(seaEdge, "#fff", 7) + '<g class="river-shimmer">';
    [[812, 40], [820, 120], [806, 196], [818, 262], [804, 330], [822, 420], [800, 456], [818, 520], [808, 570]].forEach(function (w, k) {
      s += '<g class="twinkle" style="animation-delay:' + ((k * 0.43) % 2).toFixed(2) + 's">' + L("M" + (w[0] - 12) + " " + w[1] + " q6 -5 12 0 t12 0", "#fff", 2.4, 0.8) + "</g>";
    });
    s += "</g>";
    s += P("M802 376 L836 376 L828 388 L808 388Z", "#ff6b8a", 2.4) + L("M818 376 V348", OL, 2) + P("M820 350 L820 372 L836 372Z", "#fff", 2);
    /* the airport's runway on the sand, with a little plane waiting on it */
    s += R(710, 318, 30, 118, 6, "#8e96a6", 2.6) + L("M725 326 V428", "#fff", 2.6, 0.9, 'stroke-dasharray="9 8"');
    s += '<g transform="translate(725 352)">' + P("M0 -16 C3 -16 4 -10 4 -4 L16 3 L16 7 L4 4 L3 12 L8 16 L8 18 L0 16 L-8 18 L-8 16 L-3 12 L-4 4 L-16 7 L-16 3 L-4 -4 C-4 -10 -3 -16 0 -16Z", "#fff", 2) + L("M-12 4 L-4 2 M12 4 L4 2", "#ff6b9d", 2) + "</g>";
    function palm(x, y) {
      var p = E(x, y + 2, 20, 5, OL, 0, 'opacity=".14"') + P("M" + (x - 3) + " " + y + " Q" + (x + 5) + " " + (y - 22) + " " + x + " " + (y - 42) + " L" + (x + 7) + " " + (y - 42) + " Q" + (x + 11) + " " + (y - 20) + " " + (x + 5) + " " + y + "Z", "#b07a48", 2.4);
      [[-26, -34], [26, -34], [-18, -58], [20, -58]].forEach(function (fr, k) {
        p += P("M" + (x + 3) + " " + (y - 42) + " Q" + (x + fr[0] * 0.5) + " " + (y + fr[1] - 18) + " " + (x + fr[0]) + " " + (y + fr[1]) + " Q" + (x + fr[0] * 0.4) + " " + (y + fr[1] - 2) + " " + (x + 3) + " " + (y - 39) + "Z", k % 2 ? "#4fbf6b" : "#3fae6c", 2.2);
      });
      return p + C(x + 3, y - 41, 4, "#8a5a3c", 1.8);
    }
    s += palm(766, 190) + palm(764, 470);
    s += ST(762, 300, 8, "#ff8f66", 1.6) + P("M752 112 Q746 100 758 98 Q770 100 764 112Z", "#ffb3cf", 1.8);

    /* streets: all the kerbs first, then all the paving, so corners merge */
    var left = lanes[0];
    var right = lanes[lanes.length - 1];
    var top = rows[0];
    var bottom = rows[rows.length - 1];
    var street = "";
    rows.forEach(function (y) {
      street += "M" + left + " " + y + " H" + right + " ";
    });
    lanes.forEach(function (x) {
      street += "M" + x + " " + top + " V" + bottom + " ";
    });
    s += L(street, "#b8895a", 28) + L(street, "#f5ddae", 22) + L(street, "#fff3d6", 2.4, 0.95, 'stroke-dasharray="7 11"');
    /* boardwalk from the street out onto the sand */
    W.MAP_BUILDINGS.forEach(function (b) {
      var bd = b.door;
      if (bd.x <= right) return;
      s += R(right + 6, bd.y - 11, bd.x - right + 12, 22, 4, "#d39a5f", 2.4);
      for (i = right + 18; i < bd.x + 14; i += 11) s += L("M" + i + " " + (bd.y - 10) + " V" + (bd.y + 10), "#a8794a", 2, 0.8);
    });

    /* the park: a hedged lawn with a pond, right on its street */
    var pk = W.PLACE_POS && W.MAP_BUILDINGS.filter(function (b) { return b.key === "park"; })[0];
    var py = pk ? pk.door.y - 432 : 0;
    s += '<g transform="translate(0 ' + py + ')">';
    s += R(350, 338, 170, 76, 18, "#85d47a", 3) + R(358, 345, 154, 62, 13, "#98de8a", 0);
    s += E(474, 378, 34, 19, "#5aaee0", 3) + E(474, 378, 27, 13, "#8fd0f5", 0) + L("M456 375 q6 -3 12 0 M478 384 q6 -3 12 0", "#fff", 2, 0.8);
    [[466, 372], [486, 380]].forEach(function (d) {
      s += E(d[0], d[1] + 3, 6, 4, "#ffe14d", 1.8) + C(d[0] + 4, d[1] - 2, 3.4, "#ffe14d", 1.8) + P("M" + (d[0] + 7) + " " + (d[1] - 2) + " l4 1 l-4 2Z", "#ff9a3c", 1);
    });
    s += flowerPatch(368, 392, 0.6) + flowerPatch(448, 356, 0.5, ["#fff", "#ffd23f", "#ff9ec0"]) + "</g>";

    /* a patch of ground under every building */
    W.MAP_BUILDINGS.forEach(function (b) {
      if (b.key === "park" || b.door.x > right) return;
      s += E(b.x, b.door.y - 24, 52, 11, "#8bcf7d", 0) + R(b.x - 8, b.door.y - 22, 16, 11, 2, "#f5ddae", 0);
    });

    /* trees and flowers in the gaps between the streets */
    var r0 = rows[0] + 50;
    var r1 = rows[1] + 50;
    var r2 = rows[2] + 50;
    var r3 = rows[3] + 30;
    s += cherry(58, 40, 0.62) + pine(184, 42, 0.75) + pine(334, 40, 0.65) + cherry(486, 42, 0.64) + pine(622, 42, 0.75);
    s += pine(66, r0, 0.7) + cherry(184, r0, 0.6) + pine(486, r0, 0.68) + cherry(610, r0, 0.58);
    s += cherry(66, r1, 0.58) + pine(184, r1, 0.66) + pine(298, r1, 0.6);
    s += flowerPatch(262, r0 - 14, 0.8) + flowerPatch(412, r0 - 12, 0.8, ["#fff", "#ffd23f", "#ff9ec0"]) + flowerPatch(540, r0 - 14, 0.8, ["#b388ff", "#fff", "#ff9ec0"]);
    s += flowerPatch(120, r1 - 14, 0.8) + flowerPatch(546, r1 - 16, 0.8, ["#fff", "#ffd23f", "#ff9ec0"]);
    s += pine(54, r2, 0.62) + cherry(258, r2, 0.56) + pine(380, r2, 0.6) + cherry(610, r2, 0.56) + flowerPatch(190, r2 - 12, 0.7) + flowerPatch(440, r2 - 12, 0.7, ["#b388ff", "#fff", "#ff9ec0"]);
    s += bush(56, r3, 0.7) + flowerPatch(250, r3 - 2, 0.7) + bush(312, r3, 0.66) + flowerPatch(390, r3 - 2, 0.7, ["#b388ff", "#fff", "#ff9ec0"]) + bush(600, r3, 0.66) + flowerPatch(630, r3 - 2, 0.7);
    return svgWrap("0 0 840 " + H, s, "map-svg map-backdrop", { par: "none" });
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
    grocery: function () {
      return (
        R(10, 32, 60, 38, 4, "#e6f8d4", 3) + awning(8, 26, 64, 13, "#5cc46a", "#fff", 8) + R(22, 6, 36, 14, 5, "#fff", 2.6) +
        '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="7.4" fill="#2d9b66" text-anchor="middle"><text x="40" y="16">MARKET</text></g>' +
        R(12, 52, 22, 18, 3, "#d9a46a", 2.4) + C(18, 50, 4.4, "#e8454f", 1.8) + C(25, 49, 4.4, "#ff9a3c", 1.8) + C(31, 51, 4, "#ffd23f", 1.8) + L("M14 60 H32", "#a8794a", 1.6, 0.7) +
        R(40, 44, 10, 26, 3, "#c98a52", 2.4) + C(47, 58, 1.2, "#ffd23f", 0) + win(52, 44, 14, 14, "#fff8e0") + C(59, 66, 3.6, "#8fd0f5", 1.4) + ST(14, 14, 4, "#ffd23f", 1.2) + ST(66, 14, 4, "#ffd23f", 1.2)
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
    ballet: function () {
      return (
        R(12, 32, 56, 38, 4, "#ffe0ee", 3) + P("M8 34 L40 12 L72 34Z", "#ff9ec0", 3) + L("M18 33 L40 17", "#fff", 2.6, 0.45) +
        C(40, 28, 8.5, "#fff", 2.4) + L("M33 30 Q40 22 47 30 M36 31 L44 31", "#ff5d8f", 1.8) + C(40, 24, 2.2, "#ffd9bf", 1.2) + ST(22, 22, 4, "#ffd23f", 1.2) + ST(58, 22, 4, "#ffd23f", 1.2) +
        win(16, 42, 14, 14, "#fff3fa") + R(36, 46, 14, 24, 7, "#c98a52", 2.6) + C(46, 58, 1.4, "#ffd23f", 0) + win(54, 42, 10, 14, "#fff3fa") +
        P("M20 62 Q24 56 28 62 L26 66 L22 66Z", "#ffb6d9", 1.6) + L("M22 60 L24 54 M26 60 L24 54", "#ff7aa8", 1.4) + flowerBox(52, 62)
      );
    },
    woodshop: function () {
      var logs = "";
      [[10, 64], [18, 64], [14, 57]].forEach(function (g) {
        logs += C(g[0], g[1], 4.2, "#d9a46a", 1.8) + C(g[0], g[1], 1.8, "none", 1.1);
      });
      return (
        R(14, 32, 54, 38, 3, "#c98a52", 3) + L("M14 41 H68 M14 50 H68 M14 59 H68", "#a8693a", 1.6, 0.8) + P("M8 34 L41 12 L74 34Z", "#8a5a3c", 3) + L("M18 32 L41 17", "#fff", 2.4, 0.35) +
        R(26, 4, 30, 12, 4, "#fff3dc", 2.4) + L("M31 13 L39 6 M36 13 L44 6", "#8a5a3c", 2.4) + P("M44 7 L52 7 L52 12 L44 12Z", "#9aa3b2", 1.6) +
        win(20, 40, 14, 12, "#fff3d6") + R(42, 46, 16, 24, 3, "#7a4a2a", 2.6) + C(54, 58, 1.4, "#ffd23f", 0) + logs + R(62, 52, 12, 18, 2, "#d9a46a", 2) + L("M64 56 H72 M64 62 H72", "#a8693a", 1.4)
      );
    },
    castle: function () {
      var crenels = function (x, y, w, n) {
        var c = "";
        var sw = w / (n * 2 - 1);
        for (var k = 0; k < n; k++) c += R(x + k * sw * 2, y, sw, 6, 0.5, "#e9e2f4", 2);
        return c;
      };
      return (
        R(16, 30, 48, 40, 2, "#e9e2f4", 3) + crenels(16, 24, 48, 5) +
        R(2, 22, 16, 48, 2, "#ddd3ee", 3) + P("M0 24 L10 4 L20 24Z", "#b388ff", 3) + R(62, 22, 16, 48, 2, "#ddd3ee", 3) + P("M60 24 L70 4 L80 24Z", "#b388ff", 3) +
        L("M10 4 V-6", OL, 1.8) + P("M10 -6 L18 -3 L10 0Z", "#ff6b9d", 1.4) + L("M70 4 V-6", OL, 1.8) + P("M70 -6 L78 -3 L70 0Z", "#ffd23f", 1.4) +
        P("M30 70 V54 Q40 42 50 54 V70Z", "#8a5a3c", 2.6) + L("M35 56 V70 M40 50 V70 M45 56 V70", "#6b3f2a", 1.4, 0.8) +
        P("M6 38 Q10 32 14 38 V46 H6Z", "#bfe6ff", 2) + P("M66 38 Q70 32 74 38 V46 H66Z", "#bfe6ff", 2) + P("M24 38 Q28 33 32 38 V44 H24Z", "#bfe6ff", 2) + P("M48 38 Q52 33 56 38 V44 H48Z", "#bfe6ff", 2) +
        R(36, 32, 8, 6, 1, "#ffd23f", 1.6) + P("M36 32 L37 28 L40 31 L43 28 L44 32Z", "#ffd23f", 1.4)
      );
    },
    airport: function () {
      return (
        R(6, 40, 68, 30, 4, "#e6f2ff", 3) + P("M4 42 Q40 26 76 42Z", "#7fc4f5", 3) + R(10, 48, 60, 12, 3, "#bfe6ff", 2.4) + L("M22 48 V60 M34 48 V60 M46 48 V60 M58 48 V60", OL, 1.4, 0.6) +
        R(32, 60, 16, 10, 2, "#9aa3b2", 2.2) + L("M40 60 V70", OL, 1.4) +
        R(54, 6, 10, 36, 2, "#fff", 2.6) + R(50, 0, 18, 10, 3, "#bfe6ff", 2.4) + L("M54 5 H64", OL, 1.2, 0.6) + C(59, -4, 2, "#ff6b6b", 1.2) +
        '<g transform="translate(24 20) rotate(-14)">' + P("M-14 0 C-14 -3 -10 -4 0 -4 L10 -4 C14 -4 16 -2 16 0 C16 2 14 3 10 3 L-10 3 C-13 3 -14 2 -14 0Z", "#fff", 2) +
        P("M-2 -1 L-8 -12 L-4 -12 L6 -1Z", "#ff6b9d", 1.6) + P("M-2 2 L-6 9 L-3 9 L5 2Z", "#ff6b9d", 1.6) + P("M-12 -1 L-15 -8 L-12 -8 L-8 -2Z", "#ff6b9d", 1.4) + C(6, -1, 1, "#4db8ff", 0) + C(10, -1, 1, "#4db8ff", 0) + "</g>"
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
      s += C(x + w * 0.76, y + h * 0.26, Math.min(w * 0.12, 34), "#ffe680", 0) + C(x + w * 0.76, y + h * 0.26, Math.min(w * 0.2, 54), "#fff2a0", 0, 'opacity=".4"');
      s += cloud(x + w * 0.3, y + h * 0.32, Math.min(w / 150, 1.6), 0.95) + cloud(x + w * 0.62, y + h * 0.5, Math.min(w / 220, 1.2), 0.9);
      if (w > 400) s += cloud(x + w * 0.12, y + h * 0.16, 1.1, 0.9) + cloud(x + w * 0.9, y + h * 0.46, 1, 0.85);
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
     HOME GARDEN (840 x 480)
     Everything stands on something: the hedge sits behind the fence, and the
     tree, posts and cottage reach the lawn. Phones only see the middle (about x 195-645), so the rose
     arch, path and birdhouse live there.
     ===================================================== */
  function gardenInner(time) {
    var s = "";
    var i;
    var night = time === "night";
    var snow = WX === "snowy";
    function tone(c) {
      return night ? mix(c, "#1c2556", 0.46) : time === "sunset" ? mix(c, "#ff9a5a", 0.16) : c;
    }
    function land(c) {
      return tone(snow ? mix(c, "#ffffff", 0.78) : c);
    }
    function snowCap(cx, cy, rx, ry) {
      return snow ? E(cx, cy, rx, ry, tone("#ffffff"), 0) : "";
    }
    function bloom(x, y, r, petal, center) {
      return flower(x, y, r, tone(petal), tone(center || "#ffd23f"));
    }
    function tulip(x, y, c, h) {
      var top = y - (h || 20);
      return L("M" + x + " " + y + " V" + (top + 6), tone("#3fa465"), 3) +
        P("M" + x + " " + (y - 2) + " Q" + (x - 11) + " " + (y - 6) + " " + (x - 10) + " " + (y - 15) + " Q" + (x - 2) + " " + (y - 11) + " " + x + " " + (y - 2) + "Z", tone("#69d484"), 1.6) +
        P("M" + (x - 7) + " " + (top - 6) + " L" + (x - 3) + " " + (top - 1) + " L" + x + " " + (top - 8) + " L" + (x + 3) + " " + (top - 1) + " L" + (x + 7) + " " + (top - 6) + " Q" + (x + 9) + " " + (top + 8) + " " + x + " " + (top + 8) + " Q" + (x - 9) + " " + (top + 8) + " " + (x - 7) + " " + (top - 6) + "Z", tone(c), 2);
    }
    function sunflower(x, y, h) {
      var top = y - h;
      var out = L("M" + x + " " + y + " Q" + (x - 4) + " " + (y - h / 2) + " " + x + " " + top, tone("#3fa465"), 4.4);
      out += P("M" + (x - 2) + " " + (y - h * 0.42) + " Q" + (x - 18) + " " + (y - h * 0.62) + " " + (x - 24) + " " + (y - h * 0.42) + " Q" + (x - 12) + " " + (y - h * 0.3) + " " + (x - 2) + " " + (y - h * 0.42) + "Z", tone("#69d484"), 2);
      out += P("M" + (x - 1) + " " + (y - h * 0.24) + " Q" + (x + 15) + " " + (y - h * 0.46) + " " + (x + 22) + " " + (y - h * 0.26) + " Q" + (x + 10) + " " + (y - h * 0.14) + " " + (x - 1) + " " + (y - h * 0.24) + "Z", tone("#69d484"), 2);
      for (var k = 0; k < 10; k++) {
        var a = (k * Math.PI) / 5;
        out += C(x + Math.cos(a) * 11, top + Math.sin(a) * 11, 5.6, tone("#ffd23f"), 1.6);
      }
      return out + C(x, top, 9, tone("#8a5a3c"), 2.2) + C(x - 3, top - 3, 2, tone("#c98a52"), 0);
    }
    function clump(x, y, cols) {
      var out = E(x, y + 8, 30, 7, tone("#4fbf6b"), 2.4);
      [[-18, 2], [-6, -8], [8, -2], [20, 4], [2, 6]].forEach(function (p, k) {
        out += bloom(x + p[0], y + p[1], 5.4, cols[k % cols.length], k % 2 ? "#ffd23f" : "#ff9ec0");
      });
      return out;
    }
    function leafy(x, y, k) {
      return E(x - 6, y + 3, 8, 6, tone(k % 2 ? "#4fbf6b" : "#69d484"), 1.8) + E(x + 6, y - 2, 8, 6, tone(k % 2 ? "#69d484" : "#4fbf6b"), 1.8);
    }
    /* a bunch of circles with one outline around the lot */
    function puff(list, fill) {
      var edge = "";
      var body = "";
      list.forEach(function (c) {
        edge += C(c[0], c[1], c[2], fill, 5.6);
        body += C(c[0], c[1], c[2], fill, 0);
      });
      return edge + body;
    }

    s += skyInner(0, 0, 840, 300, time);

    /* two rolling hills */
    s += P("M0 232 Q110 174 230 220 Q350 168 480 224 Q620 168 730 214 Q790 190 840 208 V302 H0Z", land("#bde8ae"), 0);
    s += P("M0 262 Q130 214 280 258 Q420 232 560 262 Q700 220 840 250 V302 H0Z", land("#9dda91"), 0);

    /* hedge behind the fence, then the lawn */
    for (i = 0; i < 20; i++) s += C(i * 45 - 6, 292 + (i % 2) * 5, 27, land(i % 2 ? "#5cb96d" : "#67c377"), 2.4) + snowCap(i * 45 - 6, 270 + (i % 2) * 5, 15, 5);
    s += R(0, 300, 840, 180, 0, land("#a9e29c"), 0);
    s += E(180, 392, 190, 22, land("#b6e8a8"), 0) + E(650, 372, 210, 20, land("#b6e8a8"), 0) + E(300, 468, 250, 22, land("#9cd990"), 0) + E(690, 452, 190, 24, land("#9cd990"), 0);

    /* white picket fence */
    s += R(0, 281, 840, 8, 2, tone("#f2e8d8"), 2.4) + R(0, 305, 840, 8, 2, tone("#f2e8d8"), 2.4);
    for (i = 0; i < 25; i++) {
      var px = i * 34 + 4;
      if (px > 350 && px < 470) continue;
      s += P("M" + px + " 322 V274 L" + (px + 10) + " 264 L" + (px + 20) + " 274 V322Z", tone("#fffaf0"), 2.6) + snowCap(px + 10, 268, 9, 4);
    }
    s += R(0, 322, 840, 5, 2, "#3d2c29", 0, 'opacity=".12"');

    /* rose arch with a little double gate */
    s += E(420, 325, 66, 7, "#3d2c29", 0, 'opacity=".14"');
    [[376, 0], [421, 1]].forEach(function (g) {
      var x = g[0];
      s += P("M" + x + " 322 V" + (g[1] ? 270 : 284) + " Q" + (x + 21) + " " + (g[1] ? 276 : 276) + " " + (x + 43) + " " + (g[1] ? 284 : 270) + " V322Z", tone("#fffaf0"), 2.8);
      s += L("M" + (x + 11) + " 286 V318 M" + (x + 22) + " 282 V318 M" + (x + 33) + " 286 V318", tone("#d8c8b4"), 2);
    });
    s += P(heartPath(420, 296, 7), tone("#ff7aa8"), 2) + C(412, 306, 2.6, tone("#ffd23f"), 1.4) + C(428, 306, 2.6, tone("#ffd23f"), 1.4);
    var arch = "M372 324 V214 Q374 172 420 170 Q466 172 468 214 V324";
    s += L(arch, OL, 15) + L(arch, tone("#fffaf0"), 9.4);
    var vine = [[372, 300], [366, 274], [376, 252], [367, 230], [374, 208], [385, 189], [402, 175], [420, 168], [440, 175], [456, 188], [466, 208], [473, 232], [464, 254], [474, 278], [468, 302]];
    for (i = 0; i < vine.length; i++) s += leafy(vine[i][0], vine[i][1], i);
    for (i = 0; i < vine.length; i += 2) s += bloom(vine[i][0] + (i % 4 ? 3 : -3), vine[i][1] - 3, 6.4, i % 4 ? "#ff7aa8" : "#ffb3cf", "#fff0a0");
    s += snowCap(420, 163, 26, 6);

    /* stepping stones from the gate */
    [[420, 338, 21, 6], [408, 358, 26, 8], [428, 385, 32, 10], [411, 419, 40, 12], [434, 460, 50, 15]].forEach(function (st) {
      s += E(st[0], st[1] + 3, st[2], st[3], tone("#b9975f"), 0, 'opacity=".55"') + E(st[0], st[1], st[2], st[3], land("#f0dcae"), 2.4) + E(st[0] - st[2] * 0.25, st[1] - st[3] * 0.3, st[2] * 0.35, st[3] * 0.25, "#fff", 0, 'opacity=".4"');
    });

    /* flower borders along the foot of the fence */
    var tc = ["#ff6b8a", "#ffd23f", "#b388ff", "#ff9ec0", "#ff9a5b"];
    for (i = 0; i < 5; i++) s += tulip(214 + i * 21 + (i > 2 ? 62 : 0), 336 + (i % 2) * 3, tc[i], 20 + (i % 2) * 5);
    for (i = 0; i < 5; i++) s += tulip(496 + i * 23, 336 + ((i + 1) % 2) * 3, tc[(i + 2) % 5], 20 + ((i + 1) % 2) * 5);
    for (i = 0; i < 7; i++) s += bloom(222 + i * 19, 340 + (i % 3) * 3, 4.6, i % 2 ? "#fff" : "#fff0a0") + bloom(494 + i * 20, 340 + ((i + 1) % 3) * 3, 4.6, i % 2 ? "#fff0a0" : "#fff");
    s += sunflower(196, 334, 66) + sunflower(612, 334, 74) + sunflower(640, 336, 52);

    /* birdhouse on its post */
    s += E(292, 342, 20, 5, "#3d2c29", 0, 'opacity=".18"') + R(288, 238, 8, 104, 2, tone("#a8794a"), 2.4);
    s += R(272, 208, 40, 34, 4, tone("#8fd9c4"), 3) + P("M265 212 L292 186 L319 212Z", tone("#ff7d6b"), 3) + C(292, 222, 7, tone("#4a3a38"), 2) + R(284, 233, 16, 4, 2, tone("#c98a52"), 1.6) + snowCap(292, 192, 14, 5);
    s += E(307, 188, 9, 7, tone("#4db8ff"), 2) + C(313, 183, 5.4, tone("#4db8ff"), 2) + P("M317 182 L325 184 L317 187Z", tone("#ffb25b"), 1.4) + C(314, 182, 1.3, OL, 0);

    /* the corner of her cottage */
    s += R(-12, 166, 156, 170, 4, tone("#fff0d2"), 3.2);
    s += R(-12, 318, 160, 20, 5, tone("#d9b48a"), 3) + L("M24 320 V336 M66 320 V336 M108 320 V336", tone("#b98f66"), 2);
    s += P("M-16 96 L64 92 L168 172 Q170 184 158 184 L-16 184Z", tone("#ff8f7d"), 3.4);
    s += L("M-10 126 H96 M-10 154 H134", tone("#e0705f"), 3) + L("M6 108 H60", "#fff", 3, 0.35);
    s += P("M-14 96 L64 92 L112 130 Q96 122 74 128 Q50 112 -14 120Z", tone("#ffffff"), 0, snow ? "" : 'opacity="0"');
    var glass = night ? "#ffe08a" : tone("#bfe6ff");
    if (night) s += halo(62, 238, 58, "#ffdf8a", 0.75);
    s += C(62, 238, 34, tone("#fffaf0"), 3.2) + C(62, 238, 26, glass, 2.4) + L("M62 212 V264 M36 238 H88", tone("#fffaf0"), 5) + L("M46 228 Q50 220 58 219", "#fff", 3, 0.8);
    s += R(28, 272, 68, 15, 4, tone("#c96a4a"), 2.6);
    [40, 55, 70, 85].forEach(function (fx, k) {
      s += bloom(fx, 270, 5.6, ["#ff9ec0", "#ffd23f", "#fff", "#b388ff"][k]);
    });
    for (i = 0; i < 7; i++) s += leafy(140 + (i % 2) * 5, 316 - i * 19, i);
    s += bloom(144, 300, 5, "#b388ff") + bloom(139, 258, 5, "#b388ff") + bloom(145, 220, 5, "#b388ff");
    /* watering can by the wall */
    s += E(134, 360, 28, 5, "#3d2c29", 0, 'opacity=".16"') + L("M118 340 Q106 322 128 326", tone("#4db8ff"), 5) + R(114, 336, 32, 24, 6, tone("#4db8ff"), 2.8) + P("M144 346 L164 332 L168 340 L146 356Z", tone("#4db8ff"), 2.4) + E(167, 335, 4, 7, tone("#2f8fd6"), 2) + P(heartPath(130, 348, 5), tone("#fff"), 0);

    /* blossom tree standing on the lawn */
    s += E(752, 356, 62, 10, "#3d2c29", 0, 'opacity=".18"');
    s += P("M736 356 Q748 330 744 292 Q742 270 724 252 L736 244 Q750 260 754 268 Q760 250 776 240 L786 250 Q766 268 764 292 Q762 332 772 356 Q754 350 736 356Z", tone("#9a6a44"), 3.2);
    s += puff([[708, 222, 38], [746, 182, 50], [798, 208, 46], [726, 250, 30], [786, 252, 34], [756, 226, 42]], tone("#ffb3cf"));
    s += puff([[734, 192, 22], [780, 196, 18], [714, 218, 14]], tone("#ffcade")).replace(/stroke-width="5.6"/g, 'stroke-width="0"');
    [[724, 196], [768, 172], [806, 214], [750, 232], [716, 246], [790, 250], [742, 160]].forEach(function (b) {
      s += bloom(b[0], b[1], 4.6, "#fff", "#ff9ec0");
    });
    s += snowCap(746, 138, 30, 8) + snowCap(804, 166, 18, 6);
    s += clump(712, 352, ["#fff", "#b388ff", "#ffd23f"]) + clump(806, 358, ["#ff9ec0", "#fff", "#ffd23f"]);

    /* low planting in the corners, leaving the middle of the lawn free */
    s += clump(38, 392, ["#ffd23f", "#ff9ec0", "#fff"]) + clump(188, 458, ["#b388ff", "#fff", "#ff9ec0"]) + clump(662, 462, ["#ff9ec0", "#ffd23f", "#b388ff"]) + clump(806, 446, ["#fff", "#ff7aa8", "#ffd23f"]);
    s += R(786, 394, 9, 16, 3, tone("#fff6e8"), 2) + P("M772 398 Q790 370 810 398Z", tone("#ff6b6b"), 2.4) + C(784, 388, 3, "#fff", 0) + C(796, 392, 2.4, "#fff", 0);
    [[96, 418], [264, 404], [318, 448], [556, 414], [598, 380], [248, 372], [530, 466]].forEach(function (d, k) {
      s += L("M" + (d[0] - 14) + " " + (d[1] + 8) + " l4 -10 l4 10 l4 -8", land("#6fcf7e"), 2.6) + (snow ? "" : bloom(d[0] + 6, d[1], 3.4, k % 2 ? "#fff" : "#ffe1ec"));
    });

    if (!night && WX === "sunny") {
      [[322, 252, "#b388ff", 0], [566, 238, "#ff9ec0", 1.4]].forEach(function (b) {
        var x = b[0];
        var y = b[1];
        s += '<g class="garden-flutter" style="animation-delay:-' + b[3] + 's">' +
          P("M" + x + " " + y + " C" + (x - 16) + " " + (y - 18) + " " + (x - 22) + " " + (y - 2) + " " + (x - 10) + " " + (y + 1) + " C" + (x - 18) + " " + (y + 12) + " " + (x - 6) + " " + (y + 14) + " " + x + " " + (y + 4) + "Z", tone(b[2]), 2) +
          P("M" + x + " " + y + " C" + (x + 16) + " " + (y - 18) + " " + (x + 22) + " " + (y - 2) + " " + (x + 10) + " " + (y + 1) + " C" + (x + 18) + " " + (y + 12) + " " + (x + 6) + " " + (y + 14) + " " + x + " " + (y + 4) + "Z", tone(lighten(b[2], 0.2)), 2) +
          E(x, y + 3, 2.2, 7, OL, 0) + L("M" + (x - 1) + " " + (y - 3) + " l-4 -6 M" + (x + 1) + " " + (y - 3) + " l4 -6", OL, 1.4) + "</g>";
      });
    }

    if (night) {
      /* fairy lights from the eave to the arch to the tree, plus fireflies */
      var bulbs = ["#fff0a0", "#ffb3cf", "#b8f0d8", "#cfe4ff"];
      s += fairyString(158, 176, 372, 206, 22, 8, bulbs, true) + fairyString(468, 206, 706, 206, 24, 9, bulbs, true);
      var flies = [[196, 262], [172, 400], [246, 214], [330, 300], [96, 372], [372, 262], [498, 292], [556, 204], [618, 392], [668, 292], [734, 402], [300, 408], [536, 436]];
      for (i = 0; i < flies.length; i++) {
        s += '<g class="firefly twinkle" style="animation-delay:' + ((i * 0.41) % 2.2).toFixed(2) + 's">' + halo(flies[i][0], flies[i][1], 10 + (i % 3) * 2, "#f4ff9a", 0.8) + C(flies[i][0], flies[i][1], 2.2, "#fffbd0", 0) + "</g>";
      }
    }
    if (time === "sunset") s += '<ellipse cx="420" cy="262" rx="440" ry="150" fill="' + rg("#ffd98a", "#ffb46a", 0.3, 0) + '"/>';
    if (WX === "cloudy" || WX === "rainy") s += R(0, 0, 840, 480, 0, "#52677a", 0, 'opacity="' + (WX === "rainy" ? 0.2 : 0.1) + '"');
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
      return svgWrap("0 0 840 480", gardenInner(time), "room-svg room-garden time-" + time);
    }
    /* indoor */
    var wp = wallpaperKey || (roomId === "kitchen" ? "mint" : roomId === "upstairs" ? "sky" : roomId === "basement" ? "wood" : "blossom");
    s += wallFill ? wallFill(wp, 840, 480, 26) : R(0, 0, 840, 480, 0, "#ffe2ea", 0);
    if (roomId === "basement") s += basementShell(!wallpaperKey);
    s += R(0, 330, 840, 8, 0, "#fff", 0, 'opacity=".5"');
    s += L("M0 336 H840", OL, 2.6, 0.25);
    if (roomId === "upstairs") {
      s += upstairsDecor(time);
    } else if (roomId === "basement") {
      s += basementDecor(time);
    } else if (roomId === "kitchen") {
      for (i = 0; i < 28; i++) for (var j = 0; j < 5; j++) s += R(i * 30, 222 + j * 22, 30, 22, 0, "#fff8f4", 1.4, 'stroke-opacity=".14"');
      s += R(0, 200, 840, 10, 0, "#f3d9b0", 0, 'opacity=".9"') + R(0, 326, 840, 10, 0, "#e0c4a0", 0);
      s += windowSVG(110, 90, 150, 100, time, false);
      s += R(360, 40, 180, 90, 8, "#f0d3a4", 3.2) + R(368, 48, 78, 74, 4, "#fff8e8", 2.4) + R(452, 48, 78, 74, 4, "#fff8e8", 2.4) + C(436, 86, 3.4, "#c98a52", 1.6) + C(462, 86, 3.4, "#c98a52", 1.6);
      s += L("M590 108 V140 M640 108 V146 M690 108 V136", OL, 2.4) + C(590, 152, 14, "#b8c4d8", 2.8) + C(640, 158, 16, "#ffb3c1", 2.8) + C(690, 148, 13, "#8fd0f5", 2.8) + R(570, 100, 140, 8, 4, "#c98a52", 2.6) + C(576, 104, 3, "#ffd23f", 1.4) + C(704, 104, 3, "#ffd23f", 1.4);
    } else if (roomId === "bedroom") {
      s += windowSVG(560, 86, 170, 118, time, true);
      s += bunting(-20, 860, 26, 12, ["#ff9ec0", "#ffd23f", "#8fd9c4", "#b388ff", "#4db8ff"]);
      s += frameArt(120, 126, 70, 86, "star") + frameArt(210, 146, 56, 66, "heart");
    } else {
      s += windowSVG(116, 90, 184, 118, time, true);
      s += bunting(-20, 860, 26, 12, ["#ffd23f", "#ff9ec0", "#4db8ff", "#3ecf8e", "#b388ff"]);
      s += frameArt(430, 112, 80, 96, "sun") + frameArt(530, 132, 64, 76, "cat") + frameArt(620, 112, 76, 96, "heart");
    }
    if (roomId !== "basement") s += woodAccents();
    /* window light: x, y, w, h of the room's window and which way the beams fall */
    var wb = roomId === "kitchen" ? [110, 90, 150, 100, 1] : roomId === "bedroom" ? [560, 86, 170, 118, -1] : roomId === "upstairs" ? [330, 92, 180, 104, 1] : roomId === "basement" ? [120, 74, 130, 70, 1] : [116, 90, 184, 118, 1];
    if (roomId !== "basement") s += windowLight(wb[0], wb[1], wb[2], wb[3], wb[4], time);
    return svgWrap("0 0 840 480", s, "room-svg room-" + roomId + " time-" + time);
  }

  /* ---------- upstairs: a sunny attic playroom under the roof ---------- */
  function upstairsDecor(time) {
    var s = "";
    var i;
    var wood = "#d9a46a";
    /* the roof slopes down on both sides; plank lines follow the slope */
    s += P("M0 0 L270 0 L0 170Z", wood, 3.2) + P("M840 0 L570 0 L840 170Z", wood, 3.2);
    for (i = 1; i < 4; i++) {
      s += L("M0 " + i * 42 + " L" + (270 - i * 63) + " 0", "#a8794a", 1.8, 0.5) + L("M840 " + i * 42 + " L" + (570 + i * 63) + " 0", "#a8794a", 1.8, 0.5);
    }
    s += R(0, 0, 840, 22, 0, "#c98a52", 3) + L("M0 8 H840", "#fff", 3, 0.3);
    s += R(414, 22, 12, 26, 3, "#a8794a", 2.4);
    /* round porthole on the left, the big attic window in the middle */
    var cid = nid();
    addDef('<clipPath id="' + cid + '"><circle cx="96" cy="190" r="40"/></clipPath>');
    s += C(96, 190, 50, "#fffaf0", 4) + '<g clip-path="url(#' + cid + ')">' + skyInner(52, 146, 90, 90, time) + "</g>" + L("M96 150 V230 M56 190 H136", "#fffaf0", 5) + C(96, 190, 40, "none", 1.4, 'stroke-opacity=".4"') + L("M70 170 Q76 160 88 156", "#fff", 4, 0.6);
    s += windowSVG(330, 92, 180, 104, time, true);
    /* paper stars and a moon hang from the beam */
    var hang = [[170, 0.9], [650, 1], [740, 0.8]];
    for (i = 0; i < hang.length; i++) {
      s += L("M" + hang[i][0] + " 22 V" + (62 + i * 8), OL, 1.8, 0.7) + ST(hang[i][0], 82 + i * 8, 15 * hang[i][1], i === 1 ? "#ffd23f" : i === 0 ? "#ff9ec0" : "#b9a0ff", 2.4);
    }
    s += fairyString(120, 34, 400, 30, 16, 8, ["#fff0a0", "#ffb3cf", "#b8f0d8", "#cfe4ff"], true) + fairyString(440, 30, 720, 34, 16, 8, ["#cfe4ff", "#fff0a0", "#ffb3cf", "#b8f0d8"], true);
    /* the stairs go down on the right: a banister along the opening */
    s += R(676, 268, 164, 9, 4, "#c98a52", 2.8) + R(668, 252, 14, 90, 5, "#a8794a", 2.8) + C(675, 248, 8, "#c98a52", 2.4);
    for (i = 0; i < 5; i++) s += R(702 + i * 28, 277, 6, 56, 2, "#e0b88a", 2.2);
    s += R(676, 332, 164, 6, 2, "#a8794a", 2.2);
    s += P("M690 360 L840 360 L840 470 L690 470Z", "#8a5a3c", 0, 'opacity=".32"');
    s += P("M690 360 L840 360 L840 372 L690 372Z", "#6b4328", 0, 'opacity=".35"');
    s += L("M700 396 H840 M720 424 H840 M740 452 H840", "#fff", 2.4, 0.25);
    return s;
  }

  /* ---------- basement: bricks, a concrete floor and a single bulb ---------- */
  function basementShell(bricks) {
    var s = "";
    var i;
    var j;
    if (bricks) {
      s += R(0, 0, 840, 332, 0, "#dcc0a8", 0);
      var path = "";
      for (j = 0; j < 11; j++) {
        var y = j * 30;
        path += "M0 " + y + " H840 ";
        for (i = (j % 2 ? 0 : 1); i < 10; i++) path += "M" + i * 90 + " " + y + " v30 ";
      }
      s += L(path, "#b58f78", 2.2, 0.75);
      for (i = 0; i < 18; i++) s += R(((i * 197) % 790) + 4, ((i * 61) % 300) + 4, 82, 22, 2, i % 2 ? "#c9a58c" : "#e8d0bb", 0, 'opacity=".5"');
    }
    s += R(0, 338, 840, 142, 0, "#c8bcb4", 0);
    for (i = 0; i < 8; i++) s += L("M" + (i * 120 - 20) + " 480 L" + (i * 72 + 150) + " 338", "#9a8e86", 1.8, 0.5);
    s += L("M0 380 H840 M0 432 H840", "#9a8e86", 1.8, 0.5);
    s += R(0, 338, 840, 22, 0, "#000", 0, 'opacity=".06"');
    return s;
  }
  function basementDecor(time) {
    var s = "";
    var i;
    /* overhead pipes */
    s += L("M0 22 H840", "#8a8f99", 14) + L("M0 18 H840", "#c4c9d2", 4, 0.9);
    for (i = 0; i < 4; i++) s += R(120 + i * 220, 12, 12, 20, 3, "#6a707a", 2.2);
    s += L("M610 22 V74 Q610 82 622 82 H700", "#8a8f99", 12) + L("M608 30 V74", "#c4c9d2", 3, 0.8) + C(700, 82, 9, "#ff6b6b", 2.6) + C(700, 82, 3, "#fff", 0);
    /* a small high window with a plant-pot sill */
    s += windowSVG(120, 74, 130, 70, time, false);
    s += R(142, 128, 22, 14, 3, "#e8845a", 2.4) + P("M153 128 C142 112 138 104 146 96 C152 106 156 118 153 128Z", "#4fbf6b", 2.2) + P("M153 128 C160 114 168 108 170 98 C162 100 154 112 153 128Z", "#69db7c", 2.2);
    /* hanging bulb */
    s += L("M420 22 V78", OL, 2.6) + R(412, 74, 16, 12, 3, "#8e8680", 2.4) + halo(420, 100, 78, "#ffe9a0", 0.5, "lamp-glow") + C(420, 100, 12, "#fff6c0", 2.6) + L("M414 95 Q417 91 422 90", "#fff", 2.6, 0.9);
    /* shelf of jars and boxes */
    s += R(470, 150, 150, 8, 3, "#c98a52", 2.8) + R(480, 158, 8, 16, 2, "#a8794a", 2) + R(602, 158, 8, 16, 2, "#a8794a", 2);
    var jars = [["#ff9ec0", 486], ["#ffd23f", 514], ["#8fd9c4", 542]];
    for (i = 0; i < jars.length; i++) s += R(jars[i][1], 118, 22, 32, 6, "#eaf8ff", 2.4) + R(jars[i][1] + 3, 130, 16, 17, 4, jars[i][0], 0) + R(jars[i][1] + 2, 112, 18, 8, 3, "#c98a52", 2.2);
    s += R(572, 124, 40, 26, 3, "#d9a46a", 2.6) + L("M572 134 H612 M592 124 V134", "#a8794a", 1.8);
    s += R(480, 206, 140, 8, 3, "#c98a52", 2.8) + R(490, 214, 8, 16, 2, "#a8794a", 2) + R(602, 214, 8, 16, 2, "#a8794a", 2);
    s += R(490, 176, 44, 30, 4, "#b9a0ff", 2.6) + L("M490 188 H534", "#fff", 2.4, 0.5) + R(540, 184, 34, 22, 4, "#8fd0f5", 2.6) + R(580, 170, 30, 36, 4, "#ffb3cf", 2.6) + P(heartPath(595, 188, 7), "#fff", 0);
    /* stairs rising to the house at the right */
    s += P("M700 336 L700 292 L724 292 L724 248 L748 248 L748 204 L772 204 L772 160 L796 160 L796 116 L840 116 L840 336Z", "#c98a52", 3.2);
    for (i = 0; i < 5; i++) s += L("M" + (700 + i * 24) + " " + (292 - i * 44) + " h24", "#fff", 2.6, 0.5);
    s += P("M700 336 L840 336 L840 350 L700 350Z", "#8a5a3c", 2.2, 'opacity=".5"');
    s += L("M690 292 L806 74", "#a8794a", 6) + L("M690 288 L806 70", "#e0b88a", 3);
    return s;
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
    addDef('<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + (y + 10) + '" x2="0" y2="468"><stop offset="0" stop-color="' + warm + '" stop-opacity="' + (time === "sunset" ? 0.56 : 0.68) + '"/><stop offset="1" stop-color="' + warm + '" stop-opacity="0"/></linearGradient>');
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
     STORE FIXTURES (840 x 480)
     Rules: furniture STANDS on the floor against the back wall (feet at
     y = 352, floor line is 336), anything higher hangs on the wall. Big
     pieces stay in the left column and under the cart, so they are never
     hidden by the shelves and nobody stands in front of them.
     ===================================================== */
  function feet(cx, w) {
    return E(cx, 354, w / 2, 5, OL, 0, 'opacity=".16"');
  }
  function leg(x, y) {
    return R(x, y, 8, 352 - y, 2, "#8a5a3c", 2.2);
  }
  function topStrings(cols) {
    return fairyString(0, 4, 318, 4, 9, 11, cols, true) + fairyString(522, 4, 840, 4, 9, 11, cols, true);
  }
  function storeFixturesSVG(placeKey) {
    defsAcc = [];
    var s = "";
    var i;
    var b;
    switch (placeKey) {
      case "hair":
        s += topStrings(["#fff0a0", "#ffc6dc", "#fff8e0"]);
        /* dressing table with a mirror above it */
        s += E(82, 184, 40, 52, "#e0b88a", 3.2) + E(82, 184, 31, 43, "#cdeeff", 2.4) + L("M62 168 Q68 150 84 146", "#fff", 4, 0.8);
        for (b = 0; b < 12; b++) {
          var an = (b * Math.PI) / 6;
          s += C(82 + Math.cos(an) * 40, 184 + Math.sin(an) * 52, 4, "#fff8c8", 1.6);
        }
        s += feet(82, 132) + leg(24, 300) + leg(132, 300) + R(18, 260, 128, 10, 4, "#c98a52", 2.8) + R(26, 270, 112, 36, 5, "#f0d3a4", 2.8) + L("M82 270 V306", OL, 1.8, 0.6) + C(70, 288, 3, "#ffd23f", 1.4) + C(94, 288, 3, "#ffd23f", 1.4);
        s += R(30, 238, 14, 22, 4, "#ff9ec0", 2.2) + R(33, 231, 8, 8, 2, "#ffd23f", 1.6) + C(60, 250, 10, "#d8c4ff", 2.4) + R(56, 235, 8, 7, 2, "#ffd23f", 1.6) +
          R(108, 240, 12, 20, 4, "#8fd9c4", 2.2) + R(126, 234, 14, 26, 4, "#bfe6ff", 2.2);
        /* salon chair and standing hair dryer */
        s += feet(712, 62) + E(712, 349, 24, 6, "#4a3a38", 2.6) + R(706, 316, 12, 32, 3, "#b8b0a4", 2.4) + R(684, 302, 56, 16, 7, "#4a3a38", 2.6) +
          P("M692 302 L696 262 Q712 250 728 262 L732 302Z", "#ff7aa8", 3) + R(676, 288, 16, 12, 5, "#ff9ec0", 2.4) + R(732, 288, 16, 12, 5, "#ff9ec0", 2.4) + L("M704 266 Q712 262 720 266", "#fff", 3, 0.6);
        s += feet(796, 48) + E(796, 349, 20, 5, "#8e8680", 2.4) + R(792, 292, 8, 56, 3, "#b8b0a4", 2.2) + P("M770 292 Q770 254 796 254 Q822 254 822 292Z", "#d8c4ff", 3) + R(772, 290, 48, 8, 4, "#b388ff", 2.4) + L("M780 278 Q784 264 796 262", "#fff", 3, 0.7);
        break;
      case "clothing":
        s += topStrings(["#ff9ec0", "#fff0b8", "#b388ff"]);
        /* clothes rail standing on its own feet */
        s += feet(80, 140) + R(18, 176, 7, 174, 3, "#c98a52", 2.4) + R(135, 176, 7, 174, 3, "#c98a52", 2.4) + R(6, 345, 32, 8, 3, "#a8794a", 2.4) + R(122, 345, 32, 8, 3, "#a8794a", 2.4) + R(14, 174, 132, 8, 4, "#a8794a", 2.6);
        var cols = ["#4db8ff", "#ff9ec0", "#fff0b8", "#3ecf8e"];
        for (i = 0; i < 4; i++) {
          var hx = 40 + i * 27;
          s += L("M" + hx + " 182 V190", OL, 2) + L("M" + (hx - 11) + " 198 L" + hx + " 190 L" + (hx + 11) + " 198", "#8e8680", 2.4) + P("M" + (hx - 11) + " 198 L" + (hx + 11) + " 198 L" + (hx + 14) + " 262 Q" + hx + " 269 " + (hx - 14) + " 262Z", cols[i], 2.6);
        }
        /* dress form and a crown on a pedestal */
        s += feet(704, 50) + '<g transform="translate(0 352) scale(1 .9) translate(0 -352)">' + E(704, 349, 22, 5, "#8e8680", 2.4) + R(701, 316, 6, 32, 2, "#b8b0a4", 2) + P("M688 318 L696 286 Q686 268 694 254 Q704 246 714 254 Q722 268 712 286 L720 318Z", "#ff9ec0", 2.8) + C(704, 244, 6, "#c98a52", 2.2) + R(693, 284, 22, 7, 3, "#ffd23f", 2) + "</g>";
        s += feet(790, 56) + R(772, 306, 36, 46, 5, "#f6e0c0", 2.8) + R(766, 298, 48, 10, 4, "#e0b88a", 2.6) +
          P("M766 298 Q762 284 774 282 Q790 276 806 282 Q818 284 814 298Z", "#a8446e", 3) + P("M776 282 L778 262 L784 272 L790 256 L796 272 L802 262 L804 282Z", "#ffd23f", 2.4) + C(790, 274, 2.4, "#ff6b9d", 1.2) + sparkle(816, 256, 5, "#fff");
        break;
      case "bike":
        s += topStrings(["#ff6b6b", "#ffd23f", "#4db8ff"]);
        /* helmet shelf */
        s += R(20, 96, 124, 8, 4, "#c98a52", 2.6) + L("M30 104 L40 116 M134 104 L124 116", "#8a5a3c", 4) + P("M30 96 Q30 68 54 66 Q78 68 78 96Z", "#ff6b6b", 3) + L("M38 80 Q48 72 60 72", "#fff", 3, 0.5) + P("M88 96 Q88 72 110 70 Q132 72 132 96Z", "#4db8ff", 3) + L("M96 82 Q104 76 114 76", "#fff", 3, 0.5);
        /* tool board over a workbench */
        s += R(24, 132, 116, 96, 6, "#f0d3a4", 3.2) + R(31, 139, 102, 82, 3, "#fff8ea", 2);
        s += L("M52 156 V204", "#8e8680", 6) + C(52, 154, 8, "none", 3.4) + L("M84 158 V204", "#ff7aa8", 6) + R(74, 152, 20, 10, 3, "#4a3a38", 2) + C(116, 168, 12, "none", 3) + L("M116 180 V204", "#ffd23f", 6);
        s += feet(82, 136) + leg(24, 286) + leg(134, 286) + R(18, 274, 130, 12, 4, "#c98a52", 2.8) + R(32, 316, 102, 8, 3, "#e0b88a", 2.4) + R(58, 252, 52, 22, 4, "#ff6b6b", 2.6) + L("M74 252 Q84 242 94 252", OL, 3) + R(80, 259, 8, 7, 2, "#ffd23f", 1.4);
        /* wheels in a floor rack */
        s += feet(746, 156);
        [694, 746, 798].forEach(function (wx) {
          s += C(wx, 326, 24, "#4a3a38", 3.2) + C(wx, 326, 17, "#fff8ea", 2.2);
          for (var k = 0; k < 8; k++) s += L("M" + wx + " 326 L" + f(wx + Math.cos((k * Math.PI) / 4) * 16) + " " + f(326 + Math.sin((k * Math.PI) / 4) * 16), "#8e8680", 1.4);
          s += C(wx, 326, 4, "#ffd23f", 1.8);
        });
        s += R(664, 342, 164, 11, 5, "#c98a52", 2.6);
        break;
      case "car":
        for (i = 0; i < 28; i++) s += R(i * 30, 0, 30, 10, 0, i % 2 ? "#fff" : "#3d2c29", 0);
        s += R(0, 10, 840, 3, 0, OL, 0);
        /* sign, tool board and a rolling tool chest */
        s += L("M44 108 L56 90 M120 108 L108 90", OL, 2.4) + R(24, 108, 116, 34, 8, "#fff8e0", 3) + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="20" fill="#e8454f" text-anchor="middle"><text x="82" y="132">GARAGE</text></g>';
        s += R(24, 152, 116, 94, 6, "#cfd6e4", 3.2);
        for (i = 0; i < 4; i++) s += L("M" + (44 + i * 26) + " 168 V" + (220 + (i % 2) * 10), "#8e9bb3", 5) + C(44 + i * 26, 172 + (i % 2) * 6, 7, ["#ff6b6b", "#ffd23f", "#4db8ff", "#3ecf8e"][i], 2.2);
        s += feet(82, 124) + R(26, 270, 112, 70, 7, "#e8454f", 3) + R(22, 264, 120, 10, 4, "#4a3a38", 2.4) + L("M34 296 H130 M34 318 H130", "#a82f3a", 2.4) + L("M70 286 H94 M70 308 H94 M70 330 H94", "#fff", 4) + C(42, 346, 7, "#4a3a38", 2) + C(122, 346, 7, "#4a3a38", 2);
        /* stacked tyres and a cone */
        s += feet(716, 70);
        [340, 316, 292].forEach(function (ty) {
          s += R(682, ty - 12, 68, 24, 11, "#4a3a38", 3);
          s += L("M694 " + (ty - 5) + " V" + (ty + 5) + " M708 " + (ty - 5) + " V" + (ty + 5) + " M724 " + (ty - 5) + " V" + (ty + 5) + " M738 " + (ty - 5) + " V" + (ty + 5), "#6a5a58", 3);
        });
        s += E(716, 280, 34, 8, "#6a5a58", 3) + E(716, 280, 14, 3.5, "#8e8680", 1.6);
        s += feet(796, 54) + P("M780 344 L796 292 L812 344Z", "#ff8a3c", 3) + R(770, 342, 52, 10, 3, "#ff8a3c", 2.6) + L("M787 322 H805", "#fff", 5);
        break;
      case "furniture":
        s += windowSVG(40, 122, 90, 90, "day", true);
        /* side table with a vase */
        s += feet(85, 100) + leg(46, 306) + leg(116, 306) + R(36, 296, 98, 11, 4, "#c98a52", 2.8) + '<g transform="translate(0 14)">' +
          P("M72 282 Q58 262 74 248 L74 240 H96 L96 248 Q112 262 98 282Z", "#ff9ec0", 2.8) + L("M85 240 V224 M80 240 L72 228 M90 240 L100 228", "#4fbf6b", 3) + flower(85, 220, 6, "#ffd23f", "#ff9ec0") + flower(70, 226, 5, "#fff", "#ffd23f") + flower(102, 226, 5, "#b388ff", "#ffd23f") + "</g>";
        /* bookcase and a potted plant */
        s += feet(718, 84) + R(680, 250, 76, 102, 5, "#c98a52", 3) + R(687, 257, 62, 40, 2, "#fff3de", 2) + R(687, 303, 62, 42, 2, "#fff3de", 2);
        var bk = ["#ff6b8a", "#4db8ff", "#ffd23f", "#3ecf8e", "#b388ff"];
        for (i = 0; i < 5; i++) s += R(691 + i * 11, 265 + (i % 2) * 5, 9, 32 - (i % 2) * 5, 1, bk[i], 1.6) + R(691 + i * 11, 314 + ((i + 1) % 2) * 5, 9, 31 - ((i + 1) % 2) * 5, 1, bk[(i + 2) % 5], 1.6);
        s += feet(796, 48) + P("M778 316 H814 L808 352 H784Z", "#e8845a", 2.8) + R(775, 310, 42, 9, 3, "#f09a70", 2.4) + P("M796 310 C760 286 778 258 794 288 C788 246 818 250 800 290 C818 262 836 290 796 310Z", "#4fbf6b", 2.6);
        break;
      case "petshop":
        s += topStrings(["#ffb3cf", "#8fd9c4", "#ffd23f"]);
        /* aquarium sitting on a solid cabinet */
        s += feet(82, 140) + R(20, 266, 124, 82, 6, "#c98a52", 3) + R(24, 344, 16, 9, 2, "#8a5a3c", 2) + R(124, 344, 16, 9, 2, "#8a5a3c", 2) + L("M82 274 V340", OL, 2, 0.6) + C(72, 306, 3.4, "#ffd23f", 1.4) + C(92, 306, 3.4, "#ffd23f", 1.4);
        s += R(16, 258, 132, 10, 4, "#e0b88a", 2.8) + R(22, 160, 120, 98, 8, "#e8f7ff", 3.2) + R(29, 167, 106, 84, 5, lg("#c8efff", "#7fcdf2"), 2) + L("M36 244 Q60 236 84 244 T128 242", "#f4dba0", 7) + L("M42 242 C34 230 46 224 40 212", "#4fbf6b", 3.4) + L("M122 242 C128 228 116 220 124 204", "#3ecf8e", 3.4);
        s += fishy(62, 202, 1, "#ff9a3c", 1) + fishy(102, 222, 0.85, "#ff6b9d", -1) + fishy(96, 188, 0.7, "#ffd23f", 1) + fishy(56, 228, 0.65, "#b388ff", -1);
        s += '<g class="bubbles" fill="#fff" fill-opacity=".6" stroke="#fff"><circle cx="78" cy="228" r="3"/><circle cx="82" cy="212" r="2.2"/><circle cx="75" cy="198" r="2.6"/></g>';
        s += L("M35 174 V196", "#fff", 3.4, 0.6) + R(22, 152, 120, 10, 4, "#8e9bb3", 2.4);
        /* dog house and pet bed */
        s += feet(712, 82) + R(682, 304, 60, 48, 4, "#fff1d6", 3) + P("M672 310 L712 272 L752 310Z", "#ff7d6b", 3) + L("M684 307 L712 280", "#fff", 3, 0.45) + P("M697 352 V330 Q697 316 712 316 Q727 316 727 330 V352Z", "#6b4328", 2.8) + C(712, 296, 5, "#fff", 2) + P(heartPath(712, 296, 3), "#ff7aa8", 0);
        s += feet(796, 66) + E(796, 342, 32, 11, "#b9a0ff", 3) + E(796, 338, 21, 6, "#e4d4ff", 2) + C(796, 328, 8, "#ffd23f", 2.4) + L("M790 326 Q796 332 802 326", "#e8454f", 2);
        break;
      case "grocery":
        s += topStrings(["#8fd9a0", "#ffe08a", "#ffb3a0"]);
        /* fruit crates stacked on the left */
        var crate = function (x, y) {
          return R(x, y, 64, 48, 4, "#d9a46a", 3) + L("M" + (x + 4) + " " + (y + 16) + " H" + (x + 60) + " M" + (x + 4) + " " + (y + 32) + " H" + (x + 60), "#a8794a", 2.2) + R(x + 24, y + 6, 16, 8, 2, "#fff6dc", 1.6);
        };
        var pile = function (x, y, c1, c2) {
          var p = "";
          for (var q = 0; q < 6; q++) p += C(x + 8 + q * 9.4, y - (q % 2) * 5, 6.4, q % 2 ? c2 : c1, 2.2) + C(x + 6 + q * 9.4, y - 2 - (q % 2) * 5, 1.6, "#fff", 0, 'opacity=".7"');
          return p;
        };
        s += feet(82, 150) + crate(18, 304) + crate(86, 304) + pile(18, 303, "#e8454f", "#ff6b6b") + pile(86, 303, "#ff9a3c", "#ffb35a") + crate(52, 256) + pile(52, 255, "#ffd23f", "#ffe680");
        s += L("M58 245 q6 -8 14 -2 M74 247 q6 -8 14 -2", "#a8794a", 2, 0.8) + P("M96 246 Q106 238 112 246 Q106 252 96 246Z", "#4fbf6b", 2) + L("M96 246 L90 252", "#2d9b66", 1.8);
        /* tall shelf with tins, boxes and jars */
        s += feet(718, 84) + R(680, 250, 76, 102, 5, "#e8f4e0", 3) + R(687, 257, 62, 40, 2, "#fffdf0", 2) + R(687, 303, 62, 42, 2, "#fffdf0", 2);
        var tin = ["#ff6b8a", "#ffd23f", "#4db8ff", "#3ecf8e", "#b388ff"];
        for (i = 0; i < 5; i++) s += R(691 + i * 11, 268 + (i % 2) * 4, 9, 29 - (i % 2) * 4, 2, tin[i], 1.6) + L("M" + (691 + i * 11) + " " + (276 + (i % 2) * 4) + " h9", "#fff", 1.6, 0.8) + R(691 + i * 11, 316 + ((i + 1) % 2) * 3, 9, 29 - ((i + 1) % 2) * 3, 4, tin[(i + 3) % 5], 1.6) + R(691 + i * 11, 312 + ((i + 1) % 2) * 3, 9, 5, 1, "#c98a52", 1.4);
        /* a basket of vegetables and a bag of carrots */
        s += feet(796, 56) + P("M776 318 H818 L811 352 H783Z", "#d9a46a", 2.8) + R(773, 312, 48, 9, 3, "#e8b87a", 2.4) + L("M780 328 H814 M782 338 H812", "#a8794a", 1.8) + P("M786 312 L792 292 L798 312Z", "#ff8a3c", 2) + P("M800 312 L808 290 L813 312Z", "#ff8a3c", 2) + P("M788 292 L792 284 L796 292Z", "#4fbf6b", 1.6) + P("M804 290 L809 282 L812 290Z", "#4fbf6b", 1.6) + C(795, 308, 7, "#e8454f", 2) + L("M795 300 l-2 -5", "#2d9b66", 2);
        break;
      case "woodshop":
        s += topStrings(["#ffe08a", "#ffc6a0", "#fff8e0"]);
        /* pegboard of tools over a sturdy workbench */
        s += R(22, 124, 122, 104, 6, "#e8c28e", 3.2);
        for (i = 0; i < 6; i++) for (b = 0; b < 5; b++) s += C(34 + i * 20, 136 + b * 20, 1.6, "#a8794a", 0);
        s += P("M34 150 L92 150 L92 168 L44 168 Q34 168 34 160Z", "#cfd6e4", 2.4) + L("M40 168 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5", OL, 1.4) + R(92, 146, 22, 26, 6, "#e8454f", 2.4);
        s += R(40, 186, 8, 34, 2, "#c98a52", 2) + R(30, 178, 28, 12, 3, "#8e96a6", 2.4) + L("M76 184 L104 214", "#4db8ff", 6) + C(72, 180, 7, "none", 3) + R(118, 182, 8, 38, 3, "#ffd23f", 2.2) + P("M114 182 L130 182 L126 174 L118 174Z", "#8e96a6", 2);
        s += feet(82, 140) + leg(24, 290) + leg(134, 290) + R(16, 276, 134, 14, 4, "#c98a52", 2.8) + R(30, 320, 106, 8, 3, "#a8794a", 2.4);
        s += R(40, 254, 60, 22, 3, "#f0d3a4", 2.4) + L("M50 254 V276 M64 254 V276", "#d9a46a", 1.6) + P("M106 276 L112 258 L122 258 L128 276Z", "#f6e3c4", 2) + C(117, 252, 6, "#ff9ec0", 2);
        s += '<g fill="#f6d9a8" stroke="none">' + "<circle cx='60' cy='352' r='5'/><circle cx='70' cy='350' r='4'/><circle cx='104' cy='352' r='4'/></g>";
        /* planks leaning on the wall and a sawhorse with a plank on it */
        s += feet(716, 90);
        [[668, "#d9a46a"], [684, "#c98a52"], [700, "#e8b87a"]].forEach(function (pl, k) {
          s += P("M" + pl[0] + " 352 L" + (pl[0] + 20) + " 352 L" + (pl[0] + 34) + " " + (170 + k * 12) + " L" + (pl[0] + 18) + " " + (168 + k * 12) + "Z", pl[1], 2.6);
        });
        s += feet(790, 80) + L("M762 352 L776 300 M818 352 L804 300", "#8a5a3c", 6) + L("M762 352 L776 300 M818 352 L804 300", "#c98a52", 3) + R(748, 290, 84, 12, 3, "#e8b87a", 2.6) + L("M760 296 H820", "#c98a52", 1.4, 0.8);
        break;
      default:
        break;
    }
    return svgWrap("0 0 840 480", s, "store-fixtures-svg store-fx-" + (placeKey || "none"));
  }  /* little side-view fish, dir 1 faces left, -1 faces right */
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
  /* draw `inner` only inside the path `d` */
  function clipTo(d, inner) {
    var id = nid();
    addDef('<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>');
    return '<g clip-path="url(#' + id + ')">' + inner + "</g>";
  }
  /* a thick wavy limb: dark outline with a coloured core */
  function limb(d, col, w) {
    return L(d, OL, w + 3.2) + L(d, col, w);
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
      else s += P("M" + x + " " + (y + 2) + " Q" + (x - 7) + " " + (y - 5) + " " + x + " " + (y - 11) + " Q" + (x + 7) + " " + (y - 5) + " " + x + " " + (y + 2) + "Z", cols[i], 1.8);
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

  /* ---- more fish and sea animals (all facing left, viewBox 0 0 64 64) ---- */
  CATCH.clownfish = function () {
    var body = "M8 34 Q10 17 30 17 Q48 18 52 34 Q48 50 30 51 Q10 51 8 34Z";
    return (
      P("M50 34 Q58 22 63 24 Q60 34 63 44 Q58 46 50 34Z", "#ff8a2a", 2.6) + P("M20 18 Q28 6 40 10 Q40 15 42 19Z", "#ff8a2a", 2.4) + P("M27 40 Q35 46 31 53 Q24 49 27 40Z", "#ff9f45", 2) +
      P(body, "#ff8a2a", 0) +
      clipTo(body, L("M23 10 V58", "#fff", 7) + L("M19.2 10 V58 M26.8 10 V58", OL, 1.8) + L("M40 10 V58", "#fff", 6) + L("M36.8 10 V58 M43.2 10 V58", OL, 1.8) + L("M14 22 Q22 17 32 18", "#fff", 2.4, 0.55)) +
      P(body, "none", 2.8) + eye(14, 31, 3.4) + L("M9 38 Q12 41 16 39", OL, 2) + blush(15, 38) + sparkle(56, 10, 5, "#fff") + C(5, 24, 2.2, "#e4f6ff", 1.2)
    );
  };
  CATCH.bluetang = function () {
    return (
      P("M49 32 Q57 20 62 24 Q58 32 62 40 Q57 44 49 32Z", "#ffd23f", 2.4) + P("M18 16 Q30 4 45 16 Q30 13 18 16Z", "#ffd23f", 2.2) + P("M24 48 Q30 58 40 52 Q36 46 28 46Z", "#ffd23f", 2.2) +
      E(30, 32, 21, 19, "#3d8bff", 2.8) + L("M17 29 Q29 20 41 33 Q46 40 38 44", "#1d2f6b", 4.2) + L("M16 24 Q22 16 32 15", "#fff", 2.6, 0.55) +
      eye(15, 28, 3.6) + L("M10 36 Q13 40 18 37", OL, 2) + blush(16, 36) + sparkle(55, 10, 5, "#fff")
    );
  };
  CATCH.anglerfish = function () {
    return (
      halo(35, 8, 13, "#fff3a0", 0.95) + L("M27 20 Q20 6 35 5", "#5a4a98", 3.2) + C(35, 7, 4.6, "#ffe066", 2.2) + C(34, 6, 1.6, "#fff", 0) +
      P("M51 34 Q62 26 62 38 Q62 48 51 44Z", "#7c6cc2", 2.4) +
      P("M9 38 Q7 19 29 19 Q54 19 54 40 Q54 55 32 55 Q11 55 9 38Z", "#6a5aa8", 2.8) +
      P("M11 41 Q32 53 53 39 L53 45 Q32 59 11 47Z", "#2b2150", 2) + P("M17 44 L20 38 L23 46Z M26 47 L29 41 L32 49Z M36 47 L39 41 L42 48Z M45 44 L47 38 L50 44Z", "#fff", 1.4) +
      eye(23, 30, 4) + E(16, 37, 2.6, 1.8, "#ff7f9e", 0, 'opacity=".6"') + L("M30 25 Q38 22 46 27", "#9a8ae0", 2.4, 0.7) + C(40, 33, 1.6, "#9a8ae0", 0) + C(46, 38, 1.6, "#9a8ae0", 0) + sparkle(8, 12, 4, "#ffd23f")
    );
  };
  CATCH.swordfish = function () {
    return (
      P("M1 27 L22 32 L21 37Z", "#9fb4c8", 2.2) + P("M54 36 Q58 24 63 18 Q61 28 62 36 Q61 44 63 52 Q58 48 54 36Z", "#3f78c4", 2.4) +
      P("M28 25 Q34 8 48 11 Q42 17 44 27Z", "#3f78c4", 2.4) + P("M24 43 Q30 54 38 52 Q34 46 34 43Z", "#3f78c4", 2) +
      P("M20 35 Q26 20 44 25 Q56 30 56 37 Q50 48 30 46 Q20 43 20 35Z", "#5aa0e6", 2.8) + E(37, 42, 14, 3.4, "#d6ecff", 0) +
      L("M26 29 Q34 24 44 27", "#fff", 2.4, 0.6) + eye(28, 33, 3.4) + L("M21 39 Q25 42 29 40", OL, 2) + blush(29, 39) + sparkle(50, 8, 5, "#fff")
    );
  };
  CATCH.shark = function () {
    return (
      P("M52 34 Q58 22 63 17 Q61 30 62 36 Q61 42 63 51 Q58 46 52 38Z", "#7aa0bf", 2.4) + P("M26 24 L35 5 L43 25Z", "#7aa0bf", 2.6) + P("M25 44 Q24 54 34 54 Q32 48 33 44Z", "#7aa0bf", 2) +
      E(32, 36, 25, 14.5, "#8fb2cf", 2.8) + E(30, 44, 19, 5.5, "#f1f8ff", 0) +
      L("M24 31 q-2 4 0 8 M29 31 q-2 4 0 8 M34 31 q-2 4 0 8", "#6f93b3", 1.8) + eye(15, 32, 3.4) + L("M8 41 Q17 46 27 42", OL, 2.2) + P("M12 42 L14 46 L17 43Z M19 44 L21 47 L23 44Z", "#fff", 1.2) + blush(14, 38) + L("M18 26 Q28 22 38 25", "#fff", 2.4, 0.5) + sparkle(56, 10, 5, "#fff")
    );
  };
  CATCH.moonjelly = function () {
    var ring = function (x, y) {
      return '<circle cx="' + x + '" cy="' + y + '" r="4.4" fill="none" stroke="#b9a0e8" stroke-width="1.8"/>';
    };
    var t = "";
    for (var i = 0; i < 6; i++) t += L("M" + (17 + i * 6) + " 38 q-3 7 0 12 q3 5 0 10", "#dcd3f7", 2.6);
    return (
      halo(32, 26, 30, "#f1f7ff", 0.9) + t + limb("M26 38 Q22 48 28 56 M38 38 Q42 48 36 56", "#efe8ff", 3.4) +
      P("M9 36 Q9 9 32 9 Q55 9 55 36 Q32 43 9 36Z", "#e8f4ff", 2.8) + ring(25, 19) + ring(39, 19) + ring(32, 25) +
      L("M15 28 Q17 17 26 13", "#fff", 3, 0.8) + eye(24, 31, 2.8) + eye(40, 31, 2.8) + L("M29 34 Q32 37 35 34", OL, 1.8) + blush(19, 34) + blush(45, 34) + sparkle(57, 12, 5, "#fff")
    );
  };
  CATCH.bluejelly = function () {
    var arms = limb("M20 38 Q14 48 20 54 Q24 58 20 62 M44 38 Q50 48 44 54 Q40 58 44 62", "#4db8ff", 3);
    var tt = "";
    for (var i = 0; i < 5; i++) tt += L("M" + (23 + i * 4.5) + " 38 q-3 8 0 14 q3 6 0 12", "#9fdcff", 2.2);
    var bell = "M7 36 Q8 11 32 11 Q56 11 57 36 Q32 43 7 36Z";
    return (
      halo(32, 26, 30, "#cdeeff", 0.85) + tt + arms + P(bell, "#7fd0ff", 0) +
      clipTo(bell, L("M32 8 V44 M20 10 L14 42 M44 10 L50 42 M10 18 L6 40 M54 18 L58 40", "#3f9be0", 3, 0.55) + C(22, 22, 3, "#fff", 0, 'opacity=".5"') + C(44, 18, 2.4, "#fff", 0, 'opacity=".5"')) + P(bell, "none", 2.8) +
      eye(24, 30, 3) + eye(40, 30, 3) + L("M29 34 Q32 37 35 34", OL, 2) + blush(18, 34) + blush(46, 34) + sparkle(58, 8, 4.4, "#fff") + sparkle(6, 52, 4, "#ffd23f")
    );
  };
  CATCH.glowjelly = function () {
    var tt = "";
    for (var i = 0; i < 6; i++) tt += L("M" + (18 + i * 5.6) + " 38 q-5 8 0 14 q5 7 0 11", "#7ff3ff", 2.6, 0.9);
    var bell = "M10 35 Q10 8 32 8 Q54 8 54 35 Q44 41 32 37 Q20 41 10 35Z";
    return (
      halo(32, 30, 32, "#5cf0ff", 0.55) + halo(32, 24, 20, "#ff9be6", 0.4) + tt + P(bell, "#3b4fb8", 2.8) +
      clipTo(bell, E(32, 22, 17, 12, "#8fe9ff", 0, 'opacity=".45"') + L("M32 6 V38 M22 8 L17 36 M42 8 L47 36", "#7ff3ff", 2.2, 0.8) + L("M14 28 Q32 20 50 28", "#ff9be6", 2, 0.8)) +
      eye(24, 29, 3.2) + eye(40, 29, 3.2) + C(25, 28, 1, "#fff", 0) + C(41, 28, 1, "#fff", 0) + L("M29 33 Q32 36 35 33", "#fff", 2) +
      sparkle(7, 16, 5, "#fff") + sparkle(58, 44, 5, "#7ff3ff") + sparkle(54, 8, 4, "#ff9be6") + C(12, 54, 1.6, "#7ff3ff", 0) + C(52, 58, 1.4, "#fff", 0)
    );
  };
  CATCH.octopus = function () {
    var arms = limb("M16 38 Q6 46 12 54 Q16 58 21 52 M24 40 Q18 54 25 59 M33 41 Q33 55 39 58 Q44 58 42 52 M41 40 Q50 50 46 57 M48 37 Q60 40 56 50 Q54 54 50 52", "#ff8fb0", 5.4);
    return (
      arms + P("M11 28 Q11 5 32 5 Q53 5 53 28 Q53 40 44 42 L20 42 Q11 40 11 28Z", "#ff8fb0", 2.8) +
      C(22, 14, 2.4, "#ff6f98", 0) + C(40, 11, 2.2, "#ff6f98", 0) + C(46, 20, 1.8, "#ff6f98", 0) + L("M18 18 Q22 10 30 8", "#fff", 3, 0.6) +
      eye(24, 29, 3.8) + eye(41, 29, 3.8) + L("M29 35 Q32 38 36 35", OL, 2) + blush(17, 34) + blush(48, 34) + dots2([[14, 55], [26, 60], [43, 58], [58, 47]], "#ffd9e8")
    );
  };
  function dots2(list, col) {
    var s = "";
    list.forEach(function (d) {
      s += C(d[0], d[1], 1.4, col, 0);
    });
    return s;
  }
  CATCH.seaturtle = function () {
    var shell = "M10 35 Q12 13 31 13 Q50 13 52 35 Q31 43 10 35Z";
    return (
      P("M14 36 Q4 43 6 53 Q15 52 22 41Z", "#8bdc94", 2.4) + P("M34 40 Q36 52 46 54 Q48 46 42 38Z", "#8bdc94", 2.4) + P("M9 36 L2 40 L9 41Z", "#8bdc94", 2) +
      C(55, 32, 8.4, "#9be39f", 2.6) + P(shell, "#4fbf6b", 2.8) + E(31, 39, 19, 4.4, "#f6e9b0", 0) +
      clipTo(shell, L("M31 12 V42 M18 16 L24 38 M44 16 L38 38 M12 28 H50", "#2e8f4e", 2, 0.8) + P("M24 20 L31 16 L38 20 L36 29 L26 29Z", "#6fd58a", 1.8)) + P(shell, "none", 2.8) +
      eye(57, 30, 2.8) + L("M55 36 Q58 38 61 35", OL, 1.8) + blush(53, 35) + L("M15 22 Q21 16 28 15", "#fff", 2.6, 0.6) + sparkle(56, 10, 5, "#fff")
    );
  };
  CATCH.dolphin = function () {
    return (
      P("M52 30 Q58 24 62 13 Q62 22 60 30 Q62 38 62 47 Q58 41 52 35Z", "#4f9fe0", 2.4) + P("M30 16 Q34 3 45 6 Q38 10 40 18Z", "#4f9fe0", 2.4) + P("M27 41 Q22 52 31 54 Q33 47 33 43Z", "#4f9fe0", 2) +
      P("M3 35 Q5 29 14 27 Q18 14 34 14 Q52 16 55 32 Q50 47 32 47 Q14 47 8 41 Q4 39 3 35Z", "#6ab7f0", 2.8) + E(28, 41, 19, 5, "#e3f4ff", 0) +
      eye(15, 32, 3.2) + L("M5 38 Q11 43 17 40", OL, 2) + blush(19, 37) + L("M18 22 Q28 17 40 20", "#fff", 2.6, 0.6) + sparkle(54, 8, 5, "#fff") + C(8, 12, 2.2, "#e4f6ff", 1.2) + C(14, 7, 1.6, "#e4f6ff", 1)
    );
  };
  CATCH.whale = function () {
    return (
      L("M21 19 Q19 9 12 5 M21 19 Q24 9 31 5", "#bfe6ff", 3.2) + C(11, 4, 1.8, "#bfe6ff", 0) + C(32, 4, 1.8, "#bfe6ff", 0) +
      P("M52 38 Q60 30 60 19 Q64 22 63 30 Q62 38 58 44 Q63 44 63 52 Q55 52 50 45Z", "#4a98de", 2.4) + P("M27 49 Q26 58 36 58 Q34 52 35 48Z", "#4a98de", 2) +
      P("M4 40 Q4 20 28 20 Q54 21 56 40 Q54 56 30 56 Q6 56 4 40Z", "#5aa8e8", 2.8) + P("M6 44 Q30 58 54 44 Q50 56 30 56 Q10 56 6 44Z", "#e6f4ff", 0) +
      L("M16 48 H28 M20 51 H32 M26 54 H38", "#a9cbe8", 1.6, 0.8) + eye(16, 37, 3.4) + L("M7 44 Q15 50 25 46", OL, 2.2) + blush(14, 43) + L("M14 27 Q24 23 36 26", "#fff", 2.8, 0.55) + sparkle(56, 12, 5, "#fff")
    );
  };
  CATCH.stingray = function () {
    var body = "M3 34 Q14 12 32 14 Q50 12 61 34 Q48 52 32 50 Q16 52 3 34Z";
    return (
      limb("M32 49 Q36 57 29 62", "#6f86cf", 3) + P(body, "#8fa8e8", 2.8) + clipTo(body, L("M32 14 V50 M16 22 L22 46 M48 22 L42 46", "#7a93da", 2, 0.7) + dots2([[14, 34], [50, 34], [32, 20], [24, 44], [40, 44]], "#6f86cf")) + P(body, "none", 2.8) +
      eye(23, 31, 3.2) + eye(41, 31, 3.2) + L("M29 37 Q32 40 35 37", OL, 2) + blush(17, 37) + blush(47, 37) + L("M12 26 Q20 20 28 19", "#fff", 2.6, 0.6) + sparkle(57, 12, 5, "#fff")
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
    [250, 286, 320].forEach(function (y) {
      [edgeL(y) - 6, edgeR(y) - 2].forEach(function (x) {
        s += R(x, y, 8, 24, 2, "#8a5a3c", 2.2) + L("M" + f(x - 5) + " " + (y + 24) + " q9 4 18 0", "#fff", 2.2, 0.8);
      });
    });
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
    s += '<g transform="translate(776 394)">' + E(0, 4, 26, 6, OL, 0, 'opacity=".14"') + P("M-4 4 Q6 -40 -2 -88 L10 -88 Q16 -40 8 4Z", "#b07a48", 3);
    for (i = 0; i < 4; i++) s += L("M-3 " + (-14 - i * 18) + " H9", "#8a5a3c", 2, 0.6);
    var fr = [[-62, -70, "M3 -90 Q-30 -118 -62 -92 Q-30 -104 3 -86Z"], [62, -70, "M5 -90 Q38 -120 70 -90 Q38 -104 5 -86Z"], [-34, -120, "M3 -92 Q-24 -138 -50 -128 Q-24 -120 3 -86Z"], [36, -122, "M5 -92 Q30 -140 58 -126 Q30 -118 5 -86Z"], [0, -130, "M2 -90 Q-2 -132 4 -146 Q12 -130 8 -88Z"]];
    for (i = 0; i < fr.length; i++) s += P(fr[i][2], i % 2 ? "#4fbf6b" : "#3fae6c", 2.6);
    s += C(2, -88, 6, "#8a5a3c", 2.2) + C(12, -84, 5.4, "#8a5a3c", 2.2) + "</g>";
    s += '<g transform="translate(-222 10)">' + E(470, 430, 34, 5, OL, 0, 'opacity=".12"') + C(470, 418, 16, "#fff", 2.8) + P("M470 402 A16 16 0 0 1 484 410 L470 418Z", "#ff6b8a", 0) + P("M470 434 A16 16 0 0 1 456 426 L470 418Z", "#4db8ff", 0) + P("M454 412 A16 16 0 0 1 470 402 L470 418Z", "#ffd23f", 0) + C(470, 418, 16, "none", 2.8) + C(470, 418, 3, "#fff", 2) + "</g>";
    s += E(704, 408, 40, 6, OL, 0, 'opacity=".14"') + P("M668 408 Q668 380 690 378 Q712 380 714 408Z", "#a9adba", 2.8) + P("M704 408 Q706 390 724 389 Q740 392 740 408Z", "#8c8f9a", 2.8) + L("M678 390 Q684 384 692 384", "#fff", 3, 0.6) + L("M714 396 Q718 393 724 393", "#fff", 2.4, 0.5);
    s += '<g transform="translate(520 378)">' + E(0, 52, 44, 6, OL, 0, 'opacity=".12"') + R(-2, -10, 5, 62, 2, "#fff", 2.6) + P("M-48 -6 Q0 -54 48 -6Z", "#ff6b8a", 3) + P("M-30 -26 Q0 -46 30 -26 L24 -6 H-24Z", "#fff", 0) + L("M-48 -6 Q0 -54 48 -6", OL, 2.8) + L("M-30 -26 L-24 -6 M0 -40 V-6 M30 -26 L24 -6", OL, 1.8, 0.5) + P("M-48 -6 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0", "#ff6b8a", 2.4) + "</g>";
    /* gulls (gentle drift) */
    s += '<g class="gull" style="animation-delay:-2s">' + L("M300 84 q10 -12 20 0 q10 -12 20 0", OL, 3.4) + "</g>" + '<g class="gull" style="animation-delay:-6s">' + L("M470 52 q8 -10 16 0 q8 -10 16 0", OL, 3) + "</g>";
    if (night) s += '<rect width="840" height="480" fill="#1c2556" opacity=".16"/>';
    return svgWrap("0 0 840 480", s, "beach-svg time-" + time, { par: "xMinYMid slice" });
  }
  function sandcastleSVG(built) {
    defsAcc = [];
    var s = E(60, 70, 54, 7, OL, 0, 'opacity=".14"');
    s += P("M14 70 Q60 62 106 70 L106 76 L14 76Z", "#e9cf94", 2.6);
    if (!built) {
      s += P("M22 70 Q30 52 46 50 Q58 40 70 52 Q82 56 84 70Z", "#f0d295", 2.8) + L("M40 56 Q52 46 64 50", "#fff", 2.4, 0.55) + P("M84 42 L110 42 L106 72 L88 72Z", "#ff6b6b", 2.8) + L("M88 52 H106", "#fff", 3, 0.6) + P("M84 42 Q97 24 110 42", "none", 2.8) +
        L("M26 62 L14 38", "#4db8ff", 4.5) + P("M9 40 L19 36 L16 28 Q8 24 6 32Z", "#4db8ff", 2.4);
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
     BALLET STUDIO: pink walls, a long mirror, a barre and a polished floor
     ===================================================== */
  function balletBackdropSVG() {
    defsAcc = [];
    var s = "";
    var i;
    s += R(0, 0, 840, 480, 0, "#ffeaf3", 0);
    for (i = 0; i < 21; i++) s += R(i * 42, 0, 21, 330, 0, "#ffdbea", 0, 'opacity=".5"');
    /* the long mirror */
    s += R(116, 44, 608, 266, 16, "#d9a066", 3.4) + R(126, 54, 588, 246, 10, lg("#f4fbff", "#cfe6f6"), 2.4);
    s += L("M170 300 L262 56 M300 300 L372 56 M560 300 L632 56", "#fff", 18, 0.28) + L("M214 300 L286 56", "#fff", 7, 0.4);
    s += L("M136 70 Q136 62 146 62 M702 70 Q702 62 692 62", "#fff", 3, 0.7);
    /* her reflection-glow on the glass */
    s += E(420, 280, 150, 14, "#ffc2dc", 0, 'opacity=".28"');
    /* the barre, held off the mirror on little brackets */
    [170, 420, 670].forEach(function (x) {
      s += R(x - 5, 204, 10, 30, 2, "#a8794a", 2.2);
    });
    s += L("M92 204 H748", OL, 13) + L("M92 204 H748", "#e0b07a", 9) + L("M100 200 H740", "#fff", 2.4, 0.55);
    /* the floor */
    s += R(0, 326, 840, 154, 0, "#efc07c", 0);
    for (i = -2; i < 14; i++) s += L("M" + i * 70 + " 330 L" + f(i * 70 * 1.34 - 124) + " 480", "#c98f52", 2, 0.45);
    [352, 378, 410, 448].forEach(function (y) {
      s += L("M0 " + y + " H840", "#c98f52", 1.6, 0.32);
    });
    s += R(0, 318, 840, 12, 0, "#fff6fa", 0) + L("M0 318 H840", "#e0b07a", 3) + L("M0 330 H840", "#a8794a", 3);
    s += E(420, 405, 330, 42, "#fff", 0, 'opacity=".14"') + E(430, 428, 120, 17, "#ffc2dc", 0, 'opacity=".55"');
    /* bunting and two warm lamps */
    s += bunting(10, 830, 8, 8, ["#ff9ec0", "#fff", "#d8c4ff", "#ffd9ec", "#b9a0ff"]);
    [210, 630].forEach(function (x) {
      s += L("M" + x + " 20 V40", OL, 2.4) + P("M" + (x - 20) + " 40 Q" + x + " 24 " + (x + 20) + " 40 L" + (x + 16) + " 62 L" + (x - 16) + " 62Z", "#fff0f6", 3) + halo(x, 58, 54, "#ffe08a", 0.45, "lamp-glow") + E(x, 62, 13, 5, "#fffbe0", 0);
    });
    /* posters and a pair of pointe shoes on a hook */
    s += frameArt(28, 96, 62, 62, "heart") + frameArt(28, 176, 62, 62, "star");
    s += L("M772 96 V126", OL, 2.2) + C(772, 94, 3.4, "#ffd23f", 1.6);
    [-1, 1].forEach(function (d) {
      s += '<g transform="translate(' + (772 + d * 12) + ' 126) rotate(' + d * -8 + ')">' + P("M-7 0 Q-8 -8 0 -9 Q8 -8 7 0 L9 18 Q0 24 -9 18Z", "#ffb6d9", 2.2) + L("M-6 10 Q0 14 6 10", "#fff", 1.6, 0.8) + L("M0 -9 Q-6 -16 -10 -22", "#ff7aa8", 2) + "</g>";
    });
    s += sparkle(420, 150, 8, "#fff", "sparkle-dot") + sparkle(250, 120, 5, "#fff", "sparkle-dot");
    return svgWrap("0 0 840 480", s, "ballet-svg");
  }
  function balletMusicSVG() {
    defsAcc = [];
    var s = E(40, 64, 30, 5, OL, 0, 'opacity=".14"');
    s += R(10, 36, 60, 28, 7, "#ffc2d9", 2.8) + R(8, 30, 64, 10, 5, "#ffe3ee", 2.6);
    s += C(34, 50, 1.6, OL, 0) + C(46, 50, 1.6, OL, 0) + L("M36 55 Q40 58 44 55", OL, 1.6) + E(29, 54, 3, 2, "#ff7f9e", 0, 'opacity=".6"') + E(51, 54, 3, 2, "#ff7f9e", 0, 'opacity=".6"');
    /* the tiny dancer on top */
    s += P("M32 30 Q40 16 48 30Z", "#fff", 2) + P("M37 17 L43 17 L42 28 L38 28Z", "#ff9ec0", 1.6) + C(40, 12, 4.6, "#ffd9bf", 2) + C(40, 6, 3, "#3a3230", 1.4);
    s += E(66, 20, 3.4, 2.6, "#6a8fe0", 1.6) + L("M69 20 V10 L74 12", "#6a8fe0", 2.4) + C(76, 48, 3.6, "#ffd23f", 2);
    return svgWrap("-2 0 84 70", s, "ballet-music-svg", { par: "xMidYMax meet" });
  }
  TT.art.balletBackdropSVG = balletBackdropSVG;
  TT.art.balletMusicSVG = balletMusicSVG;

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
  /* drawing helpers shared with svg-world.js (castle, airport, countries) */
  TT.art._sc = {
    OL: OL, f: f, P: P, L: L, C: C, E: E, R: R, ST: ST, starPath: starPath, sparkle: sparkle, heartPath: heartPath, flower: flower, cloud: cloud,
    pine: pine, cherry: cherry, bush: bush, flowerPatch: flowerPatch, halo: halo, fairyString: fairyString, bunting: bunting, windowSVG: windowSVG,
    lg: lg, lg3: lg3, rg: rg, mix: mix, lighten: lighten, darken: darken, svgWrap: svgWrap,
    reset: function () {
      defsAcc = [];
    }
  };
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
