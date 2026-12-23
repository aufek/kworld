/* Tiny Prototype - art for the wider world: the castle, the airport, the
   airplane, and the countries she can fly to (backdrops, landmarks, animals,
   foods and flags).  Plain browser JS (no modules). */
(function () {
  var TT = (window.TT = window.TT || {});
  TT.art = TT.art || {};
  var K = TT.art._sc;
  var OL = K.OL;
  var P = K.P;
  var L = K.L;
  var C = K.C;
  var E = K.E;
  var R = K.R;
  var ST = K.ST;
  var f = K.f;
  var lg = K.lg;
  var lg3 = K.lg3;
  var rg = K.rg;
  var lighten = K.lighten;
  var darken = K.darken;
  var sparkle = K.sparkle;
  var heartPath = K.heartPath;
  var flower = K.flower;
  var cloud = K.cloud;
  var cherry = K.cherry;
  var bush = K.bush;
  var flowerPatch = K.flowerPatch;
  var halo = K.halo;
  var fairyString = K.fairyString;
  var wrap = K.svgWrap;

  function small(vb, inner, cls, size, par) {
    return wrap(vb, inner, cls, { par: par || "xMidYMax meet", w: size, h: size });
  }

  /* =====================================================
     CASTLE THRONE ROOM (840 x 480)
     ===================================================== */
  function archWindow(x, y, w, h) {
    var r = w / 2;
    var d = "M" + x + " " + (y + h) + " V" + (y + r) + " A" + r + " " + r + " 0 0 1 " + (x + w) + " " + (y + r) + " V" + (y + h) + "Z";
    var s = P(d, lg("#8fd2ff", "#e6f6ff"), 0);
    s += cloud(x + w * 0.35, y + h * 0.4, 0.7, 0.95);
    /* a far-away tower on a green hill */
    s += P("M" + x + " " + (y + h) + " Q" + (x + w * 0.4) + " " + (y + h * 0.72) + " " + (x + w) + " " + (y + h * 0.82) + " V" + (y + h) + "Z", "#8fd17a", 0);
    s += R(x + w * 0.62, y + h * 0.5, w * 0.14, h * 0.28, 1, "#e6def2", 1.6) + P("M" + (x + w * 0.6) + " " + (y + h * 0.5) + " L" + (x + w * 0.69) + " " + (y + h * 0.38) + " L" + (x + w * 0.78) + " " + (y + h * 0.5) + "Z", "#b388ff", 1.6);
    s += P(d, "none", 5) + L("M" + (x + r) + " " + y + " V" + (y + h) + " M" + x + " " + (y + h * 0.55) + " H" + (x + w), "#8e84a6", 4);
    s += R(x - 10, y + h - 2, w + 20, 12, 4, "#cfc3e3", 3);
    return s;
  }
  function banner(x, y, c1, c2) {
    return (
      R(x - 30, y - 6, 60, 8, 3, "#c98a52", 2.4) +
      P("M" + (x - 24) + " " + y + " H" + (x + 24) + " V" + (y + 120) + " L" + x + " " + (y + 100) + " L" + (x - 24) + " " + (y + 120) + "Z", c1, 3) +
      L("M" + (x - 18) + " " + (y + 6) + " V" + (y + 104), c2, 3, 0.8) + L("M" + (x + 18) + " " + (y + 6) + " V" + (y + 104), c2, 3, 0.8) +
      crownShape(x, y + 52, 14, "#ffd23f")
    );
  }
  function crownShape(cx, cy, s, fill) {
    return (
      P("M" + (cx - s) + " " + (cy + s * 0.6) + " L" + (cx - s) + " " + (cy - s * 0.4) + " L" + (cx - s * 0.5) + " " + cy + " L" + cx + " " + (cy - s * 0.8) + " L" + (cx + s * 0.5) + " " + cy + " L" + (cx + s) + " " + (cy - s * 0.4) + " L" + (cx + s) + " " + (cy + s * 0.6) + "Z", fill, 2.2) +
      C(cx, cy - s * 0.8, s * 0.16, "#ff6b9d", 1.2) + C(cx - s, cy - s * 0.4, s * 0.12, "#4db8ff", 1) + C(cx + s, cy - s * 0.4, s * 0.12, "#4db8ff", 1)
    );
  }
  function torch(x, y) {
    return (
      R(x - 5, y, 10, 30, 3, "#8e84a6", 2.4) + P("M" + (x - 12) + " " + y + " H" + (x + 12) + " L" + (x + 7) + " " + (y + 10) + " H" + (x - 7) + "Z", "#a8794a", 2.4) +
      '<g class="twinkle">' + halo(x, y - 14, 34, "#ffc46a", 0.55) + "</g>" +
      P("M" + x + " " + (y - 30) + " Q" + (x + 12) + " " + (y - 12) + " " + (x + 6) + " " + (y - 2) + " Q" + x + " " + (y + 2) + " " + (x - 6) + " " + (y - 2) + " Q" + (x - 12) + " " + (y - 12) + " " + x + " " + (y - 30) + "Z", "#ff9a3c", 2) +
      P("M" + x + " " + (y - 18) + " Q" + (x + 5) + " " + (y - 8) + " " + x + " " + (y - 4) + " Q" + (x - 5) + " " + (y - 8) + " " + x + " " + (y - 18) + "Z", "#ffe066", 0)
    );
  }
  function throne(cx, base) {
    return (
      E(cx, base + 4, 70, 9, OL, 0, 'opacity=".16"') +
      P("M" + (cx - 52) + " " + base + " V" + (base - 150) + " Q" + (cx - 52) + " " + (base - 186) + " " + cx + " " + (base - 196) + " Q" + (cx + 52) + " " + (base - 186) + " " + (cx + 52) + " " + (base - 150) + " V" + base + "Z", "#ffd23f", 3.4) +
      P("M" + (cx - 38) + " " + (base - 60) + " V" + (base - 144) + " Q" + (cx - 38) + " " + (base - 170) + " " + cx + " " + (base - 178) + " Q" + (cx + 38) + " " + (base - 170) + " " + (cx + 38) + " " + (base - 144) + " V" + (base - 60) + "Z", "#e8454f", 3) +
      crownShape(cx, base - 132, 16, "#ffd23f") + P(heartPath(cx, base - 96, 9), "#ff9ec0", 2) +
      R(cx - 66, base - 66, 132, 26, 8, "#e8454f", 3) + L("M" + (cx - 56) + " " + (base - 58) + " H" + (cx + 56), "#fff", 3, 0.4) +
      R(cx - 72, base - 96, 18, 64, 6, "#ffd23f", 3) + R(cx + 54, base - 96, 18, 64, 6, "#ffd23f", 3) + C(cx - 63, base - 100, 9, "#ffd23f", 2.6) + C(cx + 63, base - 100, 9, "#ffd23f", 2.6) +
      R(cx - 60, base - 40, 14, 40, 4, "#e8a817", 2.6) + R(cx + 46, base - 40, 14, 40, 4, "#e8a817", 2.6) +
      C(cx - 63, base - 100, 3, "#4db8ff", 0) + C(cx + 63, base - 100, 3, "#4db8ff", 0) + sparkle(cx + 44, base - 176, 7, "#fff")
    );
  }
  function castleBackdropSVG() {
    K.reset();
    var s = "";
    var i;
    var j;
    s += R(0, 0, 840, 480, 0, "#e9e2f4", 0);
    for (i = 0; i < 11; i++) {
      var yy = 20 + i * 34;
      if (yy > 330) break;
      s += L("M0 " + yy + " H840", "#d6cbe8", 2);
      for (j = 0; j < 15; j++) s += L("M" + (j * 64 + (i % 2) * 32) + " " + (yy - 34) + " V" + yy, "#d6cbe8", 2);
    }
    s += archWindow(80, 54, 120, 190) + archWindow(640, 54, 120, 190);
    s += banner(262, 30, "#ff9ec0", "#fff") + banner(578, 30, "#8fd2ff", "#fff");
    s += torch(330, 150) + torch(510, 150);
    /* chandelier */
    s += L("M420 0 V30", OL, 2.4) + E(420, 50, 66, 14, "#ffd23f", 3) + E(420, 46, 50, 8, "#ffe680", 0);
    [-48, -24, 0, 24, 48].forEach(function (dx) {
      s += R(420 + dx - 4, 24, 8, 18, 2, "#fffaf0", 2) + '<g class="twinkle">' + halo(420 + dx, 18, 14, "#ffe680", 0.7) + "</g>" + P("M" + (420 + dx) + " 12 q5 6 0 12 q-5 -6 0 -12Z", "#ff9a3c", 1.4);
    });
    s += fairyString(0, 8, 300, 8, 12, 10, ["#ffd23f", "#ff9ec0", "#fff"], true) + fairyString(540, 8, 840, 8, 12, 10, ["#ffd23f", "#8fd2ff", "#fff"], true);
    /* floor: pale checked tiles */
    s += R(0, 330, 840, 150, 0, "#f4eee4", 0) + L("M0 330 H840", "#cfc3e3", 6);
    for (i = -6; i < 20; i++) s += L("M" + i * 64 + " 480 L" + (i * 64 + 150) + " 330", "#e0d6c8", 2) + L("M" + i * 64 + " 330 L" + (i * 64 + 150) + " 480", "#e0d6c8", 2);
    /* the dais and the throne */
    s += R(300, 300, 240, 22, 6, "#cfc3e3", 3) + R(320, 284, 200, 20, 6, "#ddd3ee", 3);
    s += throne(420, 290);
    /* red carpet down the middle */
    s += P("M378 322 L462 322 L560 480 L280 480Z", "#e8454f", 3) + L("M390 330 L300 480 M450 330 L540 480", "#ffd23f", 3, 0.9);
    return wrap("0 0 840 480", s, "castle-svg");
  }

  function crownCushionSVG(size, empty) {
    K.reset();
    var s = E(60, 112, 30, 4, OL, 0, 'opacity=".16"') + R(44, 70, 32, 42, 4, "#ddd3ee", 3) + R(38, 64, 44, 10, 3, "#cfc3e3", 3) + R(38, 108, 44, 6, 3, "#cfc3e3", 2.4);
    s += P("M30 64 Q30 46 60 46 Q90 46 90 64 Q60 70 30 64Z", "#e8454f", 3) + C(32, 64, 3, "#ffd23f", 1.4) + C(88, 64, 3, "#ffd23f", 1.4);
    if (!empty) s += crownShape(60, 36, 18, "#ffd23f") + sparkle(84, 20, 6, "#fff") + sparkle(36, 24, 4, "#fff6b0");
    return small("0 0 120 120", s, "crown-cushion-svg", size);
  }

  /* a friendly little dragon peeking in (viewBox 0 0 160 140) */
  function dragonSVG(size, breathing) {
    K.reset();
    var s = "";
    s += P("M20 140 Q14 96 44 76 Q36 52 56 36 Q74 24 96 30 Q124 36 128 62 Q132 84 116 96 Q130 110 126 140Z", "#7fd68a", 3);
    s += P("M56 36 L50 14 L66 30Z M80 28 L80 6 L94 28Z M104 34 L114 14 L116 40Z", "#ffd23f", 2.4);
    s += P("M96 74 Q128 66 144 78 Q148 92 130 96 Q112 98 98 92Z", "#9ae3a3", 3) + C(132, 82, 2, OL, 0) + C(140, 84, 2, OL, 0);
    s += E(80, 60, 9, 11, "#fff", 2.4) + C(82, 62, 5, OL, 0) + C(84, 59, 1.6, "#fff", 0);
    s += E(64, 74, 7, 4, "#ff9ec0", 0, 'opacity=".7"') + L("M108 92 Q118 96 126 92", OL, 2.4);
    s += P("M30 98 Q8 84 4 60 Q22 72 34 76Z", "#b388ff", 2.6) + L("M8 64 L30 84", "#fff", 2, 0.5);
    s += L("M56 108 Q70 118 86 110 M60 120 Q74 128 90 122", "#4fbf6b", 2.4, 0.8);
    if (breathing) {
      s += '<g class="dragon-breath">' + C(156, 78, 6, "#ffd23f", 0) + sparkle(152, 66, 7, "#ff9ec0") + sparkle(156, 92, 6, "#ffd23f") + "</g>";
    }
    return small("0 0 160 140", s, "dragon-svg", size);
  }

  /* =====================================================
     AIRPORT TERMINAL (840 x 480)
     ===================================================== */
  function airportBackdropSVG() {
    K.reset();
    var s = "";
    var i;
    s += R(0, 0, 840, 480, 0, "#eaf4ff", 0);
    /* the big window onto the runway */
    s += R(0, 60, 840, 200, 0, lg("#8fd2ff", "#e6f6ff"), 0);
    s += cloud(120, 104, 1.1, 0.95) + cloud(470, 92, 0.9, 0.9) + cloud(720, 120, 1, 0.9);
    s += P("M0 232 Q200 210 420 226 Q640 210 840 230 V260 H0Z", "#9fd990", 0) + R(0, 236, 840, 24, 0, "#8e96a6", 0) + L("M0 248 H840", "#fff", 3, 0.9, 'stroke-dasharray="26 22"');
    /* control tower */
    s += R(54, 120, 22, 116, 2, "#fff", 2.6) + R(40, 98, 50, 26, 6, "#bfe6ff", 2.6) + R(36, 94, 58, 8, 3, "#8e96a6", 2.4) + C(65, 88, 4, "#ff6b6b", 1.6);
    /* a parked airplane outside */
    s += '<g transform="translate(470 150) scale(1.1)">' + planeInner(true) + "</g>";
    for (i = 0; i <= 7; i++) s += R(i * 120 - 6, 56, 12, 208, 3, "#cfd6e4", 2.4);
    s += R(0, 52, 840, 12, 0, "#cfd6e4", 2.4) + R(0, 256, 840, 12, 0, "#cfd6e4", 2.4);
    /* signs */
    s += R(560, 12, 240, 34, 8, "#ffd23f", 3) + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="17" fill="' + OL + '" text-anchor="middle"><text x="680" y="35">✈ 출발 · DEPARTURES</text></g>';
    /* floor with shiny tiles, a suitcase and a plant */
    s += R(0, 268, 840, 212, 0, "#f4f0ea", 0) + L("M0 268 H840", "#cfd6e4", 5);
    for (i = 0; i < 14; i++) s += L("M" + i * 70 + " 268 L" + (i * 70 * 1.3 - 120) + " 480", "#e2dcd2", 2);
    s += L("M0 330 H840 M0 410 H840", "#e2dcd2", 2);
    s += R(700, 300, 60, 52, 8, "#ff9ec0", 3) + R(716, 288, 28, 14, 5, "none", 3) + L("M712 314 H748 M712 330 H748", "#fff", 3, 0.6) + C(712, 356, 5, OL, 0) + C(748, 356, 5, OL, 0);
    s += R(790, 300, 40, 52, 4, "#e8845a", 2.8) + P("M810 300 C780 270 796 240 808 274 C804 228 836 236 814 278 C834 250 850 286 810 300Z", "#4fbf6b", 2.6);
    return wrap("0 0 840 480", s, "airport-svg");
  }

  /* =====================================================
     AIRPLANE (side view facing right, viewBox 0 0 300 120)
     ===================================================== */
  function planeInner(parked) {
    var s = "";
    s += P("M40 62 L14 18 L40 18 L76 58Z", "#ff6b9d", 3) + P(heartPath(32, 34, 6), "#fff", 0);
    s += P("M26 64 C26 48 60 44 120 44 L232 44 C266 44 292 56 292 70 C292 82 270 88 240 88 L60 88 C38 88 26 78 26 64Z", "#fffaf6", 3.2);
    s += L("M40 74 H262", "#ff6b9d", 6) + L("M40 80 H254", "#ffd23f", 3);
    s += P("M250 50 C266 50 284 58 288 68 L254 66Z", "#8fd2ff", 2.4);
    for (var i = 0; i < 8; i++) s += C(84 + i * 20, 60, 5.4, "#bfe6ff", 2);
    s += P("M120 74 L176 74 L150 112 L128 112Z", "#e6e0f2", 3) + R(130, 92, 30, 12, 6, "#cfd6e4", 2.4);
    s += P("M36 62 L8 66 L10 72 L40 70Z", "#ff6b9d", 2.4);
    if (parked) s += L("M100 88 V100 M220 88 V100", OL, 3) + C(100, 102, 5, "#4a3a38", 2) + C(220, 102, 5, "#4a3a38", 2);
    return s;
  }
  function planeSVG(w) {
    K.reset();
    return wrap("0 0 300 120", planeInner(false), "plane-svg", { par: "xMidYMid meet", w: w, h: Math.round((w * 120) / 300) });
  }

  /* =====================================================
     FLAGS (viewBox 0 0 60 40)
     ===================================================== */
  var FLAGS = {
    japan: function () {
      return R(0, 0, 60, 40, 0, "#fff", 0) + C(30, 20, 11, "#e8454f", 0);
    },
    china: function () {
      var s = R(0, 0, 60, 40, 0, "#e8454f", 0) + P(K.starPath(11, 11, 7, 2.8, 5), "#ffd23f", 0);
      [[22, 4], [26, 8], [26, 14], [22, 18]].forEach(function (p) {
        s += P(K.starPath(p[0], p[1], 2.2, 0.9, 5), "#ffd23f", 0);
      });
      return s;
    },
    france: function () {
      return R(0, 0, 20, 40, 0, "#2f5bd6", 0) + R(20, 0, 20, 40, 0, "#fff", 0) + R(40, 0, 20, 40, 0, "#e8454f", 0);
    },
    usa: function () {
      var s = "";
      for (var i = 0; i < 7; i++) s += R(0, i * 5.72, 60, 5.72, 0, i % 2 ? "#fff" : "#e8454f", 0);
      s += R(0, 0, 26, 20, 0, "#2f4fa8", 0);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) s += C(3 + c * 5, 3 + r * 4.6, 0.9, "#fff", 0);
      return s;
    },
    egypt: function () {
      return R(0, 0, 60, 13.4, 0, "#e8454f", 0) + R(0, 13.3, 60, 13.4, 0, "#fff", 0) + R(0, 26.6, 60, 13.4, 0, "#2e2a26", 0) + P("M26 16 L30 24 L34 16 L30 19Z", "#e0a82e", 0);
    },
    australia: function () {
      var s = R(0, 0, 60, 40, 0, "#2f3f9e", 0);
      s += R(0, 0, 28, 18, 0, "#2f3f9e", 0) + L("M0 0 L28 18 M28 0 L0 18", "#fff", 4) + L("M0 0 L28 18 M28 0 L0 18", "#e8454f", 1.4) + L("M14 0 V18 M0 9 H28", "#fff", 5) + L("M14 0 V18 M0 9 H28", "#e8454f", 2.6);
      [[14, 30, 3.4], [44, 8, 2], [52, 16, 2], [44, 32, 2.2], [38, 18, 2]].forEach(function (p) {
        s += P(K.starPath(p[0], p[1], p[2], p[2] * 0.45, 7), "#fff", 0);
      });
      return s;
    }
  };
  function flagSVG(key, w) {
    K.reset();
    var fn = FLAGS[key] || FLAGS.japan;
    var h = Math.round((w * 40) / 60);
    return wrap("0 0 60 40", fn() + R(0, 0, 60, 40, 2, "none", 2.4), "flag-svg flag-" + key, { par: "none", w: w, h: h });
  }

  /* =====================================================
     COUNTRY BACKDROPS (840 x 480) - the landmark, animal and
     food stall are separate tappable pieces drawn below.
     ===================================================== */
  function lantern(x, y) {
    return L("M" + x + " " + (y - 14) + " V" + (y - 6), OL, 1.6) + E(x, y + 6, 11, 13, "#e8454f", 2.4) + R(x - 6, y - 8, 12, 4, 1, "#ffd23f", 1.4) + R(x - 6, y + 17, 12, 4, 1, "#ffd23f", 1.4) + L("M" + x + " " + (y - 6) + " V" + (y + 18), "#ff9a3c", 1.4, 0.7);
  }
  function bamboo(x, h) {
    var s = "";
    for (var y = 330; y > 330 - h; y -= 34) s += R(x, y - 34, 12, 34, 4, "#6fc46a", 2.2);
    return s + P("M" + (x + 12) + " " + (360 - h) + " Q" + (x + 34) + " " + (350 - h) + " " + (x + 40) + " " + (366 - h) + " Q" + (x + 24) + " " + (366 - h) + " " + (x + 12) + " " + (366 - h) + "Z", "#4fbf6b", 1.8);
  }
  function palm(x, y, s) {
    var p = '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + P("M-4 0 Q8 -40 0 -90 L10 -90 Q18 -40 6 0Z", "#b07a48", 2.6);
    [[-50, -70], [50, -70], [-36, -110], [40, -110]].forEach(function (fr, k) {
      p += P("M5 -90 Q" + fr[0] * 0.5 + " " + (fr[1] - 30) + " " + fr[0] + " " + fr[1] + " Q" + fr[0] * 0.4 + " " + (fr[1] - 6) + " 5 -84Z", k % 2 ? "#4fbf6b" : "#3fae6c", 2.4);
    });
    return p + "</g>";
  }
  function tripBackdropSVG(key) {
    K.reset();
    var c = (TT.DATA.COUNTRIES && TT.DATA.COUNTRIES[key]) || { sky: ["#bfe6ff", "#eaf7ff"], ground: "#9bd48c" };
    var s = R(0, 0, 840, 480, 0, lg(c.sky[0], c.sky[1]), 0);
    var i;
    s += C(720, 80, 34, key === "egypt" ? "#fff0a0" : "#ffe680", 0) + C(720, 80, 54, "#fff2a0", 0, 'opacity=".35"');
    s += cloud(160, 70, 1, 0.9) + cloud(470, 110, 0.8, 0.85);
    if (key === "egypt") {
      s += P("M0 300 Q140 250 300 290 Q460 240 620 286 Q740 256 840 280 V340 H0Z", "#ecc27a", 0) + P("M0 320 Q200 290 420 318 Q640 292 840 316 V340 H0Z", "#f2d08a", 0);
    } else if (c.sea) {
      s += R(0, 258, 840, 80, 0, "#6cc4ee", 0) + L("M0 258 H840", "#fff", 4, 0.8);
      for (i = 0; i < 8; i++) s += '<g class="twinkle" style="animation-delay:' + ((i * 0.37) % 2).toFixed(2) + 's">' + L("M" + (40 + i * 104) + " " + (280 + (i % 3) * 14) + " q8 -6 16 0 t16 0", "#fff", 2.4, 0.8) + "</g>";
    } else {
      s += P("M0 290 Q160 230 330 280 Q500 226 680 276 Q780 252 840 266 V340 H0Z", lighten(c.ground, 0.25), 0);
    }
    /* the ground she stands on */
    s += P("M0 330 Q420 316 840 330 V480 H0Z", c.ground, 0) + L("M0 330 Q420 316 840 330", darken(c.ground, 0.15), 4, 0.6);
    switch (key) {
      case "japan":
        s += cherry(70, 334, 1.6) + cherry(800, 340, 1.3);
        s += '<g transform="translate(150 330)">' + R(-46, -120, 12, 120, 2, "#e8454f", 2.6) + R(34, -120, 12, 120, 2, "#e8454f", 2.6) + P("M-66 -128 Q0 -140 66 -128 L62 -116 Q0 -126 -62 -116Z", "#e8454f", 2.8) + R(-54, -104, 108, 10, 2, "#e8454f", 2.4) + R(-70, -134, 140, 8, 4, "#3d2c29", 2) + "</g>";
        for (i = 0; i < 12; i++) s += E(60 + i * 66, 360 + (i % 3) * 30, 4, 2.6, "#ffb3cf", 0, 'opacity=".9"');
        break;
      case "china":
        s += bamboo(18, 220) + bamboo(40, 170) + bamboo(780, 200) + bamboo(804, 250);
        s += L("M90 40 Q420 90 750 40", OL, 2, 0.6);
        [160, 290, 420, 550, 680].forEach(function (x, k) {
          s += lantern(x, 66 + (k === 2 ? 8 : k % 2 ? 4 : 0));
        });
        break;
      case "france":
        s += R(0, 160, 130, 170, 0, "#fff3e0", 2.6) + R(16, 200, 40, 50, 3, "#bfe6ff", 2.4) + R(74, 200, 40, 50, 3, "#bfe6ff", 2.4);
        for (i = 0; i < 5; i++) s += P("M" + i * 28 + " 150 H" + (i * 28 + 28) + " V176 Q" + (i * 28 + 14) + " 186 " + i * 28 + " 176Z", i % 2 ? "#fff" : "#e8454f", 2.2);
        s += R(18, 252, 36, 8, 3, "#c96a4a", 1.6) + flower(28, 248, 4, "#ff6b9d", "#ffd23f") + flower(44, 248, 4, "#ffd23f", "#ff6b9d");
        s += L("M790 330 V196", OL, 5) + L("M790 330 V196", "#4a3a38", 3) + R(776, 180, 28, 22, 6, "#ffe680", 2.6) + P("M772 182 L790 166 L808 182Z", "#4a3a38", 2.4);
        break;
      case "usa":
        [[0, 150, 54], [56, 110, 48], [106, 170, 40], [740, 130, 50], [792, 90, 48]].forEach(function (b) {
          s += R(b[0], b[1], b[2], 258 - b[1], 2, "#a9b6cf", 2.4);
          for (var wy = b[1] + 12; wy < 248; wy += 18) for (var wx = b[0] + 8; wx < b[0] + b[2] - 8; wx += 14) s += R(wx, wy, 6, 8, 1, "#fff6b0", 0);
        });
        s += R(80, 330, 90, 30, 8, "#ffd23f", 3) + R(96, 318, 52, 18, 6, "#ffd23f", 3) + R(102, 322, 18, 10, 2, "#bfe6ff", 1.8) + R(124, 322, 18, 10, 2, "#bfe6ff", 1.8) + C(102, 362, 9, "#4a3a38", 2.4) + C(150, 362, 9, "#4a3a38", 2.4) + R(112, 312, 20, 7, 2, "#fff", 1.8);
        break;
      case "egypt":
        s += palm(70, 340, 1.1) + palm(790, 336, 0.95);
        s += P("M560 300 L610 220 L660 300Z", "#e0b060", 2.4) + L("M610 220 L626 300", "#c99a48", 2, 0.7);
        break;
      case "australia":
        s += palm(800, 336, 1) + R(30, 240, 16, 100, 8, "#ff8a5b", 2.6) + L("M38 244 V336", "#fff", 3, 0.7);
        s += E(150, 350, 40, 9, "#ffd23f", 2.4) + R(140, 312, 4, 40, 2, "#fff", 2) + P("M100 316 Q142 270 184 316Z", "#ff6b9d", 2.6);
        break;
    }
    return wrap("0 0 840 480", s, "trip-svg trip-" + key);
  }

  /* landmarks (viewBox 0 0 300 300, standing on y=296) */
  var LANDMARK = {
    japan: function () {
      return (
        P("M0 296 L110 90 Q150 70 190 90 L300 296Z", "#7f9fd6", 3) + P("M110 90 Q150 70 190 90 L214 136 Q196 124 182 140 Q168 124 150 142 Q134 124 118 140 Q104 124 86 136Z", "#fff", 2.6) +
        L("M60 240 L120 150 M210 170 L250 240", "#9cb6e6", 4, 0.6) + P("M0 296 Q150 250 300 296Z", "#8fd17a", 2.4)
      );
    },
    china: function () {
      var s = P("M0 296 L0 214 Q80 180 150 196 Q220 210 300 170 L300 296Z", "#8fd17a", 0);
      s += P("M0 236 Q80 200 150 216 Q220 230 300 190 L300 214 Q220 252 150 238 Q80 222 0 258Z", "#d9c49a", 2.6);
      for (var i = 0; i < 15; i++) {
        var x = i * 20 + 4;
        var y = 236 - Math.sin((i / 14) * Math.PI * 0.9) * 20 - (i > 9 ? (i - 9) * 6 : 0);
        s += R(x, y - 12, 10, 12, 1, "#d9c49a", 2);
      }
      s += R(120, 150, 50, 66, 3, "#d9c49a", 3) + P("M110 152 L145 126 L180 152Z", "#e8454f", 3) + R(136, 176, 18, 40, 8, "#8a5a3c", 2.4);
      return s;
    },
    france: function () {
      return (
        P("M150 8 L160 70 L176 150 L206 230 L240 296 L196 296 Q150 236 104 296 L60 296 L94 230 L124 150 L140 70Z", "#b08a5a", 3.2) +
        R(112, 144, 76, 10, 2, "#9a7448", 2.6) + R(86, 222, 128, 12, 2, "#9a7448", 2.6) +
        L("M140 70 L176 150 M160 70 L124 150 M124 150 L206 230 M176 150 L94 230", "#7a5a38", 2, 0.6) + L("M150 8 V-6", OL, 2.4) + C(150, 60, 3, "#ffe680", 0)
      );
    },
    usa: function () {
      return (
        R(110, 220, 80, 76, 3, "#8fb8a6", 3) + R(98, 206, 104, 18, 3, "#8fb8a6", 3) +
        P("M118 206 Q112 150 130 110 L170 110 Q188 150 182 206Z", "#7fd0b0", 3) + C(150, 92, 20, "#7fd0b0", 3) +
        P("M132 78 L126 58 L140 72 L146 50 L154 72 L164 52 L166 74 L178 60 L170 80Z", "#7fd0b0", 2.4) +
        L("M172 110 L196 40", OL, 9) + L("M172 110 L196 40", "#7fd0b0", 6) + P("M188 40 Q196 14 204 40Z", "#ffd23f", 2.4) + '<g class="twinkle">' + halo(196, 26, 18, "#ffd23f", 0.6) + "</g>" +
        R(124, 140, 24, 30, 3, "#6abf9e", 2.2) + C(144, 92, 2, OL, 0) + C(156, 92, 2, OL, 0)
      );
    },
    egypt: function () {
      return (
        P("M40 296 L150 60 L260 296Z", "#e8c070", 3.2) + P("M150 60 L180 296 L260 296Z", "#d4a654", 0) + L("M150 60 L180 296", OL, 2, 0.4) +
        L("M92 180 H208 M72 224 H228 M114 134 H186 M56 260 H244", "#c99a48", 2, 0.7) + P("M262 296 L282 254 L300 296Z", "#e8c070", 2.4)
      );
    },
    australia: function () {
      var s = R(0, 262, 300, 34, 3, "#e8d8c0", 3);
      [[30, 140, 262], [90, 70, 262], [150, 40, 262], [210, 90, 262]].forEach(function (sh, k) {
        s += P("M" + sh[0] + " " + sh[2] + " Q" + (sh[0] + 6) + " " + sh[1] + " " + (sh[0] + 80 - k * 6) + " " + (sh[1] - 10) + " Q" + (sh[0] + 64) + " " + ((sh[1] + sh[2]) / 2) + " " + (sh[0] + 76) + " " + sh[2] + "Z", "#fffaf0", 3);
        s += L("M" + (sh[0] + 10) + " " + (sh[2] - 10) + " Q" + (sh[0] + 14) + " " + (sh[1] + 30) + " " + (sh[0] + 60) + " " + (sh[1] + 6), "#d6cbe8", 2);
      });
      return s + P("M0 296 Q150 284 300 296", "none", 2.4);
    }
  };
  function landmarkSVG(key, size) {
    K.reset();
    var fn = LANDMARK[key] || LANDMARK.japan;
    return small("-6 -20 312 320", fn(), "landmark-svg landmark-" + key, size);
  }

  /* animals (viewBox 0 0 120 120, feet on y=112) */
  var ANIMAL = {
    deer: function () {
      return (
        E(60, 114, 36, 4, OL, 0, 'opacity=".16"') + R(34, 84, 8, 28, 3, "#c98a52", 2.4) + R(76, 84, 8, 28, 3, "#c98a52", 2.4) + E(58, 76, 34, 20, "#d9a066", 3) + C(46, 72, 3, "#fff", 0) + C(64, 80, 3, "#fff", 0) + C(56, 66, 2.6, "#fff", 0) +
        P("M80 70 L88 40 L100 40 L96 74Z", "#d9a066", 3) + E(96, 36, 14, 11, "#d9a066", 3) + L("M90 26 L84 10 M84 16 L78 12 M98 26 L104 10 M104 16 L110 12", "#8a5a3c", 3) +
        C(100, 34, 2.2, OL, 0) + C(110, 38, 2.4, OL, 0) + E(84, 30, 6, 3, "#d9a066", 2.2)
      );
    },
    panda: function () {
      return (
        E(60, 114, 36, 4, OL, 0, 'opacity=".16"') + E(60, 84, 34, 28, "#fff", 3) + E(36, 104, 12, 9, OL, 0) + E(84, 104, 12, 9, OL, 0) + E(34, 78, 9, 14, OL, 0) + E(86, 78, 9, 14, OL, 0) +
        C(60, 42, 28, "#fff", 3) + C(38, 20, 9, OL, 0) + C(82, 20, 9, OL, 0) + E(49, 42, 7, 9, OL, 0) + E(71, 42, 7, 9, OL, 0) + C(50, 41, 2.2, "#fff", 0) + C(70, 41, 2.2, "#fff", 0) +
        E(60, 54, 4, 3, OL, 0) + L("M56 60 Q60 63 64 60", OL, 2) + E(42, 54, 5, 3, "#ffb3cf", 0, 'opacity=".8"') + E(78, 54, 5, 3, "#ffb3cf", 0, 'opacity=".8"') +
        L("M96 110 L108 40", "#6fc46a", 6) + P("M106 52 Q118 44 120 54Z", "#4fbf6b", 1.6)
      );
    },
    poodle: function () {
      var s = E(60, 114, 32, 4, OL, 0, 'opacity=".16"');
      [[30, 80], [42, 70], [56, 74], [70, 70], [82, 80], [56, 88], [40, 90], [74, 90]].forEach(function (p) {
        s += C(p[0], p[1], 11, "#fff0f6", 2.4);
      });
      s += R(34, 90, 7, 20, 3, "#fff0f6", 2.2) + R(76, 90, 7, 20, 3, "#fff0f6", 2.2) + C(37, 110, 6, "#fff0f6", 2) + C(80, 110, 6, "#fff0f6", 2);
      s += C(88, 44, 16, "#fff0f6", 2.8) + C(88, 28, 10, "#fff0f6", 2.4) + C(76, 46, 8, "#ffd9e8", 2.4) + C(100, 46, 8, "#ffd9e8", 2.4) + C(92, 44, 2, OL, 0) + C(84, 44, 2, OL, 0) + E(88, 52, 3, 2, OL, 0);
      s += R(78, 58, 20, 5, 2, "#ff6b9d", 1.8) + C(20, 66, 8, "#fff0f6", 2.2) + L("M24 72 L30 78", OL, 2);
      return s;
    },
    eagle: function () {
      return (
        E(60, 114, 26, 4, OL, 0, 'opacity=".16"') +
        P("M60 52 Q12 30 4 62 Q26 54 42 68Z", "#8a5a3c", 3) + P("M60 52 Q108 30 116 62 Q94 54 78 68Z", "#8a5a3c", 3) +
        E(60, 76, 20, 28, "#8a5a3c", 3) + C(60, 40, 16, "#fff", 3) + P("M66 42 L80 46 L68 52Z", "#ffd23f", 2.2) + C(64, 38, 2.4, OL, 0) +
        L("M52 102 L50 112 M68 102 L70 112", "#ffd23f", 4) + P("M50 100 L60 112 L70 100Z", "#fff", 2)
      );
    },
    camel: function () {
      return (
        E(60, 114, 40, 4, OL, 0, 'opacity=".16"') + R(26, 76, 8, 36, 3, "#d9a066", 2.4) + R(40, 78, 8, 34, 3, "#d9a066", 2.4) + R(70, 78, 8, 34, 3, "#d9a066", 2.4) + R(84, 76, 8, 36, 3, "#d9a066", 2.4) +
        P("M20 78 Q20 56 36 56 Q44 30 56 54 Q66 30 76 54 Q92 54 96 70 L100 44 Q104 30 114 34 Q120 40 112 44 L108 50 L104 82 Q60 92 20 78Z", "#e6b77a", 3) +
        C(112, 38, 1.8, OL, 0) + R(40, 50, 26, 10, 3, "#e8454f", 2) + L("M44 54 H62", "#ffd23f", 2)
      );
    },
    kangaroo: function () {
      return (
        E(60, 114, 34, 4, OL, 0, 'opacity=".16"') + P("M30 104 Q8 108 2 96 Q22 98 36 90Z", "#d9915a", 2.8) +
        E(56, 80, 22, 28, "#e0a06a", 3) + E(60, 88, 11, 13, "#f6d2a8", 2.2) + C(60, 82, 5, "#e0a06a", 1.6) +
        P("M40 102 L70 104 L78 112 L36 112Z", "#d9915a", 2.6) + C(66, 44, 15, "#e0a06a", 3) + P("M58 32 L54 12 L64 28Z M70 30 L76 10 L80 30Z", "#e0a06a", 2.4) +
        C(70, 42, 2.2, OL, 0) + E(80, 48, 3, 2.4, OL, 0) + L("M50 70 L42 78 M66 70 L74 76", "#d9915a", 4)
      );
    }
  };
  function animalSVG(key, size) {
    K.reset();
    var fn = ANIMAL[key] || ANIMAL.deer;
    return small("0 0 120 120", fn(), "animal-svg animal-" + key, size);
  }

  /* foods from far away (viewBox 0 0 64 64) */
  var FOOD = {
    sushi: function () {
      return E(32, 50, 26, 6, OL, 0, 'opacity=".14"') + R(8, 30, 22, 18, 7, "#fffaf0", 2.4) + P("M6 32 Q19 20 32 32Z", "#ff8a6b", 2.2) + L("M12 28 L16 24 M20 26 L24 22", "#fff", 1.6, 0.7) + R(34, 28, 22, 20, 6, "#2e3a2e", 2.4) + C(45, 38, 7, "#fffaf0", 0) + C(45, 38, 3.4, "#ff9a3c", 0);
    },
    croissant: function () {
      return E(32, 52, 24, 5, OL, 0, 'opacity=".14"') + P("M6 42 Q8 22 32 20 Q56 22 58 42 Q50 36 44 40 Q38 30 32 32 Q26 30 20 40 Q14 36 6 42Z", "#e8a33a", 2.6) + L("M20 40 Q22 30 28 26 M44 40 Q42 30 36 26", "#b8742a", 2) + L("M22 26 Q30 22 38 24", "#fff", 2, 0.5);
    },
    burger: function () {
      return E(32, 56, 24, 5, OL, 0, 'opacity=".14"') + P("M8 30 Q8 10 32 10 Q56 10 56 30Z", "#e8a33a", 2.6) + R(6, 30, 52, 6, 3, "#4fbf6b", 2) + R(8, 36, 48, 8, 4, "#8a4a2a", 2.4) + R(6, 34, 52, 4, 2, "#ffd23f", 0) + P("M8 44 H56 Q56 54 32 54 Q8 54 8 44Z", "#e8a33a", 2.6) + C(22, 18, 1.4, "#fff", 0) + C(34, 16, 1.4, "#fff", 0) + C(44, 20, 1.4, "#fff", 0);
    },
    dates: function () {
      return E(32, 54, 26, 5, OL, 0, 'opacity=".14"') + E(32, 46, 26, 8, "#fff3dc", 2.4) + E(22, 38, 8, 12, "#8a4a2a", 2.2, 'transform="rotate(-20 22 38)"') + E(36, 36, 8, 12, "#a0582e", 2.2) + E(48, 40, 8, 12, "#8a4a2a", 2.2, 'transform="rotate(20 48 40)"') + L("M34 28 Q36 26 38 28", "#fff", 1.6, 0.6);
    },
    meatpie: function () {
      return E(32, 54, 26, 5, OL, 0, 'opacity=".14"') + P("M6 38 L12 52 H52 L58 38Z", "#d9a066", 2.6) + E(32, 36, 26, 10, "#e8b469", 2.6) + L("M14 36 Q32 30 50 36", "#c98a3a", 2) + P("M28 32 Q32 22 36 32Z", "#e8454f", 1.6) + L("M22 50 V40 M32 52 V42 M42 50 V40", "#b8742a", 1.6, 0.6);
    }
  };
  function worldFoodSVG(key, size) {
    if (!FOOD[key]) return TT.art.foodSVG ? TT.art.foodSVG(key, size) : "";
    K.reset();
    return small("0 0 64 64", FOOD[key](), "food-svg food-" + key, size, "xMidYMid meet");
  }

  /* the little food cart in every country (viewBox 0 0 160 140) */
  function foodCartSVG(key, size) {
    K.reset();
    var a = { japan: "#ff9ec0", china: "#e8454f", france: "#4d7cf0", usa: "#e8454f", egypt: "#e0a82e", australia: "#3ecf8e" }[key] || "#ff9ec0";
    var s = E(80, 134, 66, 6, OL, 0, 'opacity=".16"');
    s += R(26, 30, 6, 60, 2, "#8a5a3c", 2.2) + R(128, 30, 6, 60, 2, "#8a5a3c", 2.2);
    for (var i = 0; i < 6; i++) s += P("M" + (14 + i * 22) + " 20 H" + (36 + i * 22) + " V40 Q" + (25 + i * 22) + " 50 " + (14 + i * 22) + " 40Z", i % 2 ? "#fff" : a, 2.2);
    s += R(10, 14, 140, 8, 4, darken(a, 0.2), 2.4);
    s += R(14, 84, 132, 40, 6, "#fff3dc", 3) + R(10, 78, 140, 10, 4, "#d9a066", 2.6) + C(40, 128, 9, "#4a3a38", 2.4) + C(120, 128, 9, "#4a3a38", 2.4);
    s += R(54, 94, 52, 22, 6, "#fff", 2.4);
    return small("0 0 160 140", s, "food-cart-svg", size);
  }

  /* a passport stamp (viewBox 0 0 80 80) */
  function stampSVG(key, size, got) {
    K.reset();
    var col = got ? "#e8454f" : "#cfc8bc";
    var s = C(40, 40, 34, got ? "#fff6f0" : "#f6f2ec", 3) + '<circle cx="40" cy="40" r="28" fill="none" stroke="' + col + '" stroke-width="2" stroke-dasharray="4 4"/>';
    s += '<g transform="translate(22 28) scale(.6)">' + (got ? (FLAGS[key] || FLAGS.japan)() : R(0, 0, 60, 40, 3, "#eee8e0", 0)) + "</g>";
    return small("0 0 80 80", '<g transform="rotate(-8 40 40)">' + s + "</g>", "stamp-svg", size, "xMidYMid meet");
  }

  TT.art.castleBackdropSVG = castleBackdropSVG;
  TT.art.crownCushionSVG = crownCushionSVG;
  TT.art.dragonSVG = dragonSVG;
  TT.art.airportBackdropSVG = airportBackdropSVG;
  TT.art.planeSVG = planeSVG;
  TT.art.flagSVG = flagSVG;
  TT.art.tripBackdropSVG = tripBackdropSVG;
  TT.art.landmarkSVG = landmarkSVG;
  TT.art.animalSVG = animalSVG;
  TT.art.worldFoodSVG = worldFoodSVG;
  TT.art.foodCartSVG = foodCartSVG;
  TT.art.stampSVG = stampSVG;
})();
