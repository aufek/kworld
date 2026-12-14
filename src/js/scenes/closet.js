(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var TABS = [
    { id: "outfits", label: '<span class="lbl-full">👗 Outfits</span><span class="lbl-short">👗 Outfits</span>' },
    { id: "accessories", label: '<span class="lbl-full">👑 Extras</span><span class="lbl-short">👑 Extras</span>' },
    { id: "face", label: '<span class="lbl-full">😊 Face</span><span class="lbl-short">😊 Face</span>' },
    { id: "look", label: '<span class="lbl-full">✨ Look</span><span class="lbl-short">✨ Look</span>' },
    { id: "pets", label: '<span class="lbl-full">🐾 Pets</span><span class="lbl-short">🐾 Pets</span>' }
  ];
  var SIZES = [0.75, 0.9, 1, 1.15, 1.3];
  var SLOTS = [
    { id: "head", label: "Head" },
    { id: "face", label: "Face" },
    { id: "back", label: "Back" }
  ];

  var tab = "outfits";
  var facePart = null;
  var inited = false;

  function save() {
    TT.state.save();
  }

  function ownedKeys(map, catalog) {
    return Object.keys(catalog).filter(function (k) {
      return map && map[k];
    });
  }

  /* ---------- tabs ---------- */
  function renderTabs() {
    var host = $("#closetTabs");
    if (!host) return;
    host.innerHTML = "";
    TABS.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.tab = t.id;
      b.innerHTML = t.label;
      var on = t.id === tab;
      if (on) b.classList.add("on");
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.addEventListener("click", function () {
        tab = t.id;
        TT.audio.playSFX("click");
        renderTabs();
        renderGrid();
      });
      host.appendChild(b);
    });
  }

  /* ---------- helpers to build grid pieces ---------- */
  function card(iconHtml, ko, title, on) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "closet-card" + (on ? " on" : "");
    b.title = title || ko;
    b.innerHTML = iconHtml + '<span class="name">' + ko + "</span>";
    return b;
  }

  function fullRow(className) {
    var el = document.createElement("div");
    el.className = className || "";
    el.style.gridColumn = "1 / -1";
    return el;
  }

  function note(html, btnLabel, goKey) {
    var row = fullRow("closet-note");
    row.style.cssText +=
      ";padding:10px 12px;border:2px dashed var(--line-strong);border-radius:16px;background:var(--gold-soft);font:700 13px var(--font-body);display:flex;flex-wrap:wrap;align-items:center;gap:8px";
    var span = document.createElement("span");
    span.innerHTML = html;
    row.appendChild(span);
    if (btnLabel) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn sky";
      b.textContent = btnLabel;
      b.addEventListener("click", function () {
        TT.router.travelTo(goKey);
      });
      row.appendChild(b);
    }
    return row;
  }

  function heading(text) {
    var h = fullRow("sub");
    h.style.cssText += ";margin:4px 0 0;font:700 13px var(--font-head);color:var(--ink-soft)";
    h.textContent = text;
    return h;
  }

  /* ---------- grid ---------- */
  function renderGrid() {
    var grid = $("#closetGridStage");
    if (!grid) return;
    grid.innerHTML = "";
    if (tab === "outfits") gridOutfits(grid);
    else if (tab === "accessories") gridAccessories(grid);
    else if (tab === "face") gridFace(grid);
    else if (tab === "look") gridLook(grid);
    else gridPets(grid);
  }

  function gridOutfits(grid) {
    var d = D();
    var keys = ownedKeys(d.ownedOutfits, TT.DATA.OUTFITS).filter(function (k) {
      return TT.DATA.outfitFits(k, d.gender);
    });
    keys.forEach(function (key) {
      var o = TT.DATA.OUTFITS[key];
      var c = card(TT.art.outfitIconSVG(key, 62), o.ko, o.name, d.outfit === key);
      c.dataset.key = key;
      c.addEventListener("click", function () {
        d.outfit = key;
        save();
        TT.ui.refreshCharacters();
        TT.audio.playSFX("sparkle");
        TT.ui.sayName(o.ko, o.name, o.rom);
        TT.state.bumpQuest("dress_up", 1);
        TT.ui.bounce($("#closetChar"));
        renderGrid();
        renderDock();
      });
      grid.appendChild(c);
    });
    if (keys.length < 4) {
      grid.appendChild(note("Only a few outfits so far! 👗 Visit the Clothing Shop for more.", "Visit Clothing Shop", "clothing"));
    }
  }

  function gridAccessories(grid) {
    var d = D();
    if (!d.accessories || typeof d.accessories !== "object") {
      d.accessories = { head: null, face: null, back: null };
    }
    var acc = d.accessories;
    var keys = ownedKeys(d.ownedAccessories, TT.DATA.ACCESSORIES);
    var row = fullRow("btn-row");
    row.style.cssText += ";display:flex;flex-wrap:wrap;gap:6px";
    SLOTS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.dataset.takeoff = s.id;
      b.textContent = "❌ Take off " + s.label;
      b.disabled = !acc[s.id];
      b.addEventListener("click", function () {
        acc[s.id] = null;
        save();
        TT.ui.refreshCharacters();
        TT.audio.playSFX("pop");
        renderGrid();
        renderDock();
      });
      row.appendChild(b);
    });
    grid.appendChild(row);
    keys.forEach(function (key) {
      var a = TT.DATA.ACCESSORIES[key];
      if (!a) return;
      var slot = a.slot || "head";
      var worn = acc[slot] === key;
      var c = card(TT.art.accessoryIconSVG(key, 62), a.ko, a.name, worn);
      c.dataset.key = key;
      c.dataset.slot = slot;
      c.addEventListener("click", function () {
        acc[slot] = worn ? null : key;
        save();
        TT.ui.refreshCharacters();
        TT.audio.playSFX("sparkle");
        TT.ui.sayName(a.ko, a.name, a.rom);
        TT.ui.bounce($("#closetChar"));
        renderGrid();
        renderDock();
      });
      grid.appendChild(c);
    });
    if (!keys.length) {
      grid.appendChild(note("No accessories yet! 👑 Crowns, bows, glasses and fairy wings are waiting at the Clothing Shop.", "Visit Clothing Shop", "clothing"));
    }
  }

  function gridFace(grid) {
    var host = fullRow("face-picker");
    grid.appendChild(host);
    TT.facePicker.render(host, {
      part: facePart,
      look: function () {
        return D();
      },
      get: function () {
        return D().face;
      },
      set: function (face) {
        var d = D();
        d.face = face;
        d.expression = "happy"; /* so the new face is the one showing */
        save();
        TT.ui.refreshCharacters();
        TT.ui.bounce($("#closetChar"));
      },
      onPart: function (p) {
        facePart = p;
      },
      say: function (ko, en, rom) {
        TT.audio.playSFX("pop");
        TT.ui.sayName(ko, en, rom);
      }
    });
  }

  function gridLook(grid) {
    var d = D();

    grid.appendChild(heading("Skin tone · 피부색"));
    TT.DATA.SKIN_TONES.forEach(function (s) {
      var c = document.createElement("button");
      c.type = "button";
      c.className = "closet-card swatch-card" + (d.skinTone === s.id ? " on" : "");
      c.title = s.name;
      c.innerHTML = '<span class="swatch" style="background:' + s.hex + '"></span><span class="name">' + s.ko + "</span>";
      c.addEventListener("click", function () {
        d.skinTone = s.id;
        save();
        TT.ui.refreshCharacters();
        TT.audio.playSFX("pop");
        TT.ui.sayName(s.ko, s.name, s.rom);
        renderGrid();
      });
      grid.appendChild(c);
    });

    grid.appendChild(heading("Expression · 표정"));
    var exprRow = fullRow("btn-row");
    exprRow.style.cssText += ";display:flex;flex-wrap:wrap;gap:6px";
    TT.DATA.EXPRESSIONS.forEach(function (e) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice" + (d.expression === e.id ? " on" : "");
      b.textContent = e.name + " · " + e.ko;
      b.addEventListener("click", function () {
        d.expression = e.id;
        save();
        TT.ui.refreshCharacters();
        TT.audio.playSFX("pop");
        TT.ui.sayName(e.ko, e.name, e.rom);
        renderGrid();
      });
      exprRow.appendChild(b);
    });
    grid.appendChild(exprRow);

    grid.appendChild(heading("Character size · 크기"));
    var sizeRow = fullRow("btn-row");
    sizeRow.style.cssText += ";display:flex;align-items:center;gap:10px";
    var idx = nearestSizeIndex(d.charSize);
    var minus = document.createElement("button");
    minus.type = "button";
    minus.className = "choice";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Smaller");
    minus.disabled = idx <= 0;
    var plus = document.createElement("button");
    plus.type = "button";
    plus.className = "choice";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Bigger");
    plus.disabled = idx >= SIZES.length - 1;
    var label = document.createElement("span");
    label.style.cssText = "font:700 15px var(--font-head)";
    label.textContent = Math.round(SIZES[idx] * 100) + "%";
    function setSize(i) {
      d.charSize = SIZES[Math.max(0, Math.min(SIZES.length - 1, i))];
      save();
      TT.ui.refreshCharacters();
      TT.audio.playSFX("pop");
      renderGrid();
    }
    minus.addEventListener("click", function () {
      setSize(idx - 1);
    });
    plus.addEventListener("click", function () {
      setSize(idx + 1);
    });
    sizeRow.appendChild(minus);
    sizeRow.appendChild(label);
    sizeRow.appendChild(plus);
    grid.appendChild(sizeRow);
  }

  function nearestSizeIndex(v) {
    var best = 0;
    var bd = Infinity;
    SIZES.forEach(function (s, i) {
      var dd = Math.abs(s - (v || 1));
      if (dd < bd) {
        bd = dd;
        best = i;
      }
    });
    return best;
  }

  function gridPets(grid) {
    var d = D();
    var keys = ownedKeys(d.ownedPets, TT.DATA.PETS);
    var none = card('<span style="font-size:40px;line-height:62px">🚫</span>', "동물 없음", "No pets out", !d.activePets.length);
    none.dataset.key = "none";
    none.addEventListener("click", function () {
      TT.ui.sayName("동물 없음", "No pets out", "dongmul eopseum");
      d.activePets = [];
      TT.audio.playSFX("pop");
      TT.ui.toast("No pets out. They're all resting.", "good");
      save();
      renderGrid();
      renderDock();
    });
    grid.appendChild(none);
    keys.forEach(function (key) {
      var p = TT.DATA.PETS[key];
      var active = d.activePets.indexOf(key) >= 0;
      var c = card(TT.art.petIconSVG(key, 62), p.ko, p.name, active);
      c.dataset.key = key;
      c.addEventListener("click", function () {
        TT.ui.sayName(p.ko, p.name, p.rom);
        if (active) {
          d.activePets = d.activePets.filter(function (k) {
            return k !== key;
          });
          TT.audio.playSFX("pop");
          TT.ui.toast(p.name + " is resting in the closet.", "good");
        } else {
          if (d.activePets.length >= 3) {
            TT.audio.playSFX("error");
            TT.ui.toast("Up to 3 pets can be at home. Tap one to send it to rest first!", "warn");
            return;
          }
          d.activePets.push(key);
          TT.audio.playSFX("pop");
          TT.ui.toast(p.name + " is coming home with you!", "good");
        }
        save();
        renderGrid();
        renderDock();
      });
      grid.appendChild(c);
    });
    if (keys.length < 2) {
      grid.appendChild(note("Want more friends? 🐾 The Pet Shop has puppies, kittens, bunnies, unicorns, hamsters and foxes.", "Visit Pet Shop", "petshop"));
    }
  }

  /* ---------- dock ---------- */
  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var d = D();
    var acc = d.accessories || {};
    var outfit = TT.DATA.OUTFITS[d.outfit];
    var hair = TT.DATA.HAIR[d.hair];
    dock.innerHTML = "";
    var panel = document.createElement("div");
    panel.className = "panel";
    var worn = SLOTS.map(function (s) {
      var k = acc[s.id];
      return k && TT.DATA.ACCESSORIES[k] ? TT.DATA.ACCESSORIES[k].ko : null;
    }).filter(Boolean);
    panel.innerHTML =
      '<h3 class="panel-title">✨ My Look · 내 모습</h3>' +
      "<p>" +
      (outfit ? "<b>" + outfit.ko + "</b> (" + outfit.name + ")" : "") +
      (hair ? " · " + hair.ko : "") +
      (worn.length ? " · " + worn.join(", ") : "") +
      " · 🐾 " +
      d.activePets.length +
      " at home</p>";
    var row = document.createElement("div");
    row.className = "btn-row";
    [
      { key: "clothing", label: "👗 Visit Clothing Shop" },
      { key: "hair", label: "💇 Visit Hairdresser" },
      { key: "petshop", label: "🐾 Visit Pet Shop" }
    ].forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn";
      b.dataset.goto = s.key;
      b.textContent = s.label;
      b.addEventListener("click", function () {
        TT.router.travelTo(s.key);
      });
      row.appendChild(b);
    });
    panel.appendChild(row);
    dock.appendChild(panel);
  }

  /* ---------- lifecycle ---------- */
  function init() {
    if (inited) return;
    inited = true;
    var back = $("#closetBackBtn");
    if (back) {
      back.addEventListener("click", function () {
        TT.router.goPlace("home");
      });
    }
    var mirror = $("#closetChar");
    if (mirror) {
      mirror.addEventListener("click", function () {
        TT.ui.sayName("나", "Me — your character", "na");
        TT.ui.bounce(mirror);
      });
    }
  }

  function onEnter() {
    D().pose = "stand";
    renderTabs();
    renderGrid();
    renderDock();
    TT.ui.refreshCharacters();
  }

  function onLeave() {
    TT.ui.hideBubbles();
  }

  TT.scenes.closet = { init: init, onEnter: onEnter, onLeave: onLeave };
})();
