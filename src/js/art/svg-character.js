/* Tiny Prototype - storybook character, NPC, pet and rider SVG art.
   Plain browser JS (no modules). */
(function () {
  var TT = (window.TT = window.TT || {});
  TT.art = TT.art || {};

  var uid = 0;
  var OL = "#3d2c29";
  var defsAcc = [];

  /* ---------- tiny helpers ---------- */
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
  function toHex(a) {
    var s = "#";
    for (var i = 0; i < 3; i++) {
      var v = Math.max(0, Math.min(255, Math.round(a[i])));
      s += (v < 16 ? "0" : "") + v.toString(16);
    }
    return s;
  }
  function mix(a, b, t) {
    var A = hex2rgb(a);
    var B = hex2rgb(b);
    return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
  }
  function lighten(c, t) {
    return mix(c, "#ffffff", t);
  }
  function darken(c, t) {
    return mix(c, "#3d2c29", t);
  }
  function nid() {
    uid += 1;
    return "ch" + uid;
  }
  function addDef(s) {
    defsAcc.push(s);
  }
  function P(d, fill, sw, extra) {
    return (
      '<path d="' + d + '" fill="' + (fill || "none") + '" stroke="' + (sw === 0 ? "none" : OL) +
      '" stroke-width="' + (sw == null ? 3 : sw) + '" stroke-linejoin="round" stroke-linecap="round"' +
      (extra ? " " + extra : "") + "/>"
    );
  }
  function L(d, col, w, op) {
    return (
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 3) +
      '" stroke-linecap="round" stroke-linejoin="round"' + (op != null ? ' opacity="' + op + '"' : "") + "/>"
    );
  }
  function C(cx, cy, r, fill, sw, extra) {
    return (
      '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + fill + '" stroke="' +
      (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) + '"' + (extra ? " " + extra : "") + "/>"
    );
  }
  function E(cx, cy, rx, ry, fill, sw, extra) {
    return (
      '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill +
      '" stroke="' + (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) + '"' +
      (extra ? " " + extra : "") + "/>"
    );
  }
  function R(x, y, w, h, rx, fill, sw, extra) {
    return (
      '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + (rx || 0) +
      '" fill="' + fill + '" stroke="' + (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) +
      '" stroke-linejoin="round"' + (extra ? " " + extra : "") + "/>"
    );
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
  function ST(cx, cy, Ro, ri, fill, sw) {
    return P(starPath(cx, cy, Ro, ri || Ro * 0.45, 5), fill, sw == null ? 2 : sw);
  }
  function sparkle(cx, cy, r, fill) {
    return (
      '<path d="M' + cx + " " + (cy - r) + " Q" + cx + " " + cy + " " + (cx + r) + " " + cy + " Q" + cx + " " + cy +
      " " + cx + " " + (cy + r) + " Q" + cx + " " + cy + " " + (cx - r) + " " + cy + " Q" + cx + " " + cy + " " +
      cx + " " + (cy - r) + 'Z" fill="' + (fill || "#fff") + '"/>'
    );
  }
  function heartPath(cx, cy, s) {
    return (
      "M" + cx + " " + f(cy + s * 0.9) + " C" + f(cx - s * 1.5) + " " + f(cy - s * 0.1) + " " + f(cx - s * 0.7) +
      " " + f(cy - s * 1.1) + " " + cx + " " + f(cy - s * 0.3) + " C" + f(cx + s * 0.7) + " " + f(cy - s * 1.1) + " " +
      f(cx + s * 1.5) + " " + f(cy - s * 0.1) + " " + cx + " " + f(cy + s * 0.9) + "Z"
    );
  }
  function dots(list, r, c, op) {
    var s = "";
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      s += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + (d[3] || r) + '" fill="' + (d[2] || c) + '"' +
        (op != null ? ' opacity="' + op + '"' : "") + "/>";
    }
    return s;
  }
  /* mirror an absolute-coordinate path (M L C Q Z only) around x=100 */
  function mir(d) {
    return d.replace(/([MLCQ])([^MLCQZ]*)/g, function (m, cmd, nums) {
      var a = nums.trim().split(/[\s,]+/);
      var out = [];
      for (var i = 0; i < a.length; i += 2) out.push(f(200 - parseFloat(a[i])) + " " + a[i + 1]);
      return cmd + out.join(" ");
    });
  }
  function both(d, fill, sw) {
    return P(d, fill, sw) + P(mir(d), fill, sw);
  }
  function clip(d, inner) {
    var id = nid();
    addDef('<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>');
    return '<g clip-path="url(#' + id + ')">' + inner + "</g>";
  }
  function skirt(y0, y1, th, bh, fill, sw) {
    return P(
      "M" + (100 - th) + " " + y0 + " L" + (100 + th) + " " + y0 + " L" + (100 + bh) + " " + (y1 - 6) + " Q100 " +
        (y1 + 12) + " " + (100 - bh) + " " + (y1 - 6) + " Z",
      fill,
      sw
    );
  }
  function pleats(y0, y1, th, bh, n, col, op) {
    var s = "";
    for (var i = 1; i < n; i++) {
      var t = i / n;
      var x0 = 100 - th + 2 * th * t;
      var x1 = 100 - bh + 2 * bh * t;
      s += L("M" + f(x0) + " " + y0 + " L" + f(x1) + " " + (y1 + 2), col, 2.2, op);
    }
    return s;
  }
  function bow(cx, cy, s, c) {
    var d = darken(c, 0.2);
    return (
      P("M" + cx + " " + cy + " C" + (cx - s * 1.8) + " " + (cy - s * 1.2) + " " + (cx - s * 2) + " " + (cy + s * 1.2) + " " + cx + " " + cy + "Z", c, 2.6) +
      P("M" + cx + " " + cy + " C" + (cx + s * 1.8) + " " + (cy - s * 1.2) + " " + (cx + s * 2) + " " + (cy + s * 1.2) + " " + cx + " " + cy + "Z", c, 2.6) +
      C(cx, cy, s * 0.55, d, 2.4)
    );
  }
  function flower(cx, cy, r, petal, center) {
    var s = "";
    for (var i = 0; i < 5; i++) {
      var a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      s += C(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.72, petal, 1.8);
    }
    return s + C(cx, cy, r * 0.6, center || "#ffd23f", 1.8);
  }

  /* ---------- skin ---------- */
  var SKIN = {
    peach: { s: "#ffd9bf", d: "#f2b896", b: "#ff9aa8" },
    cream: { s: "#ffe9d2", d: "#f3c9a6", b: "#ffa9b0" },
    warm: { s: "#f4c79f", d: "#dca077", b: "#f58a8a" },
    caramel: { s: "#d9a06f", d: "#bb7d4e", b: "#e8736f" },
    cocoa: { s: "#a56b45", d: "#85502f", b: "#d9625c" }
  };
  function skinOf(k) {
    if (k && SKIN[k]) return SKIN[k];
    if (typeof k === "string" && k.charAt(0) === "#") return { s: k, d: darken(k, 0.14), b: mix(k, "#ff4f6e", 0.5) };
    return SKIN.peach;
  }

  /* ---------- hair ---------- */
  var CAP = {
    blunt:
      "M49 98 C44 54 68 34 100 34 C132 34 156 54 151 98 C150 88 146 80 140 76 Q132 83 124 77 Q116 84 108 77 Q100 84 92 77 Q84 84 76 77 Q68 84 60 76 C54 80 50 88 49 98 Z",
    part:
      "M49 98 C44 54 68 34 100 34 C132 34 156 54 151 98 C150 84 138 66 118 58 C112 56 104 56 100 58 C96 56 88 56 82 58 C62 66 50 84 49 98 Z",
    side:
      "M49 98 C44 54 68 34 100 34 C132 34 156 54 151 98 C148 84 140 70 124 64 C116 72 104 70 98 62 C92 68 82 72 72 66 C58 72 52 84 49 98 Z",
    swoop:
      "M49 98 C44 54 68 34 100 34 C132 34 156 54 151 98 C150 84 140 74 118 68 C104 64 82 70 64 80 C56 86 52 90 49 98 Z"
  };
  function blob(circles, fill) {
    var s = "";
    var i;
    for (i = 0; i < circles.length; i++) s += '<circle cx="' + circles[i][0] + '" cy="' + circles[i][1] + '" r="' + (circles[i][2] + 1.6) + '" fill="' + OL + '"/>';
    for (i = 0; i < circles.length; i++) s += '<circle cx="' + circles[i][0] + '" cy="' + circles[i][1] + '" r="' + circles[i][2] + '" fill="' + fill + '"/>';
    return s;
  }
  var SWAY_HAIR = { long: 1, pigtails: 1, ponytail: 1, wavy: 1, braids: 1 };
  function quadPt(p0, p1, p2, t) {
    var u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  }
  function hairParts(style, c, npc) {
    var hl = lighten(c, 0.32);
    var dk = darken(c, 0.28);
    var back = "";
    var mid = "";
    var front = "";
    function cap(kind) {
      return (
        P(CAP[kind], c, 3) +
        L("M70 50 C80 42 96 40 108 42", "#fff", 5, 0.33) +
        L("M100 36 C98 46 92 56 84 62", dk, 2, 0.45) +
        L("M118 40 C120 48 124 56 130 62", dk, 2, 0.35)
      );
    }
    var tie = "#ff6b9d";
    var i;
    switch (style) {
      case "long":
        back = P("M46 92 C38 140 40 180 54 196 Q70 204 80 196 L120 196 Q130 204 146 196 C160 180 162 140 154 92 Z", c, 3) + L("M60 130 C56 150 58 170 62 186", hl, 4, 0.28);
        front = cap("part") + both("M49 98 C44 120 46 140 52 158 C58 142 58 118 56 100 Z", c, 2.5);
        break;
      case "pigtails":
        back = both("M56 76 C30 74 20 116 28 160 C32 172 46 172 50 160 C54 136 58 108 62 90 Z", c, 3) + L("M32 112 C30 130 31 146 34 156", hl, 3.5, 0.3) + L("M168 112 C170 130 169 146 166 156", hl, 3.5, 0.3);
        front = cap("blunt") + C(54, 82, 6.5, tie, 2.6) + C(146, 82, 6.5, tie, 2.6) + C(52, 80, 1.8, "#fff", 0) + C(144, 80, 1.8, "#fff", 0);
        break;
      case "bob":
        back = P("M45 92 C40 128 46 146 64 148 Q100 154 136 148 C154 146 160 128 155 92 Z", c, 3);
        front = cap("blunt") + both("M49 98 C46 118 50 134 58 142 C60 128 58 112 56 98 Z", c, 2.5);
        break;
      case "bun":
        back = C(100, 30, 19, c, 3) + L("M88 28 Q100 18 112 28", dk, 2, 0.5) + L("M92 36 Q100 30 108 36", hl, 3, 0.4);
        front = cap("blunt") + E(100, 40, 21, 6.5, tie, 2.6) + E(94, 38.5, 6, 1.8, "#fff", 0, 'opacity=".5"');
        break;
      case "bangs":
        back = P("M46 92 C40 140 42 164 52 170 L148 170 C158 164 160 140 154 92 Z", c, 3) + L("M62 120 C60 140 60 150 62 160", hl, 4, 0.28);
        front = cap("blunt") + both("M49 98 C47 124 50 148 56 162 C62 146 60 120 57 100 Z", c, 2.5);
        break;
      case "curly":
        var big = [[44, 76, 18], [40, 104, 17], [46, 132, 15], [156, 76, 18], [160, 104, 17], [154, 132, 15], [62, 48, 18], [100, 38, 19], [138, 48, 18], [76, 136, 11], [124, 136, 11]];
        back = blob(big, c);
        front = blob([[58, 70, 12], [76, 62, 12], [94, 58, 12], [112, 58, 12], [130, 62, 12], [144, 70, 12]], c) + L("M62 44 C70 38 82 36 92 38", "#fff", 5, 0.3);
        break;
      case "ponytail":
        back = P("M140 60 C176 52 196 92 186 138 C184 150 172 152 170 142 C172 112 158 96 142 90 Z", c, 3) + L("M180 96 C184 112 182 126 178 136", hl, 3.5, 0.3);
        front = cap("side") + C(148, 72, 6.5, tie, 2.6);
        break;
      case "braids":
        back = P("M46 92 C42 120 48 136 60 140 L140 140 C152 136 158 120 154 92 Z", c, 3);
        for (i = 0; i < 6; i++) {
          var bx = 58 + (i % 2 ? 3 : -3);
          mid += E(bx, 140 + i * 11.5, 8.5, 7.5, c, 2.6) + E(200 - bx, 140 + i * 11.5, 8.5, 7.5, c, 2.6);
        }
        mid += C(58, 209, 5.5, tie, 2.4) + C(142, 209, 5.5, tie, 2.4);
        front = cap("part");
        break;
      case "spacebuns":
        back = C(62, 40, 18, c, 3) + C(138, 40, 18, c, 3) + L("M52 38 Q62 28 72 38", dk, 2, 0.5) + L("M128 38 Q138 28 148 38", dk, 2, 0.5);
        front = cap("blunt") + E(70, 52, 10, 5, tie, 2.4, 'transform="rotate(-30 70 52)"') + E(130, 52, 10, 5, tie, 2.4, 'transform="rotate(30 130 52)"');
        break;
      case "pixie":
        back = "";
        front = cap("swoop") + P("M94 38 L102 14 L112 40 Z", c, 2.8) + P("M49 98 L43 112 L58 106 Z", c, 2.6) + P("M151 98 L157 112 L142 106 Z", c, 2.6);
        break;
      case "wavy":
        back = P("M46 92 C34 118 50 134 40 156 C34 172 52 184 46 198 L154 198 C148 184 166 172 160 156 C150 134 166 118 154 92 Z", c, 3) + L("M52 124 C46 140 54 150 48 166", hl, 4, 0.3);
        front = cap("part") + both("M49 98 C40 116 54 128 46 148 C58 142 62 120 56 100 Z", c, 2.5);
        break;
      case "crownbraid":
        back = P("M46 92 C42 128 48 150 62 152 L138 152 C152 150 158 128 154 92 Z", c, 3);
        front = cap("part");
        for (i = 0; i <= 8; i++) {
          var t = i / 8;
          var pt = quadPt([54, 76], [100, 20], [146, 76], t);
          var pt2 = quadPt([54, 76], [100, 20], [146, 76], Math.min(1, t + 0.02));
          var ang = (Math.atan2(pt2[1] - pt[1], pt2[0] - pt[0]) * 180) / Math.PI;
          front += E(pt[0], pt[1], 9, 6, i % 2 ? hl : c, 2.4, 'transform="rotate(' + f(ang + 20) + " " + f(pt[0]) + " " + f(pt[1]) + ')"');
        }
        front += flower(146, 74, 4.5, "#ff9ec0", "#ffd23f");
        break;
      case "short":
        back = "";
        front = cap("swoop") + L("M62 56 C72 48 84 46 94 48", "#fff", 4, 0.28);
        break;
      case "cap":
        back = P("M48 96 C46 110 52 116 58 114 L58 94 Z", c, 2.6) + P("M152 96 C154 110 148 116 142 114 L142 94 Z", c, 2.6);
        front = "";
        break;
      case "chef":
        back = P("M48 96 C46 110 52 116 58 114 L58 94 Z", c, 2.6) + P("M152 96 C154 110 148 116 142 114 L142 94 Z", c, 2.6);
        front = "";
        break;
      case "bald":
        break;
      default:
        front = cap("part");
    }
    /* trailing hair gently sways (CSS animates .hair-sway) */
    if (SWAY_HAIR[style]) {
      if (back) back = '<g class="hair-sway" style="transform-origin:100px 70px">' + back + "</g>";
      if (mid) mid = '<g class="hair-sway" style="transform-origin:100px 70px">' + mid + "</g>";
    }
    return { back: back, mid: mid, front: front };
  }

  /* ---------- outfits ---------- */
  var T = "M76 144 Q100 136 124 144 L128 196 Q100 204 72 196 Z";
  var T2 = "M76 144 Q100 136 124 144 L131 208 Q100 217 69 208 Z";
  function collarRound(c) {
    return P("M83 143 Q100 160 117 143 Q108 138 100 138 Q92 138 83 143 Z", c, 2.5);
  }
  function berryIcon(x, y, s) {
    return (
      P("M" + x + " " + (y + s * 1.1) + " C" + (x - s * 1.4) + " " + y + " " + (x - s * 1.1) + " " + (y - s) + " " + x + " " + (y - s * 0.7) + " C" + (x + s * 1.1) + " " + (y - s) + " " + (x + s * 1.4) + " " + y + " " + x + " " + (y + s * 1.1) + "Z", "#e63950", 1.8) +
      P("M" + (x - s * 0.8) + " " + (y - s * 0.7) + " L" + x + " " + (y - s * 1.3) + " L" + (x + s * 0.8) + " " + (y - s * 0.7) + " L" + x + " " + (y - s * 0.4) + "Z", "#4fbf6b", 1.4) +
      dots([[x - s * 0.4, y], [x + s * 0.4, y - s * 0.1], [x, y + s * 0.5]], 0.8, "#fff4c4")
    );
  }
  function lemonIcon(x, y, r) {
    var s = C(x, y, r, "#fff0a0", 1.8) + C(x, y, r * 0.72, "#ffe14d", 0);
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3;
      s += L("M" + x + " " + y + " L" + f(x + Math.cos(a) * r * 0.72) + " " + f(y + Math.sin(a) * r * 0.72), "#fff6c0", 1.2);
    }
    return s;
  }

  var OUTFITS = {
    dress: function () {
      var c = "#ff8fb1";
      return {
        sleeve: { c: c, len: 0, puff: true },
        sock: "#fff",
        shoe: "#d9576f",
        bottom: skirt(176, 230, 26, 52, c) + L("M52 226 Q100 242 148 226", "#fff", 3, 0.85) + pleats(176, 230, 26, 52, 7, "#d9576f", 0.25) + dots([[70, 206], [88, 214], [112, 200], [130, 214], [100, 222], [80, 190], [120, 190]], 2.6, "#fff", 0.9),
        top: P(T, c, 3) + L("M80 158 Q100 150 120 158", "#fff", 2.5, 0.4) + collarRound("#fff") + R(74, 178, 52, 9, 3, "#ffd36b", 2.6),
        over: bow(100, 182, 7, "#ffd36b")
      };
    },
    overalls: function () {
      var den = "#5b8fd6";
      return {
        sleeve: { c: "#fff4e0", len: 14 },
        legC: den,
        legCuff: "#8fb6ee",
        shoe: "#e8546f",
        top: P(T, "#fff4e0", 3) + clip(T, L("M60 156 L140 156", "#ffb36b", 5) + L("M60 170 L140 170", "#ffb36b", 5) + L("M60 184 L140 184", "#ffb36b", 5)),
        bottom: "",
        front:
          P("M74 190 L126 190 L128 210 L72 210 Z", den, 3) +
          P("M82 162 L118 162 L121 198 L79 198 Z", den, 3) +
          P("M82 162 L74 143 L86 140 L92 162 Z", den, 2.6) + P("M118 162 L126 143 L114 140 L108 162 Z", den, 2.6) +
          R(90, 176, 20, 13, 3, darken(den, 0.1), 2.2) + C(84, 164, 2.6, "#ffd23f", 1.6) + C(116, 164, 2.6, "#ffd23f", 1.6)
      };
    },
    sweater: function () {
      var c = "#ffb36b";
      return {
        sleeve: { c: c, len: 28, cuff: "#fff1d6" },
        legC: "#8d6b5b",
        legCuff: "#6f5144",
        shoe: "#fff",
        top: P(T2, c, 3) + clip(T2, L("M60 156 L140 156", "#fff1d6", 5, 0.9) + L("M60 172 L140 172", "#fff1d6", 5, 0.9) + L("M60 188 L140 188", "#fff1d6", 5, 0.9)) + R(70, 202, 60, 9, 4, "#ffd9a8", 2.6) + collarRound("#fff1d6"),
        over: ST(100, 190, 0.01, 0.01, "none", 0)
      };
    },
    party: function () {
      var c = "#b388ff";
      return {
        sleeve: { c: c, len: 0, puff: true },
        sock: "#ffe08a",
        shoe: "#ff6b9d",
        bottom: skirt(176, 232, 26, 54, c) + pleats(176, 232, 26, 54, 8, "#8a5fe0", 0.3) + dots([[72, 208, "#ff6b9d"], [90, 218, "#ffd23f"], [112, 204, "#4db8ff"], [130, 216, "#3ecf8e"], [100, 226, "#ffd23f"], [84, 192, "#fff"], [118, 190, "#ff6b9d"], [60, 222, "#3ecf8e"], [142, 222, "#ff6b9d"]], 2.6, "#fff"),
        top: P(T, "#c9a7ff", 3) + ST(100, 168, 11, 5, "#ffd23f", 2.2) + dots([[88, 156, "#ff6b9d"], [114, 160, "#4db8ff"], [92, 184, "#3ecf8e"], [112, 184, "#ff6b9d"]], 2.2, "#fff") + L("M76 190 L124 190", "#ff6b9d", 6),
        over: L("M124 144 C140 156 136 176 148 190", "#ff6b9d", 3.5) + L("M126 146 C142 158 138 178 150 192", "#fff", 1.2, 0.7) + sparkle(56, 160, 7, "#ffd23f") + sparkle(146, 206, 6, "#ffd23f")
      };
    },
    rainbow: function () {
      var cols = ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"];
      var sk = "M74 178 L126 178 L148 228 Q100 240 52 228 Z";
      var bands = "";
      for (var i = 0; i < 6; i++) bands += R(40, 172 + i * 11, 130, 12, 0, cols[i], 0);
      return {
        sleeve: { c: "#fffaf0", len: 14 },
        sock: "#fff",
        shoe: "#4dabf7",
        bottom: P(sk, "#fff", 3) + clip(sk, bands) + P(sk, "none", 3),
        top:
          P(T, "#fffaf0", 3) +
          L("M80 178 Q100 150 120 178", "#ff6b6b", 4) + L("M85 178 Q100 156 115 178", "#ffa94d", 4) + L("M90 178 Q100 162 110 178", "#ffe066", 4) + L("M95 178 Q100 168 105 178", "#4dabf7", 4) +
          collarRound("#ffd9e4")
      };
    },
    red: function () {
      var c = "#e8454f";
      return {
        sleeve: { c: c, len: 28, cuff: "#fff" },
        sock: "#fff",
        shoe: "#6b3f2a",
        bottom: skirt(180, 224, 24, 38, c) + pleats(180, 224, 24, 38, 5, "#a82a35", 0.35),
        top:
          P(T, c, 3) + L("M100 146 L100 196", "#a82a35", 2.2, 0.6) +
          P("M84 142 Q100 156 116 142 L110 138 L100 150 L90 138 Z", "#fff", 2.5) +
          C(90, 164, 3, "#ffd23f", 1.8) + C(110, 164, 3, "#ffd23f", 1.8) + C(90, 180, 3, "#ffd23f", 1.8) + C(110, 180, 3, "#ffd23f", 1.8) +
          R(72, 190, 56, 8, 3, "#7a1f27", 2.4)
      };
    },
    hoodie: function () {
      var c = "#6fd9b1";
      var dk = darken(c, 0.22);
      return {
        sleeve: { c: c, len: 28, cuff: dk },
        legC: "#6f8fb5",
        legCuff: "#51709a",
        shoe: "#fff",
        top: P(T2, c, 3) + P("M82 186 L118 186 L122 204 L78 204 Z", dk, 2.4) + L("M80 192 L120 192", lighten(c, 0.3), 2, 0.4) + R(70, 204, 60, 8, 4, dk, 2.4),
        over: P("M68 148 Q100 172 132 148 C136 134 122 128 100 128 C78 128 64 134 68 148 Z", dk, 3) + L("M92 150 L90 176", "#fff", 3) + L("M108 150 L110 176", "#fff", 3) + C(90, 177, 2.4, "#fff", 1.4) + C(110, 177, 2.4, "#fff", 1.4)
      };
    },
    star: function () {
      var c = "#3b3a7a";
      return {
        sleeve: { c: c, len: 12 },
        sock: "#ffe08a",
        shoe: "#ffc93c",
        bottom: skirt(176, 230, 26, 50, c) + pleats(176, 230, 26, 50, 6, "#24235a", 0.4) + ST(72, 208, 5, 2.2, "#ffd23f", 1.2) + ST(94, 220, 4, 2, "#fff6b0", 1.2) + ST(122, 206, 5, 2.2, "#ffd23f", 1.2) + ST(136, 222, 3.5, 1.7, "#fff6b0", 1.2),
        top: P(T, c, 3) + ST(100, 166, 14, 6, "#ffd23f", 2.4) + sparkle(80, 156, 4, "#fff") + sparkle(121, 182, 4, "#fff") + R(72, 186, 56, 8, 3, "#ffd23f", 2.4),
        over: ""
      };
    },
    cat: function () {
      var c = "#ffa24d";
      return {
        sleeve: { c: c, len: 28, cuff: "#fff1d6" },
        legC: "#ffd9a8",
        legCuff: "#ffb877",
        shoe: "#ff7b54",
        back: L("M120 196 C164 204 176 164 154 146", "#3d2c29", 14) + L("M120 196 C164 204 176 164 154 146", "#ffa24d", 9) + L("M158 150 C166 158 164 170 160 176", "#fff1d6", 7),
        top:
          P(T2, c, 3) + L("M72 200 L128 200", darken(c, 0.15), 2.2, 0.4) +
          P("M82 160 L84 148 L94 156 Z", c, 2.2) + P("M118 160 L116 148 L106 156 Z", c, 2.2) +
          E(100, 170, 17, 14, "#fff1d6", 2.4) + P("M86 162 L88 150 L97 157Z", "#fff1d6", 2) + P("M114 162 L112 150 L103 157Z", "#fff1d6", 2) +
          C(94, 168, 2.2, OL, 0) + C(106, 168, 2.2, OL, 0) + P("M98 173 L102 173 L100 176 Z", "#ff8fa3", 1) + L("M100 176 Q97 180 93 178", OL, 1.4) + L("M100 176 Q103 180 107 178", OL, 1.4) + L("M80 172 L90 173", OL, 1.2) + L("M120 172 L110 173", OL, 1.2)
      };
    },
    lemon: function () {
      var c = "#ffe14d";
      return {
        sleeve: { c: c, len: 0, puff: true },
        sock: "#fff",
        shoe: "#7bcf5b",
        bottom: skirt(176, 230, 26, 52, c) + pleats(176, 230, 26, 52, 7, "#d9b400", 0.25) + lemonIcon(72, 208, 7) + lemonIcon(100, 218, 7) + lemonIcon(128, 208, 7) + lemonIcon(86, 192, 5) + lemonIcon(116, 192, 5),
        top: P(T, c, 3) + lemonIcon(100, 168, 10) + R(74, 180, 52, 8, 3, "#7bcf5b", 2.4),
        over: P("M82 144 Q74 134 66 140 Q76 150 88 148 Z", "#5ec44a", 2.4) + P("M118 144 Q126 134 134 140 Q124 150 112 148 Z", "#5ec44a", 2.4) + P("M88 148 Q100 162 112 148 Q100 142 88 148 Z", "#7bcf5b", 2.4)
      };
    },
    hanbok: function () {
      var pink = "#ff8fa8";
      var blue = "#4aa8d8";
      var sk = "M72 164 L128 164 C150 190 160 214 166 232 Q100 248 34 232 C40 214 50 190 72 164 Z";
      return {
        sleeve: { c: pink, len: 24, wide: true, cuff: "#fff3b0" },
        shoe: "#fff",
        sock: "#fff",
        bottom:
          P(sk, blue, 3) + clip(sk, pleats(164, 240, 28, 66, 10, "#2f86b5", 0.5) + R(20, 222, 160, 6, 0, "#ffd23f", 0, 'opacity=".9"') + L("M20 230 Q100 246 180 230", "#fff3b0", 2.5, 0.8)),
        top:
          P("M76 144 Q100 136 124 144 L127 174 Q100 182 73 174 Z", pink, 3) +
          L("M80 160 Q100 168 120 160", lighten(pink, 0.4), 2.5, 0.6) +
          P("M86 141 L100 172 L114 141 L108 139 L100 158 L92 139 Z", "#fff", 2.4) + R(73, 172, 54, 7, 3, "#ffd23f", 2.2),
        over: P("M100 164 C86 150 78 164 91 168 Z", "#e8454f", 2.4) + P("M100 164 C114 150 122 164 109 168 Z", "#e8454f", 2.4) + C(100, 165, 3, "#c43540", 1.6) + P("M97 168 L91 208 L98 204 L101 212 L102 168 Z", "#e8454f", 2.2) + P("M103 168 L107 206 L112 200 L110 168 Z", "#c43540", 2.2)
      };
    },
    bear: function () {
      var c = "#b07a4f";
      return {
        sleeve: { c: c, len: 30, cuff: "#8a5a38" },
        hand: { c: c, deco: "paw" },
        legC: c,
        legCuff: "#8a5a38",
        shoe: "#8a5a38",
        shoeDeco: "paw",
        back: C(100, 204, 9, c, 3),
        top: P(T2, c, 3) + E(100, 176, 18, 20, "#f3d9b5", 2.4) + L("M100 146 L100 156", "#8a5a38", 2.4) + C(100, 158, 2.4, "#ffd23f", 1.4) + L("M72 204 L128 204", "#8a5a38", 2, 0.4),
        over: P("M66 148 Q100 172 134 148 C138 132 122 126 100 126 C78 126 62 132 66 148 Z", "#8a5a38", 3),
        gear: C(62, 54, 15, c, 3) + C(62, 54, 8, "#f6c3b0", 0) + C(138, 54, 15, c, 3) + C(138, 54, 8, "#f6c3b0", 0)
      };
    },
    astro: function () {
      var w = "#f2f4f8";
      var g = "#aab4c8";
      return {
        sleeve: { c: w, len: 30, cuff: g },
        hand: { c: g, deco: "glove" },
        legC: w,
        legCuff: g,
        shoe: "#6f7a94",
        top:
          P(T2, w, 3) + R(88, 156, 24, 22, 4, "#dfe5f0", 2.2) + C(94, 163, 2.8, "#e8454f", 1.2) + C(106, 163, 2.8, "#ffd23f", 1.2) + C(94, 172, 2.8, "#4db8ff", 1.2) + C(106, 172, 2.8, "#3ecf8e", 1.2) +
          C(80, 158, 8, "#4db8ff", 2.4) + ST(80, 158, 5, 2.2, "#fff6b0", 1) +
          L("M72 190 L128 190", "#ff8a5b", 5) + L("M72 198 L128 198", "#ff8a5b", 3) + L("M70 206 L130 206", g, 3, 0.6),
        over: E(100, 146, 24, 7, g, 2.6),
        gear: '<circle cx="100" cy="92" r="64" fill="#bfe6ff" fill-opacity=".16" stroke="#8fd0ff" stroke-width="4.5"/>' + L("M54 70 C60 52 76 40 94 36", "#fff", 6, 0.55) + C(60, 112, 3, "#fff", 0, 'opacity=".5"')
      };
    },
    sailor: function () {
      var navy = "#2d4a8a";
      return {
        sleeve: { c: "#fffdf6", len: 12, cuff: navy },
        sock: "#fff",
        shoe: "#6b3f2a",
        bottom: skirt(178, 226, 26, 46, navy) + pleats(178, 226, 26, 46, 7, "#1d3266", 0.45),
        top:
          P(T, "#fffdf6", 3) +
          P("M74 146 Q100 132 126 146 L121 168 L100 150 L79 168 Z", navy, 2.8) +
          L("M80 158 L100 143", "#fff", 1.8, 0.9) + L("M120 158 L100 143", "#fff", 1.8, 0.9) + L("M84 164 L100 150", "#fff", 1.8, 0.9) + L("M116 164 L100 150", "#fff", 1.8, 0.9),
        over: P("M100 156 L88 150 L89 164 Z", "#e8454f", 2.4) + P("M100 156 L112 150 L111 164 Z", "#e8454f", 2.4) + C(100, 157, 3, "#c43540", 1.8) + P("M97 160 L94 176 L100 172 L106 176 L103 160Z", "#e8454f", 2)
      };
    },
    berry: function () {
      var c = "#ffc0cf";
      return {
        sleeve: { c: c, len: 0, puff: true },
        sock: "#fff",
        shoe: "#e63950",
        bottom: skirt(176, 230, 26, 52, c) + pleats(176, 230, 26, 52, 7, "#f08aa3", 0.3) + berryIcon(70, 208, 6) + berryIcon(98, 218, 6) + berryIcon(128, 208, 6) + berryIcon(84, 190, 5) + berryIcon(116, 192, 5),
        top: P(T, c, 3) + berryIcon(100, 168, 9) + R(74, 180, 52, 8, 3, "#e63950", 2.4),
        over: P("M80 144 Q84 152 90 147 Q94 154 100 148 Q106 154 110 147 Q116 152 120 144 Q100 134 80 144 Z", "#fff", 2.4)
      };
    },
    baker: function () {
      var c = "#f7c6a0";
      return {
        sleeve: { c: c, len: 12, cuff: "#fff" },
        legC: "#8d6b5b",
        legCuff: "#6f5144",
        shoe: "#6b3f2a",
        bottom: skirt(180, 226, 26, 44, c),
        top: P(T, c, 3) + collarRound("#fffaf0"),
        front:
          P("M84 150 L116 150 L119 178 L126 230 Q100 240 74 230 L81 178 Z", "#fffaf0", 3) +
          P("M84 150 L82 140 L88 140 L92 150Z", "#fffaf0", 2.2) + P("M116 150 L118 140 L112 140 L108 150Z", "#fffaf0", 2.2) +
          R(88, 196, 24, 16, 4, "#fff1dc", 2.4) + L("M90 204 L110 204", "#e8cfa8", 1.6) + dots([[92, 188], [108, 214]], 1.2, "#e8cfa8") +
          L("M76 226 Q100 236 124 226", "#ffb3c6", 2.5),
        over: bow(100, 180, 7, "#ff7aa8")
      };
    },
    raincoat: function () {
      var c = "#ffd23f";
      var dk = darken(c, 0.2);
      return {
        sleeve: { c: c, len: 30, cuff: dk },
        boot: "#e8545f",
        top:
          P(T2, c, 3) + L("M100 146 L100 214", dk, 2.4, 0.7) + L("M84 152 Q100 160 116 152", "#fff", 3, 0.5) +
          E(92, 168, 3.6, 2.2, "#8d5a3a", 1.4) + E(92, 184, 3.6, 2.2, "#8d5a3a", 1.4) + E(108, 168, 3.6, 2.2, "#8d5a3a", 1.4) + E(108, 184, 3.6, 2.2, "#8d5a3a", 1.4) +
          R(80, 192, 14, 10, 3, dk, 2.2) + R(106, 192, 14, 10, 3, dk, 2.2),
        over: P("M64 150 Q100 176 136 150 C140 130 122 124 100 124 C78 124 60 130 64 150 Z", c, 3) + L("M82 152 L80 178", "#fff", 3) + L("M118 152 L120 178", "#fff", 3) + L("M70 140 Q78 130 92 128", "#fff", 4, 0.45)
      };
    },
    princess: function () {
      var c = "#c9a7ff";
      return {
        sleeve: { c: "#f5ecff", len: 0, puff: true },
        shoe: "#ffc93c",
        bottom:
          skirt(176, 236, 24, 66, "#d6b8ff") + pleats(176, 236, 24, 66, 8, "#a888e8", 0.35) +
          skirt(176, 226, 24, 52, "#e7d4ff") + L("M48 222 Q70 234 100 224 Q130 234 152 222", "#c9a7ff", 3, 0.9) +
          skirt(176, 214, 24, 38, "#f5ecff") + L("M62 210 Q80 222 100 212 Q120 222 138 210", "#d6b8ff", 3, 0.9) +
          ST(74, 200, 5, 2.2, "#ffd23f", 1.2) + ST(124, 202, 5, 2.2, "#ffd23f", 1.2) + ST(100, 226, 4.5, 2, "#ffd23f", 1.2) + sparkle(56, 224, 6, "#fff") + sparkle(146, 224, 6, "#fff"),
        top: P(T, c, 3) + L("M80 154 Q100 164 120 154", "#ffd23f", 3) + P("M84 142 Q100 158 116 142 Q108 138 100 138 Q92 138 84 142Z", "#f5ecff", 2.4) + R(72, 180, 56, 9, 3, "#ffd23f", 2.4) + P(heartPath(100, 184.5, 5), "#ff6b9d", 1.6) + sparkle(88, 168, 4, "#fff") + sparkle(114, 170, 4, "#fff"),
        over: ""
      };
    },
    mermaid: function () {
      var aqua = "#6fd6cf";
      var sea = "#9fe8dc";
      var gid = nid();
      addDef('<linearGradient id="' + gid + '" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#a8f0e4"/><stop offset=".5" stop-color="' + aqua + '"/><stop offset="1" stop-color="#7fb8f0"/></linearGradient>');
      var gown = "M74 176 L126 176 C132 196 124 212 114 224 C128 230 146 236 152 246 Q126 240 100 236 Q74 240 48 246 C54 236 72 230 86 224 C76 212 68 196 74 176 Z";
      var scales = "";
      for (var r = 0; r < 6; r++) {
        for (var k = 0; k < 7; k++) {
          var x = 66 + k * 10 + (r % 2 ? 5 : 0);
          var y = 186 + r * 8;
          scales += L("M" + x + " " + y + " Q" + (x + 5) + " " + (y + 6) + " " + (x + 10) + " " + y, "#3fa9a2", 1.4, 0.45);
        }
      }
      var shell = function (x) {
        return P("M" + (x - 10) + " 166 Q" + (x - 10) + " 150 " + x + " 148 Q" + (x + 10) + " 150 " + (x + 10) + " 166 Q" + x + " 170 " + (x - 10) + " 166 Z", "#ffc9d9", 2.4) +
          L("M" + x + " 150 L" + x + " 167 M" + (x - 5) + " 151 L" + (x - 6) + " 167 M" + (x + 5) + " 151 L" + (x + 6) + " 167", "#f08aa8", 1.3, 0.8) +
          L("M" + (x - 6) + " 153 Q" + (x - 3) + " 150 " + x + " 150", "#fff", 1.8, 0.8);
      };
      return {
        sleeve: { c: sea, len: 0, puff: true },
        sock: "#d6fbf4",
        shoe: "#4fb9c6",
        bottom:
          P(gown, "url(#" + gid + ")", 3) + clip(gown, scales + L("M84 182 C80 200 86 214 92 222", "#fff", 3, 0.5) + sparkle(110, 200, 4, "#fff") + sparkle(88, 214, 3, "#fff") + sparkle(120, 230, 3.5, "#fff")) +
          L("M60 240 Q72 234 84 236 M140 240 Q128 234 116 236", "#3fa9a2", 2, 0.6) + P(gown, "none", 3),
        top:
          P(T, sea, 3) + clip(T, L("M70 152 Q100 144 130 152", "#fff", 4, 0.35)) + shell(89) + shell(111) +
          R(72, 174, 56, 7, 3, "#ffc9d9", 2.2),
        over:
          dots([[86, 142], [92, 146], [100, 147.5], [108, 146], [114, 142]], 2.3, "#fffaf2") + dots([[85.4, 141.4], [99.4, 146.8], [113.4, 141.4]], 0.8, "#c9f3ff") +
          sparkle(58, 170, 5, "#c9f3ff") + sparkle(144, 214, 5, "#fff6b0")
      };
    },
    fairy: function () {
      var sage = "#b6dcae";
      var blossom = "#ffc4d6";
      var petal = function (tx, bx, by, col) {
        return P("M" + (tx - 8) + " 178 Q" + (bx - 12) + " " + (by - 14) + " " + bx + " " + by + " Q" + (bx + 12) + " " + (by - 14) + " " + (tx + 8) + " 178 Z", col, 2.6) +
          L("M" + tx + " 182 Q" + f((tx + bx) / 2) + " " + f((178 + by) / 2) + " " + bx + " " + (by - 6), darken(col, 0.18), 1.4, 0.45);
      };
      var bottom = "";
      var backTips = [[80, 54, 226], [88, 74, 236], [100, 100, 240], [112, 126, 236], [120, 146, 226]];
      var frontTips = [[84, 66, 220], [94, 86, 228], [106, 114, 228], [116, 134, 220]];
      var i;
      for (i = 0; i < backTips.length; i++) bottom += petal(backTips[i][0], backTips[i][1], backTips[i][2], sage);
      for (i = 0; i < frontTips.length; i++) bottom += petal(frontTips[i][0], frontTips[i][1], frontTips[i][2], blossom);
      bottom += dots([[66, 212, "#ffd23f"], [92, 222, "#ffe98a"], [118, 214, "#ffd23f"], [136, 206, "#ffe98a"], [78, 196, "#ffd23f"]], 1.8, "#ffd23f") +
        sparkle(60, 228, 5, "#ffd23f") + sparkle(140, 230, 4.5, "#ffd23f") + sparkle(102, 206, 3.5, "#fff6b0");
      return {
        sleeve: { c: blossom, len: 0, puff: true },
        sock: "#fff",
        shoe: "#8fc884",
        bottom: bottom,
        top:
          P(T, "#d8eecf", 3) +
          P("M82 144 Q88 156 94 146 Q100 158 106 146 Q112 156 118 144 Q100 136 82 144 Z", sage, 2.4) +
          L("M86 166 Q100 174 114 166", sage, 3, 0.7) + R(72, 176, 56, 7, 3, "#ffd23f", 2.2) + flower(100, 179.5, 4, blossom, "#ffd23f"),
        over: sparkle(84, 164, 3.5, "#ffd23f") + sparkle(118, 160, 3, "#ffd23f") + sparkle(52, 176, 5, "#ffe98a") + sparkle(150, 188, 5, "#ffd23f")
      };
    },
    unicorn: function () {
      var lav = "#d9c4ff";
      var dk = "#b79cf0";
      var rb = ["#ff9aa8", "#ffc98a", "#fff09a", "#a8ecb4", "#9fd4ff", "#c9b0ff"];
      var patch = "M84 162 Q100 154 116 162 Q120 184 100 190 Q80 184 84 162 Z";
      var bands = "";
      for (var i = 0; i < 6; i++) bands += R(70, 154 + i * 6.4, 60, 6.6, 0, rb[i], 0);
      var tail = "";
      var tc = ["#ffb3c6", "#fff09a", "#a8ecb4", "#9fd4ff", "#c9b0ff"];
      for (var j = 0; j < 5; j++) tail += C(140 + j * 5, 200 - j * 7 + (j % 2 ? 3 : 0), 8 - j * 0.6, tc[j], 2.4);
      return {
        sleeve: { c: lav, len: 28, cuff: dk },
        sock: "#fff",
        shoe: "#c9a7ff",
        back: tail + sparkle(170, 166, 4, "#fff6b0"),
        bottom: skirt(184, 226, 28, 44, lav) + pleats(184, 226, 28, 44, 6, dk, 0.35) + L("M58 222 Q100 236 142 222", "#fff", 3, 0.7),
        top: P(T2, lav, 3) + P(patch, "#fff", 2.4) + clip(patch, bands) + P(patch, "none", 2.4) + R(70, 202, 60, 8, 4, dk, 2.4) + sparkle(78, 196, 3, "#fff"),
        over:
          P("M66 148 Q100 172 134 148 C138 132 122 126 100 126 C78 126 62 132 66 148 Z", dk, 3) +
          L("M92 150 L90 172", "#fff", 3) + L("M108 150 L110 172", "#fff", 3) + P(heartPath(90, 174, 2.6), "#ff9aa8", 1.2) + P(heartPath(110, 174, 2.6), "#9fd4ff", 1.2),
        gear:
          P("M56 60 L54 30 L76 46 Z", lav, 3) + P("M60 54 L59 37 L71 46 Z", "#ffc4dc", 0) +
          P("M144 60 L146 30 L124 46 Z", lav, 3) + P("M140 54 L141 37 L129 46 Z", "#ffc4dc", 0) +
          P("M90 46 L100 6 L110 46 Q100 50 90 46 Z", "#ffe07a", 3) +
          L("M93 38 L106 32 M95 28 L104 24 M97 18 L102 15", "#f0b23a", 2) + L("M96 40 L100 14", "#fff", 1.6, 0.6) +
          C(84, 46, 5, "#ffb3c6", 2) + C(116, 46, 5, "#9fd4ff", 2) + sparkle(122, 14, 4, "#fff6b0")
      };
    },
    ballet: function () {
      var c = "#ffc2d4";
      var dk = "#f08aa8";
      var tutu = function (w, yb, col, n) {
        var s = "M" + (100 - 26) + " 178 L" + (100 + 26) + " 178 L" + (100 + w) + " " + yb;
        var dx = (2 * w) / n;
        for (var i = 0; i < n; i++) {
          var x = 100 + w - i * dx;
          s += " Q" + f(x - dx / 2) + " " + (yb + 9) + " " + f(x - dx) + " " + yb;
        }
        return P(s + " Z", col, 2.6);
      };
      return {
        sleeve: { c: c, len: 0 },
        legC: "#ffe3ec",
        legCuff: "#ffe3ec",
        shoe: "#ffa8c2",
        shoeDeco: "ballet",
        bottom:
          tutu(62, 200, "#ffe3ec", 9) + tutu(54, 196, "#ffd2df", 8) + tutu(44, 192, c, 7) +
          L("M56 198 Q80 190 100 194 Q120 190 144 198", "#fff", 2.2, 0.6) + dots([[62, 202], [84, 200], [116, 200], [138, 202], [100, 198]], 1.4, "#fff", 0.9) +
          sparkle(52, 192, 4, "#fff") + sparkle(148, 192, 4, "#fff"),
        top:
          P(T, c, 3) + P("M82 145 Q91 140 100 148 Q109 140 118 145 Q100 138 82 145 Z", "#fff0f5", 2.2) +
          L("M88 160 Q100 168 112 160", "#fff", 2.4, 0.5) + R(73, 176, 54, 6, 3, dk, 2.2),
        over: bow(100, 178, 6.5, "#ff8fb1") + bow(80, 145, 3.6, "#ff8fb1") + bow(120, 145, 3.6, "#ff8fb1") + L("M96 182 Q92 192 90 198 M104 182 Q108 192 110 198", "#ff8fb1", 2.2)
      };
    },
    picnic: function () {
      var base = "#fff6f2";
      var stripe = "#ff7f93";
      var straw = "#e8c47a";
      var gingham = function (y0, y1) {
        var s = "";
        for (var x = 34; x < 170; x += 10) s += R(x, y0, 5, y1 - y0, 0, stripe, 0, 'opacity=".38"');
        for (var y = y0; y < y1; y += 10) s += R(30, y, 140, 5, 0, stripe, 0, 'opacity=".38"');
        return s;
      };
      var sk = "M74 178 L126 178 C138 196 146 214 150 228 Q100 242 50 228 C54 214 62 196 74 178 Z";
      var weave = "";
      for (var i = 0; i < 9; i++) weave += L("M" + (84 + i * 4) + " " + (142 + (i < 5 ? i : 8 - i) * 1.8) + " l2 6", "#c49a4a", 1.2, 0.7);
      return {
        sleeve: { c: base, len: 0 },
        sock: "#fff",
        shoe: "#e8454f",
        bottom:
          P(sk, base, 3) + clip(sk, gingham(176, 246)) + P(sk, "none", 3) +
          L("M50 228 Q100 242 150 228", straw, 4.5) + L("M50 228 Q100 242 150 228", "#fff3cf", 1.4, 0.8) +
          berryIcon(70, 210, 5.5) + berryIcon(130, 212, 5.5),
        top:
          P(T, base, 3) + clip(T, gingham(136, 200)) + P(T, "none", 3) +
          R(72, 176, 56, 7, 3, straw, 2.2) + L("M76 179.5 L124 179.5", "#c49a4a", 1.2, 0.6),
        over:
          P("M80 144 Q100 166 120 144 L116 140 Q100 156 84 140 Z", straw, 2.4) + weave +
          berryIcon(112, 160, 5) + bow(100, 179.5, 5, "#e8454f")
      };
    },
    bunnypj: function () {
      var cream = "#fff4ec";
      var pink = "#ffc4d4";
      return {
        sleeve: { c: cream, len: 30, cuff: pink },
        legC: cream,
        legCuff: pink,
        shoe: pink,
        back: C(136, 202, 10, "#fff", 3) + L("M130 198 Q136 194 142 198", pink, 2, 0.8),
        top:
          P(T2, cream, 3) + P(heartPath(100, 176, 10), pink, 2.4) + L("M94 172 Q98 168 102 170", "#fff", 2, 0.6) +
          C(100, 152, 2.4, pink, 1.4) + C(100, 196, 2.4, pink, 1.4) + dots([[80, 160], [120, 190], [118, 158], [82, 194]], 1.6, pink) +
          L("M72 204 L128 204", pink, 2.4, 0.6),
        over: P("M66 148 Q100 172 134 148 C138 132 122 126 100 126 C78 126 62 132 66 148 Z", pink, 3) + L("M78 142 Q100 154 122 142", "#fff", 2.4, 0.5),
        gear:
          /* floppy ears: one perks up, one flops down over the side */
          '<g transform="rotate(-24 70 50)">' + P("M62 52 C52 30 56 8 68 6 C80 6 82 30 76 52 Z", cream, 3) + P("M66 46 C60 30 62 14 68 13 C74 14 75 30 72 46 Z", pink, 0) + "</g>" +
          '<g transform="rotate(118 132 46)">' + P("M124 48 C114 26 118 4 130 2 C142 2 144 26 138 48 Z", cream, 3) + P("M128 42 C122 26 124 10 130 9 C136 10 137 26 134 42 Z", pink, 0) + "</g>" +
          C(78, 40, 3, "#fff", 0, 'opacity=".7"')
      };
    }
  };
  /* boys' outfits: trousers or shorts, never a skirt */
  Object.assign(OUTFITS, {
    suit: function () {
      var nv = "#33415f";
      return {
        sleeve: { c: nv, len: 28, cuff: "#fff" },
        legC: nv,
        legCuff: "#232e47",
        shoe: "#2d2320",
        top:
          P(T, "#fff", 3) +
          P("M76 144 Q86 141 94 146 L100 196 L72 198 Z", nv, 2.8) + P("M124 144 Q114 141 106 146 L100 196 L128 198 Z", nv, 2.8) +
          P("M84 143 L98 168 L90 146 Z", lighten(nv, 0.25), 2) + P("M116 143 L102 168 L110 146 Z", lighten(nv, 0.25), 2) +
          C(90, 186, 2.2, "#ffd23f", 1.4) + C(110, 186, 2.2, "#ffd23f", 1.4) + R(78, 160, 9, 7, 2, "#fff", 1.6),
        over: P("M97 152 L103 152 L105 158 L100 164 L95 158 Z", "#e8454f", 2.2) + P("M98 164 L102 164 L105 192 L100 198 L95 192 Z", "#e8454f", 2.2)
      };
    },
    soccer: function () {
      var red = "#e8454f";
      var shorts = "M74 190 L126 190 L132 220 L103 222 L100 207 L97 222 L68 220 Z";
      return {
        sleeve: { c: red, len: 14, cuff: "#fff" },
        sock: "#e8454f",
        shoe: "#2d2320",
        bottom: P(shorts, "#fff", 3) + L("M70 214 L98 215 M102 215 L130 214", red, 2.2),
        top:
          P(T, red, 3) + clip(T, R(86, 136, 8, 70, 0, "#fff", 0, 'opacity=".9"') + R(106, 136, 8, 70, 0, "#fff", 0, 'opacity=".9"')) +
          P("M84 142 Q100 158 116 142 L110 138 Q100 144 90 138 Z", "#fff", 2.4) +
          C(100, 178, 8, "#fff", 2.2) + P("M100 172 L105 176 L103 182 L97 182 L95 176 Z", "#3d2c29", 1.2),
        over: ""
      };
    },
    navy: function () {
      var navy = "#2d4a8a";
      return {
        sleeve: { c: "#fffdf6", len: 14, cuff: navy },
        legC: navy,
        legCuff: "#1d3266",
        shoe: "#fff",
        top:
          P(T, "#fffdf6", 3) +
          P("M74 146 Q100 132 126 146 L121 168 L100 150 L79 168 Z", navy, 2.8) +
          L("M80 158 L100 143", "#fff", 1.8, 0.9) + L("M120 158 L100 143", "#fff", 1.8, 0.9) + L("M84 164 L100 150", "#fff", 1.8, 0.9) + L("M116 164 L100 150", "#fff", 1.8, 0.9) +
          R(72, 188, 56, 8, 3, navy, 2.4) + C(100, 192, 3, "#ffd23f", 1.6),
        over: P("M100 156 L88 150 L89 164 Z", "#ffd23f", 2.4) + P("M100 156 L112 150 L111 164 Z", "#ffd23f", 2.4) + C(100, 157, 3, "#e0a800", 1.8)
      };
    },
    dino: function () {
      var g = "#6fc46a";
      var dk = darken(g, 0.22);
      var spike = function (x, y) {
        return P("M" + (x - 7) + " " + y + " L" + x + " " + (y - 15) + " L" + (x + 7) + " " + y + " Z", "#ffb347", 2.4);
      };
      return {
        sleeve: { c: g, len: 28, cuff: dk },
        legC: "#59a85a",
        legCuff: "#3f7f40",
        shoe: "#ffd23f",
        back:
          spike(150, 160) + spike(158, 178) + spike(160, 198) + L("M126 206 C160 214 176 190 168 168", g, 12) + L("M126 206 C160 214 176 190 168 168", "#3d2c29", 1.4, 0.35),
        top: P(T2, g, 3) + E(100, 186, 17, 21, "#d5f2b5", 2.4) + L("M86 176 L114 176 M86 186 L114 186 M88 196 L112 196", "#a9d98a", 1.8, 0.8) + R(70, 204, 60, 8, 4, dk, 2.4),
        over: P("M66 148 Q100 172 134 148 C138 132 122 126 100 126 C78 126 62 132 66 148 Z", dk, 3) + L("M92 150 L90 172", "#fff", 3) + L("M108 150 L110 172", "#fff", 3),
        gear: spike(76, 54) + spike(100, 44) + spike(124, 54) + C(84, 60, 2.2, "#fff", 0, 'opacity=".5"') + C(116, 60, 2.2, "#fff", 0, 'opacity=".5"')
      };
    },
    moonpj: function () {
      var nv = "#3b3f86";
      return {
        sleeve: { c: nv, len: 30, cuff: "#ffe066" },
        legC: "#4d52a8",
        legCuff: "#ffe066",
        shoe: "#ffe066",
        top:
          P(T2, nv, 3) + C(100, 172, 12, "#ffe066", 2.2) + C(106, 167, 10, nv, 0) + ST(84, 160, 5, 2.2, "#fff6b0", 1.2) + ST(118, 188, 5, 2.2, "#fff6b0", 1.2) +
          ST(116, 158, 3.5, 1.6, "#fff6b0", 1) + sparkle(84, 192, 4, "#fff") + R(70, 204, 60, 8, 4, "#ffe066", 2.4) + collarRound("#ffe066"),
        over: ""
      };
    },
    hero: function () {
      var bl = "#2f6fd6";
      return {
        sleeve: { c: bl, len: 28, cuff: "#ffd23f" },
        legC: bl,
        legCuff: "#e8454f",
        shoe: "#e8454f",
        back: P("M72 142 L128 142 L150 238 Q100 252 50 238 Z", "#e8454f", 3) + L("M100 150 L100 240", "#b72d37", 2, 0.4),
        top:
          P(T, bl, 3) + ST(100, 170, 13, 5.5, "#ffd23f", 2.4) + R(72, 188, 56, 9, 3, "#ffd23f", 2.4) + C(100, 192.5, 3.2, "#e8454f", 1.6),
        over: L("M78 146 Q100 156 122 146", "#e8454f", 5) + C(79, 146, 3, "#ffd23f", 1.6) + C(121, 146, 3, "#ffd23f", 1.6),
        gear: L("M50 74 Q100 54 150 74", "#e8454f", 8) + ST(100, 62, 8, 3.6, "#ffd23f", 2)
      };
    },
    pirate: function () {
      var nv = "#2f3b63";
      return {
        sleeve: { c: "#fffaf0", len: 28, cuff: "#2d2a35" },
        legC: "#2d2a35",
        legCuff: "#1a1822",
        boot: "#5a3b26",
        top:
          P(T2, "#fffaf0", 3) + clip(T2, L("M60 156 L140 156", nv, 5) + L("M60 170 L140 170", nv, 5) + L("M60 184 L140 184", nv, 5) + L("M60 198 L140 198", nv, 5)) + collarRound("#fffaf0"),
        over: R(70, 196, 60, 10, 3, "#e8454f", 2.6) + P("M112 204 L108 222 L114 218 L120 224 L118 204 Z", "#e8454f", 2.2) + R(95, 196, 10, 10, 2, "#ffd23f", 1.8),
        gear:
          P("M52 80 Q100 48 148 80 L146 90 Q100 62 54 90 Z", "#e8454f", 3) + dots([[72, 70], [92, 62], [112, 62], [130, 70]], 2, "#fff", 0.9) +
          P("M142 82 L162 74 L158 92 Z", "#e8454f", 2.6) + P("M142 84 L160 96 L148 98 Z", "#c43540", 2.4)
      };
    },
    cook: function () {
      var hat =
        P("M64 54 C42 50 40 22 66 20 C70 4 98 2 104 14 C120 2 148 8 142 24 C164 28 156 54 136 54 Z", "#fffdf8", 3) +
        R(62, 50, 76, 15, 4, "#fffdf8", 3) + L("M74 52 L74 62", "#e8dcc8", 2) + L("M100 52 L100 62", "#e8dcc8", 2) + L("M126 52 L126 62", "#e8dcc8", 2);
      return {
        sleeve: { c: "#fffdf8", len: 28, cuff: "#e8dcc8" },
        legC: "#5b6b8a",
        legCuff: "#43506b",
        shoe: "#2d2320",
        top:
          P(T2, "#fffdf8", 3) + L("M100 148 L100 210", "#e8dcc8", 2.2) + C(90, 170, 2.6, "#c9b99a", 1.4) + C(90, 186, 2.6, "#c9b99a", 1.4) + C(110, 170, 2.6, "#c9b99a", 1.4) + C(110, 186, 2.6, "#c9b99a", 1.4) +
          P("M72 160 L84 160 L84 168 L72 168 Z", "#e8dcc8", 1.6),
        over: P("M84 143 Q100 158 116 143 L112 139 Q100 148 88 139 Z", "#e8454f", 2.4),
        gear: hat
      };
    },
    boyhanbok: function () {
      var top = "#8fc4ff";
      var pant = "#f4efe2";
      var vest = "#2d4a8a";
      return {
        sleeve: { c: top, len: 24, wide: true, cuff: "#fff" },
        sock: "#fff",
        shoe: "#fff",
        bottom: P("M72 178 L128 178 C138 196 144 218 148 236 L112 240 L100 212 L88 240 L52 236 C56 218 62 196 72 178 Z", pant, 3) + L("M54 232 L90 236 M110 236 L146 232", "#4a7bd6", 4),
        top:
          P("M76 144 Q100 136 124 144 L128 184 Q100 192 72 184 Z", top, 3) +
          P("M86 141 L100 172 L114 141 L108 139 L100 158 L92 139 Z", "#fff", 2.4) + R(73, 178, 54, 7, 3, "#e8454f", 2.2),
        over:
          P("M80 146 L96 150 L96 190 L76 188 Z", vest, 2.6) + P("M120 146 L104 150 L104 190 L124 188 Z", vest, 2.6) +
          dots([[86, 166], [114, 166], [86, 178], [114, 178]], 1.8, "#ffd23f", 0.95) + P("M100 166 L96 200 L100 196 L104 202 Z", "#e8454f", 2)
      };
    }
  });
  /* swimming clothes and Santa suits */
  var SANTA_RED = "#e8454f";
  function santaHat() {
    return (
      P("M58 66 Q58 26 100 20 Q134 18 150 46 Q157 57 151 66 Z", SANTA_RED, 3) + L("M72 40 Q84 28 100 26", "#fff", 3, 0.35) +
      R(54, 60, 92, 18, 9, "#fffdf8", 3) + dots([[70, 69], [86, 70], [102, 69], [118, 70], [134, 69]], 1.2, "#e8dcc8") + C(154, 66, 9, "#fffdf8", 3)
    );
  }
  Object.assign(OUTFITS, {
    swimsuit: function () {
      var aq = "#3fc1d9";
      return {
        sleeve: { c: aq, len: 0 },
        shoe: "#ffd23f",
        bottom: skirt(182, 208, 24, 34, "#7ee0ef") + L("M66 204 Q76 212 86 204 T106 204 T126 204 T134 206", "#fff", 2.4, 0.9),
        top:
          P(T, aq, 3) + clip(T, L("M70 164 Q80 156 90 164 T110 164 T130 164", "#fff", 3, 0.85) + L("M70 176 Q80 168 90 176 T110 176 T130 176", "#fff", 3, 0.55)) +
          L("M84 143 L88 158 M116 143 L112 158", "#fff", 3.2) + R(72, 188, 56, 6, 3, "#ffd23f", 2.2),
        over: flower(116, 190, 5, "#ff9ec0", "#ffd23f") + sparkle(70, 172, 4, "#fff") + sparkle(132, 206, 4, "#fff")
      };
    },
    swimtrunks: function () {
      var bl = "#4db8ff";
      var shorts = "M74 190 L126 190 L132 220 L103 222 L100 207 L97 222 L68 220 Z";
      return {
        sleeve: { c: bl, len: 14, cuff: "#fff" },
        shoe: "#ffd23f",
        bottom:
          P(shorts, "#ff8a5b", 3) + clip(shorts, dots([[78, 205], [88, 214], [112, 214], [122, 205], [100, 200]], 3, "#fff", 0.85) + dots([[84, 198], [118, 198]], 2, "#ffd23f")) +
          R(74, 188, 52, 7, 3, "#fff", 2.2) + L("M92 191 L88 198 M108 191 L112 198", "#ff8a5b", 1.8),
        top:
          P(T, bl, 3) + clip(T, L("M70 164 Q80 156 90 164 T110 164 T130 164", "#fff", 3.2, 0.9) + L("M70 176 Q80 168 90 176 T110 176 T130 176", "#fff", 3.2, 0.55)) +
          collarRound("#fff"),
        over: ""
      };
    },
    santa: function () {
      return {
        sleeve: { c: SANTA_RED, len: 28, cuff: "#fffdf8" },
        legC: SANTA_RED,
        legCuff: "#fffdf8",
        boot: "#2d2320",
        top:
          P(T2, SANTA_RED, 3) + R(92, 146, 16, 62, 0, "#fffdf8", 2.4) + R(68, 204, 64, 11, 5, "#fffdf8", 2.6) +
          R(70, 184, 60, 11, 3, "#2d2a35", 2.4) + R(92, 182, 16, 15, 3, "#ffd23f", 2.2) + R(96, 186, 8, 7, 1.5, "#2d2a35", 1.4) +
          C(100, 160, 2.4, "#2d2a35", 0) + C(100, 172, 2.4, "#2d2a35", 0),
        over: P("M80 143 Q100 160 120 143 Q112 138 100 140 Q88 138 80 143Z", "#fffdf8", 2.6) + dots([[84, 144], [116, 144]], 1.4, "#e8dcc8"),
        gear: santaHat()
      };
    },
    santadress: function () {
      return {
        sleeve: { c: SANTA_RED, len: 14, cuff: "#fffdf8" },
        sock: "#fffdf8",
        shoe: "#2d2320",
        bottom: skirt(176, 228, 26, 52, SANTA_RED) + pleats(176, 228, 26, 52, 6, "#b72d37", 0.35) + L("M50 226 Q62 238 75 228 T100 230 T125 228 T150 226", "#fffdf8", 6) + L("M50 226 Q62 238 75 228 T100 230 T125 228 T150 226", "#e8dcc8", 1.2, 0.7),
        top: P(T, SANTA_RED, 3) + R(72, 178, 56, 9, 3, "#2d2a35", 2.4) + R(93, 176, 14, 13, 3, "#ffd23f", 2.2) + C(100, 160, 2.2, "#fffdf8", 0) + C(100, 168, 2.2, "#fffdf8", 0),
        over: P("M78 144 Q100 162 122 144 Q112 137 100 140 Q88 137 78 144Z", "#fffdf8", 2.6) + sparkle(62, 214, 4, "#fff") + sparkle(140, 218, 4, "#fff"),
        gear: santaHat()
      };
    }
  });
  var OUTFIT_KEYS = ["dress", "overalls", "sweater", "party", "rainbow", "red", "hoodie", "star", "cat", "lemon", "hanbok", "bear", "astro", "sailor", "berry", "baker", "raincoat", "princess", "mermaid", "fairy", "unicorn", "ballet", "picnic", "bunnypj", "suit", "soccer", "navy", "dino", "moonpj", "hero", "pirate", "cook", "boyhanbok", "swimsuit", "swimtrunks", "santa", "santadress"];

  function genericOutfit(color, gender, role) {
    var c = color && color.charAt && color.charAt(0) === "#" ? color : "#7fb8e8";
    var male = gender === "m" || gender === "male" || gender === "boy" || gender === "man";
    var o = {
      sleeve: { c: c, len: male ? 20 : 12, cuff: darken(c, 0.15) },
      shoe: "#6b3f2a",
      top: P(T2, c, 3) + collarRound(lighten(c, 0.5)) + L("M100 150 L100 206", darken(c, 0.2), 2, 0.4),
      over: ""
    };
    if (male) {
      o.legC = "#4a5a7a";
      o.legCuff = "#37455f";
    } else {
      o.bottom = skirt(186, 230, 28, 44, darken(c, 0.25)) + pleats(186, 230, 28, 44, 6, darken(c, 0.5), 0.35);
      o.sock = "#fff";
    }
    return o;
  }

  /* ---------- poses ---------- */
  var POSES = {
    stand: { aL: 10, aR: 10, leg: "stand" },
    sit: { aL: 22, aR: 22, leg: "sit", dy: 20, lap: true },
    /* sliding: legs out in front (to the left), arms up */
    slide: { aL: 130, aR: 130, leg: "slide", dy: 20, lap: true },
    lie: { aL: 14, aR: 14, leg: "stand", lie: true },
    sleep: { aL: 12, aR: 12, leg: "stand", lie: true, sleep: true },
    wave: { aL: 10, aR: 150, leg: "stand" },
    dance: { aL: 118, aR: 42, leg: "dance" },
    spin: { aL: 70, aR: 70, leg: "stand" },
    jump: { aL: 150, aR: 150, leg: "tuck", dy: -12 },
    cheer: { aL: 160, aR: 160, leg: "stand" },
    /* ballet: arms in a round arch above the head / a little curtsy */
    tiptoe: { aL: 150, aR: 150, leg: "stand" },
    bow: { aL: 34, aR: 34, leg: "stand" },
    walk: { aL: 22, aR: 22, leg: "walk" },
    ride: { aL: 40, aR: 40, leg: "sit", dy: 20 },
    drive: { aL: 32, aR: 32, leg: "sit", dy: 20 },
    /* fishing: rod tip (in 200x260 char space) + how much the rod bows */
    "fish-cast": { aL: 24, aR: 152, leg: "stand", rod: { tip: [170, 14], bend: -9 } },
    "fish-wait": { aL: 16, aR: 62, leg: "stand", rod: { tip: [226, 112], bend: -8 } },
    "fish-reel": { aL: 52, aR: 112, leg: "stand", rod: { tip: [214, 52], bend: 16 } }
  };

  /* cute bamboo fishing rod gripped in the right hand */
  function rodSVG(pc, spec) {
    var ang = (pc.aR * Math.PI) / 180;
    var hx = 126 + 33 * Math.sin(ang);
    var hy = 148 + 33 * Math.cos(ang);
    var tip = pc.rod.tip;
    var dx = tip[0] - hx;
    var dy = tip[1] - hy;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    /* butt sits a little behind the fist */
    var bx = hx - ux * 13;
    var by = hy - uy * 13;
    var mx = (bx + tip[0]) / 2;
    var my = (by + tip[1]) / 2;
    /* perpendicular (pointing "up" of the rod) for the bow */
    var cx = mx + uy * pc.rod.bend;
    var cy = my - ux * pc.rod.bend;
    var d = "M" + f(bx) + " " + f(by) + " Q" + f(cx) + " " + f(cy) + " " + f(tip[0]) + " " + f(tip[1]);
    var s = '<g class="fishing-rod">';
    s += L(d, OL, 7.2) + L(d, "#e3c06a", 4.2) + L(d, "#fff3c4", 1.4, 0.55);
    /* bamboo nodes */
    for (var i = 1; i <= 5; i++) {
      var t = 0.18 + i * 0.13;
      var p = quadPt([bx, by], [cx, cy], tip, t);
      var p2 = quadPt([bx, by], [cx, cy], tip, t + 0.01);
      var tx = p2[0] - p[0];
      var ty = p2[1] - p[1];
      var tl = Math.sqrt(tx * tx + ty * ty) || 1;
      var nx = (-ty / tl) * 3.2;
      var ny = (tx / tl) * 3.2;
      s += L("M" + f(p[0] - nx) + " " + f(p[1] - ny) + " L" + f(p[0] + nx) + " " + f(p[1] + ny), "#9c7a32", 1.8);
    }
    /* comfy grip wrap + little reel */
    var g1 = quadPt([bx, by], [cx, cy], tip, 0.02);
    var g2 = quadPt([bx, by], [cx, cy], tip, 0.2);
    s += L("M" + f(g1[0]) + " " + f(g1[1]) + " L" + f(g2[0]) + " " + f(g2[1]), OL, 9.4) + L("M" + f(g1[0]) + " " + f(g1[1]) + " L" + f(g2[0]) + " " + f(g2[1]), "#ff8fb1", 6.2);
    var rp = quadPt([bx, by], [cx, cy], tip, 0.24);
    s += C(rp[0] - uy * 6, rp[1] + ux * 6, 5, "#8fd0ff", 2.2) + C(rp[0] - uy * 6, rp[1] + ux * 6, 1.6, "#fff", 0);
    /* fist wraps over the grip */
    var hand = (spec.out.hand && spec.out.hand.c) || spec.skin;
    s += C(hx, hy, 8.5, hand, 3) + L("M" + f(hx - 4) + " " + f(hy - 2) + " Q" + f(hx) + " " + f(hy + 1) + " " + f(hx + 4) + " " + f(hy - 2), darken(hand, 0.3), 1.4, 0.6);
    /* tip ring: park.js measures .rod-tip to anchor the fishing line */
    s += '<circle class="rod-tip" cx="' + f(tip[0]) + '" cy="' + f(tip[1]) + '" r="2.2" fill="#ffd23f" stroke="#3d2c29" stroke-width="1"/>';
    return s + "</g>";
  }

  /* ---------- parts ---------- */
  /* lap: she is sitting, so the leg comes out from the front of her lap */
  function legSVG(side, spec, mode, lap) {
    var hx = side < 0 ? 89 : 111;
    var hy = lap ? 202 : 190;
    var ex = hx;
    var ey = 234;
    var rot = 0;
    if (mode === "sit") {
      ex = hx + side * (lap ? 22 : 24);
      ey = lap ? 224 : 218;
    } else if (mode === "slide") {
      ex = hx - 42;
      ey = side < 0 ? 212 : 224;
    } else if (mode === "tuck") {
      ex = hx + side * 12;
      ey = 224;
    } else if (mode === "dance" && side < 0) {
      ex = hx - 16;
      ey = 224;
    }
    var skin = spec.skin;
    var s = '<g class="leg ' + (side < 0 ? "leg-l" : "leg-r") + '" style="transform-origin:' + hx + 'px 192px">';
    if (!spec.clothesOnly) {
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + ex + '" y2="' + ey + '" stroke="' + OL + '" stroke-width="17" stroke-linecap="round"/>';
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + ex + '" y2="' + ey + '" stroke="' + skin + '" stroke-width="12" stroke-linecap="round"/>';
    }
    var o = spec.out;
    var sx = mode === "sit" ? ex + side * 5 : ex + side * 2;
    var sy = mode === "sit" ? ey + 4 : ey + 8;
    var sr = mode === "sit" ? side * 25 : 0;
    if (mode === "slide") {
      sx = ex - 4;
      sy = ey + 3;
      sr = 28;
    }
    if (o.legC) {
      var cx2 = hx + (ex - hx) * 0.8;
      var cy2 = hy + (ey - hy) * 0.8;
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + f(cx2) + '" y2="' + f(cy2) + '" stroke="' + OL + '" stroke-width="18.5" stroke-linecap="round"/>';
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + f(cx2) + '" y2="' + f(cy2) + '" stroke="' + o.legC + '" stroke-width="14.5" stroke-linecap="round"/>';
      s += '<line x1="' + f(hx + (ex - hx) * 0.74) + '" y1="' + f(hy + (ey - hy) * 0.74) + '" x2="' + f(cx2) + '" y2="' + f(cy2) + '" stroke="' + (o.legCuff || darken(o.legC, 0.15)) + '" stroke-width="15" stroke-linecap="butt" opacity=".9"/>';
    }
    if (o.sock && !o.boot) {
      var sx1 = hx + (ex - hx) * 0.78;
      var sy1 = hy + (ey - hy) * 0.78;
      s += '<line x1="' + f(sx1) + '" y1="' + f(sy1) + '" x2="' + ex + '" y2="' + ey + '" stroke="' + o.sock + '" stroke-width="12.5" stroke-linecap="round"/>';
    }
    if (o.boot) {
      s += E(sx + side * 1, sy - 2, 12.5, 7.5, o.boot, 3, 'transform="rotate(' + sr + " " + sx + " " + sy + ')"');
      s += R(ex - 9.5, ey - 14, 19, 19, 5, o.boot, 3, 'transform="rotate(' + (mode === "sit" ? side * -35 : 0) + " " + ex + " " + ey + ')"');
      s += L("M" + (ex - 6) + " " + (ey - 8) + " L" + (ex - 6) + " " + (ey - 1), "#fff", 2.2, 0.5);
    } else if (lap && mode === "sit") {
      /* the soles point at us, which is what says "sitting down" */
      s += E(sx, sy, 11, 12, o.shoe || "#d9576f", 3);
      s += E(sx, sy + 1, 6, 7, "#fff", 0, 'opacity=".55"');
    } else {
      s += E(sx, sy, 12.5, 7.5, o.shoe || "#d9576f", 3, 'transform="rotate(' + sr + " " + sx + " " + sy + ')"');
      s += E(sx - side * 3, sy - 2.5, 4.5, 1.8, "#fff", 0, 'opacity=".45" transform="rotate(' + sr + " " + sx + " " + sy + ')"');
      if (o.shoeDeco === "paw") s += C(sx, sy, 3.6, "#f6c3b0", 0) + dots([[sx - 4, sy - 4], [sx, sy - 6], [sx + 4, sy - 4]], 1.4, "#f6c3b0");
      if (o.shoeDeco === "ballet") {
        var rc = "#ff7aa8";
        s += L("M" + (ex - 5.5) + " " + (ey - 13) + " L" + (ex + 5.5) + " " + (ey - 5) + " M" + (ex + 5.5) + " " + (ey - 13) + " L" + (ex - 5.5) + " " + (ey - 5), rc, 2.2);
        s += L("M" + (ex - 5.5) + " " + (ey - 5) + " L" + (ex + 5) + " " + (ey + 2) + " M" + (ex + 5.5) + " " + (ey - 5) + " L" + (ex - 5) + " " + (ey + 2), rc, 2.2);
        s += bow(sx, sy - 5, 2.6, "#ffd6e4");
      }
    }
    return s + "</g>";
  }

  /* an arm above shoulder height has to be drawn over the head and hair, or it
     disappears behind them */
  var RAISED = 95;

  function armSVG(side, ang, spec, holding) {
    var sx = side < 0 ? 74 : 126;
    var sy = 148;
    /* raised arms reach out in a V, a little longer, so the hands clear her
       face; a hand holding the fishing rod stays exactly where the rod is */
    var reach = 0;
    if (ang > RAISED && !holding) {
      ang = Math.min(ang, 130);
      reach = 9;
    }
    var rot = side < 0 ? ang : -ang;
    var o = spec.out;
    var sk = spec.skin;
    var h = o.hand || {};
    var hc = h.c || sk;
    var sl = o.sleeve || { len: 0 };
    var s = '<g class="arm ' + (side < 0 ? "arm-l" : "arm-r") + '" style="transform-origin:' + sx + 'px ' + sy + 'px">';
    s += '<g transform="translate(' + sx + " " + sy + ") rotate(" + rot + ')">';
    var bareOff = spec.clothesOnly && !h.c;
    if (!bareOff) {
      s += '<line x1="0" y1="0" x2="0" y2="' + (30 + reach) + '" stroke="' + OL + '" stroke-width="17" stroke-linecap="round"/>';
      s += '<line x1="0" y1="0" x2="0" y2="' + (30 + reach) + '" stroke="' + sk + '" stroke-width="12" stroke-linecap="round"/>';
      s += C(0, 33 + reach, 8.5, hc, 3);
    }
    if (h.deco === "paw") s += C(0, 34.5 + reach, 3.4, "#f6c3b0", 0) + dots([[-3.6, 30.6 + reach], [0, 29 + reach], [3.6, 30.6 + reach]], 1.5, "#f6c3b0");
    if (h.deco === "glove") s += R(-8, 22 + reach, 16, 5, 2, darken(hc, 0.15), 1.8);
    if (sl.wide) {
      s += P("M-8 0 L8 0 C14 12 18 24 18 32 Q0 38 -18 32 C-18 24 -14 12 -8 0 Z", sl.c, 3);
      s += L("M-17 31 Q0 37 17 31", sl.cuff || "#fff3b0", 5);
    } else if (sl.len > 0) {
      s += '<line x1="0" y1="0" x2="0" y2="' + sl.len + '" stroke="' + OL + '" stroke-width="19.5" stroke-linecap="round"/>';
      s += '<line x1="0" y1="0" x2="0" y2="' + sl.len + '" stroke="' + sl.c + '" stroke-width="15.5" stroke-linecap="round"/>';
      if (sl.cuff) s += '<line x1="0" y1="' + (sl.len - 1) + '" x2="0" y2="' + sl.len + '" stroke="' + sl.cuff + '" stroke-width="15.5" stroke-linecap="round" opacity=".001"/>' + R(-8, sl.len - 6, 16, 6, 3, sl.cuff, 2.2);
    } else if (sl.puff) {
      s += C(0, 6, 11.5, sl.c, 3) + L("M-5 3 Q0 0 5 3", "#fff", 2, 0.45);
    }
    s += "</g></g>";
    return s;
  }

  /* eye colours; the default is the plain dark eye */
  var IRIS = { dark: OL, brown: "#9a5f2c", blue: "#2f86d6", green: "#2f9d63", purple: "#8257cf" };

  function faceSVG(S, expr, browC, gid, face, beard) {
    face = face || {};
    var kind = face.eyes || "round";
    var iris = IRIS[face.eyeColor] || OL;
    var s = "";
    /* ears */
    s += C(52, 96, 8, S.s, 3) + C(52, 96, 4, S.d, 0, 'opacity=".55"') + C(148, 96, 8, S.s, 3) + C(148, 96, 4, S.d, 0, 'opacity=".55"');
    /* face */
    s += E(100, 90, 49, 45, "url(#" + gid + ")", 3.2);
    /* cheeks */
    var cheeks = face.cheeks || "rosy";
    var chOp = expr === "sleepy" ? 0.5 : expr === "eating" ? 0.85 : 0.62;
    if (cheeks === "hearts") {
      s += P(heartPath(68, 108, 6.5), "#ff6f8e", 0, 'opacity=".75"') + P(heartPath(132, 108, 6.5), "#ff6f8e", 0, 'opacity=".75"');
    } else if (cheeks !== "plain") {
      var soft = cheeks === "freckles" ? chOp * 0.55 : chOp;
      s += E(68, 107, 9, 6.5, S.b, 0, 'opacity="' + soft + '"') + E(132, 107, 9, 6.5, S.b, 0, 'opacity="' + soft + '"');
    }
    if (cheeks === "freckles") {
      s += dots([[63, 105], [69, 103], [72, 109], [66, 110], [128, 109], [131, 103], [137, 105], [134, 110]], 1.5, "#a4602f", 0.85);
    }
    if (expr === "eating") s += E(68, 108, 11.5, 8, "#ff6f8e", 0, 'opacity=".35"') + E(132, 108, 11.5, 8, "#ff6f8e", 0, 'opacity=".35"');
    if (cheeks === "rosy") s += L("M64 106 L67 110", "#fff", 1.6, 0.6) + L("M69 105 L72 109", "#fff", 1.6, 0.6);
    /* nose */
    if (face.nose === "button") s += L("M95.5 101 Q100 107 104.5 101", darken(S.d, 0.18), 2.6);
    else if (face.nose === "line") s += L("M100.5 96 Q105 103 99 104.5", darken(S.d, 0.18), 2.4);
    else s += E(100, 102, 2.4, 1.5, S.d, 0, 'opacity=".9"');
    /* eyes */
    function ball(cx, rx, ry, cy) {
      if (iris === OL) return E(cx, cy, rx, ry, OL, 0);
      return E(cx, cy, rx, ry, iris, 2.2) + E(cx, cy + 0.8, rx * 0.46, ry * 0.5, OL, 0);
    }
    function eyeOpen(cx, big) {
      if (kind === "smile") return L("M" + (cx - 8) + " 97 Q" + cx + " " + (big ? 83 : 86) + " " + (cx + 8) + " 97", iris, 4.2);
      var out = cx < 100 ? -1 : 1;
      if (kind === "gentle") {
        var gx = big ? 8.2 : 7.4;
        var gy = big ? 7 : 5.8;
        return ball(cx, gx, gy, 95) + C(cx + 2.4, 93, big ? 2.6 : 2.2, "#fff", 0) + L("M" + (cx - 9) + " 91 Q" + cx + " 85 " + (cx + 9) + " 91", OL, 2.8);
      }
      var grow = kind === "big" ? 1.18 : 1;
      var rx = (big ? 7.4 : 6.4) * grow;
      var ry = (big ? 9.4 : 8.2) * grow;
      var e = ball(cx, rx, ry, 94) + C(cx + 2.4, 90.6, (big ? 3.2 : 2.8) * grow, "#fff", 0) + C(cx - 2.6, 98, 1.5 * grow, "#fff", 0, 'opacity=".9"');
      if (kind === "lashes") {
        e += L("M" + (cx + out * 3) + " 86.6 L" + (cx + out * 6) + " 81", OL, 2.4) +
          L("M" + (cx + out * 5.6) + " 89 L" + (cx + out * 11) + " 85", OL, 2.4) +
          L("M" + (cx + out * 6.4) + " 92.5 L" + (cx + out * 12) + " 91", OL, 2.4);
      }
      return e;
    }
    function eyeStar(cx) {
      return ball(cx, 7.6, 9.6, 94) + sparkle(cx + 2.4, 90.4, 4.6, "#fff") + C(cx - 2.6, 98.4, 1.7, "#fff", 0) + C(cx + 3.6, 97.6, 1.1, "#fff", 0);
    }
    /* the player's own eyes, brows and mouth, used for the everyday expression */
    function myEye(cx) {
      return kind === "sparkle" ? eyeStar(cx) : eyeOpen(cx, false);
    }
    function myBrows() {
      switch (face.brows) {
        case "straight":
          return L("M74 78 L90 77", bc, 2.8) + L("M110 77 L126 78", bc, 2.8);
        case "high":
          return L("M74 78 Q80 68 91 73", bc, 2.8) + L("M109 73 Q120 68 126 78", bc, 2.8);
        case "thick":
          return L("M73 79 Q82 73 91 77", bc, 4.8) + L("M109 77 Q118 73 127 79", bc, 4.8);
        default:
          return L("M74 79 Q82 75 90 78", bc, 2.6) + L("M110 78 Q118 75 126 79", bc, 2.6);
      }
    }
    function myMouth() {
      switch (face.mouth) {
        case "grin":
          return P("M88 106 Q100 108 112 106 Q108 122 100 122 Q92 122 88 106 Z", "#8f2d3a", 2.8) + E(100, 117.5, 5.4, 2.8, "#ff8fa3", 0) + R(93, 107.4, 14, 3.4, 1.4, "#fff", 0);
        case "cat":
          return L("M89 108 Q94.5 116 100 108 Q105.5 116 111 108", OL, 3);
        case "small":
          return E(100, 111.5, 4.2, 4.8, "#a8404c", 2.4);
        case "tongue":
          return P("M94 111 Q100 126 106 111 Z", "#ff7b95", 2.4) + L("M100 113 L100 118", "#e0566f", 1.4) + L("M90 108 Q100 116 110 108", OL, 3.2);
        default:
          return L("M91 108 Q100 118 109 108", OL, 3.2);
      }
    }
    var eyes = "";
    var mouth = "";
    var brows = "";
    var bc = browC;
    switch (expr) {
      case "sparkle":
        eyes = eyeStar(82) + eyeStar(118);
        mouth = P("M89 108 Q100 126 111 108 Z", "#8f2d3a", 2.8) + E(100, 114.8, 5.2, 2.5, "#ff8fa3", 0);
        brows = L("M74 78 Q82 73 90 77", bc, 2.6) + L("M110 77 Q118 73 126 78", bc, 2.6);
        s += sparkle(40, 70, 7, "#ffd23f") + sparkle(160, 76, 6, "#ffd23f");
        break;
      case "wink":
        eyes = myEye(82) + L("M110 95 Q118 86 126 95", OL, 3.8);
        mouth = L("M91 109 Q100 119 109 109", OL, 3.2) + E(104, 114, 3.2, 2, "#ff8fa3", 0, 'opacity=".9"');
        brows = L("M74 79 Q82 75 90 78", bc, 2.6) + L("M111 76 Q118 72 126 76", bc, 2.6);
        break;
      case "sleepy":
        eyes = L("M74 94 Q82 101 90 94", OL, 3.6) + L("M110 94 Q118 101 126 94", OL, 3.6) + L("M74 94 L71 96", OL, 2) + L("M126 94 L129 96", OL, 2);
        mouth = E(100, 111.5, 3, 3.6, "#b5544a", 2.2);
        brows = L("M74 83 Q82 81 90 83", bc, 2.4, 0.8) + L("M110 83 Q118 81 126 83", bc, 2.4, 0.8);
        break;
      case "eating":
        /* joyful ^ ^ eyes, happy munching mouth */
        eyes = L("M74 97 Q82 86 90 97", OL, 3.8) + L("M110 97 Q118 86 126 97", OL, 3.8);
        mouth =
          P("M90 107 Q100 104 110 107 Q108 121 100 121 Q92 121 90 107 Z", "#8f2d3a", 2.8) +
          E(100, 116.5, 5.4, 2.8, "#ff8fa3", 0) + R(95.5, 106.4, 9, 3.4, 1.4, "#fff", 0) +
          C(115, 112, 1.5, "#e8b26a", 0.8) + C(118.5, 116.5, 1.1, "#e8b26a", 0.8);
        brows = L("M74 78 Q82 73 90 77", bc, 2.6) + L("M110 77 Q118 73 126 78", bc, 2.6);
        s += P(heartPath(146, 76, 4), "#ff6b9d", 1.4) + sparkle(54, 74, 4.5, "#ffd23f");
        break;
      case "excited":
        eyes = eyeOpen(82, true) + eyeOpen(118, true);
        mouth = P("M86 106 Q100 132 114 106 Z", "#8f2d3a", 2.8) + E(100, 117, 7.4, 3.4, "#ff8fa3", 0);
        brows = L("M73 76 Q82 69 91 74", bc, 2.8) + L("M109 74 Q118 69 127 76", bc, 2.8);
        break;
      default:
        eyes = myEye(82) + myEye(118);
        mouth = myMouth();
        brows = myBrows();
    }
    /* open eyes blink gently (CSS animates .eyes-blink); closed eyes stay still */
    var shut = expr === "sleepy" || expr === "eating" || (kind === "smile" && expr !== "sparkle");
    if (!shut) eyes = '<g class="eyes-blink" style="transform-origin:100px 94px">' + eyes + "</g>";
    if (beard) s += beardSVG(browC);
    return s + brows + eyes + mouth;
  }

  /* a full, soft beard along the jaw with a little moustache; the mouth is drawn on top */
  function beardSVG(c) {
    var b = lighten(c, 0.2);
    return (
      '<g class="beard">' +
      P("M55 100 Q56 141 100 147 Q144 141 145 100 Q138 121 121 125 Q110 121 100 123 Q90 121 79 125 Q62 121 55 100 Z", b, 2.8) +
      L("M72 132 Q76 137 82 139 M118 139 Q124 137 128 132 M96 141 Q100 144 104 141", lighten(c, 0.45), 2, 0.7) +
      P("M85 107.5 Q92 102 100 105.5 Q108 102 115 107.5 Q108 109.5 100 107.5 Q92 109.5 85 107.5 Z", b, 2.2) +
      "</g>"
    );
  }

  /* ---------- accessories ---------- */
  function accHead(key) {
    var g = "";
    switch (key) {
      case "crown":
        g =
          P("M68 56 L72 26 L88 44 L100 20 L112 44 L128 26 L132 56 Q100 66 68 56 Z", "#ffd23f", 3) +
          L("M74 36 L84 46", "#fff", 2, 0.55) + R(70, 51, 60, 9, 4, "#ffb02e", 2.6) +
          C(72, 26, 3.6, "#ff6b9d", 2) + C(100, 20, 4, "#4db8ff", 2) + C(128, 26, 3.6, "#ff6b9d", 2) + C(86, 56, 3.2, "#e8454f", 1.6) + C(100, 56, 3.2, "#3ecf8e", 1.6) + C(114, 56, 3.2, "#e8454f", 1.6);
        break;
      case "bow":
        g = bow(132, 50, 12, "#ff6b9d") + L("M124 44 Q130 40 134 44", "#fff", 2, 0.55) + C(126, 52, 1.4, "#fff", 0) + C(138, 49, 1.4, "#fff", 0);
        break;
      case "catears":
        g =
          L("M56 66 C60 40 140 40 144 66", OL, 9) + L("M56 66 C60 40 140 40 144 66", "#4a4a5e", 5.5) +
          P("M60 58 L62 20 L90 42 Z", "#4a4a5e", 3) + P("M66 52 L67 31 L82 43 Z", "#ffb3c1", 0) +
          P("M140 58 L138 20 L110 42 Z", "#4a4a5e", 3) + P("M134 52 L133 31 L118 43 Z", "#ffb3c1", 0);
        break;
      case "flowercrown":
        g = L("M52 80 C54 44 146 44 148 80", "#4fbf6b", 7) + L("M52 80 C54 44 146 44 148 80", OL, 1.2, 0.5);
        var pts = [[54, 74, "#ff9ec0"], [62, 58, "#fff"], [78, 46, "#ffd23f"], [100, 41, "#ff9ec0"], [122, 46, "#fff"], [138, 58, "#ffd23f"], [146, 74, "#ff9ec0"]];
        for (var i = 0; i < pts.length; i++) g += flower(pts[i][0], pts[i][1], 5.6, pts[i][2], i % 2 ? "#ff9ec0" : "#ffd23f");
        g += P("M88 46 Q92 36 98 42Z", "#4fbf6b", 1.8) + P("M112 46 Q108 36 102 42Z", "#4fbf6b", 1.8);
        break;
      case "wizardhat":
        g =
          P("M70 54 Q84 24 94 10 Q104 -2 118 8 Q112 22 130 54 Z", "#6a4fb3", 3) +
          E(100, 54, 64, 13, "#7d5fd0", 3) + R(75, 40, 52, 8, 2, "#ffd23f", 2.4, 'transform="rotate(-6 100 44)"') +
          ST(98, 30, 6, 2.6, "#ffd23f", 1.2) + ST(112, 20, 4, 1.8, "#fff6b0", 1) + sparkle(84, 42, 4, "#fff") + L("M82 30 Q88 20 92 14", "#fff", 3, 0.3);
        break;
      case "beret":
        g =
          '<g transform="rotate(-10 100 48)">' + E(100, 50, 52, 20, "#e8454f", 3) + L("M62 44 Q100 30 138 44", "#fff", 4, 0.3) + P("M96 32 Q100 24 105 32Z", "#c43540", 2.6) + "</g>";
        break;
      case "butterflyclip":
        g =
          '<g transform="rotate(-14 134 50)">' +
          E(124, 42, 11, 13, "#ffb8d9", 2.6, 'transform="rotate(-28 124 42)"') + E(144, 42, 11, 13, "#c7b6ff", 2.6, 'transform="rotate(28 144 42)"') +
          E(125, 60, 7.5, 8.5, "#a8e8f0", 2.4, 'transform="rotate(24 125 60)"') + E(143, 60, 7.5, 8.5, "#fff0a0", 2.4, 'transform="rotate(-24 143 60)"') +
          E(123, 40, 5, 6, "#fff", 0, 'opacity=".5" transform="rotate(-28 123 40)"') + E(145, 40, 5, 6, "#fff", 0, 'opacity=".5" transform="rotate(28 145 40)"') +
          dots([[121, 46, "#ff7aa8"], [147, 46, "#9a7ff0"], [126, 61, "#5fc9d6"], [142, 61, "#ffc93c"]], 1.8, "#fff") +
          E(134, 51, 3, 12, "#6b4fa0", 2) + L("M133 40 Q128 30 124 28 M135 40 Q140 30 144 28", OL, 1.8) + C(124, 28, 1.8, "#ff7aa8", 1.2) + C(144, 28, 1.8, "#ff7aa8", 1.2) +
          "</g>" + sparkle(156, 34, 4, "#fff6b0") + sparkle(112, 30, 3, "#fff");
        break;
      case "starhalo":
        g = '<ellipse class="halo-glow" cx="100" cy="22" rx="40" ry="10" fill="#fff6b0" opacity=".35"/>' +
          L("M52 80 C54 44 146 44 148 80", OL, 8) + L("M52 80 C54 44 146 44 148 80", "#ffd23f", 5) + L("M66 54 C80 44 96 42 108 43", "#fff", 2, 0.6) +
          L("M74 50 Q70 36 74 24 M100 44 Q100 26 100 10 M126 50 Q130 36 126 24", "#e0a92a", 1.6, 0.85);
        var hs = [[74, 22, 6.5], [100, 8, 8], [126, 22, 6.5]];
        for (var hi = 0; hi < hs.length; hi++) {
          g += C(hs[hi][0], hs[hi][1], hs[hi][2] + 4, "#fff3a0", 0, 'opacity=".45"') + ST(hs[hi][0], hs[hi][1], hs[hi][2], hs[hi][2] * 0.45, "#ffd23f", 2) + C(hs[hi][0] - 1.6, hs[hi][1] - 1.6, 1.2, "#fff", 0);
        }
        g += sparkle(58, 30, 3.5, "#fff6b0") + sparkle(142, 30, 3.5, "#fff6b0") + sparkle(88, 18, 2.5, "#fff") + sparkle(114, 14, 2.5, "#fff");
        break;
      default:
        return "";
    }
    return '<g class="acc-head" data-acc="' + key + '">' + g + "</g>";
  }
  function accFace(key, style) {
    if (key === "heartglasses") {
      var hc = "#ff5c93";
      var hp = function (cx) {
        return heartPath(cx, 92, 13);
      };
      return (
        '<g class="acc-face" data-acc="heartglasses">' +
        '<path d="' + hp(82) + '" fill="#ff9ec0" fill-opacity=".5" stroke="' + hc + '" stroke-width="3.4" stroke-linejoin="round"/>' +
        '<path d="' + hp(118) + '" fill="#ff9ec0" fill-opacity=".5" stroke="' + hc + '" stroke-width="3.4" stroke-linejoin="round"/>' +
        L("M96 88 Q100 84 104 88", hc, 3.2) + L("M65 86 L54 88", hc, 3) + L("M135 86 L146 88", hc, 3) +
        L("M72 84 Q75 80 79 81", "#fff", 2.2, 0.85) + L("M108 84 Q111 80 115 81", "#fff", 2.2, 0.85) +
        C(88, 97, 1.3, "#fff", 0, 'opacity=".8"') + C(124, 97, 1.3, "#fff", 0, 'opacity=".8"') +
        "</g>"
      );
    }
    if (key !== "glasses") return "";
    var fr = style === "round" ? "#8d5a3a" : "#ffb02e";
    var g = "";
    if (style === "round") {
      g =
        '<circle cx="82" cy="94" r="14" fill="#cfeaff" fill-opacity=".28" stroke="' + fr + '" stroke-width="3.2"/>' +
        '<circle cx="118" cy="94" r="14" fill="#cfeaff" fill-opacity=".28" stroke="' + fr + '" stroke-width="3.2"/>' +
        L("M96 92 Q100 88 104 92", fr, 3) + L("M68 92 L54 90", fr, 3) + L("M132 92 L146 90", fr, 3);
    } else {
      g =
        '<path d="' + starPath(82, 94, 17.5, 10.5, 5) + '" fill="#cfeaff" fill-opacity=".32" stroke="#ff6b9d" stroke-width="3.4" stroke-linejoin="round"/>' +
        '<path d="' + starPath(118, 94, 17.5, 10.5, 5) + '" fill="#cfeaff" fill-opacity=".32" stroke="#ff6b9d" stroke-width="3.4" stroke-linejoin="round"/>' +
        L("M97 92 Q100 88 103 92", "#ff6b9d", 3.2) + L("M66 90 L54 88", "#ff6b9d", 3) + L("M134 90 L146 88", "#ff6b9d", 3) +
        L("M74 86 L78 82", "#fff", 2, 0.8) + L("M110 86 L114 82", "#fff", 2, 0.8);
    }
    return '<g class="acc-face" data-acc="glasses">' + g + "</g>";
  }
  function accBack(key) {
    if (key === "wings") {
      var wing = "M70 150 C30 110 6 130 12 170 C16 192 44 188 56 176 C44 196 70 204 82 186 L84 160Z";
      return {
        back: '<g class="acc-back" data-acc="wings">' + P(wing, "#fff", 3) + P("M130 150 C170 110 194 130 188 170 C184 192 156 188 144 176 C156 196 130 204 118 186 L116 160Z", "#fff", 3) + L("M24 150 C28 160 34 166 44 168 M176 150 C172 160 166 166 156 168", "#cfeaff", 3, 0.9) + "</g>",
        front: ""
      };
    }
    if (key === "fairywings") {
      /* translucent iridescent wings: layered tints, no defs needed */
      var up = "M86 156 C56 110 18 104 16 132 C14 156 50 168 84 166 Z";
      var lo = "M86 166 C56 170 34 186 40 204 C46 220 72 202 88 176 Z";
      var wingSide = function (m) {
        var u = m ? mir(up) : up;
        var w = m ? mir(lo) : lo;
        return (
          P(u, "#cfe8ff", 2.6, 'fill-opacity=".55"') + P(u, "#ffc4e6", 0, 'fill-opacity=".35" transform="translate(' + (m ? -3 : 3) + ' 4) scale(1)"') +
          P(w, "#e3d4ff", 2.6, 'fill-opacity=".6"') +
          L(m ? mir("M84 160 C64 140 42 126 26 128") : "M84 160 C64 140 42 126 26 128", "#fff", 1.8, 0.8) +
          L(m ? mir("M84 162 C66 156 46 152 30 150") : "M84 162 C66 156 46 152 30 150", "#fff", 1.4, 0.65) +
          L(m ? mir("M86 170 C72 180 58 192 50 204") : "M86 170 C72 180 58 192 50 204", "#fff", 1.6, 0.7)
        );
      };
      return {
        back:
          '<g class="acc-back" data-acc="fairywings">' + wingSide(false) + wingSide(true) +
          sparkle(30, 120, 5, "#fff6b0") + sparkle(170, 124, 5, "#fff6b0") + sparkle(46, 196, 4, "#fff") + sparkle(156, 198, 4, "#fff") +
          dots([[40, 140, "#ffd23f"], [160, 142, "#ffd23f"], [58, 186, "#9fe8f0"], [142, 186, "#ffb3d6"]], 1.8, "#fff") + "</g>",
        front: ""
      };
    }
    if (key !== "backpack") return { back: "", front: "" };
    return {
      back:
        '<g class="acc-back" data-acc="backpack">' + R(66, 146, 68, 56, 15, "#ff8a5b", 3) + R(76, 176, 48, 20, 8, "#ffb088", 2.4) + L("M80 150 Q100 144 120 150", "#fff", 3, 0.4) + "</g>",
      front:
        '<g class="acc-back-straps" data-acc="backpack">' + P("M84 141 L88 141 L90 180 L82 180 Z", "#ff8a5b", 2.4) + P("M116 141 L112 141 L110 180 L118 180 Z", "#ff8a5b", 2.4) + C(100, 192, 0, "none", 0) + "</g>"
    };
  }

  /* ---------- character assembly ---------- */
  var ALIAS = {
    outfit: { jeans: "overalls", pajamas: "bear", winter: "red", sport: "hoodie", school: "sailor", beach: "lemon", chef: "baker", farmer: "overalls", doctor: "astro", astronaut: "astro", flower: "berry", cozy: "sweater" },
    hair: { twin: "pigtails", twintails: "pigtails", spiky: "pixie", buzz: "short", longhair: "long" },
    acc: { hat: "beret", flowerClip: "flowercrown", bag: "backpack", starGlasses: "glasses", sunglasses: "glasses", tiara: "crown", ribbon: "bow", cat: "catears", wizard: "wizardhat", butterfly: "butterflyclip", halo: "starhalo", heartGlasses: "heartglasses", fairyWings: "fairywings" },
    expr: { smile: "happy", surprised: "excited", sad: "sleepy", star: "sparkle", eat: "eating", yum: "eating", munch: "eating" },
    skin: { porcelain: "cream", honey: "warm", tan: "caramel", light: "cream", dark: "cocoa" },
    pet: { cat: "kitten", dog: "puppy", duckling: "chick", duck: "chick", rabbit: "bunny", pony: "unicorn", hammy: "hamster", kit: "fox" }
  };
  var FACE_ACC = { glasses: 1, heartglasses: 1 };
  var BACK_ACC = { backpack: 1, wings: 1, fairywings: 1 };
  function al(map, k) {
    return map && k && Object.prototype.hasOwnProperty.call(map, k) ? map[k] : k;
  }
  function normAcc(a) {
    var o = { head: "", face: "", back: "" };
    if (!a) return o;
    if (Array.isArray(a)) {
      for (var i = 0; i < a.length; i++) {
        var k = al(ALIAS.acc, a[i]);
        if (FACE_ACC[k]) o.face = k;
        else if (BACK_ACC[k]) o.back = k;
        else o.head = k;
      }
      return o;
    }
    o.head = al(ALIAS.acc, a.head) || "";
    o.face = al(ALIAS.acc, a.face) || "";
    o.back = al(ALIAS.acc, a.back) || "";
    return o;
  }

  var HEAD_DROP = 6; /* head sits slightly into the collar */
  function charInner(o) {
    defsAcc = [];
    o.outfit = al(ALIAS.outfit, o.outfit);
    o.hair = al(ALIAS.hair, o.hair);
    var S = skinOf(al(ALIAS.skin, o.skinTone));
    var hairC = o.hairColor || "#6b3f2a";
    var poseKey = POSES[o.pose] ? o.pose : "stand";
    var pc = POSES[poseKey];
    var part = o.part || "all";
    var outfitFn = OUTFITS[o.outfit];
    var out = outfitFn ? outfitFn() : o.outfitSpec || OUTFITS.dress();
    var acc = normAcc(o.accessories);
    var expr = poseKey === "sleep" ? "sleepy" : al(ALIAS.expr, o.expression) || "happy";
    var gid = nid();
    addDef(
      '<radialGradient id="' + gid + '" cx="40%" cy="32%" r="78%"><stop offset="0" stop-color="' + lighten(S.s, 0.4) + '"/><stop offset=".55" stop-color="' + S.s + '"/><stop offset="1" stop-color="' + S.d + '"/></radialGradient>'
    );
    var spec = { skin: S.s, out: out, clothesOnly: !!o.clothesOnly };
    var hp = part === "body" ? { back: "", mid: "", front: "" } : hairParts(o.hair || "long", hairC, !!o.npcFlag);
    var ab = accBack(acc.back);
    var body = "";
    var legMode = pc.leg;
    var upper = "";

    upper += ab.back;
    upper += out.back || "";
    upper += hp.back;
    if (part !== "head") {
      var legs = legSVG(-1, spec, legMode, pc.lap) + legSVG(1, spec, legMode, pc.lap);
      if (!pc.lap) upper += legs;
      /* neck: joins the head to the shoulders so the head never floats */
      if (!o.clothesOnly) upper += R(90, 124, 20, 30, 7, S.s, 3) + E(100, 146, 15, 5, S.d, 0, 'opacity=".5"');
      /* sitting folds the skirt up into a lap, with the legs in front of it */
      if (pc.lap && out.bottom) upper += '<g transform="translate(0 176) scale(1 .62) translate(0 -176)">' + out.bottom + "</g>";
      else upper += out.bottom || "";
      upper += out.top || "";
      upper += out.front || "";
      if (pc.lap) upper += legs;
      if (pc.aL <= RAISED) upper += armSVG(-1, pc.aL, spec);
      if (pc.aR <= RAISED) upper += armSVG(1, pc.aR, spec);
      upper += out.over || "";
      upper += ab.front;
    } else {
      upper += P("M66 152 Q100 138 134 152 L138 176 L62 176 Z", o.bustC || "#ffffff", 3);
    }
    upper += hp.mid;
    if (part !== "body") {
      var headG = '<g transform="translate(0 ' + HEAD_DROP + ')"><g class="head">' + faceSVG(S, expr, darken(hairC, 0.15), gid, o.face, o.beard);
      headG += hp.front;
      if (out.gear) headG += out.gear;
      if (o.npcHat) headG += o.npcHat;
      headG += accFace(acc.face, o.glassesStyle);
      headG += accHead(acc.head);
      headG += "</g></g>";
      upper += headG;
    } else {
      if (!o.clothesOnly) upper += R(91, 128, 18, 18, 6, S.s, 0);
    }
    var fishing = poseKey.indexOf("fish-") === 0 && !!pc.rod;
    if (part !== "head") {
      if (pc.aL > RAISED) upper += armSVG(-1, pc.aL, spec);
      if (pc.aR > RAISED) upper += armSVG(1, pc.aR, spec, fishing);
    }
    if (part !== "head" && fishing) upper += rodSVG(pc, spec);
    return { defs: defsAcc.join(""), content: upper, pc: pc, poseKey: poseKey };
  }

  function wrapPose(inner, poseKey, pc) {
    var shadow = '<ellipse class="char-shadow" cx="100" cy="251" rx="' + (poseKey === "jump" ? 30 : 44) + '" ry="6.5" fill="#3d2c29" opacity="' + (poseKey === "jump" ? 0.12 : 0.18) + '"/>';
    var g = "";
    if (pc.lie) {
      shadow = '<ellipse class="char-shadow" cx="96" cy="238" rx="84" ry="7" fill="#3d2c29" opacity=".16"/>';
      g += '<g class="char-pose" style="transform-origin:100px 190px">';
      g += R(6, 178, 60, 54, 22, "#fff7ef", 3) + L("M12 190 Q20 184 34 186", "#ffd9e4", 5, 0.8) + C(14, 228, 0, "none", 0);
      g += '<g transform="translate(112 188) scale(.76) rotate(-90) translate(-100 -150)">' + inner + "</g>";
      if (pc.sleep) {
        g += P("M70 178 C90 170 120 176 182 172 L182 236 L70 236 C64 216 64 196 70 178 Z", "#9fd4ff", 3) + clip("M70 178 C90 170 120 176 182 172 L182 236 L70 236 C64 216 64 196 70 178 Z", ST(100, 200, 7, 3, "#fff", 0) + ST(130, 216, 6, 2.6, "#fff6b0", 0) + ST(158, 196, 7, 3, "#fff", 0) + L("M60 184 Q120 176 190 182", "#fff", 5, 0.5)) + L("M70 178 C90 170 120 176 182 172", "#fff", 3, 0.6);
        g += '<g class="zzz" font-family="Fredoka, Nunito, sans-serif" font-weight="700" fill="#7a8fe0"><text x="44" y="150" font-size="22">Z</text><text x="62" y="128" font-size="17">z</text><text x="76" y="112" font-size="12">z</text></g>';
      }
      g += "</g>";
    } else {
      var tf = pc.dy ? ' transform="translate(0 ' + pc.dy + ')"' : "";
      g += '<g class="char-pose" style="transform-origin:100px 250px"><g' + tf + ">" + inner + "</g></g>";
    }
    return shadow + g;
  }

  function renderCharacter(opts) {
    opts = opts || {};
    var w = opts.width || 130;
    var h = opts.height || Math.round((w * 260) / 200);
    var ci = charInner(opts);
    var svg =
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 200 260" class="char-svg pose-' + ci.poseKey + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="character" overflow="visible">' +
      "<defs>" + ci.defs + "</defs>" + wrapPose(ci.content, ci.poseKey, ci.pc) + "</svg>";
    return svg;
  }

  /* ---------- NPC ---------- */
  function renderNPC(npc) {
    npc = npc || {};
    var role = npc.role || "";
    var male = npc.gender === "m" || npc.gender === "male" || npc.gender === "boy" || npc.gender === "man";
    var hairStyle = npc.hair || (role === "baker" ? "chef" : male ? "short" : "bob");
    var hairC = npc.hairC || npc.hairColor || (male ? "#4a3225" : "#6b3f2a");
    var outfitKey = npc.outfit;
    var spec = null;
    if (!OUTFITS[outfitKey]) {
      if (role === "baker" && !npc.outfit) outfitKey = "baker";
      else {
        outfitKey = "";
        spec = genericOutfit(npc.outfit, male ? "male" : "female", role);
      }
    }
    var hat = "";
    var capC = npc.capC || "#e8454f";
    if (hairStyle === "cap") {
      hat =
        P("M52 82 C50 36 150 36 148 82 Q100 70 52 82 Z", capC, 3) + L("M66 54 C76 44 92 42 104 44", "#fff", 5, 0.33) +
        P("M56 80 Q100 96 156 82 Q150 74 140 76 Q100 68 60 76 Z", darken(capC, 0.12), 3) + C(100, 38, 4, darken(capC, 0.25), 2);
    } else if (hairStyle === "chef") {
      hat =
        P("M64 54 C42 50 40 22 66 20 C70 4 98 2 104 14 C120 2 148 8 142 24 C164 28 156 54 136 54 Z", "#fffdf8", 3) +
        R(62, 50, 76, 15, 4, "#fffdf8", 3) + L("M74 52 L74 62", "#e8dcc8", 2) + L("M100 52 L100 62", "#e8dcc8", 2) + L("M126 52 L126 62", "#e8dcc8", 2) + L("M70 30 Q82 22 94 28", "#e8dcc8", 3, 0.7);
    }
    var hh = npc.height;
    var h;
    if (!hh) h = 130;
    else if (hh <= 3) h = Math.round(130 * hh);
    else h = hh;
    var w = Math.round((h * 200) / 260);
    var o = {
      outfit: outfitKey,
      outfitSpec: spec,
      hair: hairStyle === "cap" || hairStyle === "chef" ? hairStyle : hairStyle,
      hairColor: hairC,
      skinTone: npc.skin || "peach",
      expression: npc.expression || "happy",
      accessories: {},
      pose: npc.pose || "stand",
      npcFlag: true,
      npcHat: hat,
      glassesStyle: "round"
    };
    if (npc.accessories) o.accessories = Object.assign({}, npc.accessories);
    if (npc.glasses) o.accessories.face = "glasses";
    if (npc.beard) o.beard = true;
    var ci = charInner(o);
    var poseCls = npc.pose ? " pose-" + ci.poseKey : "";
    return (
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 200 260" class="char-svg npc-svg npc-' + (role || "npc") + poseCls + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (role || "npc") + '" overflow="visible">' +
      "<defs>" + ci.defs + "</defs>" + wrapPose(ci.content, ci.poseKey, ci.pc) + "</svg>"
    );
  }

  /* ---------- pets ---------- */
  function petEyes(lx, rx, y, o, r) {
    r = r || 4.6;
    if (o.sleeping) return L("M" + (lx - 5) + " " + y + " Q" + lx + " " + (y + 5) + " " + (lx + 5) + " " + y, OL, 3) + L("M" + (rx - 5) + " " + y + " Q" + rx + " " + (y + 5) + " " + (rx + 5) + " " + y, OL, 3);
    var s = E(lx, y, r, r * 1.2, OL, 0) + C(lx + 1.6, y - 2, 1.8, "#fff", 0) + E(rx, y, r, r * 1.2, OL, 0) + C(rx + 1.6, y - 2, 1.8, "#fff", 0);
    if (o.happy) s += C(lx - 1.8, y + 3, 0.9, "#fff", 0, 'opacity=".8"') + C(rx - 1.8, y + 3, 0.9, "#fff", 0, 'opacity=".8"');
    return s;
  }
  function petCheeks(lx, rx, y, o) {
    return E(lx, y, 6.5, 4.5, "#ff8fa3", 0, 'opacity="' + (o.happy ? 0.75 : 0.5) + '"') + E(rx, y, 6.5, 4.5, "#ff8fa3", 0, 'opacity="' + (o.happy ? 0.75 : 0.5) + '"');
  }
  function petZzz(o) {
    if (!o.sleeping) return "";
    return '<g class="zzz" font-family="Fredoka, Nunito, sans-serif" font-weight="700" fill="#7a8fe0"><text x="86" y="26" font-size="16">Z</text><text x="98" y="14" font-size="11">z</text></g>';
  }
  function petHappyFx(o) {
    if (!o.happy || o.sleeping) return "";
    return '<g class="pet-fx">' + P(heartPath(100, 18, 5), "#ff6b9d", 1.6) + sparkle(18, 22, 6, "#ffd23f") + "</g>";
  }
  var PETS = {
    dragon: function (o) {
      var g = "#5fd08a";
      var dg = "#3fae6c";
      var s = "";
      s += P("M84 92 C108 96 116 78 106 70 C104 78 98 82 90 82Z", g, 3) + P("M104 66 L114 62 L110 72Z", "#ffb02e", 2);
      s += P("M30 76 C14 66 12 52 22 46 C26 56 34 62 42 66Z", "#b388ff", 3) + P("M90 76 C106 66 108 52 98 46 C94 56 86 62 78 66Z", "#b388ff", 3);
      s += E(60, 88, 28, 20, g, 3) + E(60, 92, 17, 14, "#fff0b8", 2) + L("M50 88 Q60 92 70 88", "#f0d98a", 2) + L("M50 96 Q60 100 70 96", "#f0d98a", 2);
      s += E(42, 104, 9, 5.5, dg, 3) + E(78, 104, 9, 5.5, dg, 3);
      s += P("M44 28 L40 12 L54 22Z", "#ffb02e", 2.6) + P("M76 28 L80 12 L66 22Z", "#ffb02e", 2.6);
      s += C(60, 50, 30, g, 3) + L("M42 36 Q52 28 64 28", "#fff", 4, 0.3);
      s += dots([[48, 34], [72, 33], [60, 29]], 2.4, dg, 0.7);
      s += E(60, 62, 15, 11, lighten(g, 0.35), 2.4) + C(54, 60, 1.6, dg, 0) + C(66, 60, 1.6, dg, 0);
      s += petEyes(46, 74, 48, o, 4.8) + petCheeks(38, 82, 58, o);
      s += o.happy ? P("M54 66 Q60 74 66 66 Z", "#8f2d3a", 2) : L("M55 66 Q60 70 65 66", OL, 2.4);
      if (o.happy) s += '<g class="pet-fx">' + P("M62 76 Q66 70 70 76 Q68 82 62 76Z", "#ffb02e", 0) + "</g>";
      return s;
    },
    puppy: function (o) {
      var t = "#e6b87a";
      var d = "#a87a4a";
      var s = "";
      s += P("M82 90 C106 92 108 72 98 70 C98 80 92 84 84 84Z", t, 3);
      s += E(60, 90, 24, 18, t, 3) + E(60, 94, 14, 12, "#fff1d6", 2);
      s += E(44, 106, 9, 5.5, t, 3) + E(76, 106, 9, 5.5, t, 3);
      s += P("M32 36 C14 40 14 70 26 72 C38 70 42 52 40 40Z", d, 3) + P("M88 36 C106 40 106 70 94 72 C82 70 78 52 80 40Z", d, 3);
      s += C(60, 52, 30, t, 3) + E(48, 44, 8, 7, d, 0, 'opacity=".9"');
      s += E(60, 62, 15, 12, "#fff1d6", 2.4);
      s += petEyes(46, 74, 50, o, 4.8) + petCheeks(36, 84, 62, o);
      s += E(60, 58, 5.8, 4, OL, 0) + C(58.4, 56.6, 1.4, "#fff", 0, 'opacity=".7"');
      s += L("M60 62 L60 66", OL, 2.2) + L("M60 66 Q54 71 50 67", OL, 2.4) + L("M60 66 Q66 71 70 67", OL, 2.4);
      if (o.happy && !o.sleeping) s += P("M56 69 Q60 79 64 69 Z", "#ff7b95", 2);
      s += P("M38 74 Q60 84 82 74 L80 80 Q60 90 40 80 Z", "#e8454f", 2.6) + C(60, 87, 4, "#ffd23f", 2);
      return s;
    },
    kitten: function (o) {
      var t = "#ffb25b";
      var d = "#e5883a";
      var s = "";
      s += L("M84 100 C112 100 114 70 100 66", OL, 11) + L("M84 100 C112 100 114 70 100 66", t, 7) + L("M104 72 C108 78 108 84 106 88", d, 3);
      s += E(60, 90, 24, 18, t, 3) + E(60, 94, 12, 12, "#fff6ea", 2);
      s += E(44, 106, 9, 5.5, "#fff6ea", 3) + E(76, 106, 9, 5.5, "#fff6ea", 3);
      s += P("M30 40 L28 14 L52 30Z", t, 3) + P("M90 40 L92 14 L68 30Z", t, 3) + P("M34 34 L33 21 L45 30Z", "#ffb3c1", 0) + P("M86 34 L87 21 L75 30Z", "#ffb3c1", 0);
      s += E(60, 52, 32, 27, t, 3) + L("M52 30 L53 38", d, 3) + L("M60 28 L60 37", d, 3) + L("M68 30 L67 38", d, 3);
      s += E(60, 62, 13, 9, "#fff6ea", 2);
      s += petEyes(45, 75, 50, o, 4.8) + petCheeks(36, 84, 62, o);
      s += P("M57 58 L63 58 L60 62Z", "#ff7b95", 1.6) + L("M60 62 L60 65", OL, 2) + L("M60 65 Q55 69 51 65", OL, 2.2) + L("M60 65 Q65 69 69 65", OL, 2.2);
      s += L("M28 58 L42 60", OL, 1.6) + L("M28 66 L42 64", OL, 1.6) + L("M92 58 L78 60", OL, 1.6) + L("M92 66 L78 64", OL, 1.6);
      return s;
    },
    bunny: function (o) {
      var t = "#fff5f7";
      var s = "";
      s += E(60, 92, 24, 18, t, 3) + E(60, 95, 13, 11, "#ffe3ea", 0);
      s += E(44, 106, 9, 5.5, t, 3) + E(76, 106, 9, 5.5, t, 3);
      s += C(86, 98, 9, "#fff", 3) + L("M82 94 Q86 91 90 94", "#ffe3ea", 2);
      s += E(44, 22, 9, 26, t, 3, 'transform="rotate(-8 44 22)"') + E(44, 24, 4.5, 19, "#ffb3c1", 0, 'transform="rotate(-8 44 22)"');
      s += E(78, 22, 9, 26, t, 3, 'transform="rotate(14 78 22)"') + E(78, 26, 4.5, 17, "#ffb3c1", 0, 'transform="rotate(14 78 22)"');
      s += C(60, 58, 28, t, 3) + L("M44 44 Q52 38 62 38", "#ffe3ea", 3, 0.8);
      s += petEyes(48, 72, 56, o, 4.6) + petCheeks(38, 82, 66, o);
      s += P("M57 63 L63 63 L60 67Z", "#ff7b95", 1.6) + L("M60 67 L60 70", OL, 2) + L("M60 70 Q55 74 51 70", OL, 2.2) + L("M60 70 Q65 74 69 70", OL, 2.2);
      if (o.happy && !o.sleeping) s += R(56.5, 71, 7, 6, 2, "#fff", 1.8);
      return s;
    },
    chick: function (o) {
      var y = "#ffe45c";
      var d = "#f2c230";
      var s = "";
      s += L("M46 100 L46 108 M42 108 L50 108", "#ff9a3c", 3.2) + L("M74 100 L74 108 M70 108 L78 108", "#ff9a3c", 3.2);
      s += C(60, 62, 36, y, 3) + L("M40 40 Q50 30 64 30", "#fff", 5, 0.4);
      s += P("M54 28 Q52 14 58 12 Q58 20 62 26Z", y, 2.6) + P("M62 27 Q66 14 72 14 Q68 22 68 29Z", y, 2.6);
      s += E(26, 66, 8, 13, d, 3, 'transform="rotate(14 26 66)"') + E(94, 66, 8, 13, d, 3, 'transform="rotate(-14 94 66)"');
      s += petEyes(46, 74, 56, o, 4.8) + petCheeks(36, 84, 68, o);
      s += P("M54 62 Q60 58 66 62 Q64 70 60 72 Q56 70 54 62Z", "#ff9a3c", 2.4) + L("M56 65 L64 65", "#ffd29a", 1.6);
      var shell = "M22 84 L30 76 L38 86 L46 76 L54 88 L62 76 L70 88 L78 76 L86 86 L94 76 L98 84 C96 108 24 108 22 84 Z";
      s += P(shell, "#fffaf0", 3) + L("M34 94 Q60 102 86 94", "#efe3cc", 2.2, 0.8);
      return s;
    },
    unicorn: function (o) {
      var w = "#fffaff";
      var lav = "#d9c4ff";
      var rb = ["#ffb3c6", "#ffd98a", "#fff09a", "#a8ecb4", "#9fd4ff", "#c9b0ff"];
      var s = "";
      /* rainbow tail */
      s += L("M82 88 C102 84 108 98 104 108", OL, 12) + L("M82 88 C102 84 108 98 104 108", rb[0], 8.5) + L("M84 86 C100 82 106 92 106 100", rb[3], 3.5, 0.9) + L("M84 92 C98 90 102 100 100 106", rb[4], 3, 0.9);
      s += E(60, 90, 25, 18, w, 3) + E(60, 94, 13, 10, "#fff0fa", 0);
      s += E(44, 106, 8.5, 5.5, lav, 3) + E(76, 106, 8.5, 5.5, lav, 3) + L("M40 106 L48 106 M72 106 L80 106", "#fff", 1.4, 0.6);
      /* ears */
      s += P("M38 38 L34 14 L52 28 Z", w, 3) + P("M41 33 L39 21 L48 28 Z", "#ffc4dc", 0) + P("M82 38 L86 14 L68 28 Z", w, 3) + P("M79 33 L81 21 L72 28 Z", "#ffc4dc", 0);
      /* head */
      s += C(60, 54, 28, w, 3) + L("M44 38 Q52 32 62 32", lav, 3, 0.6);
      /* rainbow mane */
      var mane = [[36, 36, 8], [30, 48, 8], [30, 61, 7.5], [34, 73, 7], [48, 28, 8]];
      for (var i = 0; i < mane.length; i++) s += C(mane[i][0], mane[i][1], mane[i][2], rb[i], 2.4);
      s += P("M52 26 Q62 30 66 40 Q58 38 50 34 Z", rb[5], 2.2);
      /* golden spiral horn */
      s += P("M54 28 L60 0 L66 28 Q60 31 54 28 Z", "#ffe07a", 2.8) + L("M55.5 22 L64.5 18 M57 14 L63.5 11 M58.5 6 L61.5 5", "#f0b23a", 1.8) + L("M58 24 L60 4", "#fff", 1.3, 0.6);
      /* muzzle */
      s += E(60, 66, 14, 10, "#ffe6f4", 2.2) + E(55, 66, 1.6, 2, "#d9a0bf", 0) + E(65, 66, 1.6, 2, "#d9a0bf", 0);
      s += petEyes(47, 73, 50, o, 4.8) + petCheeks(38, 82, 60, o);
      s += o.happy && !o.sleeping ? P("M55 71 Q60 77 65 71 Z", "#ff7b95", 1.8) : L("M55 71 Q60 74 65 71", OL, 2.2);
      if (!o.sleeping) s += sparkle(96, 40, 4, "#fff6b0") + sparkle(20, 84, 3.5, "#ffd23f");
      return s;
    },
    hamster: function (o) {
      var g = "#f5c77e";
      var cream = "#fff3dc";
      var s = "";
      /* ears */
      s += C(34, 36, 9, g, 3) + C(34, 36, 4.8, "#ffb3c1", 0) + C(86, 36, 9, g, 3) + C(86, 36, 4.8, "#ffb3c1", 0);
      /* chubby body-head blob */
      s += E(60, 70, 38, 36, g, 3) + E(60, 84, 24, 20, cream, 0) + L("M34 48 Q46 38 62 37", "#fff", 4.5, 0.4);
      s += P("M52 36 Q60 30 68 36 Q60 42 52 36 Z", "#e0a85a", 0, 'opacity=".55"');
      /* puffy cheek pouches */
      s += E(34, 68, 11, 9.5, cream, 2.2) + E(86, 68, 11, 9.5, cream, 2.2);
      s += petEyes(46, 74, 54, o, 5.8);
      if (!o.sleeping) s += C(44, 50.4, 1.1, "#fff", 0) + C(72, 50.4, 1.1, "#fff", 0);
      s += petCheeks(34, 86, 68, o);
      s += E(60, 63, 3, 2.2, "#ff8fa3", 1.2) + L("M60 65 Q56 69 53 66 M60 65 Q64 69 67 66", OL, 1.8);
      s += L("M42 62 L30 60 M42 65 L30 66 M78 62 L90 60 M78 65 L90 66", OL, 1, 0.5);
      /* feet */
      s += E(44, 104, 8, 4.5, "#ffb3c1", 2.4) + E(76, 104, 8, 4.5, "#ffb3c1", 2.4);
      /* sunflower seed held in tiny paws */
      s += P("M60 72 Q67 80 64 90 Q60 94 56 90 Q53 80 60 72 Z", "#4a4552", 2) + L("M58.5 78 Q58 84 59 89 M61.5 78 Q62.5 84 61.5 89", "#f2efe6", 1.3, 0.9);
      s += E(51, 85, 5.2, 4.2, "#ffc4c4", 2.2) + E(69, 85, 5.2, 4.2, "#ffc4c4", 2.2);
      return s;
    },
    fox: function (o) {
      var t = "#ff9a4d";
      var d = "#e0762e";
      var cream = "#fff3e0";
      var s = "";
      /* fluffy white-tipped tail */
      s += P("M80 98 C104 106 120 82 110 56 C106 48 96 50 98 60 C102 78 94 88 80 88 Z", t, 3);
      s += P("M98 60 C96 50 106 46 110 56 C113 62 112 68 109 70 C104 66 99 64 98 60 Z", cream, 2.4);
      s += L("M104 76 Q108 84 102 92", d, 2, 0.5);
      s += E(60, 90, 24, 18, t, 3) + E(60, 94, 13, 11, cream, 2);
      s += E(44, 106, 9, 5.5, "#6b3f2a", 3) + E(76, 106, 9, 5.5, "#6b3f2a", 3);
      /* big ears */
      s += P("M34 40 L26 8 L54 28 Z", t, 3) + P("M36 32 L31 15 L46 27 Z", "#5a3a2e", 0) + P("M86 40 L94 8 L66 28 Z", t, 3) + P("M84 32 L89 15 L74 27 Z", "#5a3a2e", 0);
      /* head + cream mask */
      s += C(60, 54, 29, t, 3) + L("M44 36 Q52 30 62 30", "#ffc48f", 3.5, 0.8);
      s += P("M33 58 Q46 52 60 64 Q74 52 87 58 Q82 80 60 82 Q38 80 33 58 Z", cream, 2.2);
      s += petEyes(46, 74, 52, o, 4.8) + petCheeks(38, 82, 64, o);
      s += E(60, 66, 4.2, 3, OL, 0) + C(58.8, 65, 1.1, "#fff", 0, 'opacity=".7"');
      s += L("M60 69 L60 71 M60 71 Q56 75 52 72 M60 71 Q64 75 68 72", OL, 2);
      if (o.happy && !o.sleeping) s += P("M57 73 Q60 79 63 73 Z", "#ff7b95", 1.6);
      return s;
    }
  };
  var PET_KEYS = ["dragon", "puppy", "kitten", "bunny", "chick", "unicorn", "hamster", "fox"];

  function renderPet(petKey, opts) {
    opts = opts || {};
    defsAcc = [];
    petKey = al(ALIAS.pet, petKey);
    var key = PETS[petKey] ? petKey : "puppy";
    var w = opts.width || 90;
    var h = opts.height || Math.round((w * 110) / 120);
    var body = PETS[key](opts);
    var cls = "pet-svg pet-" + key + (opts.happy ? " is-happy" : "") + (opts.sleeping ? " is-sleeping" : "");
    return (
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 120 110" class="' + cls + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + key + '" overflow="visible">' +
      '<ellipse class="pet-shadow" cx="60" cy="108" rx="34" ry="4.5" fill="#3d2c29" opacity=".16"/>' +
      '<g class="pet-body">' + body + "</g>" + petHappyFx(opts) + petZzz(opts) + "</svg>"
    );
  }

  /* ---------- travel rider ---------- */
  function renderTravelRider(opts) {
    opts = opts || {};
    var mode = opts.mode || "walk";
    var base = {
      outfit: opts.outfit || "dress",
      hair: opts.hair || "long",
      hairColor: opts.hairColor || "#6b3f2a",
      skinTone: opts.skinTone || "peach",
      expression: "happy",
      face: opts.face,
      accessories: opts.accessories || {}
    };
    if (mode === "walk") {
      var ww = opts.width || 64;
      base.pose = "walk";
      base.width = ww;
      base.height = opts.height || Math.round((ww * 260) / 200);
      return renderCharacter(base).replace('class="char-svg', 'class="rider-svg rider-walk char-svg');
    }
    var vk = opts.vehicleKey || (mode === "car" ? "car-red" : "bike-pink");
    var veh = TT.art._vehicle ? TT.art._vehicle(vk, opts.color, opts.accent) : null;
    var w = opts.width || 130;
    var h = opts.height || Math.round((w * 170) / 200);
    var seat = veh ? veh.seat : { x: 100, y: 88 };
    var kind = veh ? veh.kind : mode;
    base.pose = mode === "car" ? "drive" : "ride";
    var ci = charInner(base);
    var sc = kind === "car" ? 0.46 : 0.5;
    var hipX = 100;
    var hipY = 196 + 20;
    var tx = seat.x - hipX * sc;
    var ty = 50 + seat.y - hipY * sc;
    var svg =
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 200 170" class="rider-svg rider-' + mode + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + mode + '" overflow="visible">' +
      "<defs>" + ci.defs + "</defs>" +
      '<ellipse class="rider-shadow" cx="100" cy="162" rx="70" ry="6" fill="#3d2c29" opacity=".16"/>' +
      '<g class="rider-bob">' +
      '<g transform="translate(0 50)">' + (veh ? veh.back : "") + "</g>" +
      '<g class="rider-char" transform="translate(' + f(tx) + " " + f(ty) + ") scale(" + sc + ')"><g transform="translate(0 20)">' + ci.content + "</g></g>" +
      '<g transform="translate(0 50)">' + (veh ? veh.front : "") + "</g>" +
      "</g></svg>";
    return svg;
  }

  TT.art.renderCharacter = renderCharacter;
  TT.art.renderNPC = renderNPC;
  TT.art.renderPet = renderPet;
  TT.art.renderTravelRider = renderTravelRider;

  /* shared internals for sibling art files */
  TT.art._char = {
    OL: OL,
    nid: nid,
    skinOf: skinOf,
    hairParts: hairParts,
    charInner: charInner,
    outfitKeys: OUTFIT_KEYS,
    petKeys: PET_KEYS,
    accHead: accHead,
    accFace: accFace,
    accBack: accBack,
    mix: mix,
    lighten: lighten,
    darken: darken
  };
})();

