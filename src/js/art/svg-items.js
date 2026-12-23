/* Tiny Prototype - storybook item art: outfits, hair, accessories, furniture,
   vehicles, food, shop goods, pets, cakes, fish, wallpapers.  Plain browser JS. */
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
    return "it" + uid;
  }
  function addDef(s) {
    defsAcc.push(s);
  }
  function lg(c1, c2, x2, y2) {
    var id = nid();
    addDef('<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 == null ? 1 : y2) + '"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>');
    return "url(#" + id + ")";
  }
  function rg(c1, c2, op1, op2) {
    var id = nid();
    addDef('<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c1 + '" stop-opacity="' + (op1 == null ? 1 : op1) + '"/><stop offset="1" stop-color="' + c2 + '" stop-opacity="' + (op2 == null ? 0 : op2) + '"/></radialGradient>');
    return "url(#" + id + ")";
  }
  function P(d, fill, sw, extra) {
    return (
      '<path d="' + d + '" fill="' + (fill || "none") + '" stroke="' + (sw === 0 ? "none" : OL) + '" stroke-width="' + (sw == null ? 3 : sw) +
      '" stroke-linejoin="round" stroke-linecap="round"' + (extra ? " " + extra : "") + "/>"
    );
  }
  function L(d, col, w, op) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (op != null ? ' opacity="' + op + '"' : "") + "/>";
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
  function sparkle(cx, cy, r, fill) {
    return '<path d="M' + cx + " " + (cy - r) + " Q" + cx + " " + cy + " " + (cx + r) + " " + cy + " Q" + cx + " " + cy + " " + cx + " " + (cy + r) + " Q" + cx + " " + cy + " " + (cx - r) + " " + cy + " Q" + cx + " " + cy + " " + cx + " " + (cy - r) + 'Z" fill="' + (fill || "#fff") + '"/>';
  }
  function heartPath(cx, cy, s) {
    return "M" + cx + " " + f(cy + s * 0.9) + " C" + f(cx - s * 1.5) + " " + f(cy - s * 0.1) + " " + f(cx - s * 0.7) + " " + f(cy - s * 1.1) + " " + cx + " " + f(cy - s * 0.3) + " C" + f(cx + s * 0.7) + " " + f(cy - s * 1.1) + " " + f(cx + s * 1.5) + " " + f(cy - s * 0.1) + " " + cx + " " + f(cy + s * 0.9) + "Z";
  }
  function dots(list, r, c, op) {
    var s = "";
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      s += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + (d[3] || r) + '" fill="' + (d[2] || c) + '"' + (op != null ? ' opacity="' + op + '"' : "") + "/>";
    }
    return s;
  }
  function clip(d, inner) {
    var id = nid();
    addDef('<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>');
    return '<g clip-path="url(#' + id + ')">' + inner + "</g>";
  }
  function shadow(cx, cy, rx) {
    return E(cx, cy, rx, rx * 0.11, OL, 0, 'opacity=".14"');
  }
  function flower(cx, cy, r, petal, center) {
    var s = "";
    for (var i = 0; i < 5; i++) {
      var a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      s += C(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.72, petal, 1.6);
    }
    return s + C(cx, cy, r * 0.6, center || "#ffd23f", 1.6);
  }
  /* standalone svg wrapper */
  function svg(vb, w, h, inner, cls, label) {
    var d = defsAcc.join("");
    defsAcc = [];
    var p = vb.split(" ");
    var ww = w || 64;
    var hh = h || Math.round((ww * parseFloat(p[3])) / parseFloat(p[2]));
    return (
      '<svg width="' + ww + '" height="' + hh + '" viewBox="' + vb + '" class="' + cls + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (label || "item") + '" overflow="visible">' +
      (d ? "<defs>" + d + "</defs>" : "") + inner + "</svg>"
    );
  }
  /* icon frame: round tint bg + nested viewbox */
  function frame(inner, vb, w, bg, cls, label, pad) {
    var d = defsAcc.join("");
    defsAcc = [];
    w = w || 56;
    pad = pad == null ? 5 : pad;
    return (
      '<svg width="' + w + '" height="' + w + '" viewBox="0 0 64 64" class="item-icon ' + (cls || "") + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (label || "icon") + '" overflow="visible">' +
      (d ? "<defs>" + d + "</defs>" : "") +
      (bg ? '<circle cx="32" cy="32" r="31" fill="' + bg + '" opacity=".55"/>' : "") +
      '<svg x="' + pad + '" y="' + pad + '" width="' + (64 - pad * 2) + '" height="' + (64 - pad * 2) + '" viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" overflow="visible">' + inner + "</svg></svg>"
    );
  }

  /* tolerant key aliases (other data files may use friendlier ids) */
  var ALIAS = {
    furniture: { closet: "shelf", salonChair: "sofa", teddy: "plush", mirror: "painting", sink: "stove", fountain: "aquarium", desk: "table", flower: "flowers", carpet: "rug" },
    vehicle: { yellowCar: "car-sun", pinkCar: "car-pink", redCar: "car-red", blueCar: "car-sky", rainbowBike: "bike-rainbow", pinkBike: "bike-pink", greenBike: "bike-leaf", yellowBike: "bike-sky", schoolBus: "car-camper", iceCreamTruck: "car-icecream", skateboard: "scooter", bike: "bike-pink", car: "car-red" },
    food: { riceball: "rice", bread: "bungeo", ramen: "noodles", tteokbokki: "tteok", kimbap: "gimbap", pancake: "cake", cookie: "mandu", dumpling: "mandu", fish: "bungeo" },
    sell: { bread: "cookie", bread2: "cookie", apple: "candy", honeyJar: "juice", berry: "flower", fish: "toy" },
    wall: { stripes: "mint", stars: "starry", hearts: "blossom", forest: "sky" },
    acc: { hat: "beret", flowerClip: "flowercrown", bag: "backpack", starGlasses: "glasses", wings: "wings" },
    fish: { carp: "koi", shell: "pearl", boat: "paperboat", stars: "starfish", rainbow: "rainbowfish" }
  };
  function al(map, k) {
    return map && k && Object.prototype.hasOwnProperty.call(map, k) ? map[k] : k;
  }
  function gift(c1, c2) {
    return (
      E(32, 58, 22, 3.6, OL, 0, 'opacity=".14"') + R(12, 28, 40, 28, 5, c1 || "#ff9ec0", 3) + R(10, 20, 44, 12, 5, lighten(c1 || "#ff9ec0", 0.2), 3) + R(28, 20, 8, 36, 0, c2 || "#ffd23f", 0) + L("M32 20 C22 6 14 14 24 20 M32 20 C42 6 50 14 40 20", c2 || "#ffd23f", 4) + C(32, 20, 3.4, c2 || "#ffd23f", 2) + sparkle(50, 14, 4, "#fff")
    );
  }

  /* =====================================================
     OUTFIT / HAIR / ACCESSORY ICONS
     ===================================================== */
  function outfitIconSVG(key, w) {
    var ch = TT.art._char;
    if (!ch) return "";
    defsAcc = [];
    var ci = ch.charInner({ outfit: key, hair: "bald", skinTone: "peach", pose: "stand", part: "body", clothesOnly: true, expression: "happy" });
    var hanger =
      L("M100 124 C100 114 108 112 108 105 C108 98 92 98 92 105", "#b0a8a0", 3.4) +
      P("M100 125 L52 144 Q46 148 54 148 L146 148 Q154 148 148 144 Z", "none", 0) +
      L("M100 125 L56 145 M100 125 L144 145", "#b0a8a0", 3.4) + L("M56 146 L144 146", "#b0a8a0", 3.4);
    var inner = '<defs>' + ci.defs + "</defs>" + '<ellipse cx="100" cy="250" rx="42" ry="5" fill="#3d2c29" opacity=".12"/>' + ci.content + hanger;
    var out = frame(inner, "26 92 148 168", w, "#ffe9d6", "outfit-icon", "outfit " + key, 3);
    return out;
  }
  function hairIconSVG(key, color, w) {
    var ch = TT.art._char;
    if (!ch) return "";
    defsAcc = [];
    var ci = ch.charInner({ outfit: "dress", hair: key, hairColor: color || "#6b3f2a", skinTone: "peach", pose: "stand", part: "head", bustC: "#ffd9e4", expression: "happy" });
    var inner = "<defs>" + ci.defs + "</defs>" + ci.content;
    return frame(inner, "20 2 160 180", w, "#fff0e0", "hair-icon", "hair " + key, 3);
  }
  function accessoryIconSVG(key, w) {
    var ch = TT.art._char;
    if (!ch) return "";
    key = al(ALIAS.acc, key);
    defsAcc = [];
    var inner = "";
    var vb = "40 10 120 80";
    switch (key) {
      case "crown":
        inner = ch.accHead("crown");
        vb = "56 8 88 62";
        break;
      case "bow":
        inner = ch.accHead("bow");
        vb = "108 24 48 50";
        break;
      case "catears":
        inner = ch.accHead("catears");
        vb = "46 6 108 66";
        break;
      case "flowercrown":
        inner = ch.accHead("flowercrown");
        vb = "42 30 116 54";
        break;
      case "wizardhat":
        inner = ch.accHead("wizardhat");
        vb = "30 -6 140 78";
        break;
      case "beret":
        inner = ch.accHead("beret");
        vb = "40 22 120 54";
        break;
      case "glasses":
        inner = ch.accFace("glasses");
        vb = "48 70 104 50";
        break;
      case "wings":
        inner = ch.accBack("wings").back;
        vb = "4 100 192 110";
        break;
      case "backpack":
        var ab = ch.accBack("backpack");
        inner = ab.back + ab.front;
        vb = "56 136 88 76";
        break;
      case "fairywings":
        inner = ch.accBack("fairywings").back;
        vb = "12 102 176 118";
        break;
      case "butterflyclip":
        inner = ch.accHead("butterflyclip");
        vb = "106 20 58 54";
        break;
      case "starhalo":
        inner = ch.accHead("starhalo");
        vb = "46 -6 108 90";
        break;
      case "heartglasses":
        inner = ch.accFace("heartglasses");
        vb = "50 70 100 44";
        break;
      default:
        inner = "";
    }
    return frame(inner, vb, w, "#ffe9f1", "acc-icon", "accessory " + key, 4);
  }
  function petIconSVG(key, w) {
    if (!TT.art.renderPet) return "";
    defsAcc = [];
    var inner = TT.art.renderPet(key, { width: 120, height: 110, happy: true });
    return frame(inner, "0 0 120 110", w, "#e6f7ea", "pet-icon", "pet " + key, 3);
  }

  /* =====================================================
     WALLPAPERS
     ===================================================== */
  /* draws a wall + floor into W x H, u = pattern unit */
  function wallFill(key, W, H, u) {
    key = al(ALIAS.wall, key);
    var savedDefs = defsAcc;
    defsAcc = [];
    var fy = Math.round(H * 0.7);
    var s = "";
    var x;
    var y;
    var i;
    u = u || 24;
    switch (key) {
      case "mint":
        s += '<rect width="' + W + '" height="' + fy + '" fill="#d6f5e6"/>';
        for (y = u * 0.8; y < fy - u * 1.2; y += u * 1.6) for (x = u * 0.8 + (Math.round(y / (u * 1.6)) % 2 ? u * 0.8 : 0); x < W; x += u * 1.6) s += C(x, y, u * 0.2, "#fff", 0, 'opacity=".8"');
        s += '<rect y="' + (fy - u * 1.4) + '" width="' + W + '" height="' + u * 1.4 + '" fill="#fff" opacity=".85"/>';
        for (x = 0; x < W; x += u * 2.4) s += R(x + u * 0.2, fy - u * 1.2, u * 2, u * 1.0, u * 0.12, "none", Math.max(1, u * 0.06), 'stroke="#a7e3c8"').replace('stroke="' + OL + '"', "");
        s += '<rect y="' + (fy - 3) + '" width="' + W + '" height="5" fill="#8fd5b3"/>';
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#f6e6c8"/>';
        for (x = 0; x < W; x += u * 3) s += '<rect x="' + x + '" y="' + fy + '" width="2" height="' + (H - fy) + '" fill="#e6d0a8" opacity=".7"/>';
        break;
      case "starry":
        s += '<rect width="' + W + '" height="' + fy + '" fill="' + lg("#27316b", "#4b3f93") + '"/>';
        for (i = 0; i < Math.max(8, Math.round(W / (u * 1.8))); i++) {
          x = ((i * 137) % 100) / 100 * W;
          y = ((i * 71 + 13) % 100) / 100 * (fy - u);
          s += i % 3 === 0 ? ST(x, y, u * 0.28, "#ffe680", 0) : C(x, y, u * 0.09, "#fff", 0, 'opacity=".85"');
        }
        s += C(W * 0.82, u * 2.2, u * 1.2, "#fff4c2", 0) + C(W * 0.82 + u * 0.5, u * 2.0, u * 1.05, "#34397a", 0);
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#59469a"/>';
        for (x = 0; x < W; x += u * 2) s += '<rect x="' + x + '" y="' + fy + '" width="' + u + '" height="' + (H - fy) + '" fill="#664fae" opacity=".55"/>';
        s += '<rect y="' + (fy - 3) + '" width="' + W + '" height="6" fill="#ffd966" opacity=".7"/>';
        break;
      case "wood":
        s += '<rect width="' + W + '" height="' + fy + '" fill="#e0aa6c"/>';
        for (x = 0; x < W; x += u * 1.5) {
          s += '<rect x="' + x + '" width="' + u * 1.5 + '" height="' + fy + '" fill="' + ((x / (u * 1.5)) % 2 ? "#d79c5c" : "#e6b57a") + '"/>';
          s += '<rect x="' + x + '" width="2" height="' + fy + '" fill="#a8723e" opacity=".5"/>';
          s += '<ellipse cx="' + (x + u * 0.7) + '" cy="' + ((x * 7) % (fy - u) + u * 0.5) + '" rx="' + u * 0.12 + '" ry="' + u * 0.3 + '" fill="#a8723e" opacity=".25"/>';
        }
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#b57a42"/>';
        for (y = fy + u * 0.8; y < H; y += u * 0.9) s += '<rect y="' + y + '" width="' + W + '" height="2" fill="#8e5a2c" opacity=".55"/>';
        s += '<rect y="' + (fy - 4) + '" width="' + W + '" height="8" fill="#8e5a2c"/>';
        break;
      case "sky":
        /* an indoor nursery wall: pastel blue with a soft cloud pattern, a
           painted border and a wood floor (nothing that looks like outdoors) */
        s += '<rect width="' + W + '" height="' + fy + '" fill="#cfe9fb"/>';
        for (x = 0; x < W; x += u * 2) s += '<rect x="' + x + '" width="' + u + '" height="' + fy + '" fill="#c2e0f7" opacity=".55"/>';
        for (y = u * 1.4, i = 0; y < fy - u * 2.2; y += u * 2.6, i++) {
          for (x = u * 1.4 + (i % 2 ? u * 2.1 : 0); x < W; x += u * 4.2) {
            s += '<g opacity=".95">' + E(x, y, u * 0.95, u * 0.4, "#fff", 0) + E(x - u * 0.5, y + u * 0.12, u * 0.55, u * 0.32, "#fff", 0) + E(x + u * 0.55, y + u * 0.12, u * 0.62, u * 0.32, "#fff", 0) + "</g>";
            s += sparkle(f(x + u * 1.5), f(y - u * 0.5), f(u * 0.22), "#ffe680");
          }
        }
        s += '<rect y="' + (fy - u * 1.1) + '" width="' + W + '" height="' + u * 1.1 + '" fill="#fff" opacity=".9"/>';
        for (x = 0; x < W; x += u * 1.8) s += C(x + u * 0.9, fy - u * 0.55, u * 0.22, "#9fd0f2", 0);
        s += '<rect y="' + (fy - 4) + '" width="' + W + '" height="8" fill="#a8723e"/>';
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#e6b57a"/>';
        for (y = fy + u * 0.8; y < H; y += u * 0.9) s += '<rect y="' + y + '" width="' + W + '" height="2" fill="#b57a42" opacity=".4"/>';
        break;
      case "hanok":
        s += '<rect width="' + W + '" height="' + fy + '" fill="#fff0d2"/>';
        var pw = u * 3;
        for (x = u * 0.6; x + pw < W; x += pw + u * 0.8) {
          s += '<rect x="' + x + '" y="' + u * 1.6 + '" width="' + pw + '" height="' + (fy - u * 3) + '" fill="#fffaf0" stroke="#8a5a3c" stroke-width="' + Math.max(2, u * 0.12) + '"/>';
          for (var k = 1; k < 4; k++) {
            s += '<path d="M' + (x + (pw * k) / 4) + " " + u * 1.6 + " V" + (fy - u * 1.4) + '" stroke="#8a5a3c" stroke-width="' + Math.max(1, u * 0.07) + '"/>';
          }
          for (var m = 1; m < 5; m++) {
            s += '<path d="M' + x + " " + (u * 1.6 + ((fy - u * 3) * m) / 5) + " H" + (x + pw) + '" stroke="#8a5a3c" stroke-width="' + Math.max(1, u * 0.07) + '"/>';
          }
        }
        s += '<rect width="' + W + '" height="' + u * 1.2 + '" fill="#8a5a3c"/><rect y="' + u * 1.2 + '" width="' + W + '" height="4" fill="#6b4328"/>';
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#e8c27a"/>';
        for (y = fy + u * 1; y < H; y += u * 1.1) s += '<rect y="' + y + '" width="' + W + '" height="2" fill="#c9a258" opacity=".6"/>';
        s += '<rect y="' + (fy - 4) + '" width="' + W + '" height="8" fill="#8a5a3c"/>';
        break;
      case "galaxy":
        s += '<rect width="' + W + '" height="' + fy + '" fill="' + lg("#4a3f9e", "#b09ae8") + '"/>';
        for (i = 0; i < Math.max(3, Math.round(W / (u * 5))); i++) {
          x = u * 2 + i * u * 5.1;
          y = u * 1.8 + ((i * 47) % 100) / 100 * (fy - u * 4);
          s += E(x, y, u * 2.4, u * 0.9, i % 2 ? "#e9a8e8" : "#8fb8ff", 0, 'opacity=".22" transform="rotate(-18 ' + f(x) + " " + f(y) + ')"');
        }
        /* jittered grid keeps moons & stars evenly spread at any wall size */
        var gc = Math.max(4, Math.round(W / (u * 2.6)));
        var gr = Math.max(3, Math.round(fy / (u * 2.6)));
        var mr = u * 0.75;
        for (var row = 0; row < gr; row++) {
          for (var col = 0; col < gc; col++) {
            var seed = col * 37 + row * 91;
            x = ((col + 0.5) / gc) * W + (((seed * 13) % 11) / 11 - 0.5) * u * 1.4;
            y = ((row + 0.5) / gr) * (fy - u * 0.6) + (((seed * 7) % 13) / 13 - 0.5) * u * 1.2;
            var pick = (col * 3 + row * 5) % 7;
            if (pick === 1) s += '<path d="M' + f(x) + " " + f(y - mr) + " A" + f(mr) + " " + f(mr) + " 0 1 0 " + f(x) + " " + f(y + mr) + " A" + f(mr * 1.5) + " " + f(mr * 1.5) + " 0 0 1 " + f(x) + " " + f(y - mr) + 'Z" fill="#fff2b0"/>';
            else if (pick === 0 || pick === 4) s += ST(x, y, u * (pick ? 0.26 : 0.4), "#ffd96b", 0);
            else s += C(x, y, u * (seed % 2 ? 0.07 : 0.11), "#fff", 0, 'opacity=".85"');
          }
        }
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#6a589f"/>';
        for (x = 0; x < W; x += u * 3) s += '<rect x="' + x + '" y="' + fy + '" width="2" height="' + (H - fy) + '" fill="#4f4082" opacity=".8"/>';
        s += '<rect y="' + (fy - 3) + '" width="' + W + '" height="6" fill="#ffd966" opacity=".85"/>';
        break;
      case "rainbowpastel":
        s += '<rect width="' + W + '" height="' + fy + '" fill="' + lg("#fff0f6", "#eaf6ff") + '"/>';
        var bow7 = ["#ffb3c1", "#ffd3a8", "#fff0a8", "#c4f0c0", "#bfe3ff", "#dccbff"];
        var arcs = Math.max(1, Math.round(W / (u * 8)));
        for (i = 0; i < arcs; i++) {
          var acx = (W / arcs) * (i + 0.5);
          var acy = i % 2 ? fy * 0.82 : fy * 0.58;
          var ar = Math.min(u * 3.2, W * 0.34);
          var th = ar * 0.11;
          for (var b = 0; b < bow7.length; b++) {
            var rr = ar - b * th;
            s += '<path d="M' + f(acx - rr) + " " + f(acy) + " A" + f(rr) + " " + f(rr) + " 0 0 1 " + f(acx + rr) + " " + f(acy) + '" fill="none" stroke="' + bow7[b] + '" stroke-width="' + f(th + 0.6) + '"/>';
          }
          [acx - ar + th * 2.6, acx + ar - th * 2.6].forEach(function (px) {
            s += E(px, acy, u * 1.1, u * 0.48, "#fff", 0) + C(px - u * 0.35, acy - u * 0.28, u * 0.44, "#fff", 0) + C(px + u * 0.3, acy - u * 0.38, u * 0.52, "#fff", 0);
          });
        }
        for (i = 0; i < Math.max(5, Math.round(W / (u * 2.6))); i++) {
          x = ((i * 89 + 23) % 100) / 100 * W;
          y = ((i * 41 + 7) % 100) / 100 * (fy - u * 1.4) + u * 0.4;
          s += i % 2 ? sparkle(f(x), f(y), f(u * 0.3), "#ffc94d") : '<path d="' + heartPath(f(x), f(y), u * 0.2) + '" fill="#ff9ec0" opacity=".8"/>';
        }
        s += '<rect y="' + (fy - u * 0.3) + '" width="' + W + '" height="' + u * 0.3 + '" fill="#fff"/>';
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#f8dcc4"/>';
        for (x = 0; x < W; x += u * 3) s += '<rect x="' + x + '" y="' + fy + '" width="2" height="' + (H - fy) + '" fill="#e2b998" opacity=".65"/>';
        break;
      default: /* blossom */
        s += '<rect width="' + W + '" height="' + fy + '" fill="#ffe2ea"/>';
        for (x = 0; x < W; x += u * 2) s += '<rect x="' + x + '" width="' + u + '" height="' + fy + '" fill="#ffd3df" opacity=".5"/>';
        for (i = 0; i < Math.max(6, Math.round((W * fy) / (u * u * 6))); i++) {
          x = ((i * 97 + 20) % 100) / 100 * W;
          y = ((i * 61 + 11) % 100) / 100 * (fy - u * 1.6);
          s += flower(x, y, u * 0.3, "#ff9ec0", "#fff0a0");
        }
        s += '<rect y="' + (fy - u * 0.3) + '" width="' + W + '" height="' + u * 0.3 + '" fill="#fff"/>';
        s += '<rect y="' + fy + '" width="' + W + '" height="' + (H - fy) + '" fill="#f3cfa6"/>';
        for (x = 0; x < W; x += u * 3) s += '<rect x="' + x + '" y="' + fy + '" width="2" height="' + (H - fy) + '" fill="#d9ab78" opacity=".6"/>';
    }
    var dd = defsAcc.join("");
    defsAcc = savedDefs;
    return (dd ? "<defs>" + dd + "</defs>" : "") + s;
  }
  function wallpaperPreviewSVG(key, w) {
    defsAcc = [];
    w = w || 56;
    var inner = '<defs></defs>';
    var wall = wallFill(key, 100, 100, 12);
    var cid = nid();
    addDef('<clipPath id="' + cid + '"><rect x="2" y="2" width="96" height="96" rx="14"/></clipPath>');
    inner = '<g clip-path="url(#' + cid + ')">' + wall + "</g>" + R(2, 2, 96, 96, 14, "none", 4) + L("M10 10 Q14 6 24 6", "#fff", 3, 0.5);
    return svg("0 0 100 100", w, w, inner, "item-icon wallpaper-icon", "wallpaper " + key);
  }

  /* =====================================================
     FURNITURE  (viewBox 0 0 120 120, base ~ y 112)
     ===================================================== */
  var WOOD = "#d9a066";
  var WOOD_D = "#b87a45";
  var WOOD_L = "#f0c48a";

  function tvScreen(ch) {
    var s = "";
    switch (ch) {
      case 1:
        s += R(20, 46, 62, 44, 0, "#ffc7dc", 0) + C(51, 70, 15, "#ffb25b", 2.4) + P("M38 60 L40 48 L48 56Z", "#ffb25b", 2) + P("M64 60 L62 48 L54 56Z", "#ffb25b", 2) + C(46, 68, 2.2, OL, 0) + C(56, 68, 2.2, OL, 0) + P("M49 72 L53 72 L51 74Z", "#ff7b95", 1) + L("M51 74 Q48 78 45 76 M51 74 Q54 78 57 76", OL, 1.4);
        break;
      case 2:
        s += R(20, 46, 62, 44, 0, "#7d6bd6", 0);
        ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7"].forEach(function (c, i) {
          s += L("M24 " + (84 - i * 5) + " Q50 " + (40 - i * 5) + " 78 " + (84 - i * 5), c, 4);
        });
        break;
      case 3:
        s += R(20, 46, 62, 44, 0, "#1f2a5c", 0) + C(40, 62, 8, "#fff4c2", 0) + C(44, 60, 7, "#1f2a5c", 0) + ST(62, 58, 5, "#ffe680", 0) + ST(70, 76, 4, "#fff", 0) + ST(30, 80, 3.5, "#fff", 0) + C(56, 82, 3, "#ff8a5b", 0) + L("M20 90 Q50 80 82 90", "#4db8ff", 3, 0.7);
        break;
      default:
        s += R(20, 46, 62, 44, 0, "#9fe0ff", 0) + C(34, 60, 9, "#ffd23f", 0) + E(62, 62, 12, 6, "#fff", 0) + E(70, 66, 9, 5, "#fff", 0) + P("M20 90 L20 80 Q40 70 55 80 Q70 70 82 78 L82 90Z", "#69db7c", 0);
    }
    return s;
  }

  /* a sitting stuffed animal on the shared teddy layout: s.b body colour, s.belly,
     s.limb (paws), s.behind (tail etc.), s.ears (drawn behind the head),
     s.face (replaces the head colour patch), s.extra (on top of the face) */
  function critter(s) {
    var b = s.b;
    var limb = s.limb || b;
    var eyes = s.eyes === false ? "" : C(49, 42, 3.2, OL, 0) + C(71, 42, 3.2, OL, 0) + C(50, 41, 1, "#fff", 0) + C(72, 41, 1, "#fff", 0);
    return (
      shadow(60, 112, 38) + (s.behind || "") +
      E(38, 100, 11, 9, limb, 3) + E(82, 100, 11, 9, limb, 3) + E(38, 102, 6, 4, s.pad || "#f6c3b0", 0) + E(82, 102, 6, 4, s.pad || "#f6c3b0", 0) +
      E(60, 84, 30, 28, b, 3) + E(60, 90, 18, 19, s.belly, 2.4) +
      E(32, 80, 9, 13, limb, 3, 'transform="rotate(20 32 80)"') + E(88, 80, 9, 13, limb, 3, 'transform="rotate(-20 88 80)"') +
      (s.ears || "") + C(60, 44, 28, b, 3) + L("M42 28 Q50 22 60 22", "#fff", 3, 0.3) +
      (s.face || "") + (s.muzzle === false ? "" : E(60, 54, 12, 9, s.muzzleColor || s.belly, 2.2)) +
      (s.nose === false ? "" : E(60, 50, 4.4, 3.2, s.noseColor || OL, 0)) +
      (s.mouth === false ? "" : L("M60 53 L60 57 M60 57 Q56 60 53 57 M60 57 Q64 60 67 57", OL, 1.8)) +
      eyes + (s.cheeks === false ? "" : E(40, 52, 5, 3.4, "#ff9ec0", 0, 'opacity=".7"') + E(80, 52, 5, 3.4, "#ff9ec0", 0, 'opacity=".7"')) +
      (s.extra || "")
    );
  }
  function plushSpec(key) {
    switch (key) {
      case "plushbunny":
        return { b: "#fff3f6", belly: "#ffe3ee", behind: C(86, 108, 7, "#fff", 2.6),
          ears: E(42, 12, 8, 24, "#fff3f6", 3, 'transform="rotate(-8 42 12)"') + E(78, 12, 8, 24, "#fff3f6", 3, 'transform="rotate(8 78 12)"') + E(42, 14, 4, 16, "#ffb3cf", 0, 'transform="rotate(-8 42 14)"') + E(78, 14, 4, 16, "#ffb3cf", 0, 'transform="rotate(8 78 14)"'),
          noseColor: "#ff7aa8", mouth: false, muzzleColor: "#ffe3ee",
          extra: L("M60 54 L60 58 M60 58 Q56 61 53 58 M60 58 Q64 61 67 58", "#d9708f", 1.6) + P("M60 70 L47 64 L47 76Z", "#8fd0f5", 2.2) + P("M60 70 L73 64 L73 76Z", "#8fd0f5", 2.2) + C(60, 70, 3.4, "#4db8ff", 1.8) };
      case "plushcat":
        return { b: "#ffbd7a", belly: "#fff0d8", pad: "#ffc6dc", behind: L("M88 104 Q112 104 108 82", "#ffbd7a", 8) + L("M88 104 Q112 104 108 82", OL, 2.4, 0.3),
          ears: P("M34 34 L32 8 L54 22Z", "#ffbd7a", 3) + P("M86 34 L88 8 L66 22Z", "#ffbd7a", 3) + P("M37 29 L36 15 L48 23Z", "#ffb3c1", 0) + P("M83 29 L84 15 L72 23Z", "#ffb3c1", 0),
          noseColor: "#ff7aa8", muzzleColor: "#fff0d8",
          extra: L("M54 18 L56 28 M60 16 L60 28 M66 18 L64 28", "#e08a3c", 2.4) + L("M42 56 L30 54 M42 60 L30 62 M78 56 L90 54 M78 60 L90 62", OL, 1.4, 0.55) + P("M60 70 L50 66 L50 76Z", "#b9a0ff", 2.2) + P("M60 70 L70 66 L70 76Z", "#b9a0ff", 2.2) + C(60, 70, 3, "#8a6bd8", 1.8) };
      case "plushpanda":
        return { b: "#fffefe", belly: "#fffefe", limb: "#3b3b48", pad: "#6b6b7a", muzzleColor: "#fffefe",
          ears: C(38, 24, 11, "#3b3b48", 3) + C(82, 24, 11, "#3b3b48", 3),
          face: E(48, 42, 8, 10, "#3b3b48", 0, 'transform="rotate(25 48 42)"') + E(72, 42, 8, 10, "#3b3b48", 0, 'transform="rotate(-25 72 42)"'),
          eyes: false, noseColor: "#3b3b48", cheeks: true,
          extra: C(49, 42, 3.2, "#fff", 0) + C(71, 42, 3.2, "#fff", 0) + C(49.4, 42.4, 1.7, OL, 0) + C(71.4, 42.4, 1.7, OL, 0) + P(heartPath(60, 72, 6), "#ff7aa8", 1.6) };
      case "plushpuppy":
        return { b: "#f1d3a8", belly: "#fff3dc", limb: "#f1d3a8", behind: L("M88 104 Q104 100 102 88", "#f1d3a8", 8) + L("M88 104 Q104 100 102 88", OL, 2.2, 0.3),
          ears: E(30, 38, 9, 19, "#a8794a", 3, 'transform="rotate(14 30 38)"') + E(90, 38, 9, 19, "#a8794a", 3, 'transform="rotate(-14 90 38)"'),
          face: E(74, 40, 10, 11, "#c99a6a", 0),
          noseColor: OL, muzzleColor: "#fff3dc",
          extra: P("M56 58 Q60 70 64 58Z", "#ff7aa8", 1.8) + L("M60 58 V64", "#d9708f", 1.4) + P("M60 76 L52 80 L52 90 L68 90 L68 80Z", "#ff6b6b", 2.2) + C(60, 90, 3.4, "#ffd23f", 1.8) };
      case "plushsheep":
        return { b: "#fffaf0", belly: "#fffaf0", limb: "#5a4a48", pad: "#8a7a76", muzzleColor: "#f3dcc3", behind: "",
          ears: E(28, 38, 11, 6, "#f3dcc3", 3, 'transform="rotate(20 28 38)"') + E(92, 38, 11, 6, "#f3dcc3", 3, 'transform="rotate(-20 92 38)"') + C(36, 26, 11, "#fffaf0", 3) + C(60, 18, 12, "#fffaf0", 3) + C(84, 26, 11, "#fffaf0", 3) + C(46, 20, 9, "#fffaf0", 2.6) + C(74, 20, 9, "#fffaf0", 2.6),
          face: E(60, 50, 22, 22, "#f3dcc3", 3), eyes: true, nose: true, noseColor: "#c9806a", muzzle: false,
          extra: C(60, 28, 9, "#fffaf0", 2.6) + P("M60 70 L49 64 L49 76Z", "#ffd23f", 2.2) + P("M60 70 L71 64 L71 76Z", "#ffd23f", 2.2) + C(60, 70, 3.2, "#ff9a3c", 1.8) };
      case "plushpenguin":
        return { b: "#3f4d78", belly: "#fffefe", limb: "#3f4d78", pad: "#ffb02e", muzzle: false,
          face: E(60, 50, 21, 18, "#fffefe", 0) + E(46, 41, 9, 9, "#fffefe", 0) + E(74, 41, 9, 9, "#fffefe", 0),
          eyes: true, nose: false, mouth: false,
          extra: P("M52 52 Q60 47 68 52 Q60 62 52 52Z", "#ffb02e", 2.4) + L("M54 54 Q60 56 66 54", "#e08a1e", 1.4) + P("M60 70 L49 64 L49 76Z", "#ff7aa8", 2.2) + P("M60 70 L71 64 L71 76Z", "#ff7aa8", 2.2) + C(60, 70, 3, "#ff4f86", 1.8) };
      case "plushfrog":
        return { b: "#79d98a", belly: "#e2f9c8", limb: "#79d98a", pad: "#bff0a8", muzzle: false,
          ears: C(40, 20, 12, "#79d98a", 3) + C(80, 20, 12, "#79d98a", 3) + C(40, 20, 7.4, "#fff", 1.8) + C(80, 20, 7.4, "#fff", 1.8) + C(41, 21, 3.6, OL, 0) + C(81, 21, 3.6, OL, 0) + C(42, 19.6, 1.2, "#fff", 0) + C(82, 19.6, 1.2, "#fff", 0),
          eyes: false, nose: false, mouth: false,
          extra: C(54, 50, 1.4, "#3f9a52", 0) + C(66, 50, 1.4, "#3f9a52", 0) + L("M44 56 Q60 70 76 56", OL, 2.4) + C(32, 36, 3, "#4db86a", 0, 'opacity=".6"') + C(88, 34, 3.4, "#4db86a", 0, 'opacity=".6"') + C(76, 32, 2.4, "#4db86a", 0, 'opacity=".6"') + P("M52 66 L60 72 L68 66 Q60 62 52 66Z", "#ff6b9d", 1.8) };
      case "plushdino":
        return { b: "#79d9b8", belly: "#fff1b8", limb: "#79d9b8", pad: "#bff0dc",
          behind: P("M86 100 Q112 102 114 82 Q106 88 98 88Z", "#79d9b8", 3) + P("M96 86 L102 78 L106 88Z", "#ff9ec0", 2),
          ears: P("M40 20 L48 4 L56 18Z", "#ff9ec0", 2.6) + P("M52 18 L60 0 L68 18Z", "#ffd23f", 2.6) + P("M64 18 L72 4 L80 20Z", "#ff9ec0", 2.6),
          muzzleColor: "#bff0dc", noseColor: "#3f9a7a", mouth: false,
          extra: C(55, 50, 1.4, "#3f9a7a", 0) + C(65, 50, 1.4, "#3f9a7a", 0) + L("M52 58 Q60 64 68 58", OL, 2) + dots([[36, 74], [84, 70], [62, 88]], 3, "#ff9ec0", 0.7) };
    }
    return { b: "#fff", belly: "#fff" };
  }

  var FURN = {
    /* o.sleeper is her head and hair: she lies on the pillow, under the quilt */
    bed: function (o) {
      var tucked = "";
      if (o && o.sleeper) {
        var quilt = "M10 77 Q24 71 40 70 C54 69 60 59 78 59 C96 59 102 70 110 74 L110 94 Q60 100 10 94 Z";
        tucked =
          '<g transform="rotate(-14 40 55)"><g transform="translate(2 17) scale(.38)">' + o.sleeper + "</g></g>" +
          P(quilt, "#ff9ec0", 3) +
          clip(quilt, R(14, 82, 24, 14, 0, "#ffc6dc", 0) + R(62, 82, 24, 14, 0, "#ffc6dc", 0) + R(38, 68, 24, 14, 0, "#ffb3cf", 0) + R(86, 68, 24, 14, 0, "#ffb3cf", 0)) +
          P(quilt, "none", 3) +
          L("M13 78 Q26 73 40 72 C54 71 60 62 78 62 C94 62 101 71 108 75", "#fff", 4) +
          ST(54, 86, 5, "#fff6b0", 1.2) + ST(84, 74, 5, "#fff6b0", 1.2) + ST(100, 88, 4, "#fff6b0", 1.2) +
          bedPlushies(o.plushies) +
          '<g class="zzz" font-family="Fredoka, Nunito, sans-serif" font-weight="700" fill="#7a8fe0"><text x="66" y="42" font-size="15">Z</text><text x="78" y="30" font-size="12">z</text><text x="88" y="20" font-size="9">z</text></g>';
      }
      return (
        shadow(60, 112, 54) +
        R(14, 30, 92, 66, 12, WOOD, 3) + R(20, 36, 80, 28, 7, WOOD_L, 2.4) + L("M26 42 Q60 38 94 42", "#fff", 3, 0.4) +
        R(8, 88, 104, 18, 6, WOOD_D, 3) + R(12, 104, 12, 8, 3, WOOD_D, 2.6) + R(96, 104, 12, 8, 3, WOOD_D, 2.6) +
        R(10, 66, 100, 28, 9, "#fff8f0", 3) +
        R(22, 52, 40, 22, 11, "#ffe3ee", 3) + L("M30 58 Q42 54 54 58", "#fff", 2.4, 0.8) +
        clip("M10 74 Q60 66 110 74 L110 94 L10 94 Z", R(0, 60, 120, 40, 0, "#ff9ec0", 0) + R(10, 80, 25, 14, 0, "#ffc6dc", 0) + R(60, 80, 25, 14, 0, "#ffc6dc", 0) + R(35, 66, 25, 14, 0, "#ffb3cf", 0) + R(85, 66, 25, 14, 0, "#ffb3cf", 0)) +
        P("M10 74 Q60 64 110 74 L110 94 Q60 100 10 94 Z", "none", 3) + ST(30, 86, 5, "#fff6b0", 1.2) + ST(72, 76, 5, "#fff6b0", 1.2) + ST(96, 88, 4, "#fff6b0", 1.2) +
        P("M10 76 Q60 68 110 76 L110 84 Q60 76 10 84Z", "#fff", 2.4) +
        tucked
      );
    },
    table: function () {
      var cloth = "M12 64 Q60 52 108 64 L104 80 Q96 86 88 80 Q80 86 72 80 Q64 86 56 80 Q48 86 40 80 Q32 86 24 80 L12 80Z";
      return (
        shadow(60, 112, 48) +
        R(26, 78, 10, 32, 3, WOOD_D, 3) + R(84, 78, 10, 32, 3, WOOD_D, 3) +
        E(60, 64, 50, 15, "#fff", 3) + clip("M10 64 Q60 48 110 64 Q60 80 10 64Z", '<g opacity=".95">' + R(0, 40, 120, 8, 0, "#ff9e9e", 0) + R(0, 56, 120, 8, 0, "#ff9e9e", 0) + R(0, 72, 120, 8, 0, "#ff9e9e", 0) + R(20, 40, 8, 50, 0, "#ff9e9e", 0) + R(44, 40, 8, 50, 0, "#ff9e9e", 0) + R(68, 40, 8, 50, 0, "#ff9e9e", 0) + R(92, 40, 8, 50, 0, "#ff9e9e", 0) + "</g>") +
        P(cloth, "none", 0) + P("M10 64 Q10 82 24 80 Q32 86 40 80 Q48 86 56 80 Q64 86 72 80 Q80 86 88 80 Q96 86 106 80 Q110 78 110 64", "none", 3) +
        E(60, 64, 50, 15, "none", 3) +
        P("M40 62 Q40 74 60 74 Q80 74 80 62Z", "#fff0d6", 3) + C(52, 54, 8, "#ff6b6b", 2.4) + C(66, 53, 8, "#ffb02e", 2.4) + C(59, 48, 7, "#9be05a", 2.4) + L("M59 42 L62 38", OL, 2.4) + P("M62 38 Q68 36 66 42Z", "#4fbf6b", 1.6) + L("M48 51 Q50 49 53 50", "#fff", 2, 0.7)
      );
    },
    shelf: function () {
      var s = shadow(60, 112, 44) + R(18, 10, 84, 100, 6, WOOD, 3) + R(24, 16, 72, 88, 3, "#f6dcb4", 2.4);
      s += R(24, 42, 72, 5, 0, WOOD_D, 2) + R(24, 72, 72, 5, 0, WOOD_D, 2);
      var cols = ["#ff7d9a", "#4db8ff", "#ffd23f", "#3ecf8e", "#b388ff", "#ff8a5b", "#4db8ff", "#ff7d9a"];
      var x = 28;
      var i;
      for (i = 0; i < 6; i++) {
        var bh = 18 + ((i * 7) % 9);
        s += R(x, 42 - bh, 8, bh, 1.5, cols[i], 2) + L("M" + (x + 4) + " " + (42 - bh + 4) + " L" + (x + 4) + " " + (42 - 5), "#fff", 1.5, 0.6);
        x += 9;
      }
      s += P("M84 40 L90 24 L96 40Z", "#fff", 0) + R(78, 30, 12, 10, 3, "#ffd23f", 2.4) + C(84, 27, 7, "#69db7c", 2.4);
      x = 28;
      for (i = 0; i < 4; i++) {
        s += R(x, 72 - 24 - (i % 2) * 4, 9, 24 + (i % 2) * 4, 1.5, cols[(i + 3) % 8], 2);
        x += 10;
      }
      s += E(76, 62, 11, 9, "#ffb3c1", 2.4) + C(76, 52, 7, "#ffb3c1", 2.4) + C(73, 51, 1.3, OL, 0) + C(79, 51, 1.3, OL, 0);
      s += R(30, 82, 16, 18, 3, "#cfeaff", 2.4) + L("M34 88 L42 88 M34 93 L42 93", "#fff", 2, 0.9) + C(66, 92, 8, "#ff9ec0", 2.4) + ST(66, 92, 5, "#fff6b0", 1);
      return s;
    },
    tv: function (o) {
      var ch = o && o.tvChannel != null ? Math.abs(parseInt(o.tvChannel, 10) || 0) % 4 : 0;
      var scr = "M20 46 H82 a8 8 0 0 1 8 8 V82 a8 8 0 0 1 -8 8 H20 a8 8 0 0 1 -8 -8 V54 a8 8 0 0 1 8 -8Z";
      return (
        shadow(60, 112, 46) + L("M44 36 L30 10", OL, 7) + L("M44 36 L30 10", "#b0a8a0", 3.4) + L("M76 36 L90 12", OL, 7) + L("M76 36 L90 12", "#b0a8a0", 3.4) + C(30, 10, 3.6, "#ff6b9d", 2) + C(90, 12, 3.6, "#4db8ff", 2) +
        R(12, 34, 96, 66, 14, "#ffd9a8", 3) + R(14, 36, 92, 12, 8, "#fff0d6", 0, 'opacity=".7"') +
        R(12, 96, 12, 14, 3, WOOD_D, 3) + R(96, 96, 12, 14, 3, WOOD_D, 3) +
        '<rect x="16" y="44" width="68" height="50" rx="10" fill="#2c2b3a" stroke="' + OL + '" stroke-width="3"/>' +
        '<g class="tv-screen tv-ch' + ch + '">' + clip("M18 46 H80 a8 8 0 0 1 8 8 V82 a8 8 0 0 1 -8 8 H18 a8 8 0 0 1 -8 -8 V54 a8 8 0 0 1 8 -8Z".replace(/M18 46 H80/, "M20 46 H80"), tvScreen(ch)) + "</g>" +
        L("M26 52 Q36 48 46 50", "#fff", 3.4, 0.45) +
        C(96, 58, 6, "#ff9e7a", 2.6) + L("M96 54 L96 58", OL, 2) + C(96, 76, 6, "#7ed8c0", 2.6) + L("M93 76 L99 76", OL, 2) + dots([[92, 90], [96, 90], [100, 90]], 1.4, OL) + L("M88 44 L88 94", OL, 2, 0.4)
      );
    },
    sofa: function () {
      var c = "#7ed8c0";
      var d = darken(c, 0.15);
      return (
        shadow(60, 112, 54) +
        R(14, 34, 92, 46, 16, c, 3) + L("M22 42 Q60 36 98 42", "#fff", 3, 0.4) +
        R(12, 60, 96, 34, 12, lighten(c, 0.15), 3) +
        R(4, 48, 24, 52, 12, d, 3) + R(92, 48, 24, 52, 12, d, 3) + L("M10 56 Q16 52 22 56", "#fff", 2.4, 0.4) +
        R(28, 58, 30, 30, 8, "#ffc6dc", 2.6) + R(62, 58, 30, 30, 8, "#ffc6dc", 2.6) + C(43, 73, 2, "#ff7aa8", 0) + C(77, 73, 2, "#ff7aa8", 0) + L("M60 60 L60 88", d, 2, 0.4) +
        R(16, 98, 10, 12, 3, WOOD_D, 2.6) + R(94, 98, 10, 12, 3, WOOD_D, 2.6) +
        R(36, 42, 20, 20, 6, "#ffe066", 2.4, 'transform="rotate(-10 46 52)"') + ST(46, 52, 5, "#ff9e7a", 1)
      );
    },
    flowers: function () {
      return (
        shadow(60, 112, 28) +
        L("M60 68 C58 50 50 40 46 30", "#4fbf6b", 4.4) + L("M60 68 C62 48 70 38 76 28", "#4fbf6b", 4.4) + L("M60 68 L60 22", "#4fbf6b", 4.4) + L("M60 68 C54 56 42 52 34 50", "#4fbf6b", 4) +
        P("M60 56 Q48 54 44 44 Q56 44 60 56Z", "#69db7c", 2.2) + P("M60 52 Q72 50 78 42 Q64 42 60 52Z", "#69db7c", 2.2) +
        P("M40 36 Q34 18 46 16 Q54 24 46 34Z", "#ff6b9d", 2.6) + P("M40 36 Q52 36 54 26 Q46 12 40 36Z", "#ff8fb5", 2) +
        P("M70 30 Q66 12 78 10 Q86 20 78 30Z", "#ffd23f", 2.6) + P("M76 28 Q88 28 90 18 Q80 6 76 28Z", "#ffe066", 2) +
        flower(60, 22, 7, "#fff", "#ffd23f") + flower(34, 50, 5, "#ff9ec0", "#ffd23f") +
        P("M34 66 L86 66 L80 108 Q60 114 40 108Z", "#6cb8e8", 3) + P("M32 62 L88 62 L86 70 L34 70Z", "#8fd0f5", 3) + L("M42 80 Q60 86 78 80", "#fff", 3, 0.5) + dots([[46, 94], [60, 98], [74, 92]], 3, "#fff", 0.7)
      );
    },
    toy: function () {
      return (
        shadow(60, 112, 48) +
        R(14, 82, 34, 30, 5, "#ff6b6b", 3) + R(50, 82, 34, 30, 5, "#4db8ff", 3) + R(30, 52, 34, 30, 5, "#ffd23f", 3) +
        '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="22" fill="#fff" text-anchor="middle"><text x="31" y="104">A</text><text x="67" y="104">B</text><text x="47" y="75" fill="#8a5a3c">C</text></g>' +
        L("M18 86 L44 86", "#fff", 2, 0.4) + L("M54 86 L80 86", "#fff", 2, 0.4) +
        C(98, 100, 12, "#ff9ec0", 3) + L("M88 98 Q98 90 108 98", "#fff", 3, 0.7) + L("M89 104 Q98 108 107 104", "#e8648a", 2.4) +
        E(80, 54, 10, 7, "#ffe14d", 2.6) + C(86, 44, 6, "#ffe14d", 2.6) + P("M91 44 L98 46 L91 48Z", "#ff9a3c", 1.8) + C(87, 43, 1.3, OL, 0) + E(76, 56, 5, 3, "#ffd23f", 1.6) +
        ST(40, 44, 6, "#ff9ec0", 1.4)
      );
    },
    lamp: function (o) {
      var on = !(o && o.lampOn === false) && !!(o && o.lampOn);
      var s = shadow(60, 112, 28);
      if (on) s += '<circle cx="60" cy="44" r="52" fill="' + rg("#fff2a0", "#ffd36b", 0.85, 0) + '" class="lamp-glow"/>' + '<path d="M36 62 L10 108 L110 108 L84 62Z" fill="' + rg("#fff2a0", "#ffd36b", 0.35, 0) + '" opacity=".6"/>';
      s += E(60, 108, 26, 6, WOOD_D, 3) + R(56, 56, 8, 52, 3, "#c9a66b", 2.6) + C(60, 98, 5, "#e0b870", 2);
      s += P("M34 58 L44 16 L76 16 L86 58 Q60 66 34 58Z", on ? "#fff2a8" : "#ffd9e4", 3) + L("M44 24 Q60 20 76 24", "#fff", 3, on ? 0.9 : 0.5) + L("M40 50 Q60 56 80 50", on ? "#ffd23f" : "#ff9ec0", 3, 0.7);
      s += dots([[52, 36], [68, 32], [60, 46], [74, 46]], 2.2, on ? "#ffe680" : "#fff", 0.8);
      if (on) s += sparkle(24, 24, 6, "#fff6b0") + sparkle(98, 30, 5, "#fff6b0");
      return s;
    },
    piano: function () {
      var s = shadow(60, 112, 54) + R(10, 22, 100, 76, 8, "#8a5a3c", 3) + R(14, 26, 92, 12, 4, "#a6704a", 0) + R(8, 20, 104, 8, 4, "#a6704a", 3);
      s += R(34, 30, 52, 22, 3, "#fffaf0", 2.4) + L("M40 36 H80 M40 41 H80 M40 46 H80", "#c9b89a", 1.2) + C(48, 41, 2, OL, 0) + C(64, 38, 2, OL, 0) + C(74, 44, 2, OL, 0);
      s += R(8, 58, 104, 14, 3, "#6b4328", 3) + R(12, 60, 96, 12, 2, "#fff", 2);
      for (var i = 1; i < 12; i++) s += L("M" + (12 + i * 8) + " 60 V72", OL, 1.2, 0.7);
      [1, 2, 4, 5, 6, 8, 9].forEach(function (k) {
        s += R(12 + k * 8 - 2.5, 60, 5, 8, 1, OL, 0);
      });
      s += R(14, 76, 92, 20, 4, "#7a4e30", 2) + C(24, 86, 3, "#ffd23f", 1.5) + C(96, 86, 3, "#ffd23f", 1.5) + L("M36 82 Q60 78 84 82", "#a6704a", 2, 0.6);
      s += R(16, 98, 10, 12, 3, "#6b4328", 2.6) + R(94, 98, 10, 12, 3, "#6b4328", 2.6) + R(52, 100, 16, 6, 3, "#ffd23f", 2) + ST(100, 36, 0.01, "none", 0);
      s += '<g class="piano-note" fill="#ff6b9d"><circle cx="102" cy="14" r="3"/><path d="M105 14 V3 L112 5" stroke="#ff6b9d" stroke-width="2" fill="none"/></g>';
      return s;
    },
    aquarium: function (o) {
      var fed = !!(o && o.fed);
      var wg = lg("#bfe9ff", "#6cc4f0");
      var s = shadow(60, 112, 52) + '<circle cx="60" cy="56" r="56" fill="' + rg("#9fe4ff", "#9fe4ff", 0.45, 0) + '" class="aqua-glow"/>';
      s += R(12, 78, 96, 32, 6, WOOD, 3) + R(18, 100, 10, 10, 2, WOOD_D, 2) + R(92, 100, 10, 10, 2, WOOD_D, 2) + R(12, 78, 96, 8, 4, WOOD_D, 3);
      s += R(12, 22, 96, 60, 8, wg, 3.2) + clip("M12 22 H108 V82 H12Z", P("M12 70 Q36 66 60 72 T108 70 V82 H12Z", "#f4dba0", 0) + dots([[28, 76], [52, 78], [84, 75], [98, 77]], 1.6, "#e0bf7a") + E(32, 70, 8, 6, "#a8a8b8", 2) + E(34, 68, 3, 2, "#fff", 0, 'opacity=".6"'));
      s += L("M82 74 C78 62 90 56 84 44", "#4fbf6b", 3.4) + L("M90 74 C94 62 84 54 90 42", "#3ecf8e", 3.4) + L("M68 74 C64 66 70 60 66 52", "#69db7c", 3);
      /* fed: flakes float on the water and every fish swims up to nibble */
      if (fed) s += '<g class="fish-food">' + dots([[30, 29, "#ff9a3c"], [44, 28, "#ffd23f"], [58, 30, "#e8454f"], [70, 28, "#ff9a3c"], [84, 29, "#ffd23f"], [52, 33, "#ff9a3c"], [76, 34, "#e8454f"]], 1.8, "#ff9a3c") + "</g>";
      s += (fed ? '<g transform="translate(0 -6)">' : "") + '<g class="fish fish-a">' + P("M36 40 Q46 32 56 40 Q46 48 36 40Z", "#ff9a3c", 2.2) + P("M56 40 L64 34 L64 46Z", "#ffb25b", 2) + C(41, 39, 1.6, OL, 0) + "</g>" + (fed ? "</g>" : "");
      s += (fed ? '<g transform="translate(-14 -22)">' : "") + '<g class="fish fish-b">' + P("M70 56 Q78 50 86 56 Q78 62 70 56Z", "#ff6b9d", 2) + P("M86 56 L92 51 L92 61Z", "#ff9ec0", 2) + C(74, 55, 1.4, OL, 0) + "</g>" + (fed ? "</g>" : "");
      s += (fed ? '<g transform="translate(6 -22)">' : "") + '<g class="fish fish-c">' + P("M24 58 Q31 52 38 58 Q31 64 24 58Z", "#4db8ff", 2) + P("M38 58 L43 54 L43 62Z", "#8fd0ff", 2) + C(28, 57, 1.3, OL, 0) + "</g>" + (fed ? "</g>" : "");
      if (fed) s += '<g fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"><circle cx="40" cy="30" r="2.4"/><circle cx="62" cy="31" r="2"/><circle cx="30" cy="34" r="1.8"/></g>';
      s += '<g class="bubbles" fill="#fff" fill-opacity=".6" stroke="#fff"><circle cx="50" cy="62" r="2.4"/><circle cx="54" cy="52" r="1.8"/><circle cx="48" cy="44" r="2.2"/></g>';
      s += flower(46, 73, 3.2, "#ff9ec0", "#ffd23f") + ST(74, 76, 4, "#ffb25b", 1.4) + C(100, 34, 1.8, "#fff", 0, 'opacity=".8"') + C(95, 30, 1.1, "#fff", 0, 'opacity=".8"');
      s += L("M18 28 L18 52", "#fff", 3.4, 0.5) + L("M26 28 L26 34", "#fff", 3.4, 0.5) + R(10, 18, 100, 8, 4, WOOD_D, 3) + R(80, 14, 20, 6, 2, "#fff8c0", 2);
      return s;
    },
    rug: function () {
      var s = shadow(60, 112, 54) + E(60, 90, 56, 25, "#ff9ec0", 3) + E(60, 90, 46, 19, "#fff3b0", 2.4) + E(60, 90, 36, 14, "#8fd9c4", 2.4) + E(60, 90, 24, 9, "#ffd9e8", 2.2);
      for (var i = 0; i < 16; i++) {
        var a = (i * Math.PI * 2) / 16;
        s += L("M" + f(60 + Math.cos(a) * 56) + " " + f(90 + Math.sin(a) * 25) + " L" + f(60 + Math.cos(a) * 62) + " " + f(90 + Math.sin(a) * 28), OL, 1.6, 0.5);
      }
      s += flower(60, 90, 5.5, "#ff6b9d", "#ffd23f") + flower(30, 90, 3.6, "#ffd23f", "#ff6b9d") + flower(90, 90, 3.6, "#ffd23f", "#ff6b9d") + L("M24 80 Q60 66 96 80", "#fff", 3, 0.4);
      return s;
    },
    stove: function (o) {
      var open = !!(o && o.doorOpen);
      var s = shadow(60, 112, 48) + R(18, 40, 84, 70, 8, "#f5efe6", 3) + R(14, 32, 92, 14, 6, "#cfc8bc", 3);
      s += E(40, 36, 14, 4, "#4a3a38", 2.4) + E(80, 36, 14, 4, "#4a3a38", 2.4) + E(40, 36, 8, 2, "#7a6a66", 0);
      s += P("M30 36 L30 24 Q30 18 40 18 Q50 18 50 24 L50 36Z", "#8fd0f5", 2.6) + R(26, 22, 28, 6, 3, "#6cb8e8", 2.4) + L("M28 14 Q32 8 28 4 M40 14 Q44 8 40 2 M52 14 Q56 8 52 4", "#fff", 3, 0.6);
      s += C(34, 50, 4, "#ff6b6b", 2.2) + C(50, 50, 4, "#ffd23f", 2.2) + C(70, 50, 4, "#4db8ff", 2.2) + C(86, 50, 4, "#3ecf8e", 2.2);
      if (open) {
        s += R(26, 60, 68, 44, 5, "#4a2d28", 2.6) + R(30, 64, 60, 36, 3, '#ffb347', 0, 'opacity=".9"') + L("M32 82 H88 M32 92 H88", "#d97a1a", 2) + C(46, 78, 5, "#ffd9a8", 1.6) + C(66, 78, 5, "#ffc0cf", 1.6);
        s += P("M24 104 L96 104 L102 116 L18 116Z", "#e6e0d6", 3) + R(34, 108, 52, 4, 2, "#b8b0a4", 0);
      } else {
        s += R(26, 60, 68, 44, 6, "#e8e2d6", 3) + R(34, 68, 52, 26, 5, "#4a3a38", 2.6) + L("M38 72 L50 72", "#fff", 3, 0.4) + R(38, 56, 44, 5, 2.5, "#b8b0a4", 2);
        s += C(46, 84, 0.1, "none", 0) + L("M44 86 Q60 80 76 86", "#ffb347", 2, 0.35);
      }
      s += R(22, 106, 10, 6, 2, WOOD_D, 2) + R(88, 106, 10, 6, 2, WOOD_D, 2);
      return s;
    },
    fridge: function (o) {
      var open = !!(o && o.doorOpen);
      var c = "#c4ecfa";
      var s = shadow(60, 112, 40) + R(28, 8, 64, 104, 10, "#a8dcee", 3);
      if (open) {
        s += R(32, 12, 56, 38, 4, "#f8fdff", 2.4) + L("M32 30 H88", "#bfe0ea", 2.4) + R(38, 14, 8, 15, 2, "#fff", 2) + R(37, 16, 10, 6, 1, "#ff6b6b", 0) + C(58, 24, 5, "#ff6b9d", 1.8) + C(70, 24, 5, "#ff6b6b", 1.8) + E(80, 22, 4, 6, "#ffe066", 1.8) + R(36, 33, 18, 14, 3, "#cfeaff", 1.8) + E(68, 40, 8, 5, "#ffb02e", 1.8) + R(36, 52, 52, 5, 0, "#bfe0ea", 0);
        s += P("M32 12 L10 18 L10 52 L32 50Z", c, 3) + R(12, 26, 3, 12, 1, "#fff", 0) + C(20, 34, 3.4, "#ff6b9d", 1.6);
        s += R(32, 54, 56, 54, 5, c, 3) + R(80, 70, 4, 22, 2, "#8fb8c8", 2) + C(46, 82, 6, "#ff7d9a", 0) + L("M38 64 Q60 60 82 64", "#fff", 3, 0.5);
      } else {
        s += R(32, 12, 56, 38, 8, c, 3) + R(32, 54, 56, 54, 8, c, 3) + R(78, 24, 4, 16, 2, "#8fb8c8", 2) + R(78, 66, 4, 24, 2, "#8fb8c8", 2) + L("M38 18 Q46 15 56 17", "#fff", 3, 0.6);
        s += R(40, 26, 18, 14, 2, "#fff6b0", 1.8, 'transform="rotate(-6 49 33)"') + L("M43 31 H55 M43 35 H52", "#c9a050", 1.2) + ST(66, 30, 5, "#ff6b9d", 1) + C(48, 74, 5, "#ffd23f", 2) + C(48, 74, 2, "#e8454f", 0) + R(56, 70, 14, 10, 2, "#ff9ec0", 1.8);
      }
      s += R(34, 106, 10, 6, 2, WOOD_D, 2) + R(76, 106, 10, 6, 2, WOOD_D, 2);
      return s;
    },
    plant: function () {
      return (
        shadow(60, 112, 32) +
        P("M60 74 C50 54 34 52 28 36 C44 30 58 42 60 74Z", "#4fbf6b", 3) + P("M60 74 C70 52 86 48 94 32 C76 28 62 42 60 74Z", "#5ed17a", 3) +
        P("M60 70 C54 46 56 26 60 12 C68 28 68 50 60 70Z", "#3ecf8e", 3) + L("M60 68 L60 22", "#2d9b66", 2.2, 0.8) + L("M60 72 C50 56 38 48 32 40", "#2d9b66", 2, 0.7) + L("M60 72 C72 54 84 46 90 36", "#2d9b66", 2, 0.7) +
        P("M44 62 C34 62 26 70 24 80 C36 80 44 72 44 62Z", "#69db7c", 2.6) + P("M76 62 C86 62 94 70 96 80 C84 80 76 72 76 62Z", "#4fbf6b", 2.6) +
        P("M36 74 L84 74 L78 108 Q60 114 42 108Z", "#e8845a", 3) + R(32, 70, 56, 10, 4, "#f09a6e", 3) + L("M44 88 Q60 94 76 88", "#fff", 3, 0.4) + C(60, 94, 0.1, "none", 0) + dots([[48, 98], [72, 98]], 2.2, "#ffd9c0", 0.8) + R(38, 108, 44, 5, 2.5, "#c96a40", 2)
      );
    },
    plush: function () {
      var b = "#b9835a";
      return (
        shadow(60, 112, 38) +
        E(38, 100, 11, 9, b, 3) + E(82, 100, 11, 9, b, 3) + E(38, 102, 6, 4, "#f6c3b0", 0) + E(82, 102, 6, 4, "#f6c3b0", 0) +
        E(60, 84, 30, 28, b, 3) + E(60, 90, 18, 19, "#f3d9b5", 2.4) +
        E(32, 80, 9, 13, b, 3, 'transform="rotate(20 32 80)"') + E(88, 80, 9, 13, b, 3, 'transform="rotate(-20 88 80)"') +
        C(38, 24, 11, b, 3) + C(82, 24, 11, b, 3) + C(38, 24, 5.5, "#f6c3b0", 0) + C(82, 24, 5.5, "#f6c3b0", 0) +
        C(60, 44, 28, b, 3) + L("M42 28 Q50 22 60 22", "#fff", 3, 0.3) +
        E(60, 54, 12, 9, "#f3d9b5", 2.2) + E(60, 50, 4.4, 3.2, OL, 0) + L("M60 53 L60 57 M60 57 Q56 60 53 57 M60 57 Q64 60 67 57", OL, 1.8) +
        C(49, 42, 3.2, OL, 0) + C(71, 42, 3.2, OL, 0) + C(50, 41, 1, "#fff", 0) + C(72, 41, 1, "#fff", 0) + E(40, 52, 5, 3.4, "#ff9ec0", 0, 'opacity=".7"') + E(80, 52, 5, 3.4, "#ff9ec0", 0, 'opacity=".7"') +
        P("M60 70 L48 64 L48 76Z", "#ff6b9d", 2.2) + P("M60 70 L72 64 L72 76Z", "#ff6b9d", 2.2) + C(60, 70, 3.4, "#e8454f", 1.8) +
        L("M48 90 L52 94 M52 90 L48 94", "#8a5a38", 1.6, 0.8)
      );
    },
    clock: function () {
      var d = new Date();
      var hr = (d.getHours() % 12) + d.getMinutes() / 60;
      var mn = d.getMinutes();
      var ha = (hr / 12) * Math.PI * 2 - Math.PI / 2;
      var ma = (mn / 60) * Math.PI * 2 - Math.PI / 2;
      var s = C(60, 60, 46, "#ffb3c8", 3) + C(60, 60, 38, "#fffaf0", 3);
      s += C(26, 26, 8, "#ffd23f", 2.6) + C(94, 26, 8, "#ffd23f", 2.6);
      for (var i = 0; i < 12; i++) {
        var a = (i * Math.PI) / 6;
        s += L("M" + f(60 + Math.cos(a) * 31) + " " + f(60 + Math.sin(a) * 31) + " L" + f(60 + Math.cos(a) * (i % 3 === 0 ? 26 : 28.5)) + " " + f(60 + Math.sin(a) * (i % 3 === 0 ? 26 : 28.5)), OL, i % 3 === 0 ? 3.2 : 1.8);
      }
      s += L("M60 60 L" + f(60 + Math.cos(ha) * 17) + " " + f(60 + Math.sin(ha) * 17), OL, 4.4) + L("M60 60 L" + f(60 + Math.cos(ma) * 25) + " " + f(60 + Math.sin(ma) * 25), OL, 3) + C(60, 60, 3.6, "#ff6b9d", 2);
      s += L("M36 44 Q44 34 56 32", "#fff", 3.4, 0.7) + P(heartPath(60, 74, 3.4), "#ff9ec0", 0);
      return s;
    },
    painting: function () {
      var inner = "M24 24 H96 V90 H24Z";
      return (
        R(14, 14, 92, 84, 6, "#e0aa4a", 3.4) + R(20, 20, 80, 72, 3, "#fff6dc", 2.4) +
        clip(inner, R(24, 24, 72, 66, 0, lg("#aee0ff", "#fff0e0"), 0) + C(80, 40, 10, "#ffd23f", 0) + P("M24 80 Q40 50 62 72 Q76 56 96 76 V92 H24Z", "#7ed88a", 0) + P("M24 86 Q50 70 70 84 Q84 76 96 84 V92 H24Z", "#4fbf6b", 0) + E(36, 38, 10, 4, "#fff", 0) + E(46, 41, 8, 3.4, "#fff", 0) + R(44, 66, 4, 14, 0, "#8a5a3c", 0) + C(46, 62, 9, "#ff9ec0", 0) + C(40, 66, 6, "#ffb3cf", 0) + C(52, 66, 6, "#ffb3cf", 0)) +
        R(24, 24, 72, 66, 0, "none", 1.8) + L("M20 20 L28 28", "#fff", 2.4, 0.6) + P("M52 12 L60 4 L68 12Z", "#ffd23f", 2)
      );
    },
    cushion: function () {
      return (
        shadow(60, 108, 44) +
        P("M14 56 Q10 44 22 40 Q60 30 98 40 Q112 44 106 58 Q112 78 100 90 Q60 100 20 90 Q8 76 14 56Z", "#ffa6c1", 3) +
        P("M26 50 Q60 42 94 50", "none", 0) + L("M24 48 Q60 38 96 48", "#fff", 3.4, 0.45) +
        L("M60 38 L60 96", darken("#ffa6c1", 0.18), 2, 0.4) + L("M16 66 L104 66", darken("#ffa6c1", 0.18), 2, 0.4) +
        C(60, 66, 5, "#ff6b9d", 2.2) + P(heartPath(36, 54, 5), "#fff", 1.6) + P(heartPath(84, 78, 5), "#fff", 1.6) + C(36, 80, 2, "#fff", 0, 'opacity=".8"') + C(86, 54, 2, "#fff", 0, 'opacity=".8"') +
        P("M10 62 L4 60 M10 70 L4 72 M110 62 L116 60 M110 70 L116 72", "none", 0)
      );
    },
    teatable: function () {
      return (
        shadow(60, 112, 54) +
        /* floor cushions tucked beside the low table */
        E(14, 106, 14, 7, "#b9a0ff", 2.6) + E(106, 106, 14, 7, "#8fd9c4", 2.6) +
        R(24, 86, 10, 24, 4, WOOD_D, 3) + R(86, 86, 10, 24, 4, WOOD_D, 3) + L("M32 100 H88", WOOD_D, 3.4) +
        E(60, 84, 52, 13, WOOD_D, 3) + E(60, 79, 52, 13, WOOD, 3) + L("M18 77 Q36 69 60 69", "#fff", 3, 0.4) +
        P("M38 68 L82 68 L92 88 Q82 94 76 88 Q68 96 60 89 Q52 96 44 88 Q38 94 28 88Z", "#ffe3ee", 2.4) + dots([[44, 82], [60, 84], [76, 82]], 2, "#ff9ec0") +
        /* pastel teapot */
        P("M30 56 Q18 52 16 40 L23 40 Q26 48 32 49Z", "#a8e4d4", 2.6) + P("M56 50 Q70 48 66 62 Q62 68 54 66", "none", 4) +
        P("M30 58 Q28 38 44 38 Q60 38 58 58 Q56 72 44 72 Q32 72 30 58Z", "#bff0e2", 3) + E(44, 39, 10, 3.6, "#ff9ec0", 2.2) + C(44, 33, 3.6, "#ff9ec0", 2.2) + P(heartPath(44, 56, 6), "#ff7aa8", 1.6) + L("M35 48 Q38 44 42 43", "#fff", 2.6, 0.7) +
        /* teacup on a saucer */
        E(74, 73, 13, 4, "#fff", 2.4) + P("M65 59 Q66 73 74 73 Q82 73 83 59Z", "#fff", 2.6) + E(74, 59, 9, 2.6, "#d9a06a", 2) + P("M83 61 Q90 61 87 67 Q85 69 82 68", "none", 2.4) + L("M67 65 Q74 68 81 65", "#ff9ec0", 2.4) +
        /* treat plate: macaron, strawberry & cookie */
        E(98, 77, 15, 5, "#fff3c4", 2.4) + E(92, 73, 6, 3.4, "#ffb3cf", 1.8) + E(92, 69, 6, 3.4, "#ffb3cf", 1.8) + P("M100 76 Q93 68 100 65 Q108 68 100 76Z", "#ee4259", 1.8) + P("M97 66 L100 62 L103 66Z", "#4fbf6b", 1.4) + C(108, 72, 5, "#e8b469", 1.8) + dots([[107, 71], [110, 73]], 0.9, "#6b3f2a") +
        L("M40 28 Q36 20 42 14 M50 30 Q46 22 52 16", "#fff", 3, 0.7) + L("M74 52 Q70 46 74 40", "#fff", 2.4, 0.7)
      );
    },
    musicbox: function () {
      var note = function (x, y, c, delay) {
        return '<g class="piano-note" style="animation-delay:' + delay + 's"><path d="M' + (x + 4) + " " + y + " V" + (y - 14) + " Q" + (x + 12) + " " + (y - 13) + " " + (x + 12) + " " + (y - 7) + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>' + E(x, y, 4.6, 3.6, c, 1.4) + "</g>";
      };
      return (
        shadow(60, 112, 48) +
        /* open lid with mirror */
        P("M24 62 L30 24 Q60 12 90 24 L96 62Z", "#d8c4ff", 3) + P("M32 58 L36 30 Q60 21 84 30 L88 58Z", "#cdeeff", 2.4) + L("M40 40 Q46 31 58 29", "#fff", 3.4, 0.8) +
        /* dancing bear-ballerina */
        E(60, 62, 14, 4, "#ffd23f", 2) + P("M50 56 Q60 44 70 56 Q60 60 50 56Z", "#ff9ec0", 2.2) + R(56, 42, 8, 11, 3, "#ff9ec0", 2) + C(60, 36, 7, "#ffd9bf", 2.2) + C(60, 29, 3.6, "#8a5a3c", 1.8) + L("M56 45 Q48 40 50 33 M64 45 Q72 40 70 33", OL, 2) + C(57.6, 36, 1, OL, 0) + C(62.4, 36, 1, OL, 0) +
        /* box body */
        R(18, 62, 84, 42, 8, "#ffc2d9", 3) + R(14, 60, 92, 10, 5, "#ffd9e8", 3) + R(26, 76, 68, 20, 6, "#fff3fa", 2.2) + P(heartPath(60, 86, 8), "#ff7aa8", 2) + flower(38, 86, 4.4, "#b9a0ff", "#ffd23f") + flower(82, 86, 4.4, "#8fd9c4", "#ffd23f") +
        R(22, 102, 12, 9, 4, "#ffd23f", 2.4) + R(86, 102, 12, 9, 4, "#ffd23f", 2.4) +
        /* golden wind-up key */
        R(102, 82, 8, 6, 2, "#ffb02e", 2) + C(113, 78, 6, "#ffd23f", 2.4) + C(113, 92, 6, "#ffd23f", 2.4) + C(113, 78, 2, "#fff3b0", 0) + C(113, 92, 2, "#fff3b0", 0) +
        note(14, 40, "#ff6b9d", 0) + note(100, 28, "#6a8fe0", 0.5) + note(100, 52, "#3ecf8e", 0.9) + sparkle(18, 16, 6, "#ffd23f")
      );
    },
    vanity: function () {
      return (
        shadow(60, 112, 52) +
        /* heart mirror */
        R(55, 48, 10, 18, 3, "#e89ab8", 2.4) + P(heartPath(60, 30, 29), "#ff9ec0", 3) + P(heartPath(60, 31, 21), lg("#e4f6ff", "#bfe0ff"), 2.4) + L("M45 28 Q46 19 53 17 M47 36 L50 39", "#fff", 3.4, 0.85) + sparkle(70, 28, 6, "#fff") + flower(60, 6, 4.6, "#fff", "#ffd23f") +
        /* dressing table */
        P("M20 76 Q16 96 22 110 L30 110 Q28 94 34 80Z", "#ffc6dc", 2.8) + P("M100 76 Q104 96 98 110 L90 110 Q92 94 86 80Z", "#ffc6dc", 2.8) +
        R(10, 62, 100, 10, 5, "#ffe3ee", 3) + R(16, 72, 88, 18, 5, "#ffc6dc", 3) + R(24, 76, 32, 10, 3, "#ffe3ee", 2) + R(64, 76, 32, 10, 3, "#ffe3ee", 2) + C(40, 81, 2.6, "#ffd23f", 1.4) + C(80, 81, 2.6, "#ffd23f", 1.4) +
        /* brush */
        '<g transform="rotate(-8 30 56)">' + E(24, 55, 10, 6, "#b9a0ff", 2.4) + R(32, 52.5, 16, 5, 2.5, "#b9a0ff", 2.2) + L("M18 61 v3 M22 62 v3 M26 62 v3 M30 61 v3", OL, 1.6) + C(23, 54, 2, "#fff", 0) + "</g>" +
        /* perfume */
        R(82, 46, 16, 16, 6, "#a8e4d4", 2.4) + R(86, 40, 8, 6, 2, "#ffd23f", 1.8) + P(heartPath(90, 54, 3.4), "#fff", 0) + L("M94 42 Q104 36 102 48", "#ff7aa8", 2.4) + C(102, 50, 3.6, "#ff9ec0", 1.8) +
        R(70, 52, 7, 10, 2, "#ff6b9d", 2) + R(71, 47, 5, 5, 1.5, "#ffd23f", 1.4) +
        /* little stool */
        L("M50 100 L46 111 M70 100 L74 111", WOOD_D, 4) + E(60, 99, 17, 6, "#b9a0ff", 2.8) + L("M50 97 Q60 94 70 97", "#fff", 2, 0.6)
      );
    },
    fairylights: function (o) {
      var on = !!(o && o.lampOn);
      var cols = ["#ff9ec0", "#ffd23f", "#8fd9c4", "#8fc8ff", "#c4a8ff"];
      var s = "";
      var strand = function (x1, y1, cx, cy, x2, y2, n, offset) {
        var out = L("M" + x1 + " " + y1 + " Q" + cx + " " + cy + " " + x2 + " " + y2, "#5a7a5a", 2.4);
        for (var i = 0; i < n; i++) {
          var t = (i + 0.5) / n;
          var v = 1 - t;
          var px = v * v * x1 + 2 * v * t * cx + t * t * x2;
          var py = v * v * y1 + 2 * v * t * cy + t * t * y2;
          var c = cols[(i + offset) % cols.length];
          if (on) out += '<g class="twinkle" style="animation-delay:' + ((i * 0.31 + offset * 0.2) % 2).toFixed(2) + 's"><circle cx="' + f(px) + '" cy="' + f(py + 10) + '" r="13" fill="' + rg(lighten(c, 0.35), c, 0.95, 0) + '"/></g>';
          out += R(px - 2.4, py - 0.5, 4.8, 4.6, 1.2, "#8e8680", 1.4);
          if ((i + offset) % 2) out += ST(px, py + 11, 8, on ? lighten(c, 0.35) : c, 1.8) + C(px - 1.4, py + 9.6, 1.2, "#fff", 0, 'opacity=".9"');
          else out += E(px, py + 10, 4.8, 6.4, on ? lighten(c, 0.35) : c, 1.8) + C(px - 1.4, py + 8, 1.4, "#fff", 0, 'opacity=".9"');
        }
        return out;
      };
      if (on) s += '<ellipse class="lamp-glow" cx="60" cy="50" rx="66" ry="48" fill="' + rg("#fff2a0", "#ffd36b", 0.6, 0) + '"/>';
      s += strand(4, 14, 32, 54, 60, 18, 4, 0) + strand(60, 18, 88, 54, 116, 14, 4, 4) + strand(4, 50, 60, 108, 116, 50, 7, 2);
      s += C(4, 14, 4, "#ffd23f", 2) + C(60, 18, 4, "#ffd23f", 2) + C(116, 14, 4, "#ffd23f", 2) + C(4, 50, 3.4, "#ffd23f", 2) + C(116, 50, 3.4, "#ffd23f", 2) + P("M60 18 L50 10 L50 24Z", "#ff9ec0", 2) + P("M60 18 L70 10 L70 24Z", "#ff9ec0", 2) + C(60, 18, 3.4, "#ff6b9d", 1.8);
      if (on) s += sparkle(22, 78, 6, "#fff6b0") + sparkle(98, 82, 5, "#fff6b0") + sparkle(60, 44, 5, "#fff6b0");
      return s;
    },
    plushunicorn: function () {
      var b = "#fff6fc";
      return (
        shadow(60, 112, 40) +
        P("M82 92 Q112 70 112 94 Q104 92 102 98 Q112 106 98 110 Q94 100 82 102Z", "#b9a0ff", 2.8) +
        E(60, 88, 28, 22, b, 3) + E(36, 103, 12, 9, b, 3) + E(84, 103, 12, 9, b, 3) + E(36, 105, 6, 4, "#ffc6dc", 0) + E(84, 105, 6, 4, "#ffc6dc", 0) +
        E(36, 84, 8, 13, b, 3, 'transform="rotate(25 36 84)"') + E(84, 84, 8, 13, b, 3, 'transform="rotate(-25 84 84)"') + P(heartPath(60, 90, 9), "#ffc6dc", 2) +
        P("M34 36 L28 14 L48 26Z", b, 3) + P("M86 36 L92 14 L72 26Z", b, 3) + P("M36 31 L33 20 L43 27Z", "#ffb3c1", 0) + P("M84 31 L87 20 L77 27Z", "#ffb3c1", 0) +
        C(60, 48, 29, b, 3) + P("M53 22 L60 0 L67 22Z", "#ffd23f", 2.8) + L("M56 15 L63 12 M58 8 L62 6", "#ff9a3c", 2) +
        /* fluffy mane */
        C(46, 25, 9, "#ff9ec0", 2.4) + C(36, 34, 9, "#b9a0ff", 2.4) + C(31, 47, 8, "#8fd0f5", 2.4) + C(33, 59, 6.5, "#8fe0c0", 2.2) + C(59, 25, 8, "#ffc6dc", 2.4) + C(73, 27, 7, "#fff0a0", 2.2) +
        E(60, 61, 15, 10.5, "#ffe3ee", 2.2) + C(55, 59, 1.5, "#c96a8a", 0) + C(65, 59, 1.5, "#c96a8a", 0) + L("M55 65 Q60 69 65 65", OL, 2) +
        C(49, 47, 3.6, OL, 0) + C(72, 47, 3.6, OL, 0) + C(50.2, 45.8, 1.2, "#fff", 0) + C(73.2, 45.8, 1.2, "#fff", 0) + E(41, 57, 5, 3.4, "#ff9ec0", 0, 'opacity=".7"') + E(80, 57, 5, 3.4, "#ff9ec0", 0, 'opacity=".7"') +
        L("M72 80 L76 84 M76 80 L72 84", "#d9a8c4", 1.6) + sparkle(100, 30, 6, "#ffd23f") + sparkle(14, 74, 5, "#ff9ec0")
      );
    }
  };
  ["plushbunny", "plushcat", "plushpanda", "plushpuppy", "plushsheep", "plushpenguin", "plushfrog", "plushdino"].forEach(function (k) {
    FURN[k] = function () {
      return critter(plushSpec(k));
    };
  });
  /* ---- more furniture ---- */
  FURN.armchair = function () {
    return (
      shadow(60, 112, 48) +
      R(24, 98, 9, 14, 3, WOOD_D, 2.6) + R(87, 98, 9, 14, 3, WOOD_D, 2.6) +
      R(24, 20, 72, 70, 18, "#b9a0ff", 3) + L("M40 32 Q60 26 80 32", "#fff", 3.4, 0.45) +
      R(14, 56, 28, 46, 13, "#a78bf5", 3) + R(78, 56, 28, 46, 13, "#a78bf5", 3) +
      R(28, 62, 64, 36, 12, "#cdbbff", 3) + R(34, 66, 52, 14, 7, "#e0d3ff", 2) + L("M40 72 Q60 68 80 72", "#fff", 2.6, 0.7) +
      C(48, 40, 2.6, "#7f63d6", 0) + C(60, 40, 2.6, "#7f63d6", 0) + C(72, 40, 2.6, "#7f63d6", 0) + C(54, 52, 2.6, "#7f63d6", 0) + C(66, 52, 2.6, "#7f63d6", 0) +
      P(heartPath(92, 76, 5), "#ffc6dc", 1.6)
    );
  };
  FURN.beanbag = function () {
    return (
      shadow(60, 112, 50) +
      P("M12 100 Q4 70 28 56 Q38 30 62 34 Q86 30 94 56 Q116 70 108 100 Q60 116 12 100Z", "#ffa94d", 3) +
      L("M40 38 Q32 70 36 106 M82 38 Q90 70 84 106 M28 62 Q60 74 94 62", "#e08a2c", 2.2, 0.7) +
      L("M32 54 Q40 42 52 40", "#fff", 4, 0.45) + dots([[50, 54], [70, 56], [60, 84], [40, 88], [82, 86]], 2, "#ffd9a8", 0.8) +
      P("M44 40 Q60 30 76 40 Q60 46 44 40Z", "#e08a2c", 2.4) + P("M52 38 Q60 24 68 38", "none", 3) +
      E(60, 76, 20, 9, "#ffbf75", 0, 'opacity=".55"') + C(96, 100, 3.4, "#ff6b9d", 1.6) + C(24, 100, 3.4, "#4db8ff", 1.6)
    );
  };
  FURN.wardrobe = function () {
    return (
      shadow(60, 112, 46) +
      R(22, 104, 10, 8, 2, WOOD_D, 2.4) + R(88, 104, 10, 8, 2, WOOD_D, 2.4) +
      R(16, 4, 88, 102, 7, WOOD, 3.2) + R(12, 2, 96, 12, 5, WOOD_D, 3) +
      R(23, 18, 34, 80, 4, WOOD_L, 2.4) + R(63, 18, 34, 80, 4, WOOD_L, 2.4) +
      P(heartPath(40, 40, 7), "#ff9ec0", 1.8) + ST(80, 40, 7, "#ffd23f", 1.8) + L("M29 28 H51 M69 28 H91", "#fff", 2.4, 0.4) +
      C(53, 62, 3.4, "#ffd23f", 1.8) + C(67, 62, 3.4, "#ffd23f", 1.8) + L("M28 92 H52 M68 92 H92", WOOD_D, 2, 0.5)
    );
  };
  FURN.nightstand = function () {
    return (
      shadow(60, 112, 38) +
      L("M32 98 L28 112 M88 98 L92 112", WOOD_D, 5) +
      R(24, 56, 72, 46, 6, WOOD, 3) + R(20, 50, 80, 10, 5, WOOD_L, 3) +
      R(30, 64, 60, 16, 4, WOOD_L, 2.4) + C(60, 72, 3, "#ffd23f", 1.6) + R(30, 84, 60, 12, 4, WOOD_L, 2.4) +
      /* alarm clock and a little book stack on top */
      C(40, 34, 11, "#8fd0f5", 2.6) + C(40, 34, 7.6, "#fff", 2) + L("M40 34 V29 M40 34 L44 36", OL, 1.8) + C(32, 22, 3.4, "#ff9ec0", 1.6) + C(48, 22, 3.4, "#ff9ec0", 1.6) + L("M34 46 L32 50 M46 46 L48 50", OL, 2) +
      R(64, 40, 28, 7, 2, "#ff6b8a", 2) + R(66, 33, 24, 7, 2, "#ffd23f", 2) + R(68, 26, 20, 7, 2, "#4db8ff", 2)
    );
  };
  FURN.diningtable = function () {
    return (
      shadow(60, 112, 56) +
      R(16, 66, 8, 44, 3, WOOD_D, 3) + R(96, 66, 8, 44, 3, WOOD_D, 3) +
      R(30, 92, 20, 8, 4, "#ffb3cf", 2.4) + R(32, 100, 4, 10, 1, WOOD_D, 1.6) + R(44, 100, 4, 10, 1, WOOD_D, 1.6) +
      R(70, 92, 20, 8, 4, "#8fd9c4", 2.4) + R(72, 100, 4, 10, 1, WOOD_D, 1.6) + R(84, 100, 4, 10, 1, WOOD_D, 1.6) +
      R(6, 56, 108, 12, 6, "#fff", 3) + R(6, 60, 108, 8, 4, "#ffd9e4", 0) + L("M12 58 H108", "#fff", 2.4, 0.6) +
      /* two plates and a fruit bowl */
      E(26, 54, 13, 4, "#fff", 2.2) + E(94, 54, 13, 4, "#fff", 2.2) + C(26, 51, 4, "#e8454f", 1.6) + C(94, 51, 4, "#ffd23f", 1.6) +
      P("M44 46 Q46 58 60 58 Q74 58 76 46Z", "#8fd0f5", 2.6) + C(52, 42, 7, "#ee4259", 2) + C(64, 41, 7, "#ff9a3c", 2) + C(58, 36, 6, "#9be08f", 2) + L("M58 31 q2 -4 5 -4", "#8a5a3c", 1.8)
    );
  };
  FURN.playtent = function () {
    return (
      shadow(60, 112, 54) +
      P("M60 8 L110 106 L10 106Z", "#ffb3cf", 3) + P("M60 8 L86 106 L60 106Z", "#fff", 0, 'opacity=".5"') +
      clip("M60 8 L110 106 L10 106Z", L("M60 8 L34 106 M60 8 L86 106 M60 8 L60 106", "#fff", 5, 0.55)) +
      P("M60 8 L110 106 L10 106Z", "none", 3) +
      P("M60 46 L82 106 L38 106Z", "#7a2f4f", 2.8) + P("M60 46 L46 106 L38 106Z", "#ff7aa8", 2.4) + P("M60 46 L74 106 L82 106Z", "#ff7aa8", 2.4) +
      L("M56 14 L60 2 L72 8", OL, 2.4) + P("M60 2 L76 7 L60 12Z", "#ffd23f", 2) +
      ST(36, 70, 5, "#ffd23f", 1.4) + ST(88, 80, 4.6, "#ffd23f", 1.4) + P(heartPath(78, 52, 4), "#fff", 1.4) + E(60, 104, 22, 4, "#4a3a38", 0, 'opacity=".35"')
    );
  };
  FURN.dollhouse = function () {
    return (
      shadow(60, 112, 50) +
      R(14, 48, 92, 62, 4, "#ffe3a8", 3) + L("M60 48 V110", "#e8c27a", 2) + L("M14 80 H106", "#e8c27a", 2) +
      P("M6 52 L60 8 L114 52Z", "#ff7d6b", 3) + L("M16 48 L58 14", "#fff", 3, 0.4) + R(82, 14, 10, 20, 2, "#c96a4a", 2.4) + P(heartPath(60, 34, 7), "#fff", 1.8) +
      R(22, 56, 28, 18, 3, "#bfe6ff", 2.4) + L("M36 56 V74 M22 65 H50", OL, 1.4, 0.7) + P("M22 56 Q28 66 22 74Z", "#ff9ec0", 1.4) + P("M50 56 Q44 66 50 74Z", "#ff9ec0", 1.4) +
      R(70, 56, 28, 18, 3, "#fff3c4", 2.4) + C(84, 65, 5, "#ffd23f", 1.6) + L("M70 74 H98", WOOD_D, 2) +
      R(22, 86, 28, 22, 3, "#d8c4ff", 2) + E(36, 100, 8, 5, "#ff9ec0", 1.6) + R(70, 84, 28, 26, 4, "#c98a52", 2.4) + C(92, 98, 1.6, "#ffd23f", 0) +
      R(10, 108, 100, 5, 2, "#7ed88a", 2) + flower(18, 107, 3.6, "#ff9ec0", "#ffd23f") + flower(102, 107, 3.6, "#fff", "#ffd23f")
    );
  };
  FURN.easel = function () {
    return (
      shadow(60, 112, 40) +
      L("M60 14 L26 112 M60 14 L94 112", WOOD_D, 6) + L("M60 14 V96", WOOD_D, 5) + L("M60 14 L26 112 M60 14 L94 112", WOOD, 3) +
      R(34, 84, 52, 6, 3, WOOD_L, 2.4) +
      R(24, 14, 72, 62, 3, "#fff", 3) +
      clip("M26 16 H94 V74 H26Z", R(26, 16, 68, 58, 0, lg("#aee0ff", "#fff0e0"), 0) + C(78, 32, 8, "#ffd23f", 0) + P("M26 66 Q42 40 62 58 Q78 46 94 62 V76 H26Z", "#7ed88a", 0) + P("M26 72 Q52 58 74 70 Q86 64 94 70 V76 H26Z", "#4fbf6b", 0) + E(40, 30, 10, 4, "#fff", 0) + C(50, 56, 3, "#ff6b9d", 0) + C(56, 60, 3, "#ffd23f", 0)) +
      R(26, 16, 68, 58, 0, "none", 2) +
      E(46, 82, 6, 3, "#e8454f", 1.6) + E(60, 82, 6, 3, "#ffd23f", 1.6) + E(74, 82, 6, 3, "#4db8ff", 1.6) +
      L("M94 18 L106 6", "#c98a52", 3.4) + P("M104 4 L110 2 L108 10Z", "#ff6b9d", 1.6)
    );
  };
  FURN.globe = function () {
    return (
      shadow(60, 112, 34) +
      E(60, 106, 26, 6, WOOD_D, 3) + R(56, 90, 8, 16, 2, WOOD, 2.4) +
      L("M24 46 Q18 94 60 98", WOOD_D, 5) + L("M24 46 Q18 94 60 98", "#ffd23f", 2.4) +
      C(60, 52, 34, "#6cc4ee", 3) +
      clip("M26 18 H94 V86 H26Z", P("M38 34 Q48 26 58 32 Q62 42 54 48 Q46 46 42 54 Q34 48 38 34Z", "#7ed88a", 1.8) + P("M66 44 Q80 40 88 50 Q84 64 74 70 Q68 60 66 44Z", "#7ed88a", 1.8) + P("M44 66 Q54 64 56 74 Q50 82 42 78Z", "#7ed88a", 1.8) + L("M26 52 H94 M34 34 Q60 28 86 34 M34 70 Q60 76 86 70", "#fff", 1.4, 0.4)) +
      C(60, 52, 34, "none", 3) + L("M42 30 Q46 24 54 21", "#fff", 4, 0.6) + C(60, 18, 3, "#ffd23f", 1.6)
    );
  };
  FURN.treasurechest = function () {
    return (
      shadow(60, 112, 50) +
      R(14, 58, 92, 48, 6, "#a8794a", 3) + P("M14 60 Q14 26 60 26 Q106 26 106 60Z", "#c98a52", 3) +
      L("M22 40 Q60 22 98 40", "#fff", 3, 0.35) +
      R(28, 26, 10, 80, 2, "#ffd23f", 2.2) + R(82, 26, 10, 80, 2, "#ffd23f", 2.2) + R(14, 56, 92, 8, 2, "#e8a817", 2.2) +
      R(50, 56, 20, 22, 4, "#ffd23f", 2.6) + C(60, 66, 3.6, OL, 0) + L("M60 68 V73", OL, 2) +
      C(108, 104, 5, "#ffd23f", 2) + C(100, 108, 4.4, "#ffe680", 2) + C(116, 108, 4, "#ffd23f", 1.8) + P("M6 104 L10 98 L14 104 L10 110Z", "#ff6b9d", 1.8) +
      sparkle(26, 18, 7, "#fff6b0") + sparkle(98, 14, 6, "#ffd23f") + sparkle(60, 8, 5, "#fff")
    );
  };
  /* ---------- handmade wooden things from the woodshop ---------- */
  FURN.rockinghorse = function () {
    return (
      shadow(60, 112, 50) +
      P("M8 100 Q60 124 112 100", "none", 0) + L("M8 98 Q60 122 112 98", OL, 9) + L("M8 98 Q60 122 112 98", WOOD_D, 5) +
      L("M34 106 L40 76 M86 106 L80 76", OL, 7) + L("M34 106 L40 76 M86 106 L80 76", WOOD, 3.6) +
      P("M28 78 Q30 62 48 62 L78 62 Q92 62 92 76 Q92 84 82 84 L38 84 Q28 84 28 78Z", WOOD_L, 3) +
      P("M76 64 L84 30 Q86 22 94 22 Q106 24 108 36 L104 40 Q98 36 94 40 L90 64Z", WOOD_L, 3) +
      P("M86 26 Q80 30 78 44 Q76 54 80 62 L74 62 Q70 46 76 32Z", "#ff6b9d", 2.4) + P("M86 22 L88 12 L94 22Z", WOOD_L, 2.4) +
      C(97, 32, 2.2, OL, 0) + C(106, 38, 1.4, OL, 0) + L("M98 44 L100 54", OL, 2) +
      R(46, 58, 24, 8, 3, "#e8454f", 2.4) + C(58, 70, 3, "#ffd23f", 1.6) +
      P("M28 74 Q14 74 12 88 Q20 84 28 82Z", "#ff6b9d", 2.4) + L("M38 66 Q50 64 60 66", "#fff", 3, 0.5)
    );
  };
  FURN.rockingchair = function () {
    return (
      shadow(60, 112, 46) +
      L("M14 104 Q60 120 106 104", OL, 8) + L("M14 104 Q60 120 106 104", WOOD_D, 4.4) +
      L("M30 110 L32 70 M88 110 L86 70", OL, 7) + L("M30 110 L32 70 M88 110 L86 70", WOOD, 3.6) +
      R(26, 12, 10, 64, 4, WOOD, 3) + R(84, 12, 10, 64, 4, WOOD, 3) + R(30, 8, 60, 12, 5, WOOD_L, 3) +
      R(40, 22, 7, 46, 2, WOOD_L, 2.2) + R(56, 22, 7, 46, 2, WOOD_L, 2.2) + R(72, 22, 7, 46, 2, WOOD_L, 2.2) +
      R(20, 66, 80, 12, 4, WOOD_L, 3) + R(26, 58, 68, 12, 6, "#8fd9c4", 2.6) + L("M34 62 H86", "#fff", 2, 0.5) +
      L("M16 50 H34 M86 50 H104", OL, 6) + L("M16 50 H34 M86 50 H104", WOOD_D, 3)
    );
  };
  FURN.woodtrain = function () {
    var wh = function (x) {
      return C(x, 98, 9, WOOD_D, 2.6) + C(x, 98, 3.2, "#ffd23f", 1.6);
    };
    return (
      shadow(60, 112, 54) +
      R(8, 60, 42, 30, 5, "#e8454f", 3) + R(14, 40, 26, 24, 3, WOOD_L, 3) + R(10, 34, 34, 8, 3, "#e8454f", 2.6) + R(18, 46, 12, 10, 2, "#bfe6ff", 2) +
      R(44, 50, 10, 14, 2, OL, 0) + R(42, 44, 14, 8, 3, "#4a3a38", 2.2) + P("M50 70 L56 84 L44 84Z", "#ffd23f", 2) +
      R(64, 62, 46, 28, 5, "#4db8ff", 3) + R(70, 52, 34, 12, 3, WOOD_L, 2.4) + C(76, 52, 5, "#3ecf8e", 2) + R(86, 46, 10, 10, 2, "#ffd23f", 2) +
      L("M50 84 H66", OL, 3) + wh(20) + wh(40) + wh(74) + wh(100) + L("M34 30 Q30 20 38 14 Q46 10 44 4", "#fff", 4, 0.75)
    );
  };
  FURN.blocks = function () {
    var blk = function (x, y, s, c, ch) {
      return R(x, y, s, s, 3, c, 3) + R(x + 4, y + 4, s - 8, s - 8, 2, "none", 1.4, 'opacity=".45"') + '<text x="' + (x + s / 2) + '" y="' + (y + s / 2 + 6) + '" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="17" fill="#fff" stroke="' + OL + '" stroke-width="1" text-anchor="middle">' + ch + "</text>";
    };
    return shadow(60, 112, 50) + blk(14, 76, 32, "#ff6b9d", "가") + blk(46, 76, 32, "#4db8ff", "나") + blk(78, 76, 32, "#3ecf8e", "다") + blk(30, 44, 32, "#ffd23f", "A") + blk(62, 44, 32, "#b388ff", "B") + blk(46, 12, 32, WOOD, "★");
  };
  FURN.birdhouse = function () {
    return (
      shadow(60, 112, 30) +
      R(54, 64, 12, 48, 2, WOOD_D, 3) + R(40, 106, 40, 7, 3, WOOD_D, 2.4) +
      R(32, 30, 56, 38, 4, WOOD_L, 3) + P("M24 34 L60 6 L96 34Z", "#e8454f", 3) + L("M34 30 L60 11", "#fff", 2.4, 0.4) +
      C(60, 46, 9, "#5a3a28", 2.6) + R(56, 58, 8, 4, 2, WOOD_D, 2) + L("M60 62 V68", OL, 2.4) +
      '<g class="peek-bird">' + C(60, 46, 6, "#ffd23f", 1.8) + C(58, 45, 1.2, OL, 0) + P("M54 47 L50 48 L54 49Z", "#ff9a3c", 1.2) + "</g>" +
      flower(38, 26, 3, "#ff9ec0", "#ffd23f") + flower(82, 26, 3, "#fff", "#ffd23f")
    );
  };
  FURN.bench = function () {
    return (
      shadow(60, 112, 56) +
      R(14, 86, 8, 24, 2, WOOD_D, 2.6) + R(98, 86, 8, 24, 2, WOOD_D, 2.6) +
      R(6, 74, 108, 10, 4, WOOD_L, 3) + R(6, 84, 108, 6, 3, WOOD, 2.4) +
      R(12, 38, 96, 10, 4, WOOD_L, 3) + R(12, 52, 96, 10, 4, WOOD_L, 3) + R(16, 34, 8, 42, 2, WOOD, 2.6) + R(96, 34, 8, 42, 2, WOOD, 2.6) +
      L("M30 42 H60 M44 56 H84", "#fff", 2, 0.45) + P(heartPath(60, 46, 4), "#ff9ec0", 1.4)
    );
  };
  FURN.cuckoo = function () {
    return (
      shadow(60, 112, 26) +
      L("M52 70 V100 M68 70 V96", "#8e8680", 2) + P("M48 100 L52 92 L56 100 L52 110Z", "#ffd23f", 1.8) + P("M64 96 L68 88 L72 96 L68 106Z", "#ffd23f", 1.8) +
      R(28, 30, 64, 46, 4, WOOD, 3) + P("M18 34 L60 2 L102 34Z", WOOD_D, 3) + L("M26 30 L60 8", "#fff", 2.4, 0.35) +
      R(50, 14, 20, 14, 3, "#5a3a28", 2.4) + '<g class="cuckoo-bird">' + C(60, 20, 5, "#ff9ec0", 1.6) + P("M54 20 L49 21 L54 23Z", "#ff9a3c", 1.2) + C(58, 19, 1, OL, 0) + "</g>" +
      C(60, 52, 15, "#fffaf0", 2.6) + L("M60 52 V42 M60 52 L68 56", OL, 2.2) + C(60, 52, 1.8, OL, 0) +
      P("M30 76 Q44 84 60 76 Q76 84 90 76", "none", 2.4) + L("M34 34 L44 34 M76 34 L86 34", "#ffd23f", 3)
    );
  };
  FURN.toybox = function () {
    return (
      shadow(60, 112, 52) +
      R(12, 52, 96, 56, 6, WOOD, 3) + L("M12 70 H108 M12 88 H108", WOOD_D, 2, 0.7) + P("M10 54 L22 30 L98 30 L110 54Z", WOOD_L, 3) +
      R(44, 64, 32, 28, 5, "#fff3dc", 2.4) + '<text x="60" y="84" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="14" fill="#e8454f" text-anchor="middle">TOYS</text>' +
      C(30, 26, 9, "#ff6b9d", 2.4) + R(54, 14, 16, 16, 3, "#4db8ff", 2.4) + P("M82 30 L90 10 L98 30Z", "#ffd23f", 2.4) + L("M32 18 L30 10", OL, 2) +
      C(20, 104, 3, WOOD_D, 1.6) + C(100, 104, 3, WOOD_D, 1.6)
    );
  };
  /* up to three stuffed animals snuggled on the quilt next to her */
  var BED_SLOTS = [[96, 76, 0.22], [88, 90, 0.27], [66, 91, 0.3]];
  function bedPlushies(list) {
    var s = "";
    if (!list || !list.length) return s;
    var n = Math.min(list.length, BED_SLOTS.length);
    for (var i = n - 1; i >= 0; i--) {
      var fn = FURN[list[i]];
      if (!fn) continue;
      var sl = BED_SLOTS[i];
      var art = fn({}).replace(shadow(60, 112, 38), "").replace(shadow(60, 112, 40), "");
      s += '<g class="bed-plush" transform="translate(' + f(sl[0] - 60 * sl[2]) + " " + f(sl[1] - 110 * sl[2]) + ") scale(" + sl[2] + ')">' + art + "</g>";
    }
    return s;
  }
  var FURN_KEYS = ["bed", "table", "shelf", "tv", "sofa", "flowers", "toy", "lamp", "piano", "aquarium", "rug", "stove", "fridge", "plant", "plush", "clock", "painting", "cushion", "teatable", "musicbox", "vanity", "fairylights", "plushunicorn", "plushbunny", "plushcat", "plushpanda", "plushpuppy", "plushsheep", "plushpenguin", "plushfrog", "plushdino", "armchair", "beanbag", "wardrobe", "nightstand", "diningtable", "playtent", "dollhouse", "easel", "globe", "treasurechest", "rockinghorse", "rockingchair", "woodtrain", "blocks", "birdhouse", "bench", "cuckoo", "toybox"];

  function furnitureSVG(key, opts) {
    opts = opts || {};
    defsAcc = [];
    if (key === "swing" && TT.art.playgroundSVG) {
      return TT.art.playgroundSVG.swing(false).replace("<svg ", '<svg width="' + (opts.width || 96) + '" height="' + (opts.height || opts.width || 96) + '" ');
    }
    key = al(ALIAS.furniture, key);
    var fn = FURN[key];
    var inner = fn ? fn(opts) : gift("#ffb88a", "#fff");
    var w = opts.width || 96;
    var h = opts.height || w;
    var d = defsAcc.join("");
    defsAcc = [];
    return (
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 120 120" class="furn-svg furn-' + key + (opts.lampOn ? " lamp-on" : "") + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + key + '" overflow="visible" preserveAspectRatio="xMidYMax meet">' +
      (d ? "<defs>" + d + "</defs>" : "") + inner + "</svg>"
    );
  }

  /* =====================================================
     VEHICLES  (viewBox 0 0 200 120, side view facing right)
     ===================================================== */
  function wheel(cx, cy, r, rim, spokes) {
    var s = C(cx, cy, r, "#4a3a38", 3) + C(cx, cy, r * 0.66, rim || "#f1ece4", 2.4);
    if (spokes) {
      for (var i = 0; i < 8; i++) {
        var a = (i * Math.PI) / 4;
        s += L("M" + cx + " " + cy + " L" + f(cx + Math.cos(a) * r * 0.62) + " " + f(cy + Math.sin(a) * r * 0.62), "#a8a09a", 1.2);
      }
    }
    return s + C(cx, cy, r * 0.16, "#8e8680", 1.6) + L("M" + f(cx - r * 0.8) + " " + f(cy - r * 0.25) + " Q" + f(cx - r * 0.7) + " " + f(cy - r * 0.6) + " " + f(cx - r * 0.35) + " " + f(cy - r * 0.78), "#fff", 2, 0.35);
  }
  function tube(d, color) {
    return L(d, OL, 8.6) + L(d, color, 5);
  }
  function bikeBase(color, accent, o) {
    o = o || {};
    var rim = o.rim || "#f1ece4";
    var back = "";
    back += wheel(48, 88, 27, rim, true) + wheel(152, 88, 27, rim, true);
    if (o.fender) back += L("M24 76 Q48 54 72 74", OL, 7) + L("M24 76 Q48 54 72 74", accent, 3.6) + L("M128 74 Q152 54 176 76", OL, 7) + L("M128 74 Q152 54 176 76", accent, 3.6);
    back += tube("M48 88 L92 88", color) + tube("M92 88 L82 52", color) + tube("M82 52 L140 50", color) + tube("M92 88 L140 50", color) + tube("M140 50 L152 88", color);
    back += C(92, 88, 8, "#cfc8bc", 2.6) + R(80, 90, 24, 6, 3, "#4a3a38", 2) + E(82, 48, 14, 5, "#4a3a38", 2.6);
    if (o.streamers) back += L("M24 60 Q16 70 20 80", "#ff9ec0", 3) + L("M24 60 Q12 64 12 76", "#ffd23f", 3);
    var front = tube("M140 50 L146 36", color) + L("M138 34 L158 34", OL, 8) + L("M138 34 L158 34", "#8e8680", 4.4) + R(156, 30, 10, 8, 3, "#4a3a38", 2.4);
    if (o.basket) front += R(150, 38, 34, 22, 5, "#e8c27a", 2.8) + L("M154 46 H180 M154 53 H180 M162 40 V58 M172 40 V58", "#b8924a", 1.6) + flower(168, 36, 4.5, "#ff9ec0", "#ffd23f");
    if (o.bell) front += C(138, 28, 5, "#ffd23f", 2.2) + L("M136 27 L140 27", "#fff", 1.6);
    return { back: back, front: front, seat: { x: 92, y: 66 }, kind: "bike" };
  }
  function vehicleParts(key, color, accent) {
    var p;
    var cc;
    if (key === "yellowBike") color = color || "#ffd23f";
    key = al(ALIAS.vehicle, key);
    switch (key) {
      case "bike-pink":
        p = bikeBase(color || "#ff7aa8", accent || "#ffd23f", { basket: true, streamers: true, fender: true });
        break;
      case "bike-sky":
        p = bikeBase(color || "#4db8ff", accent || "#ffffff", { bell: true, fender: true, rim: "#e0f3ff" });
        break;
      case "bike-leaf":
        p = bikeBase(color || "#3ecf8e", accent || "#c8f5a0", { basket: true, fender: true });
        p.back += P("M112 44 Q122 30 134 40 Q124 52 112 44Z", "#c8f5a0", 2) + L("M114 44 L130 40", "#2d9b66", 1.4);
        break;
      case "bike-rainbow":
        p = bikeBase("#ff6b6b", "#4dabf7", { bell: true, rim: "#fff8e0" });
        p.back += tube("M92 88 L82 52", "#ffd23f") + tube("M82 52 L140 50", "#69db7c") + tube("M92 88 L140 50", "#4dabf7") + tube("M48 88 L92 88", "#b197fc") + tube("M140 50 L152 88", "#ffa94d");
        p.back += wheel(48, 88, 27, "#fff8e0", true).replace(/#f1ece4/g, "#fff8e0") + L("M30 80 Q48 60 66 80", "#ff6b6b", 2.4, 0.9) + L("M134 80 Q152 60 170 80", "#4dabf7", 2.4, 0.9);
        break;
      case "bike-unicorn":
        p = bikeBase(color || "#fff6fb", accent || "#ff9ec0", { rim: "#ffe3f1", streamers: true });
        p.front += P("M142 40 C146 22 168 18 178 30 C186 38 184 52 172 56 C164 58 158 52 154 52 C148 50 144 48 142 40Z", "#fffafc", 3) +
          P("M165 24 L172 4 L174 26Z", "#ffd23f", 2.6) + L("M167 20 L173 17 M168 14 L174 11", "#ff9a3c", 1.6) +
          P("M150 30 L146 18 L158 26Z", "#fffafc", 2.4) + P("M146 36 C130 34 126 52 134 64 C138 56 142 48 148 46Z", "#ff6b9d", 2.4) + P("M142 40 C134 36 128 38 128 44 C134 44 138 46 144 46Z", "#b388ff", 2) +
          C(164, 38, 2.6, OL, 0) + C(165, 37, 0.9, "#fff", 0) + E(178, 46, 3, 2.2, "#ffb3c8", 0) + sparkle(120, 28, 5, "#ffd23f");
        break;
      case "scooter":
        cc = color || "#ffa94d";
        p = { back: "", front: "", seat: { x: 92, y: 74 }, kind: "bike" };
        p.back += wheel(40, 98, 15, "#fff0d6", true) + wheel(162, 98, 15, "#fff0d6", true);
        p.back += R(38, 84, 110, 12, 6, cc, 3) + R(100, 88, 40, 4, 2, "#fff", 0, 'opacity=".5"');
        p.back += tube("M92 84 L92 68", "#8e8680") + E(92, 66, 16, 5, "#ff6b9d", 2.6) + P("M142 90 L152 90 L150 98 L142 98Z", cc, 2);
        p.front += tube("M156 94 L150 36", "#8e8680") + L("M138 34 L164 34", OL, 8) + L("M138 34 L164 34", cc, 4.6) + R(134, 29, 10, 10, 4, "#4a3a38", 2.4) + R(158, 29, 10, 10, 4, "#4a3a38", 2.4) + L("M156 60 H166", "#fff", 3, 0.6) + C(152, 52, 3.4, "#ffd23f", 1.8);
        break;
      case "car-sky":
        return carParts({ color: color || "#5bb8f0", accent: accent || "#ffd23f", kind: "hatch", seatX: 100 });
      case "car-sun":
        return carParts({ color: color || "#ffd23f", accent: accent || "#ff8a5b", kind: "convertible", seatX: 100 });
      case "car-pink":
        return carParts({ color: color || "#ff8fb5", accent: accent || "#fff", kind: "bubble", seatX: 100 });
      case "car-icecream":
        return carParts({ color: color || "#fff6ea", accent: accent || "#ff7aa8", kind: "truck", seatX: 152 });
      case "car-camper":
        return carParts({ color: color || "#7ed8c0", accent: accent || "#fff3b0", kind: "camper", seatX: 148 });
      default:
        return carParts({ color: color || "#e8454f", accent: accent || "#fff", kind: "sedan", seatX: 100 });
    }
    return p;
  }

  function carParts(o) {
    var c = o.color;
    var a = o.accent;
    var dk = darken(c, 0.2);
    var glass = "#d9f1ff";
    var back = "";
    var front = "";
    var cabin;
    var lower;
    var kind = o.kind;
    if (kind === "truck") {
      cabin = "M126 70 L128 30 L160 30 C172 32 180 54 184 70Z";
      lower = "M12 80 Q12 68 24 66 L118 66 L120 70 L176 70 Q192 70 192 84 L192 100 Q192 106 186 106 L18 106 Q12 106 12 100Z";
      back += P("M16 70 L16 36 Q16 28 24 28 L116 28 Q124 28 124 36 L124 70Z", c, 3.2) + R(26, 38, 64, 26, 5, "#fff8e8", 2.6) +
        P("M22 38 Q26 28 36 38 Q46 28 56 38 Q66 28 76 38 Q86 28 94 38 L94 44 L22 44Z", a, 2.6) + L("M26 56 H88", "#ffd9e4", 2.4) + R(98, 40, 20, 24, 4, a, 2.4) + ST(108, 52, 6, "#fff", 1.2);
      back += P("M54 30 L74 30 L66 4 Z", "#e8b86a", 3) + C(64, 10, 11, "#ffb3cf", 3) + C(64, 0, 9, "#b8f0d8", 3) + C(65, -9, 3.4, "#e8454f", 2) + L("M58 -2 Q64 -6 70 -2", "#fff", 2, 0.6);
      back += P(cabin, glass, 0);
    } else if (kind === "camper") {
      cabin = "M110 70 L116 30 L160 28 C176 32 184 54 186 70Z";
      lower = "M10 80 Q10 66 22 64 L170 64 Q190 66 192 84 L192 100 Q192 106 186 106 L16 106 Q10 106 10 100Z";
      back += P("M14 66 L14 34 Q14 24 24 24 L106 24 Q118 24 118 38 L120 66Z", "#fff6e0", 3.2) + R(26, 36, 40, 26, 6, "#bfe6ff", 2.6) + P("M26 36 Q36 48 46 36Z", "#ff9ec0", 0) + P("M66 36 Q56 48 46 36Z", "#ff9ec0", 0) + R(76, 38, 20, 22, 4, a, 2.4) + ST(86, 49, 6, "#ffd23f", 1.2);
      back += R(30, 14, 70, 14, 7, "#fff6e0", 3) + L("M38 20 H92", "#e8dcc4", 2) + P(cabin, glass, 0);
    } else if (kind === "bubble") {
      cabin = "M54 70 C50 8 156 6 160 70Z";
      lower = "M10 86 Q10 66 40 64 L172 64 Q194 66 194 86 L194 100 Q194 106 188 106 L16 106 Q10 106 10 100Z";
      back += P(cabin, glass, 0);
    } else if (kind === "convertible") {
      cabin = "M140 70 L150 38 L158 38 L162 70Z";
      lower = "M12 82 Q12 66 30 64 L176 64 Q192 66 192 84 L192 100 Q192 106 186 106 L18 106 Q12 106 12 100Z";
      back += R(52, 52, 52, 20, 6, "#fff8e0", 2.4);
    } else if (kind === "hatch") {
      cabin = "M44 70 L54 20 L146 20 C158 22 164 50 166 70Z";
      lower = "M12 82 Q12 66 28 64 L176 64 Q192 66 192 84 L192 100 Q192 106 186 106 L18 106 Q12 106 12 100Z";
      back += P(cabin, glass, 0);
      back += R(56, 6, 84, 8, 4, "#8e8680", 2.4) + R(64, -4, 28, 14, 4, a, 2.4) + R(98, -2, 34, 12, 4, "#ff9ec0", 2.4) + L("M70 0 H86", "#fff", 2, 0.6);
    } else {
      cabin = "M48 70 C54 40 62 20 84 16 L128 16 C146 18 156 44 160 70Z";
      lower = "M12 82 Q12 66 30 64 L176 64 Q192 66 192 84 L192 100 Q192 106 186 106 L18 106 Q12 106 12 100Z";
      back += P(cabin, glass, 0);
    }
    /* wheels (behind the lower body so only the bottom half shows) */
    var wx = kind === "truck" ? [46, 156] : kind === "bubble" ? [50, 154] : [50, 152];
    var wr = kind === "bubble" ? 16 : 17;
    back += wheel(wx[0], 104, wr, "#f1ece4", true) + wheel(wx[1], 104, wr, "#f1ece4", true);
    /* front overlay: frame of cabin + lower body */
    if (kind !== "convertible") {
      front += L(cabin, OL, kind === "bubble" ? 11 : 15) + L(cabin, c === "#fff6ea" && kind === "truck" ? "#f6d6e0" : c, kind === "bubble" ? 6 : 10);
    } else {
      front += L(cabin, OL, 9) + L(cabin, c, 5);
    }
    front += P(lower, c, 3.4);
    front += L("M24 72 Q70 66 120 70", "#fff", 3.4, 0.4);
    if (kind === "sedan") front += R(20, 84, 160, 8, 4, a, 0, 'opacity=".9"') + L("M100 70 V100", dk, 2.4, 0.6) + R(112, 76, 10, 4, 2, dk, 1.6) + R(176, 78, 12, 8, 3, "#fff6a0", 2.4) + R(10, 80, 8, 8, 3, "#ff6b6b", 2.2) + L("M60 20 L72 66", "#fff", 7, 0.35);
    if (kind === "hatch") front += R(20, 86, 160, 6, 3, a, 0) + L("M100 70 V100", dk, 2.4, 0.6) + R(176, 78, 12, 8, 3, "#fff6a0", 2.4) + R(10, 80, 8, 8, 3, "#ff6b6b", 2.2) + L("M64 24 L70 62", "#fff", 7, 0.35) + C(62, 86, 7, "#fff", 2) + ST(62, 86, 5, "#ff9a3c", 0.8);
    if (kind === "convertible") front += R(20, 78, 160, 5, 2.5, a, 0) + C(60, 86, 9, "#fff6d0", 2.4) + sparkle(60, 86, 6, "#ff8a5b") + R(176, 76, 12, 8, 3, "#fff6a0", 2.4) + R(10, 78, 8, 8, 3, "#ff6b6b", 2.2) + L("M100 68 V100", dk, 2.4, 0.6) + E(144, 66, 7, 3, "#bfe6ff", 2.2);
    if (kind === "bubble") front += P(heartPath(60, 86, 8), "#fff", 2) + P(heartPath(96, 90, 6), "#ffd0e0", 1.8) + C(172, 80, 7, "#fff8c0", 2.4) + L("M166 74 L162 70 M172 72 L172 67 M178 74 L182 70", OL, 1.8) + R(10, 80, 8, 8, 3, "#ff6b6b", 2.2) + L("M54 20 C70 8 100 8 120 18", "#fff", 5, 0.5) + C(100, 108, 0.1, "none", 0);
    if (kind === "truck") front += R(14, 88, 100, 10, 5, a, 0, 'opacity=".9"') + '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="9" fill="#fff" text-anchor="middle"><text x="66" y="96">ICE CREAM</text></g>' + R(176, 78, 12, 8, 3, "#fff6a0", 2.4) + L("M158 70 V100", OL, 2.2, 0.5);
    if (kind === "camper") front += R(10, 82, 182, 10, 5, a, 0, 'opacity=".95"') + C(176, 80, 8, "#fff8c0", 2.6) + L("M110 70 V100", dk, 2.4, 0.6) + R(8, 80, 8, 8, 3, "#ff6b6b", 2.2) + dots([[34, 86, "#ff6b9d"], [48, 86, "#ffd23f"], [62, 86, "#4db8ff"]], 3, "#fff") + L("M126 34 L130 66", "#fff", 5, 0.4);
    /* wheel arches / bumper */
    front += R(8, 98, 184, 7, 3.5, "#d8d2c8", 2.4) + wheel(wx[0], 104, wr, "#f1ece4", true).replace(/<circle/g, "<circle").slice(0, 0);
    front += P("M" + (wx[0] - wr - 4) + " 106 Q" + wx[0] + " " + (106 - wr * 1.5) + " " + (wx[0] + wr + 4) + " 106Z", "#3d2c29", 0, 'opacity=".001"');
    front += wheel(wx[0], 106, wr * 0.9, "#f1ece4", true) + wheel(wx[1], 106, wr * 0.9, "#f1ece4", true);
    return { back: back, front: front, seat: { x: o.seatX, y: 98 }, kind: "car" };
  }

  function vehicleSVG(key, w) {
    defsAcc = [];
    var p = vehicleParts(key);
    return svg("-6 -14 212 140", w || 120, null, p.back + p.front, "item-icon vehicle-icon", "vehicle " + key);
  }
  TT.art._vehicle = function (key, color, accent) {
    defsAcc = [];
    var p = vehicleParts(key, color, accent);
    defsAcc = [];
    return p;
  };

  /* =====================================================
     FOOD  (viewBox 0 0 64 64)
     ===================================================== */
  var FOOD = {
    cake: function () {
      return (
        E(32, 54, 26, 5, OL, 0, 'opacity=".15"') + E(32, 52, 26, 6, "#fff", 2.6) +
        P("M10 50 L10 30 Q32 22 54 30 L54 50 Q32 58 10 50Z", "#ffe7b8", 3) + L("M10 40 Q32 47 54 40", "#ff9ec0", 5) + P("M10 30 Q32 22 54 30 Q54 36 48 34 Q44 40 40 34 Q34 40 30 34 Q24 40 20 34 Q14 38 10 34Z", "#fff6f0", 2.6) +
        C(32, 24, 6, "#e63950", 2.4) + L("M32 18 L35 13", OL, 2) + P("M35 13 Q41 11 39 17Z", "#4fbf6b", 1.6) + L("M28 22 Q30 20 32 21", "#fff", 1.6, 0.8) + dots([[18, 46], [30, 50], [44, 47]], 1.6, "#fff", 0.8)
      );
    },
    noodles: function () {
      return (
        L("M20 8 L46 24", OL, 4) + L("M20 8 L46 24", "#e8b86a", 2) + L("M26 6 L50 20", OL, 4) + L("M26 6 L50 20", "#e8b86a", 2) +
        E(32, 30, 20, 8, "#ffe9a8", 2.6) + L("M16 30 Q26 24 36 30 Q44 34 50 28", "#f2c650", 3) + L("M18 33 Q30 28 40 33", "#f2c650", 3) + E(40, 28, 6, 4.5, "#fffdf0", 2) + C(40, 28, 2.4, "#ffb02e", 0) + P("M20 28 L28 25 L26 31Z", "#4fbf6b", 1.6) + C(28, 31, 1.6, "#4fbf6b", 0) +
        P("M10 32 Q10 56 32 58 Q54 56 54 32 Z", "#ff7d9a", 3) + P("M10 32 Q32 40 54 32", "none", 3) + L("M18 44 Q32 50 46 44", "#fff", 3, 0.45) + dots([[20, 50], [32, 54], [44, 50]], 1.8, "#fff", 0.7) + L("M24 4 Q20 -2 24 -6 M34 6 Q30 0 34 -4", "#fff", 2.4, 0.7)
      );
    },
    strawberry: function () {
      return (
        P("M32 58 C12 46 8 28 16 20 C22 14 28 18 32 20 C36 18 42 14 48 20 C56 28 52 46 32 58Z", "#ee4259", 3) + L("M18 24 Q16 34 22 42", "#fff", 3, 0.45) +
        dots([[24, 32], [34, 30], [42, 36], [28, 42], [38, 46], [32, 52], [20, 38], [46, 28]], 1.5, "#fff2b8") +
        P("M32 20 L22 14 L28 22 L18 22 L28 26 L32 32 L36 26 L46 22 L36 22 L42 14Z", "#4fbf6b", 2.4) + L("M32 18 L32 8", OL, 2.6)
      );
    },
    rice: function () {
      return (
        E(32, 56, 20, 3, OL, 0, 'opacity=".15"') + P("M12 34 Q14 56 32 56 Q50 56 52 34Z", "#d94f4f", 3) + L("M18 44 Q32 51 46 44", "#fff", 3, 0.4) +
        P("M12 34 Q14 14 32 12 Q50 14 52 34Z", "#fffdf6", 3) + E(32, 34, 20, 5, "#fffdf6", 2.6) +
        dots([[24, 24], [32, 20], [40, 26], [28, 30], [38, 32]], 1.6, "#f0e6d0") + P("M26 18 Q30 14 36 17", "none", 0) + L("M22 22 Q26 16 34 15", "#fff", 3, 0.9) + C(32, 22, 1.6, OL, 0) + C(36, 25, 1.4, OL, 0) + C(28, 26, 1.4, OL, 0) +
        L("M44 6 L52 30", OL, 4) + L("M44 6 L52 30", "#e8b86a", 2) + L("M50 4 L58 28", OL, 4) + L("M50 4 L58 28", "#e8b86a", 2)
      );
    },
    pizza: function () {
      return (
        P("M32 58 L8 14 Q32 4 56 14Z", "#ffd36b", 3) + P("M8 14 Q32 4 56 14 Q56 20 52 20 Q32 12 12 20 Q8 20 8 14Z", "#e8a53a", 2.6) +
        C(26, 26, 5.5, "#e8454f", 2) + C(38, 28, 5, "#e8454f", 2) + C(32, 40, 5, "#e8454f", 2) + L("M22 24 L24 26", "#fff", 1.4, 0.6) +
        P("M20 36 Q24 32 26 38 Q22 40 20 36Z", "#4fbf6b", 1.6) + P("M40 40 Q44 36 46 42 Q42 44 40 40Z", "#4fbf6b", 1.6) + L("M26 14 L25 18 M36 14 L37 18", "#fff6c0", 2.4, 0.9)
      );
    },
    gimbap: function () {
      var slice = function (cx, cy) {
        return C(cx, cy, 11, "#2d3a2d", 2.6) + C(cx, cy, 8.4, "#fffdf6", 0) + C(cx - 3, cy - 2, 2.4, "#ffd23f", 0) + C(cx + 3, cy - 2, 2.4, "#ff7d4d", 0) + C(cx, cy + 3, 2.4, "#4fbf6b", 0) + C(cx - 4, cy + 2, 1.6, "#d94f4f", 0);
      };
      return E(32, 56, 28, 3, OL, 0, 'opacity=".15"') + slice(20, 22) + slice(44, 22) + slice(32, 42) + R(10, 54, 44, 4, 2, "#e8b86a", 0, 'opacity=".001"');
    },
    tteok: function () {
      var piece = function (x, y, r) {
        return R(x, y, 22, 9, 4.5, "#fff6e8", 2.2, 'transform="rotate(' + r + " " + (x + 11) + " " + (y + 4.5) + ')"') + R(x + 1, y + 1, 20, 7, 3.5, "#e8573a", 0, 'transform="rotate(' + r + " " + (x + 11) + " " + (y + 4.5) + ')" opacity=".85"');
      };
      return (
        P("M8 30 Q10 58 32 58 Q54 58 56 30Z", "#6cb8e8", 3) + E(32, 30, 24, 8, "#ff7a4a", 2.8) + piece(14, 22, -10) + piece(30, 22, 12) + piece(20, 30, 4) + piece(34, 31, -12) +
        P("M22 20 L30 18 L32 24 L24 26Z", "#f4d9a8", 1.8) + L("M25 21 L29 20", "#e8573a", 1.6) + C(44, 28, 1.6, "#4fbf6b", 0) + C(18, 30, 1.6, "#4fbf6b", 0) + L("M18 44 Q32 50 46 44", "#fff", 3, 0.4) + L("M24 14 Q20 8 24 4 M36 14 Q32 8 36 4", "#fff", 2.4, 0.7)
      );
    },
    bungeo: function () {
      var body = "M6 32 C10 14 34 10 46 22 L58 12 L58 32 L46 42 C34 54 10 50 6 32Z";
      return (
        P(body, "#e8a33a", 3) + clip(body, L("M12 20 Q30 38 52 18 M12 28 Q30 46 52 26 M12 36 Q30 52 48 38 M16 14 Q34 30 46 14", "#c27a1c", 2, 0.6)) +
        L("M14 22 Q24 14 34 16", "#fff", 3, 0.4) + C(14, 28, 2.6, OL, 0) + C(15, 27, 0.9, "#fff", 0) + L("M8 34 Q11 37 15 36", OL, 1.6) + P("M50 24 L56 18 L56 30Z", "#c27a1c", 0, 'opacity=".5"')
      );
    },
    icecream: function () {
      return (
        P("M18 34 L32 62 L46 34Z", "#e8b86a", 3) + L("M22 40 L40 44 M26 48 L38 52 M24 38 L38 60 M40 38 L26 60", "#c98a3a", 1.6, 0.8) +
        C(32, 28, 14, "#ffb3cf", 3) + C(32, 16, 11, "#b8f0d8", 3) + L("M22 26 Q24 20 30 20", "#fff", 3, 0.5) + L("M26 12 Q28 9 32 9", "#fff", 2.4, 0.6) + P("M18 32 Q22 38 26 32 Q30 38 34 32 Q38 38 42 32 Q46 36 46 30", "none", 0) + C(32, 6, 4, "#e63950", 2) + L("M32 3 L35 -1", OL, 2) + dots([[24, 30], [36, 32], [40, 26]], 1.2, "#fff")
      );
    },
    watermelon: function () {
      return (
        P("M6 28 Q32 66 58 28Z", "#4fbf6b", 3) + P("M10 28 Q32 60 54 28Z", "#e8f7d0", 0) + P("M12 28 Q32 56 52 28Z", "#ee4259", 0) + P("M6 28 L58 28", "none", 3) + L("M10 36 Q32 62 54 36", "#2d9b66", 3, 0.5) +
        dots([[24, 36], [34, 40], [42, 34], [30, 46], [20, 32]], 0, "#2a2020") + E(24, 36, 1.6, 2.6, "#2a2020", 0) + E(34, 40, 1.6, 2.6, "#2a2020", 0) + E(42, 34, 1.6, 2.6, "#2a2020", 0) + E(30, 47, 1.6, 2.6, "#2a2020", 0) + L("M14 30 Q20 26 28 29", "#fff", 2.4, 0.5)
      );
    },
    milk: function () {
      return (
        P("M16 24 L24 8 L48 8 L48 58 L16 58Z", "#fff", 3) + P("M24 8 L40 2 L48 8Z", "#dff2ff", 3) + P("M16 24 L24 8 L24 58 L16 58Z", "#cfe6f5", 0, 'opacity=".5"') + L("M16 24 H48", OL, 2.4) +
        R(16, 24, 32, 12, 0, "#6cb8e8", 0) + L("M16 24 H48 M16 36 H48", OL, 2.4) + E(32, 46, 8, 6, "#3d2c29", 0) + E(28, 44, 3, 2.4, "#fff", 0) + C(40, 50, 3, "#3d2c29", 0) +
        '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="9" fill="#fff" text-anchor="middle"><text x="32" y="33">MILK</text></g>' + L("M44 30 L44 54", "#fff", 2, 0.5)
      );
    },
    mandu: function () {
      var d = function (cx, cy, r) {
        return (
          '<g transform="rotate(' + r + " " + cx + " " + cy + ')">' + P("M" + (cx - 13) + " " + (cy + 6) + " Q" + (cx - 12) + " " + (cy - 10) + " " + cx + " " + (cy - 10) + " Q" + (cx + 12) + " " + (cy - 10) + " " + (cx + 13) + " " + (cy + 6) + " Q" + cx + " " + (cy + 12) + " " + (cx - 13) + " " + (cy + 6) + "Z", "#fff6e6", 2.6) +
          L("M" + (cx - 9) + " " + (cy - 5) + " Q" + (cx - 6) + " " + (cy - 8) + " " + (cx - 3) + " " + (cy - 5) + " Q" + cx + " " + (cy - 8) + " " + (cx + 3) + " " + (cy - 5) + " Q" + (cx + 6) + " " + (cy - 8) + " " + (cx + 9) + " " + (cy - 5), "#d9b88a", 1.8) + "</g>"
        );
      };
      return E(32, 52, 28, 7, "#fff", 2.8) + E(32, 50, 20, 4.5, "#f6ead6", 0) + d(20, 36, -8) + d(44, 36, 8) + d(32, 28, 0) + R(46, 8, 14, 10, 3, "#8a5a3c", 2.2) + E(53, 11, 5, 2, "#3d2c29", 0) + L("M8 56 L56 56", "none", 0) + L("M22 22 Q28 18 36 20", "#fff", 2, 0.7);
    },
    /* ---- from the grocery store ---- */
    apple: function () {
      return E(32, 58, 18, 3, OL, 0, 'opacity=".15"') + P("M32 20 C20 12 8 24 12 40 C16 54 26 58 32 54 C38 58 48 54 52 40 C56 24 44 12 32 20Z", "#e8454f", 3) + L("M32 20 Q32 12 36 7", "#8a5a3c", 3) + P("M34 17 Q42 5 52 9 Q46 20 34 17Z", "#4fbf6b", 2.4) + L("M17 32 Q19 25 26 24", "#fff", 3.4, 0.6);
    },
    banana: function () {
      return E(32, 58, 22, 3, OL, 0, 'opacity=".15"') + P("M8 18 Q12 54 50 52 Q58 50 56 44 Q34 46 24 16 Q16 10 8 18Z", "#ffd23f", 3) + P("M8 18 L6 10 L14 13Z", "#8a5a3c", 2) + P("M52 52 Q57 51 56 44 L51 46Z", "#8a5a3c", 1.6) + L("M22 26 Q28 42 46 47", "#e8b020", 2.2, 0.7) + L("M14 18 Q20 22 22 30", "#fff", 2.6, 0.6);
    },
    grapes: function () {
      var g = "";
      [[22, 24], [34, 22], [46, 24], [16, 36], [28, 34], [40, 34], [52, 36], [22, 46], [34, 46], [46, 46], [28, 56], [40, 56]].forEach(function (p, k) {
        g += C(p[0], p[1] + 2, 7.2, k % 3 === 0 ? "#8e5ad6" : "#a773e8", 2.2) + C(p[0] - 2, p[1] - 1, 1.8, "#fff", 0, 'opacity=".7"');
      });
      return g + L("M34 18 Q34 10 40 6", "#8a5a3c", 3) + P("M36 14 Q46 2 56 8 Q50 18 36 14Z", "#4fbf6b", 2.2);
    },
    carrot: function () {
      return E(32, 60, 14, 2.6, OL, 0, 'opacity=".15"') + P("M32 60 L20 24 Q32 14 44 24Z", "#ff8a3c", 3) + L("M25 34 H33 M28 44 H36 M30 52 H35", "#d96a1c", 2.2) + P("M32 22 Q22 12 24 2 Q32 8 32 22Z", "#4fbf6b", 2.2) + P("M32 22 Q32 6 36 0 Q40 10 32 22Z", "#3ecf8e", 2.2) + P("M32 22 Q44 12 44 4 Q34 8 32 22Z", "#4fbf6b", 2.2) + L("M24 30 Q26 26 30 25", "#fff", 2.6, 0.6);
    },
    tomato: function () {
      return E(32, 58, 18, 3, OL, 0, 'opacity=".15"') + C(32, 38, 21, "#e8454f", 3) + P("M32 21 L22 18 L29 22 L24 28 L32 24 L40 28 L35 22 L42 18Z", "#4fbf6b", 2.2) + L("M32 21 V14", "#2d9b66", 2.6) + L("M18 34 Q20 27 27 26", "#fff", 3.4, 0.6);
    },
    corn: function () {
      var k = "";
      for (var r = 0; r < 5; r++) for (var c = 0; c < 3; c++) k += C(25 + c * 7, 20 + r * 7.4, 2.6, "#e8b020", 0, 'opacity=".75"');
      return E(32, 60, 16, 2.8, OL, 0, 'opacity=".15"') + P("M32 6 Q48 18 45 46 Q32 58 19 46 Q16 18 32 6Z", "#ffd23f", 3) + k + P("M32 62 Q10 56 14 26 Q22 34 24 48Z", "#69d484", 2.6) + P("M32 62 Q54 56 50 26 Q42 34 40 48Z", "#4fbf6b", 2.6) + L("M26 14 Q29 10 33 10", "#fff", 2.4, 0.6);
    },
    bread: function () {
      return E(32, 58, 26, 3, OL, 0, 'opacity=".15"') + P("M7 42 Q4 22 24 19 H40 Q60 22 57 42 Q57 54 48 54 H16 Q7 54 7 42Z", "#e8b469", 3) + L("M19 28 l6 13 M31 26 l6 15 M43 28 l5 13", "#b8803a", 2.6) + L("M14 30 Q18 24 26 22", "#fff", 3, 0.5);
    },
    egg: function () {
      return E(32, 58, 24, 3, OL, 0, 'opacity=".15"') + E(23, 38, 13, 17, "#fff6e8", 3) + E(42, 36, 13, 17, "#ffe3c4", 3) + L("M16 30 Q18 24 24 22", "#fff", 3, 0.8) + L("M36 28 Q38 22 44 20", "#fff", 3, 0.8);
    },
    cheese: function () {
      return E(32, 58, 28, 3, OL, 0, 'opacity=".15"') + P("M5 44 L58 30 L58 52 L5 52Z", "#ffcc33", 3) + P("M5 44 L36 16 L58 30Z", "#ffe680", 3) + C(20, 47, 3.4, "#e8a817", 0) + C(38, 44, 3, "#e8a817", 0) + C(48, 40, 2.4, "#e8a817", 0) + C(44, 25, 2.6, "#e8a817", 0) + L("M12 42 Q22 34 32 26", "#fff", 2.6, 0.6);
    },
    tofu: function () {
      return E(32, 58, 26, 3, OL, 0, 'opacity=".15"') + R(6, 34, 28, 22, 4, "#fffdf4", 3) + P("M6 36 L14 28 L40 28 L34 36Z", "#fffdf4", 2.6) + R(32, 26, 26, 28, 4, "#fff8e4", 3) + P("M32 28 L40 20 L62 20 L58 28Z", "#fffdf4", 2.6) + C(46, 18, 1.6, "#4fbf6b", 0) + C(52, 22, 1.6, "#4fbf6b", 0) + L("M10 40 Q12 38 16 38", "#e8dfc8", 2.2);
    },
    kimchi: function () {
      return E(32, 60, 22, 3, OL, 0, 'opacity=".15"') + R(14, 20, 36, 38, 8, "#eaf8ff", 3) + R(18, 32, 28, 22, 5, "#e8573a", 0) + L("M20 38 Q26 34 30 40 Q34 34 44 38 M20 46 Q28 42 32 48 Q38 42 44 46", "#fff3e0", 2.2) + dots([[24, 44], [38, 50], [30, 36], [42, 42]], 1.6, "#a8201a") + R(12, 12, 40, 10, 3, "#e8454f", 2.6) + L("M16 16 H48", "#fff", 2, 0.5) + L("M20 26 V52", "#fff", 3, 0.5);
    },
    ramyeon: function () {
      return E(32, 60, 26, 3, OL, 0, 'opacity=".15"') + P("M8 34 Q10 58 32 58 Q54 58 56 34Z", "#e8454f", 3) + L("M16 46 Q32 54 48 46", "#fff", 2.6, 0.5) + E(32, 34, 24, 7, "#ffcf6a", 2.8) + L("M14 33 q6 -6 12 0 t12 0 t10 0", "#fff0b0", 2.6) + C(24, 32, 5, "#fff", 2) + C(24, 32, 2.4, "#ffb02e", 0) + P("M36 30 Q44 26 48 30 Q44 34 36 30Z", "#4fbf6b", 1.6) + L("M46 8 L36 34 M52 10 L40 34", "#c98a52", 3) + L("M20 20 Q16 14 20 8 M30 18 Q26 12 30 6", "#fff", 2.4, 0.7);
    }
  };
  var FOOD_KEYS = ["cake", "noodles", "strawberry", "rice", "pizza", "gimbap", "tteok", "bungeo", "icecream", "watermelon", "milk", "mandu", "apple", "banana", "grapes", "carrot", "tomato", "corn", "bread", "egg", "cheese", "tofu", "kimchi", "ramyeon"];

  function foodSVG(key, w) {
    defsAcc = [];
    var fn = FOOD[al(ALIAS.food, key)];
    return svg("-4 -6 72 72", w || 56, w || 56, fn ? fn() : gift("#ffb88a", "#fff"), "item-icon food-icon", "food " + key);
  }

  /* =====================================================
     SHOP GOODS (viewBox 0 0 64 64)
     ===================================================== */
  var SELL = {
    cake: function () {
      return (
        E(32, 56, 24, 4, OL, 0, 'opacity=".14"') + R(12, 32, 40, 24, 7, "#ffe0ec", 3) + R(16, 20, 32, 16, 6, "#fff6f0", 3) + P("M12 38 Q16 44 20 38 Q24 44 28 38 Q32 44 36 38 Q40 44 44 38 Q48 44 52 38", "none", 2.4) +
        L("M16 30 Q32 26 48 30", "#ff9ec0", 3) + C(32, 16, 5, "#e63950", 2.4) + L("M32 11 L34 7", OL, 1.8) + L("M32 4 L32 10", "#ffd23f", 4) + P("M32 0 Q35 3 32 6 Q29 3 32 0Z", "#ff9a3c", 1.4) + dots([[20, 48], [32, 50], [44, 47]], 1.8, "#fff")
      );
    },
    flower: function () {
      return (
        P("M16 28 L48 28 L36 60 L28 60Z", "#fff3b0", 3) + P("M16 28 L48 28 L44 36 L20 36Z", "#ff9ec0", 2.6) + L("M26 44 Q32 48 38 44", "#ff9ec0", 2.4) +
        L("M32 28 L24 12 M32 28 L40 12 M32 28 L32 8", "#4fbf6b", 3) + flower(24, 12, 5.4, "#ff6b9d", "#ffd23f") + flower(40, 12, 5.4, "#fff", "#ffb02e") + flower(32, 7, 5.4, "#b388ff", "#ffd23f") + P("M30 28 Q20 26 16 20 Q26 18 30 28Z", "#69db7c", 2)
      );
    },
    toy: function () {
      return (
        E(32, 58, 22, 3.6, OL, 0, 'opacity=".14"') + E(20, 24, 7, 7, "#b9835a", 2.6) + E(44, 24, 7, 7, "#b9835a", 2.6) + C(20, 24, 3.4, "#f6c3b0", 0) + C(44, 24, 3.4, "#f6c3b0", 0) +
        E(32, 44, 16, 14, "#b9835a", 2.8) + E(32, 48, 9, 9, "#f3d9b5", 0) + C(32, 28, 15, "#b9835a", 2.8) + E(32, 33, 7, 5, "#f3d9b5", 2) + E(32, 31, 2.4, 1.8, OL, 0) + C(26, 26, 2, OL, 0) + C(38, 26, 2, OL, 0) + L("M32 33 Q29 36 27 34 M32 33 Q35 36 37 34", OL, 1.4) +
        P("M32 40 L26 37 L26 43Z", "#ff6b9d", 1.8) + P("M32 40 L38 37 L38 43Z", "#ff6b9d", 1.8) + E(18, 44, 5, 8, "#b9835a", 2.4, 'transform="rotate(25 18 44)"') + E(46, 44, 5, 8, "#b9835a", 2.4, 'transform="rotate(-25 46 44)"')
      );
    },
    hat: function () {
      return (
        E(32, 50, 28, 8, "#f1cf8c", 3) + P("M16 46 Q14 18 32 16 Q50 18 48 46 Q32 54 16 46Z", "#f6dc9c", 3) + P("M16 40 Q32 48 48 40 L48 46 Q32 54 16 46Z", "#ff6b9d", 2.6) + L("M22 26 Q28 20 36 20", "#fff", 3, 0.5) + bowShape(42, 44, 5, "#ff6b9d") + L("M10 52 Q32 60 54 52", "#d9b86a", 1.6, 0.7)
      );
    },
    icecream: function () {
      return (
        P("M20 34 L32 62 L44 34Z", "#e8b86a", 3) + L("M24 40 L38 56 M38 40 L26 56 M22 44 L42 44", "#c98a3a", 1.4, 0.8) +
        P("M16 34 Q16 28 22 28 Q20 20 28 18 Q28 10 36 12 Q42 10 44 18 Q48 22 44 28 Q48 30 48 34Z", "#ffc2d9", 3) + L("M24 22 Q28 20 32 22 M22 30 Q32 26 42 30", "#fff", 2.4, 0.6) + C(32, 8, 4, "#e63950", 2) + L("M32 5 L35 0", OL, 2) + dots([[24, 28], [38, 24], [34, 32]], 1.3, "#fff")
      );
    },
    cookie: function () {
      return (
        E(32, 57, 22, 3.6, OL, 0, 'opacity=".14"') + C(32, 34, 24, "#e0a050", 3) + C(32, 34, 20, "#e8b469", 0) + L("M16 24 Q22 14 34 12", "#fff", 3, 0.45) +
        P("M20 22 L26 20 L28 26 L22 28Z", "#5a3424", 1.6) + P("M36 20 L43 22 L40 28 L34 26Z", "#5a3424", 1.6) + P("M24 36 L31 34 L33 41 L26 42Z", "#5a3424", 1.6) + P("M40 38 L46 40 L42 46 L38 43Z", "#5a3424", 1.6) + P("M18 38 L22 42 L16 44Z", "#5a3424", 1.4) + dots([[44, 32], [30, 24], [20, 30]], 1.4, "#c98a3a")
      );
    },
    balloon: function () {
      var b = function (cx, cy, c) {
        return L("M" + cx + " " + (cy + 14) + " Q" + (cx + 4) + " 50 32 62", OL, 1.6) + P("M" + cx + " " + (cy - 14) + " C" + (cx + 14) + " " + (cy - 14) + " " + (cx + 14) + " " + (cy + 10) + " " + cx + " " + (cy + 13) + " C" + (cx - 14) + " " + (cy + 10) + " " + (cx - 14) + " " + (cy - 14) + " " + cx + " " + (cy - 14) + "Z", c, 2.8) + P("M" + (cx - 3) + " " + (cy + 13) + " L" + cx + " " + (cy + 17) + " L" + (cx + 3) + " " + (cy + 13) + "Z", c, 2) + L("M" + (cx - 7) + " " + (cy - 7) + " Q" + (cx - 6) + " " + (cy - 11) + " " + (cx - 2) + " " + (cy - 12), "#fff", 2.4, 0.6);
      };
      return b(18, 22, "#ff6b9d") + b(46, 24, "#4db8ff") + b(32, 16, "#ffd23f");
    },
    donut: function () {
      return (
        E(32, 54, 24, 4, OL, 0, 'opacity=".14"') + C(32, 34, 24, "#e8b469", 3) + C(32, 33, 22, "#ff9ec0", 0) + P("M10 30 Q14 40 18 32 Q22 44 28 34 Q34 46 38 34 Q44 44 48 32 Q52 40 54 30 Q54 12 32 11 Q10 12 10 30Z", "none", 0) + C(32, 34, 8, "#fff6e6", 3) + C(32, 33, 22, "none", 3) +
        R(18, 20, 6, 2.6, 1.3, "#fff", 0, 'transform="rotate(-30 21 21)"') + R(40, 18, 6, 2.6, 1.3, "#ffd23f", 0, 'transform="rotate(20 43 19)"') + R(46, 34, 6, 2.6, 1.3, "#4db8ff", 0, 'transform="rotate(70 49 35)"') + R(14, 38, 6, 2.6, 1.3, "#3ecf8e", 0, 'transform="rotate(50 17 39)"') + R(28, 48, 6, 2.6, 1.3, "#fff", 0) + R(22, 12, 6, 2.6, 1.3, "#b388ff", 0, 'transform="rotate(10 25 13)"')
      );
    },
    book: function () {
      return (
        E(34, 58, 24, 3.6, OL, 0, 'opacity=".14"') + P("M12 10 L50 10 Q54 10 54 14 L54 52 Q54 56 50 56 L12 56Z", "#4db8ff", 3) + R(8, 8, 8, 50, 3, "#2f8fd6", 3) + R(56, 14, 3, 38, 1, "#fffaf0", 2) + C(34, 26, 11, "#fff6c0", 2.4) + ST(34, 26, 8, "#ffd23f", 1.6) + L("M22 42 H46 M24 48 H42", "#fff", 3, 0.85) + L("M20 14 H44", "#fff", 2.4, 0.4)
      );
    },
    candy: function () {
      return (
        E(22, 38, 14, 10, "#ff7aa8", 3, 'transform="rotate(-20 22 38)"') + P("M10 30 L2 24 L4 38Z", "#ff9ec0", 2.4) + P("M34 46 L42 52 L40 38Z", "#ff9ec0", 2.4) + L("M14 32 Q22 36 30 42", "#fff", 3, 0.7) + L("M44 58 L52 24", OL, 5) + L("M44 58 L52 24", "#fff", 2.4) +
        C(52, 20, 12, "#fff", 3) + C(52, 20, 9, "#4db8ff", 0) + L("M52 20 m-6 0 a6 6 0 1 1 12 0 a4 4 0 1 1 -8 0", "#fff", 2.6) + L("M46 12 Q50 8 56 10", "#fff", 2, 0.6)
      );
    },
    ribbon: function () {
      return (
        P("M24 36 L16 60 L26 54 L32 62 L34 38Z", "#ff6b9d", 2.6) + P("M40 36 L48 60 L38 54 L32 62 L30 38Z", "#ff9ec0", 2.6) +
        C(32, 26, 18, "#ff6b9d", 3) + C(32, 26, 13, "#ff8fb5", 0) + C(32, 26, 8, "#ffc6dc", 2.4) + C(32, 26, 3, "#ffd23f", 1.8) + L("M20 20 Q24 12 32 11", "#fff", 3, 0.5) + dots([[20, 30], [44, 30], [32, 40]], 1.4, "#ffd23f")
      );
    },
    juice: function () {
      return (
        L("M38 12 L40 2 L48 2", OL, 4.6) + L("M38 12 L40 2 L48 2", "#ff6b9d", 2) + P("M14 20 Q14 14 20 14 L44 14 Q50 14 50 20 L47 56 Q47 60 43 60 L21 60 Q17 60 17 56Z", "#fff", 3) + P("M16 28 L48 28 L46 56 Q46 58 42 58 L22 58 Q18 58 18 56Z", "#ffa94d", 0) + L("M14 28 H50", OL, 0.01) +
        R(16, 30, 32, 14, 2, "#fff6e8", 0) + C(32, 37, 5, "#ffa94d", 0) + L("M20 20 L22 54", "#fff", 3, 0.5) + C(52, 54, 9, "#ffa94d", 2.6) + C(52, 54, 6, "#ffd36b", 0) + L("M52 54 L52 48 M52 54 L57 56 M52 54 L47 56", "#fff6c0", 1.4)
      );
    }
  };
  function bowShape(cx, cy, s, c) {
    return P("M" + cx + " " + cy + " C" + (cx - s * 1.8) + " " + (cy - s * 1.2) + " " + (cx - s * 2) + " " + (cy + s * 1.2) + " " + cx + " " + cy + "Z", c, 2) + P("M" + cx + " " + cy + " C" + (cx + s * 1.8) + " " + (cy - s * 1.2) + " " + (cx + s * 2) + " " + (cy + s * 1.2) + " " + cx + " " + cy + "Z", c, 2) + C(cx, cy, s * 0.5, darken(c, 0.2), 1.6);
  }
  var SELL_KEYS = ["cake", "flower", "toy", "hat", "icecream", "cookie", "balloon", "donut", "book", "candy", "ribbon", "juice"];

  function sellSVG(key, w) {
    defsAcc = [];
    var fn = SELL[al(ALIAS.sell, key)];
    return svg("-4 -4 72 72", w || 56, w || 56, fn ? fn() : gift("#8fd9c4", "#ff6b9d"), "item-icon sell-icon", "goods " + key);
  }

  /* =====================================================
     DECORATED CAKE
     ===================================================== */
  var CAKE_BASE = { vanilla: "#ffe2a8", chocolate: "#8a5a3c", strawberry: "#ffb3c6", matcha: "#a8d98a" };
  var CAKE_FROST = { pink: "#ffc0d6", cream: "#fffaf0", mint: "#b8f0d8", lemon: "#fff2a8", lavender: "#d8c4ff" };
  function cakeSVG(opts) {
    opts = opts || {};
    defsAcc = [];
    var base = CAKE_BASE[opts.base] || CAKE_BASE.vanilla;
    var fr = CAKE_FROST[opts.frosting] || CAKE_FROST.pink;
    var frd = darken(fr, 0.12);
    var top = opts.topping || "";
    var s = "";
    s += E(80, 138, 66, 8, OL, 0, 'opacity=".16"') + E(80, 130, 68, 10, "#fff", 3) + E(80, 128, 54, 6, "#f3e6e0", 0);
    /* bottom tier */
    s += P("M28 126 L28 90 Q28 80 80 80 Q132 80 132 90 L132 126 Q132 134 80 134 Q28 134 28 126Z", base, 3.2);
    s += clip("M28 126 L28 90 Q28 80 80 80 Q132 80 132 90 L132 126 Q132 134 80 134 Q28 134 28 126Z", L("M28 112 Q80 124 132 112", fr, 7, 0.9) + L("M34 96 L34 130 M60 90 L60 134 M100 90 L100 134 M126 96 L126 130", darken(base, 0.12), 2, 0.22));
    s += P("M28 92 Q32 108 40 92 Q46 110 56 92 Q62 108 70 92 Q78 110 88 92 Q94 108 102 92 Q110 110 118 92 Q124 106 132 92 Q132 80 80 80 Q28 80 28 92Z", fr, 3);
    s += L("M40 88 Q52 84 66 85", "#fff", 3, 0.6);
    for (var i = 0; i < 7; i++) s += C(36 + i * 14.6, 128, 4.4, fr, 2.2) + C(36 + i * 14.6 - 1, 126.6, 1.2, "#fff", 0);
    /* top tier */
    s += P("M46 82 L46 58 Q46 50 80 50 Q114 50 114 58 L114 82 Q114 90 80 90 Q46 90 46 82Z", lighten(base, 0.08), 3.2);
    s += L("M52 72 Q80 80 108 72", frd, 5, 0.6) + L("M54 62 L54 86 M70 56 L70 90 M90 56 L90 90 M106 62 L106 86", darken(base, 0.1), 2, 0.2);
    s += P("M46 60 Q50 74 56 60 Q62 76 70 60 Q76 78 84 60 Q90 76 98 60 Q104 74 110 60 L114 60 Q114 50 80 50 Q46 50 46 60Z", fr, 3);
    s += L("M54 56 Q66 52 80 53", "#fff", 3, 0.6);
    /* toppings */
    var ty = 52;
    switch (top) {
      case "strawberry":
        [[56, ty - 2], [104, ty - 2], [80, ty - 5]].forEach(function (p, k) {
          s += P("M" + p[0] + " " + (p[1] + 10) + " C" + (p[0] - 12) + " " + (p[1] + 2) + " " + (p[0] - 9) + " " + (p[1] - 8) + " " + p[0] + " " + (p[1] - 6) + " C" + (p[0] + 9) + " " + (p[1] - 8) + " " + (p[0] + 12) + " " + (p[1] + 2) + " " + p[0] + " " + (p[1] + 10) + "Z", "#ee4259", 2.4);
          s += P("M" + (p[0] - 6) + " " + (p[1] - 6) + " L" + p[0] + " " + (p[1] - 11) + " L" + (p[0] + 6) + " " + (p[1] - 6) + "Z", "#4fbf6b", 1.8) + dots([[p[0] - 3, p[1]], [p[0] + 3, p[1] + 2], [p[0], p[1] + 5]], 0.9, "#fff2b8");
        });
        break;
      case "stars":
        s += ST(58, ty - 4, 8, "#ffd23f", 2) + ST(102, ty - 4, 8, "#ffd23f", 2) + ST(80, ty - 7, 6, "#fff6b0", 1.6) + sparkle(68, ty - 14, 4, "#fff") + sparkle(94, ty - 14, 4, "#fff");
        break;
      case "choco":
        s += P("M52 " + (ty + 2) + " Q54 " + (ty - 12) + " 62 " + (ty + 2) + "Z", "#6b3f2a", 2) + P("M98 " + (ty + 2) + " Q106 " + (ty - 12) + " 108 " + (ty + 2) + "Z", "#6b3f2a", 2) + R(70, ty - 8, 20, 8, 3, "#6b3f2a", 2) + L("M52 64 Q60 70 66 64 M94 64 Q102 70 108 64", "#6b3f2a", 3.6) + dots([[72, ty - 3], [82, ty - 3], [87, ty - 3]], 1.2, "#a8755a");
        break;
      case "rainbow":
        s += L("M50 " + ty + " Q62 " + (ty - 20) + " 74 " + ty, "#ff6b6b", 3.2) + L("M54 " + ty + " Q62 " + (ty - 15) + " 70 " + ty, "#ffd23f", 3.2) + L("M58 " + ty + " Q62 " + (ty - 10) + " 66 " + ty, "#4dabf7", 3.2) + L("M86 " + ty + " Q98 " + (ty - 20) + " 110 " + ty, "#ff6b6b", 3.2) + L("M90 " + ty + " Q98 " + (ty - 15) + " 106 " + ty, "#ffd23f", 3.2) + L("M94 " + ty + " Q98 " + (ty - 10) + " 102 " + ty, "#4dabf7", 3.2);
        [[56, 62, "#ff6b9d"], [70, 66, "#3ecf8e"], [90, 66, "#ffd23f"], [104, 62, "#4db8ff"], [80, 58, "#b388ff"]].forEach(function (p) {
          s += R(p[0] - 3, p[1] - 1, 7, 2.6, 1.3, p[2], 0, 'transform="rotate(' + (p[0] * 3) + " " + p[0] + " " + p[1] + ')"');
        });
        break;
      case "cherry":
        [[60, ty - 4], [100, ty - 4], [80, ty - 6]].forEach(function (p) {
          s += L("M" + p[0] + " " + (p[1] - 3) + " Q" + (p[0] + 4) + " " + (p[1] - 14) + " " + (p[0] + 10) + " " + (p[1] - 16), "#4a8a3a", 2.4) + C(p[0], p[1] + 3, 7.5, "#e8294a", 2.4) + C(p[0] - 2.4, p[1], 2, "#fff", 0, 'opacity=".7"');
        });
        break;
      case "bear":
        s += C(80, ty - 6, 11, "#b9835a", 2.6) + C(72, ty - 14, 4.6, "#b9835a", 2.2) + C(88, ty - 14, 4.6, "#b9835a", 2.2) + E(80, ty - 3, 5.6, 4, "#f3d9b5", 1.8) + C(76, ty - 8, 1.5, OL, 0) + C(84, ty - 8, 1.5, OL, 0) + E(80, ty - 5, 1.8, 1.3, OL, 0) + E(60, ty, 6, 4.6, "#b9835a", 2) + E(100, ty, 6, 4.6, "#b9835a", 2);
        break;
      default:
    }
    if (opts.candle) {
      s += '<circle cx="80" cy="22" r="14" fill="' + rg("#fff2a0", "#ffd36b", 0.8, 0) + '" class="candle-glow"/>';
      s += R(76, 28, 8, 24, 2.5, "#ff9ec0", 2.6) + L("M77 36 L83 33 M77 44 L83 41", "#fff", 1.8, 0.8) + L("M80 28 L80 24", OL, 1.8);
      s += '<g class="flame">' + P("M80 8 Q88 16 84 24 Q80 28 76 24 Q72 16 80 8Z", "#ffb02e", 2) + P("M80 14 Q84 19 82 24 Q80 26 78 24 Q76 19 80 14Z", "#fff2a0", 0) + "</g>";
    }
    s += sparkle(22, 60, 5, "#ffd23f") + sparkle(140, 76, 4, "#ff9ec0");
    return svg("-4 -4 168 150", opts.w || 160, null, s, "cake-svg", "decorated cake");
  }

  /* =====================================================
     PARK POND CATCHES (viewBox 0 0 64 64)
     ===================================================== */
  function fishSVG(key, color, w) {
    defsAcc = [];
    var s = "";
    var c = color;
    key = al(ALIAS.fish, key);
    if (!/^(goldfish|koi|turtle|frog|starfish|rainbowfish|pearl|paperboat)$/.test(key || "")) key = "goldfish";
    switch (key) {
      case "goldfish":
        c = c || "#ff9a3c";
        s += P("M10 32 Q22 12 42 24 Q50 28 50 32 Q50 36 42 40 Q22 52 10 32Z", c, 3) + P("M46 32 L60 20 Q58 32 60 44Z", lighten(c, 0.2), 3) + P("M24 22 Q30 10 38 20", lighten(c, 0.25), 2.6) + C(20, 29, 3, OL, 0) + C(21, 28, 1, "#fff", 0) + L("M28 28 Q32 34 28 40", darken(c, 0.2), 2, 0.6) + L("M14 33 Q16 35 19 34", OL, 1.6);
        break;
      case "koi":
        c = c || "#ff7d4d";
        s += P("M8 32 Q20 14 42 24 Q50 28 50 32 Q50 36 42 40 Q20 50 8 32Z", "#fffaf0", 3) + clip("M8 32 Q20 14 42 24 Q50 28 50 32 Q50 36 42 40 Q20 50 8 32Z", C(26, 24, 9, c, 0) + C(40, 36, 7, "#3d2c29", 0) + C(34, 30, 5, c, 0)) + P("M46 32 L60 20 Q58 32 60 44Z", "#fff0e0", 3) + C(15, 29, 2.6, OL, 0) + L("M10 36 Q13 38 17 37", OL, 1.6) + L("M10 31 L6 28 M10 34 L6 36", OL, 1.6);
        break;
      case "turtle":
        c = c || "#4fbf6b";
        s += E(12, 36, 6, 5, "#8fd68a", 2.6) + E(50, 40, 6, 4, "#8fd68a", 2.6) + P("M52 38 L60 40 L52 42Z", "#8fd68a", 2.4) + E(16, 48, 6, 4, "#8fd68a", 2.6) + E(42, 50, 6, 4, "#8fd68a", 2.6) +
          P("M14 40 Q14 14 34 14 Q54 14 54 40Z", c, 3) + L("M34 14 V40 M22 40 Q22 24 34 22 M46 40 Q46 24 34 22", darken(c, 0.25), 2.2, 0.7) + L("M20 24 Q26 18 32 18", "#fff", 2.6, 0.4) + C(12, 30, 7, "#8fd68a", 2.6) + C(10, 29, 1.6, OL, 0) + L("M7 33 Q9 35 12 34", OL, 1.4);
        break;
      case "frog":
        c = c || "#69d36a";
        s += E(32, 42, 20, 14, c, 3) + E(32, 48, 12, 8, "#d8f7a8", 0) + E(14, 52, 8, 5, c, 2.6) + E(50, 52, 8, 5, c, 2.6) + C(20, 24, 9, c, 3) + C(44, 24, 9, c, 3) + C(20, 24, 5.4, "#fff", 2) + C(44, 24, 5.4, "#fff", 2) + C(21, 25, 2.8, OL, 0) + C(45, 25, 2.8, OL, 0) + L("M22 40 Q32 48 42 40", OL, 2.4) + E(18, 40, 4, 2.6, "#ff9ec0", 0, 'opacity=".7"') + E(46, 40, 4, 2.6, "#ff9ec0", 0, 'opacity=".7"') + dots([[26, 34], [38, 36]], 1.8, darken(c, 0.15), 0.6);
        break;
      case "starfish":
        c = c || "#ff8a5b";
        s += P(starPath(32, 34, 28, 12, 5), c, 3.2) + dots([[32, 18], [32, 30], [44, 32], [18, 32], [24, 48], [40, 48], [32, 40]], 1.8, lighten(c, 0.5)) + C(28, 32, 1.8, OL, 0) + C(36, 32, 1.8, OL, 0) + L("M29 37 Q32 40 35 37", OL, 1.6) + L("M26 22 L30 26", "#fff", 2.4, 0.5);
        break;
      case "rainbowfish":
        s += P("M8 32 Q20 12 42 24 Q50 28 50 32 Q50 36 42 40 Q20 52 8 32Z", "#9fe0ff", 3) + clip("M8 32 Q20 12 42 24 Q50 28 50 32 Q50 36 42 40 Q20 52 8 32Z", L("M24 12 Q30 32 24 52", "#ff6b6b", 5) + L("M30 12 Q36 32 30 52", "#ffd23f", 5) + L("M36 12 Q42 32 36 52", "#69db7c", 5) + L("M42 14 Q48 32 42 50", "#b388ff", 5)) + P("M46 32 L60 20 Q58 32 60 44Z", "#b388ff", 3) + C(17, 29, 3, OL, 0) + C(18, 28, 1, "#fff", 0) + sparkle(30, 14, 4, "#fff") + sparkle(54, 52, 4, "#fff");
        break;
      case "pearl":
        s += P("M6 40 Q6 18 32 16 Q58 18 58 40 Q58 56 32 58 Q6 56 6 40Z", "#f3d9e6", 3) + L("M12 38 Q32 24 52 38 M16 46 Q32 34 48 46 M32 18 V56 M22 20 Q18 38 20 54 M42 20 Q46 38 44 54", "#d9aec6", 2, 0.6) + P("M10 40 Q32 30 54 40 Q54 52 32 54 Q10 52 10 40Z", "#fff0f6", 0) + C(32, 38, 9, "#fff", 3) + C(29, 35, 3, "#fff", 0) + C(32, 38, 9, "none", 3) + C(29.5, 34.5, 2.6, "#e8f4ff", 0) + sparkle(46, 22, 5, "#fff") + sparkle(16, 24, 3.6, "#ffd23f");
        break;
      case "paperboat":
        s += P("M8 38 L56 38 L46 52 L18 52Z", "#fff", 3) + P("M32 38 L32 8 L50 38Z", "#fff6e8", 3) + P("M32 38 L32 14 L16 38Z", "#ffd9e4", 3) + L("M32 8 L32 38", OL, 1.4) + L("M10 54 Q18 58 26 54 Q34 58 42 54 Q50 58 56 54", "#6cb8e8", 3);
        break;
      default:
        s += C(32, 32, 20, "#9fe0ff", 3);
    }
    return svg("-2 -2 68 68", w || 56, w || 56, s, "item-icon fish-icon", "catch " + key);
  }

  /* =====================================================
     COLLECTIBLE STICKERS  (art drawn inside 0 0 64 64)
     ===================================================== */
  function txt(x, y, size, fill, str) {
    return '<text x="' + x + '" y="' + y + '" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="' + size + '" fill="' + fill + '" stroke="none" text-anchor="middle">' + str + "</text>";
  }
  function face(cx, cy, gap, r) {
    r = r || 2.4;
    return C(cx - gap, cy, r, OL, 0) + C(cx + gap, cy, r, OL, 0) + C(cx - gap + r * 0.35, cy - r * 0.35, r * 0.36, "#fff", 0) + C(cx + gap + r * 0.35, cy - r * 0.35, r * 0.36, "#fff", 0) +
      L("M" + (cx - 3) + " " + (cy + 4) + " Q" + cx + " " + (cy + 7) + " " + (cx + 3) + " " + (cy + 4), OL, 1.5) +
      E(cx - gap - 3, cy + 4.4, 2.8, 1.8, "#ff7f9e", 0, 'opacity=".65"') + E(cx + gap + 3, cy + 4.4, 2.8, 1.8, "#ff7f9e", 0, 'opacity=".65"');
  }
  function stickerFish(body, fin, bands) {
    var d = "M8 33 Q12 16 30 17 Q44 20 46 32 Q44 44 30 47 Q12 48 8 33Z";
    return (
      P("M44 32 Q50 18 60 15 Q56 26 55 32 Q57 40 60 50 Q49 46 44 32Z", fin, 2.4) + P("M22 19 Q28 6 40 12 Q36 18 35 21Z", fin, 2.2) + P(d, body, 2.6) +
      (bands ? clip(d, bands) + P(d, "none", 2.6) : L("M30 25 Q35 29 30 33 M36 31 Q40 35 36 39", "#e8742a", 1.8, 0.8)) +
      face(20, 29, 5, 2.6) + P("M26 41 Q35 41 32 52 Q26 49 26 41Z", fin, 2)
    );
  }
  var STICKER = {
    sakura: function () {
      var s = "";
      for (var i = 0; i < 5; i++) s += '<g transform="rotate(' + i * 72 + ' 32 33)">' + P("M32 33 C18 27 18 10 27 7 L32 13 L37 7 C46 10 46 27 32 33Z", "#ffb3cf", 2.4) + L("M32 29 V19", "#ff7aa8", 1.8, 0.8) + "</g>";
      return s + C(32, 33, 11, "#ffe0ec", 2.2) + face(32, 31, 4, 2);
    },
    crown: function () {
      return P("M10 48 L8 18 L21 31 L32 10 L43 31 L56 18 L54 48 Q32 56 10 48Z", "#ffd23f", 2.8) + R(11, 44, 42, 10, 4, "#ffb02e", 2.4) + C(8, 17, 4, "#ff6b9d", 2) + C(32, 9, 4.4, "#4db8ff", 2) + C(56, 17, 4, "#ff6b9d", 2) + C(20, 49, 2.8, "#e8454f", 1.4) + C(32, 50, 2.8, "#3ecf8e", 1.4) + C(44, 49, 2.8, "#e8454f", 1.4) + face(32, 34, 6) + L("M13 28 L18 36", "#fff", 2.4, 0.7);
    },
    dragon: function () {
      return P("M14 32 Q2 24 6 14 Q12 22 20 24Z", "#b388ff", 2.4) + P("M50 32 Q62 24 58 14 Q52 22 44 24Z", "#b388ff", 2.4) + P("M18 20 L16 6 L28 15Z", "#ffb02e", 2.2) + P("M46 20 L48 6 L36 15Z", "#ffb02e", 2.2) + C(32, 34, 21, "#5fd08a", 2.8) + E(32, 44, 12, 8.5, "#c4f4d2", 2) + C(28, 41, 1.4, "#2f8f58", 0) + C(36, 41, 1.4, "#2f8f58", 0) + C(23, 30, 3.6, OL, 0) + C(41, 30, 3.6, OL, 0) + C(24.2, 28.8, 1.3, "#fff", 0) + C(42.2, 28.8, 1.3, "#fff", 0) + L("M27 47 Q32 51 37 47", OL, 1.8) + E(17, 39, 3.6, 2.4, "#ff7f9e", 0, 'opacity=".7"') + E(47, 39, 3.6, 2.4, "#ff7f9e", 0, 'opacity=".7"') + C(32, 18, 2, "#3fae6c", 0);
    },
    unicorn: function () {
      return P("M16 26 L13 10 L27 19Z", "#fffafc", 2.4) + P("M48 26 L51 10 L37 19Z", "#fffafc", 2.4) + C(32, 37, 21, "#fffafc", 2.8) + P("M27 19 L32 3 L37 19Z", "#ffd23f", 2.4) + L("M30 13 L35 11", "#ff9a3c", 1.6) + P("M32 17 Q14 14 9 32 Q8 44 12 48 Q14 38 20 36 Q18 26 29 24Z", "#ff9ec0", 2.4) + P("M32 17 Q44 16 50 25 Q42 23 38 28 Q33 24 32 17Z", "#8fd0f5", 2.2) + E(32, 48, 11, 7.5, "#ffe3ee", 2) + C(28, 47, 1.2, "#c96a8a", 0) + C(36, 47, 1.2, "#c96a8a", 0) + L("M28 51 Q32 53.5 36 51", OL, 1.5) + C(24, 37, 3, OL, 0) + C(42, 37, 3, OL, 0) + C(25, 36, 1.1, "#fff", 0) + C(43, 36, 1.1, "#fff", 0) + E(18, 44, 3.2, 2.2, "#ff7f9e", 0, 'opacity=".65"') + E(47, 44, 3.2, 2.2, "#ff7f9e", 0, 'opacity=".65"');
    },
    cake: function () {
      return FOOD.cake() + face(32, 43, 7, 2);
    },
    goldfish: function () {
      return stickerFish("#ff8f33", "#ffc27a");
    },
    rainbowfish: function () {
      var cols = ["#ff7a8a", "#ffb25b", "#ffe066", "#69db7c", "#4db8ff"];
      var bands = "";
      for (var i = 0; i < 5; i++) bands += L("M" + (24 + i * 6) + " 10 Q" + (32 + i * 6) + " 32 " + (24 + i * 6) + " 54", cols[i], 6.4);
      return stickerFish("#bfeaff", "#d8c4ff", bands) + sparkle(52, 8, 6, "#ffd23f");
    },
    hanbok: function () {
      return P("M22 30 L42 30 L56 58 Q32 64 8 58Z", "#ff5d7a", 2.8) + L("M24 36 L18 57 M32 36 V60 M40 36 L46 57", "#ffa6b8", 1.8, 0.9) + P("M22 8 L42 8 L58 26 L50 32 L44 26 L44 32 L20 32 L20 26 L14 32 L6 26Z", "#fff0a0", 2.8) + L("M23 9 L33 22 M41 9 L31 22", "#fff", 4) + P("M50 22 L58 26 L50 32 L46 27Z", "#8fd9c4", 2) + P("M14 22 L6 26 L14 32 L18 27Z", "#8fd9c4", 2) + P("M32 23 L22 20 L24 28Z", "#4db8ff", 2) + P("M31 23 L27 44 L33 42 L35 24Z", "#4db8ff", 2) + P("M33 23 L40 40 L44 37 L37 22Z", "#4db8ff", 2) + C(32, 23, 3, "#2f8fd6", 1.8) + flower(32, 54, 3, "#fff", "#ffd23f");
    },
    mermaid: function () {
      return P("M24 36 Q22 52 36 54 Q44 54 46 48 Q50 40 60 40 Q58 48 52 50 Q58 54 58 60 Q48 60 45 53 Q40 62 28 60 Q14 56 18 36Z", "#4fd0c0", 2.6) + L("M22 45 q5 5 10 0 M27 53 q5 5 10 0", "#c8fff2", 1.8) +
        P("M14 38 Q6 6 30 6 Q50 6 44 30 Q48 40 40 38 L22 40 Q18 44 14 38Z", "#ff8a6a", 2.6) + P("M20 30 L38 30 L36 40 L22 40Z", "#ffd9bf", 2) + P("M20 36 Q25 30 29 36 Q33 30 38 36 Q33 42 29 38 Q25 42 20 36Z", "#b388ff", 2) + C(29, 21, 11.5, "#ffd9bf", 2.4) + P("M17 20 Q18 8 30 9 Q42 10 41 22 Q34 20 31 13 Q27 20 17 20Z", "#ff8a6a", 2.2) + face(29, 22, 4, 1.8) + ST(18, 12, 5, "#ffd23f", 1.4);
    },
    fairy: function () {
      return P("M26 36 C10 14 0 30 14 38 C2 44 12 56 26 44Z", "#cdf4ff", 2.4) + P("M38 36 C54 14 64 30 50 38 C62 44 52 56 38 44Z", "#cdf4ff", 2.4) + P("M26 34 L38 34 L48 56 L40 52 L32 58 L24 52 L16 56Z", "#9fe0a8", 2.6) + C(32, 8, 5.4, "#8a5a3c", 2.2) + C(32, 22, 13, "#ffd9bf", 2.6) + P("M19 21 Q20 8 32 9 Q45 9 45 22 Q36 19 33 14 Q29 21 19 21Z", "#8a5a3c", 2.2) + face(32, 23, 4.4, 1.9) + flower(41, 11, 2.8, "#ffb3cf", "#ffd23f") + L("M44 42 L56 28", OL, 4) + L("M44 42 L56 28", "#fff", 1.8) + ST(56, 27, 6.5, "#ffd23f", 1.8);
    },
    piano: function () {
      var s = P("M8 22 Q8 8 24 9 Q36 10 38 18 Q42 24 56 24 L56 40 L8 40Z", "#8a5a3c", 2.8) + L("M14 20 Q16 14 24 14", "#fff", 2.4, 0.5) + R(5, 38, 54, 17, 3, "#fff", 2.8);
      for (var i = 1; i < 6; i++) s += L("M" + (5 + i * 9) + " 39 V54", OL, 1.4);
      [1, 2, 4, 5].forEach(function (k) {
        s += R(2 + k * 9, 39, 6, 9, 1.5, OL, 0);
      });
      return s + R(9, 55, 6, 6, 2, "#6b4328", 2) + R(49, 55, 6, 6, 2, "#6b4328", 2) + face(23, 26, 6, 2.2) + E(46, 12, 4, 3, "#ff6b9d", 1.8) + L("M50 12 V3 L57 5", "#ff6b9d", 2.8);
    },
    musicbox: function () {
      return P("M14 30 L18 8 Q32 3 46 8 L50 30Z", "#d8c4ff", 2.6) + P("M20 27 L22 12 Q32 9 42 12 L44 27Z", "#cdeeff", 2) + P("M25 27 Q32 17 39 27Z", "#ff9ec0", 2) + C(32, 16, 4, "#ffd9bf", 1.8) + R(9, 30, 42, 26, 6, "#ffc2d9", 2.8) + R(7, 28, 46, 7, 3.5, "#ffe3ee", 2.4) + face(30, 42, 7, 2.2) + R(14, 55, 8, 5, 2, "#ffd23f", 1.8) + R(38, 55, 8, 5, 2, "#ffd23f", 1.8) + C(56, 40, 4, "#ffd23f", 2) + C(56, 50, 4, "#ffd23f", 2) + R(50, 43, 5, 4, 1, "#ffb02e", 1.6) + E(53, 17, 3.6, 2.8, "#6a8fe0", 1.6) + L("M56 17 V7 L61 10", "#6a8fe0", 2.4);
    },
    butterfly: function () {
      var half = P("M32 28 C22 4 2 8 6 24 C8 34 20 36 32 34Z", "#ff9ec0", 2.6) + P("M32 34 C14 32 6 50 18 55 C28 58 32 46 32 40Z", "#b9a0ff", 2.6) + C(16, 21, 4.6, "#fff", 0, 'opacity=".9"') + C(19, 46, 3.4, "#fff6b0", 0);
      return half + '<g transform="translate(64 0) scale(-1 1)">' + half + "</g>" + R(27, 26, 10, 30, 5, "#ffe066", 2.4) + L("M28 42 H36 M28 49 H36", "#c98a3a", 2) + C(32, 24, 8.5, "#ffe066", 2.4) + face(32, 22, 3.2, 1.7) + L("M29 16 Q26 7 20 8 M35 16 Q38 7 44 8", OL, 1.8) + C(20, 8, 2.2, "#ff6b9d", 1.2) + C(44, 8, 2.2, "#ff6b9d", 1.2);
    },
    duck: function () {
      return E(30, 42, 22, 15, "#ffe45c", 2.8) + P("M11 38 Q2 32 7 26 Q13 30 17 34Z", "#ffe45c", 2.2) + C(37, 22, 15, "#ffe45c", 2.8) + P("M48 23 Q62 22 60 28 Q55 32 47 29Z", "#ff9a3c", 2.2) + C(40, 19, 3, OL, 0) + C(41, 18, 1.1, "#fff", 0) + E(38, 28, 3.6, 2.4, "#ff7f9e", 0, 'opacity=".65"') + L("M20 42 Q29 36 38 45", "#e8bd1d", 2.8) + P("M34 9 Q32 1 38 3 Q38 6 39 8Z", "#ffe45c", 1.8) + L("M5 58 Q13 53 21 58 Q29 63 37 58 Q45 53 53 58", "#4aa8e0", 3.6);
    },
    hangul: function () {
      return R(8, 8, 48, 48, 12, "#ff7aa8", 2.8) + R(13, 13, 38, 38, 8, "#fff8ea", 2) + txt(32, 43, 29, "#3d2c29", "한") + ST(52, 11, 8, "#ffd23f", 2) + P(heartPath(12, 52, 5.5), "#8fd9c4", 2) + L("M17 18 Q20 16 25 16", "#ffd9e4", 2.4);
    },
    quizstar: function () {
      return P(starPath(32, 33, 29, 15, 5), "#ffd23f", 2.8) + face(32, 30, 6.5) + R(20, 41, 24, 15, 7, "#4db8ff", 2.4) + txt(32, 53, 13, "#fff", "Q!") + L("M24 18 L29 12", "#fff", 2.6, 0.8);
    },
    matchheart: function () {
      return P(heartPath(23, 27, 19), "#ff7aa8", 2.8) + P(heartPath(42, 39, 19), "#ffc2d9", 2.8) + L("M12 22 Q13 17 18 16", "#fff", 2.8, 0.85) + face(42, 36, 5.5, 2.2) + sparkle(50, 13, 7, "#ffd23f") + sparkle(13, 49, 5.5, "#4db8ff");
    },
    shopstar: function () {
      return P("M12 26 L52 26 L50 56 Q32 62 14 56Z", "#fff0b8", 2.8) + P("M6 14 L58 14 L56 26 Q50 34 44 26 Q38 34 32 26 Q26 34 20 26 Q14 34 8 26Z", "#ff5d7a", 2.6) + L("M19 15 L20 26 M32 15 V26 M45 15 L44 26", "#fff", 4, 0.85) + R(8, 8, 48, 8, 3, "#ff9ec0", 2.2) + ST(32, 45, 12, "#ffd23f", 2.2) + C(29, 44, 1.4, OL, 0) + C(35, 44, 1.4, OL, 0) + L("M29.5 48 Q32 50 34.5 48", OL, 1.3);
    },
    bike: function () {
      var wheelS = function (cx) {
        return C(cx, 44, 12, "#4a3a38", 2.6) + C(cx, 44, 7.6, "#fff8ea", 1.6) + L("M" + (cx - 7) + " 44 H" + (cx + 7) + " M" + cx + " 37 V51", "#a8a09a", 1.2) + C(cx, 44, 2.4, "#ffd23f", 1.2);
      };
      var frameD = "M15 44 L31 44 L25 27 L44 26 L31 44 M44 26 L50 44 M44 26 L42 17 L50 16";
      return wheelS(15) + wheelS(50) + L(frameD, OL, 7) + L(frameD, "#ff7aa8", 3.8) + R(18, 21, 14, 6, 3, "#4a3a38", 2) + R(43, 20, 15, 11, 3, "#e8c27a", 2.2) + flower(47, 17, 3, "#fff", "#ffd23f") + flower(54, 18, 3, "#b9a0ff", "#ffd23f") + sparkle(10, 17, 6, "#ffd23f");
    },
    car: function () {
      return P("M16 32 Q19 12 34 12 Q47 12 50 32Z", "#ff7d86", 2.8) + P("M22 30 Q24 18 31 18 L31 30Z", "#d9f1ff", 2) + P("M36 18 Q43 19 45 30 L36 30Z", "#d9f1ff", 2) + P("M4 34 Q4 29 10 29 L54 29 Q60 30 60 38 L60 48 Q60 50 56 50 L8 50 Q4 50 4 46Z", "#e8454f", 2.8) + face(32, 36, 9, 2.4) + C(16, 50, 8, "#4a3a38", 2.4) + C(48, 50, 8, "#4a3a38", 2.4) + C(16, 50, 3.4, "#f1ece4", 1.4) + C(48, 50, 3.4, "#f1ece4", 1.4) + R(53, 34, 6, 6, 2, "#fff6a0", 1.8);
    },
    bungeoppang: function () {
      return FOOD.bungeo() + E(21, 36, 3.2, 2.2, "#ff7f9e", 0, 'opacity=".75"') + L("M22 12 Q18 7 22 2 M33 11 Q29 6 33 1", "#ffb25b", 2.6) + sparkle(48, 52, 6, "#ffd23f");
    },
    teaparty: function () {
      return E(30, 54, 26, 6, "#b9a0ff", 2.4) + P("M12 28 Q13 52 30 52 Q47 52 48 28Z", "#bff0e2", 2.8) + P("M47 32 Q60 30 58 40 Q56 46 45 45", "none", 3.6) + E(30, 28, 18, 5, "#d9a06a", 2.4) + face(30, 37, 7, 2.2) + L("M23 20 Q19 14 23 8 M34 20 Q30 14 34 6", "#ff9ec0", 2.8) + P(heartPath(48, 14, 6.5), "#ff7aa8", 2) + flower(14, 16, 4, "#fff0a0", "#ff9ec0");
    },
    words: function () {
      return P("M32 20 Q20 11 5 15 L5 52 Q20 48 32 56 Q44 48 59 52 L59 15 Q44 11 32 20Z", "#4db8ff", 2.8) + P("M32 22 Q21 15 10 18 L10 47 Q21 45 32 51Z", "#fffaf0", 2) + P("M32 22 Q43 15 54 18 L54 47 Q43 45 32 51Z", "#fffaf0", 2) + txt(21, 39, 14, "#ff5d7a", "가") + txt(43, 39, 14, "#2f8fd6", "나") + ST(32, 10, 7, "#ffd23f", 1.8);
    },
    ballet: function () {
      return P("M12 40 Q8 26 21 24 L33 24 Q38 38 53 41 Q60 46 53 53 L16 53 Q9 51 12 40Z", "#ffb6d9", 2.8) + P("M18 24 Q24 30 32 26", "#ff7aa8", 2) + E(40, 50, 14, 3, "#ff9ec0", 0) + L("M19 28 Q24 14 36 8 M25 28 Q32 18 46 12", "#ff7aa8", 2.4) + P("M44 11 L52 7 L50 15Z", "#ff7aa8", 1.8) + P("M44 11 L50 17 L40 14Z", "#ff7aa8", 1.8) + C(46, 12, 2.4, "#ffd23f", 1.4) + face(31, 41, 5, 2) + L("M14 46 Q30 50 50 48", "#fff", 2.2, 0.7) + sparkle(54, 20, 6, "#ffd23f") + sparkle(8, 14, 5, "#4db8ff");
    },
    superstar: function () {
      return L("M10 12 L17 19 M54 12 L47 19 M32 1 V7", "#ff9ec0", 3.2) + P(starPath(32, 35, 28, 14, 5), "#ffd23f", 2.8) + P("M21 14 L23 3 L28 9 L32 2 L36 9 L41 3 L43 14Z", "#ff7aa8", 2.2) + face(32, 33, 6.5, 2.8) + sparkle(8, 48, 6, "#4db8ff") + sparkle(56, 48, 6, "#b388ff") + L("M25 22 L28 18", "#fff", 2.6, 0.8);
    }
  };
  /* white die-cut backing: the same art re-stroked as one fat silhouette */
  function silhouette(art, color, extra) {
    var s = art
      .replace(/ (?:fill-|stroke-)?opacity="[^"]*"/g, "")
      .replace(/stroke="[^"]*"/g, 'stroke="' + color + '"')
      .replace(/stroke-width="([^"]*)"/g, function (m, n) {
        return 'stroke-width="' + f((parseFloat(n) || 0) + extra) + '"';
      })
      .replace(/fill="(?!none)[^"]*"/g, 'fill="' + color + '"');
    return '<g fill="' + color + '" stroke="' + color + '" stroke-width="' + extra + '" stroke-linejoin="round" stroke-linecap="round">' + s + "</g>";
  }
  function stickerSVG(key, size) {
    defsAcc = [];
    var fn = Object.prototype.hasOwnProperty.call(STICKER, key) ? STICKER[key] : null;
    var art = fn ? fn() : gift("#ff9ec0", "#ffd23f");
    var inner = silhouette(art, "#d8c3bb", 11) + silhouette(art, "#ffffff", 8.4) + art;
    var w = size || 64;
    return svg("-5 -5 74 74", w, w, inner, "sticker-svg sticker-" + (fn ? key : "mystery"), "sticker " + key);
  }

  /* =====================================================
     ROUTER
     ===================================================== */
  function itemSVG(kind, key, opts) {
    opts = opts || {};
    var w = opts.width || opts.w;
    switch (kind) {
      case "outfit":
        return outfitIconSVG(key, w);
      case "hair":
        return hairIconSVG(key, opts.color || opts.hairColor, w);
      case "accessory":
        return accessoryIconSVG(key, w);
      case "furniture":
        return furnitureSVG(key, opts);
      case "vehicle":
        return vehicleSVG(key, w);
      case "food":
        return foodSVG(key, w);
      case "sell":
        return sellSVG(key, w);
      case "pet":
        return petIconSVG(key, w);
      case "wallpaper":
        return wallpaperPreviewSVG(key, w);
      case "cake":
        return cakeSVG(opts);
      case "fish":
        return fishSVG(key, opts.color, w);
      case "sticker":
        return stickerSVG(key, w);
      default:
        return "";
    }
  }

  TT.art.outfitIconSVG = outfitIconSVG;
  TT.art.hairIconSVG = hairIconSVG;
  TT.art.accessoryIconSVG = accessoryIconSVG;
  TT.art.furnitureSVG = furnitureSVG;
  TT.art.vehicleSVG = vehicleSVG;
  TT.art.foodSVG = foodSVG;
  TT.art.sellSVG = sellSVG;
  TT.art.petIconSVG = petIconSVG;
  TT.art.cakeSVG = cakeSVG;
  TT.art.fishSVG = fishSVG;
  TT.art.stickerSVG = stickerSVG;
  TT.art.wallpaperPreviewSVG = wallpaperPreviewSVG;
  TT.art.itemSVG = itemSVG;
  TT.art._wall = wallFill;
  TT.art.FURNITURE_KEYS = FURN_KEYS;
  TT.art.FOOD_KEYS = FOOD_KEYS;
  TT.art.SELL_KEYS = SELL_KEYS;
})();
