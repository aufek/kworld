(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  var TIMES = [
    { id: "day", label: "☀️ Day" },
    { id: "sunset", label: "🌇 Sunset" },
    { id: "night", label: "🌙 Night" }
  ];
  var SOLFEGE = ["도", "레", "미", "파", "솔", "라", "시", "도"];
  var NOTE_NAMES = ["C5", "D5", "E5", "F5", "G5", "A5", "B5", "C6"];
  /* black keys sit after these white-key indexes: C#5 D#5 (gap) F#5 G#5 A#5 */
  var BLACK_AFTER = { 0: 554.37, 1: 622.25, 3: 739.99, 4: 830.61, 5: 932.33 };

  var tvChannel = 0;
  var lampOn = false;
  var poseToken = 0;
  var wanderToken = 0;
  var inited = false;
  var resizeTimer = null;
  var walkToken = 0;
  var lastDragAt = 0;
  var eatToken = 0;
  var eatSavedExpr = null;
  var WALK_MS = 700;

  /* ---------- geometry helpers ---------- */
  function stageBox() {
    var s = $("#stage");
    var r = s.getBoundingClientRect();
    return {
      left: r.left + (s.clientLeft || 0),
      top: r.top + (s.clientTop || 0),
      w: s.clientWidth || 900,
      h: s.clientHeight || 460
    };
  }

  function itemSize(key) {
    var f = TT.DATA.FURNITURE[key];
    var base = f ? Math.max(f.w, f.h) : 90;
    var sc = clamp(stageBox().w / 900, 0.62, 1);
    return Math.round(base * 0.95 * sc);
  }

  function clampItemPos(it, size) {
    var box = stageBox();
    var maxX = Math.max(0, 100 - (size / box.w) * 100);
    var maxY = Math.max(0, 100 - (size / box.h) * 100);
    it.x = clamp(typeof it.x === "number" ? it.x : 24, 0, maxX);
    it.y = clamp(typeof it.y === "number" ? it.y : 58, 8, maxY);
  }

  /* ---------- generic pointer drag (drag > 6px, otherwise tap) ---------- */
  function dragify(el, cb) {
    var st = null;
    el.style.touchAction = "none";

    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      var box = stageBox();
      var r = el.getBoundingClientRect();
      st = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        l0: r.left - box.left,
        t0: r.top - box.top,
        w: r.width,
        h: r.height,
        box: box,
        moved: false,
        target: e.target
      };
      try {
        el.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    el.addEventListener("pointermove", function (e) {
      if (!st || e.pointerId !== st.id) return;
      var dx = e.clientX - st.sx;
      var dy = e.clientY - st.sy;
      if (!st.moved) {
        if (Math.sqrt(dx * dx + dy * dy) <= 6) return;
        st.moved = true;
        el.classList.add("dragging");
        el.style.transition = "none";
        if (cb.dragStart) cb.dragStart(st);
      }
      var l = clamp(st.l0 + dx, 0, Math.max(0, st.box.w - st.w));
      var t = clamp(st.t0 + dy, 0, Math.max(0, st.box.h - st.h));
      cb.move(l, t, st, e);
    });

    function finish(e, cancelled) {
      if (!st || e.pointerId !== st.id) return;
      var s = st;
      st = null;
      try {
        el.releasePointerCapture(e.pointerId);
      } catch (err) {}
      if (s.moved) {
        lastDragAt = Date.now();
        el.classList.remove("dragging");
        el.style.transition = "";
        if (cb.drop) cb.drop(s, e, cancelled);
      } else if (!cancelled && cb.tap) {
        cb.tap(s, e);
      }
    }
    el.addEventListener("pointerup", function (e) {
      finish(e, false);
    });
    el.addEventListener("pointercancel", function (e) {
      finish(e, true);
    });
  }

  function overInventory(x, y) {
    var p = $("#panelInventory");
    if (!p || !p.classList.contains("show")) return false;
    var r = p.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  /* ---------- backdrop / time / tabs ---------- */
  function renderBackdrop() {
    var d = D();
    var host = $("#homeBackdrop");
    if (!host) return;
    var wp = d.roomWallpapers && d.roomWallpapers[d.homeRoom];
    host.innerHTML = TT.art.roomBackdropSVG(d.homeRoom, wp, d.timeOfDay);
    var scene = $("#sceneHome");
    scene.classList.toggle("is-sunset", d.timeOfDay === "sunset");
    scene.classList.toggle("is-night", d.timeOfDay === "night");
  }

  function renderTimeBtn() {
    var d = D();
    var btn = $("#homeTimeBtn");
    if (!btn) return;
    var t = TIMES.filter(function (x) {
      return x.id === d.timeOfDay;
    })[0] || TIMES[0];
    btn.textContent = t.label;
    btn.dataset.time = t.id;
    btn.classList.add("on");
  }

  function renderTabs() {
    var d = D();
    var host = $("#homeRoomTabs");
    if (!host) return;
    host.innerHTML = "";
    TT.DATA.ROOMS.forEach(function (r) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.room = r.id;
      var shortName = r.id === "living" ? "Living" : r.id === "bedroom" ? "Bed" : r.name;
      b.textContent = r.ko + " · " + shortName;
      var on = d.homeRoom === r.id;
      if (on) b.classList.add("on");
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.addEventListener("click", function () {
        setRoom(r.id, true);
      });
      host.appendChild(b);
    });
  }

  function setRoom(id, speak) {
    var d = D();
    var r = TT.DATA.ROOMS.filter(function (x) {
      return x.id === id;
    })[0];
    if (!r) return;
    d.homeRoom = id;
    TT.state.save();
    renderTabs();
    renderBackdrop();
    renderItems();
    if (speak) TT.ui.sayName(r.ko, r.name, r.rom);
  }

  function cycleTime() {
    var d = D();
    var i = 0;
    TIMES.forEach(function (t, idx) {
      if (t.id === d.timeOfDay) i = idx;
    });
    d.timeOfDay = TIMES[(i + 1) % TIMES.length].id;
    TT.state.save();
    renderTimeBtn();
    renderBackdrop();
    TT.audio.playSFX("click");
  }

  /* ---------- character ---------- */
  function charEl() {
    return $("#homeChar");
  }

  function placeChar(xPct, bottomPct, save) {
    var d = D();
    var el = charEl();
    if (!el) return;
    el.style.left = xPct + "%";
    el.style.bottom = bottomPct + "%";
    d.charPos = d.charPos || {};
    d.charPos.home = { x: xPct, y: bottomPct };
    if (save !== false) TT.state.save();
  }

  function restoreChar() {
    var p = (D().charPos || {}).home;
    var el = charEl();
    if (!el) return;
    if (p && typeof p.x === "number" && typeof p.y === "number") {
      el.style.left = p.x + "%";
      el.style.bottom = p.y + "%";
    } else {
      el.style.left = "50%";
      el.style.bottom = "5%";
    }
  }

  function setPose(pose) {
    D().pose = pose;
    TT.ui.refreshCharacters();
  }

  function standUp() {
    if (D().pose !== "stand") setPose("stand");
  }

  /* cancel any in-progress walk and snap the walk visuals off */
  function stopWalk() {
    walkToken++;
    var el = charEl();
    if (!el) return;
    var had = el.getAttribute("data-pose-mode") === "walk" || el.classList.contains("char-facing-left");
    if (el.getAttribute("data-pose-mode") === "walk") el.removeAttribute("data-pose-mode");
    el.classList.remove("char-facing-left");
    el.style.transition = "";
    if (had) TT.ui.refreshCharacters();
  }

  /* smooth CSS walk to (xPct, bottomPct); the "walk" pose shows only while moving */
  function walkChar(xPct, bottomPct, done) {
    var el = charEl();
    if (!el) return;
    var tok = ++walkToken;
    var curX = parseFloat(el.style.left);
    var curB = parseFloat(el.style.bottom);
    if (isNaN(curX)) curX = 50;
    if (isNaN(curB)) curB = 5;
    if (Math.abs(curX - xPct) < 0.6 && Math.abs(curB - bottomPct) < 0.6) {
      placeChar(xPct, bottomPct);
      if (done) done();
      return;
    }
    el.classList.toggle("char-facing-left", xPct < curX);
    el.setAttribute("data-pose-mode", "walk");
    TT.ui.refreshCharacters();
    el.style.transition = "left 0.7s ease-in-out, bottom 0.7s ease-in-out";
    placeChar(xPct, bottomPct);
    TT.state.later(function () {
      if (tok !== walkToken) return;
      if (el.getAttribute("data-pose-mode") === "walk") el.removeAttribute("data-pose-mode");
      el.classList.remove("char-facing-left");
      el.style.transition = "";
      TT.ui.refreshCharacters();
      if (done) done();
    }, WALK_MS + 20);
  }

  /* tap empty floor -> stroll there */
  function onFloorTap(e) {
    var scene = $("#sceneHome");
    if (!scene || !scene.classList.contains("on")) return;
    if (Date.now() - lastDragAt < 300) return;
    var t = e.target;
    if (
      t && t.closest &&
      t.closest(
        "button, a, input, .home-item, .home-pet, #homeChar, #homePlate, #panelInventory, #pianoModal, .bubble, .modal, [role='tab'], [role='button'], .stage-btn, .pill-row"
      )
    ) return;
    var r = scene.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var x = clamp(((e.clientX - r.left) / r.width) * 100, 6, 94);
    var bottom = clamp((1 - (e.clientY - r.top) / r.height) * 100, 2, 34);
    poseToken++;
    var p = D().pose;
    if (p !== "stand") setPose("stand");
    walkChar(Math.round(x * 10) / 10, Math.round(bottom * 10) / 10);
  }

  function wireChar() {
    var el = charEl();
    if (!el) return;
    dragify(el, {
      move: function (l, t, st) {
        var cx = ((l + st.w / 2) / st.box.w) * 100;
        var bottom = ((st.box.h - (t + st.h)) / st.box.h) * 100;
        el.style.left = cx + "%";
        el.style.bottom = bottom + "%";
      },
      dragStart: function () {
        stopWalk();
        el.style.transition = "none";
        poseToken++;
        var p = D().pose;
        if (p === "sit" || p === "sleep") standUp();
      },
      drop: function (st) {
        var cx = parseFloat(el.style.left);
        var bottom = parseFloat(el.style.bottom);
        placeChar(cx, bottom);
      },
      tap: function (st) {
        if (st.target && st.target.closest && st.target.closest('[data-acc="crown"]')) {
          toggleCrown();
          return;
        }
        TT.ui.sayName("나", "Me — your character", "na");
        TT.ui.bounce(el);
      }
    });
  }

  function toggleCrown() {
    var d = D();
    if (d.ownedAccessories && d.ownedAccessories.crown) {
      d.accessories.head = d.accessories.head === "crown" ? null : "crown";
      TT.state.save();
      TT.ui.refreshCharacters();
      TT.audio.playSFX("sparkle");
      TT.ui.sayName("왕관", "Crown", "wanggwan");
    } else {
      TT.ui.toast("No crown yet! Buy one at the Clothing Shop, then wear it in your Closet.", "warn");
    }
  }

  /* ---------- placed furniture ---------- */
  function itemSvg(key, size) {
    return TT.art.furnitureSVG(key, { width: size, height: size, lampOn: lampOn, tvChannel: tvChannel });
  }

  function itemCenter(el) {
    var box = stageBox();
    var r = el.getBoundingClientRect();
    return {
      x: ((r.left + r.width / 2 - box.left) / box.w) * 100,
      bottom: ((box.h - (r.top - box.top + r.height * 0.93)) / box.h) * 100
    };
  }

  function updateItemArt(el, key) {
    var svg = el.querySelector("svg");
    var size = parseFloat(el.style.width) || itemSize(key);
    if (!svg) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = itemSvg(key, size);
    var fresh = tmp.firstChild;
    if (fresh) svg.parentNode.replaceChild(fresh, svg);
  }

  function renderItems() {
    var d = D();
    var layer = $("#homeItemsLayer");
    if (!layer) return;
    layer.innerHTML = "";
    TT.state.getPlacedItems(d.homeRoom).forEach(function (it) {
      var f = TT.DATA.FURNITURE[it.key];
      if (!f) return;
      var size = itemSize(it.key);
      clampItemPos(it, size);
      var el = document.createElement("div");
      el.className = "home-item item-" + it.key;
      el.dataset.key = it.key;
      el.dataset.id = it.id;
      el.style.width = size + "px";
      el.style.height = size + "px";
      el.style.left = it.x + "%";
      el.style.top = it.y + "%";
      el.style.zIndex = it.key === "rug" ? "1" : String(2 + Math.round(it.y / 4));
      el.innerHTML = itemSvg(it.key, size) + '<span class="drag-label">' + f.ko + "</span>";
      layer.appendChild(el);
      wireItem(el, it, f, size);
    });
  }

  function wireItem(el, it, f, size) {
    dragify(el, {
      move: function (l, t, st, e) {
        el.style.left = (l / st.box.w) * 100 + "%";
        el.style.top = (t / st.box.h) * 100 + "%";
        el.classList.toggle("can-drop", overInventory(e.clientX, e.clientY));
      },
      drop: function (st, e, cancelled) {
        el.classList.remove("can-drop");
        if (!cancelled && overInventory(e.clientX, e.clientY)) {
          TT.state.removePlacedFurniture(it.key);
          el.remove();
          TT.ui.updateBagBadge();
          if (TT.modals && TT.modals.bag && TT.modals.bag.render) TT.modals.bag.render();
          TT.audio.playSFX("pop");
          TT.ui.toast(f.name + " went back into your Bag!", "good");
          return;
        }
        it.x = clamp(parseFloat(el.style.left), 0, 100);
        it.y = clamp(parseFloat(el.style.top), 0, 100);
        el.style.zIndex = it.key === "rug" ? "1" : String(2 + Math.round(it.y / 4));
        TT.state.save();
      },
      tap: function () {
        TT.ui.sayName(f.ko, f.name, f.rom);
        onItemTap(it, f, el, size);
      }
    });
  }

  /* walk over to a sofa/bed; the target pose is set right away (D().pose) and
     shows once the walk ends, since the temporary "walk" pose-mode overrides it */
  function seatCharAt(el, size, fraction, done) {
    var box = stageBox();
    var r = el.getBoundingClientRect();
    var cx = ((r.left + r.width / 2 - box.left) / box.w) * 100;
    var bottom = ((box.h - (r.top - box.top + size * fraction)) / box.h) * 100;
    var x = clamp(cx, 6, 94);
    walkChar(x, clamp(bottom, 0, 70), done);
    return x;
  }

  function onItemTap(it, f, el, size) {
    var act = f.interactive;
    var c;
    if (it.key === "cushion") act = "sofa";
    switch (act) {
      case "bed":
        poseToken++;
        var myTok = poseToken;
        D().pose = "sleep";
        seatCharAt(el, size, 0.78, function () {
          if (poseToken !== myTok) return;
          TT.ui.floaty("sceneHome", '<span style="font-size:26px">💤</span>', (parseFloat(charEl().style.left) || 50) + 6, 38);
        });
        TT.ui.refreshCharacters();
        TT.ui.bubbleSay($("#bubbleHome"), "잘 자요", "Sweet dreams!", "jal jayo");
        TT.state.later(function () {
          if (poseToken === myTok && D().pose === "sleep") standUp();
        }, 7000);
        break;
      case "sofa":
        poseToken++;
        D().pose = "sit";
        seatCharAt(el, size, it.key === "cushion" ? 0.85 : 0.78);
        TT.ui.refreshCharacters();
        TT.audio.playSFX("pop");
        break;
      case "musicbox":
        c = itemCenter(el);
        TT.audio.playSFX("musicbox");
        TT.ui.hearts("sceneHome", c.x);
        ["🎵", "🎶", "🎵"].forEach(function (note, i) {
          TT.state.later(function () {
            TT.ui.floaty("sceneHome", '<span style="font-size:24px">' + note + "</span>", c.x + (i - 1) * 5, c.bottom + 16 + i * 4);
          }, i * 220);
        });
        break;
      case "vanity":
        c = itemCenter(el);
        TT.audio.playSFX("sparkle");
        TT.ui.floaty("sceneHome", '<span style="font-size:26px">✨</span>', c.x, c.bottom + 22);
        TT.ui.hearts("sceneHome", c.x);
        TT.ui.toast("Looking fabulous! Open Closet to change your look!", "good");
        break;
      case "teatable":
        c = itemCenter(el);
        TT.audio.playSFX("pop");
        TT.ui.floaty("sceneHome", '<span style="font-size:26px">🍵</span>', c.x, c.bottom + 18);
        TT.ui.hearts("sceneHome", c.x);
        TT.ui.say("차 마셔요!", "Let's drink tea!", "cha masyeoyo!");
        TT.ui.bubbleSay($("#bubbleHome"), "차 마셔요!", "Let's drink tea!", "cha masyeoyo!");
        break;
      case "tv":
        tvChannel = (tvChannel + 1) % 4;
        updateItemArt(el, it.key);
        TT.audio.playSFX("click");
        break;
      case "lamp":
        lampOn = !lampOn;
        updateItemArt(el, it.key);
        TT.audio.playSFX("click");
        break;
      case "aquarium":
        c = itemCenter(el);
        TT.audio.playSFX("splash");
        TT.ui.hearts("sceneHome", c.x);
        [-4, 3, 8].forEach(function (dx, i) {
          TT.state.later(function () {
            TT.ui.floaty(
              "sceneHome",
              '<svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="#dff3ff" stroke="#4db8ff" stroke-width="2"/></svg>',
              c.x + dx,
              c.bottom + 14 + i * 3
            );
          }, i * 140);
        });
        break;
      case "shelf":
        if (TT.modals && TT.modals.book && TT.modals.book.open) TT.modals.book.open();
        break;
      case "piano":
        openPiano();
        break;
      case "toy":
        c = itemCenter(el);
        TT.audio.playSFX("pop");
        TT.ui.hearts("sceneHome", c.x);
        petsPlay(c);
        break;
      case "clock":
        TT.audio.playSFX("bell");
        TT.ui.bounce(el, "wiggle");
        break;
      case "fridge":
      case "stove":
        c = itemCenter(el);
        TT.audio.playSFX("pop");
        TT.ui.hearts("sceneHome", c.x);
        TT.ui.floaty("sceneHome", '<span style="font-size:26px">' + (act === "fridge" ? "🍓" : "🍳") + "</span>", c.x, c.bottom + 20);
        break;
      default:
        TT.ui.bounce(el);
    }
  }

  /* ---------- pets ---------- */
  var PET_DEFAULTS = [{ x: 64, y: 8 }, { x: 22, y: 6 }, { x: 78, y: 12 }];

  function petSize() {
    return Math.round(84 * clamp(stageBox().w / 900, 0.7, 1));
  }

  function petSvg(key, happy) {
    var s = petSize();
    return TT.art.renderPet(key, { width: s, height: Math.round((s * 110) / 120), happy: !!happy });
  }

  function setPetPos(el, key, x, y, save) {
    var d = D();
    el.style.left = x + "%";
    el.style.bottom = y + "%";
    d.petPositions = d.petPositions || {};
    d.petPositions[key] = { x: x, y: y };
    if (save) TT.state.save();
  }

  function renderPets() {
    var d = D();
    var layer = $("#homePetsLayer");
    if (!layer) return;
    layer.innerHTML = "";
    (d.activePets || []).forEach(function (key, idx) {
      var p = TT.DATA.PETS[key];
      if (!p) return;
      var pos = (d.petPositions || {})[key] || PET_DEFAULTS[idx % PET_DEFAULTS.length];
      var el = document.createElement("div");
      el.className = "home-pet pet-" + key;
      el.dataset.pet = key;
      el.style.left = clamp(pos.x, 0, 92) + "%";
      el.style.bottom = clamp(pos.y, 0, 70) + "%";
      el.innerHTML = petSvg(key, false);
      layer.appendChild(el);
      dragify(el, {
        move: function (l, t, st) {
          el.style.left = (l / st.box.w) * 100 + "%";
          el.style.bottom = ((st.box.h - (t + st.h)) / st.box.h) * 100 + "%";
        },
        drop: function () {
          setPetPos(el, key, parseFloat(el.style.left), parseFloat(el.style.bottom), true);
        },
        tap: function () {
          petTap(key, el, p);
        }
      });
    });
  }

  function petTap(key, el, p) {
    TT.ui.sayName(p.ko, p.name, p.rom);
    TT.state.later(function () {
      TT.ui.say(p.soundKo, p.soundEn, p.soundRom, "female", { priority: "queue" });
    }, 700);
    TT.ui.hearts("sceneHome", parseFloat(el.style.left) + 6);
    TT.ui.bounce(el);
    el.innerHTML = petSvg(key, true);
    TT.state.later(function () {
      if (el.parentNode) el.innerHTML = petSvg(key, false);
    }, 1500);
  }

  function petsPlay(c) {
    var layer = $("#homePetsLayer");
    if (!layer) return;
    var els = Array.prototype.slice.call(layer.children);
    var half = petSize() / 2 / stageBox().w * 100;
    els.forEach(function (el, i) {
      var key = el.dataset.pet;
      setPetPos(el, key, clamp(c.x - half + (i - (els.length - 1) / 2) * 9, 0, 90), clamp(c.bottom, 0, 60), true);
      TT.state.later(function () {
        TT.ui.bounce(el, "wiggle");
        el.innerHTML = petSvg(key, true);
      }, 500 + i * 120);
      TT.state.later(function () {
        if (el.parentNode) el.innerHTML = petSvg(key, false);
      }, 2200);
    });
  }

  function startWander() {
    var tok = ++wanderToken;
    function step() {
      if (tok !== wanderToken) return;
      var layer = $("#homePetsLayer");
      var els = layer ? Array.prototype.slice.call(layer.children) : [];
      if (els.length) {
        var el = els[Math.floor(Math.random() * els.length)];
        if (!el.classList.contains("dragging")) {
          var targetX = 6 + Math.random() * 78;
          var curX = parseFloat(el.style.left);
          if (!isNaN(curX)) el.classList.toggle("char-facing-left", targetX < curX);
          setPetPos(el, el.dataset.pet, targetX, 3 + Math.random() * 18, false);
        }
      }
      TT.state.later(step, 5000 + Math.random() * 3500);
    }
    TT.state.later(step, 4200);
  }

  /* ---------- piano ---------- */
  function playKey(btn, soundArg) {
    TT.audio.playSFX("note", soundArg);
    btn.classList.add("pressed");
    TT.state.later(function () {
      btn.classList.remove("pressed");
    }, 160);
  }

  function renderPiano() {
    var host = $("#pianoKeys");
    if (!host) return;
    host.innerHTML = "";
    function addKey(label, sub, black, soundArg) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "piano-key" + (black ? " black" : "");
      b.innerHTML = black ? "" : "<span>" + label + "<br><small>" + sub + "</small></span>";
      b.setAttribute("aria-label", black ? "black key" : label + " " + sub);
      b.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        playKey(b, soundArg);
      });
      b.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          playKey(b, soundArg);
        }
      });
      host.appendChild(b);
    }
    for (var i = 0; i < 8; i++) {
      addKey(SOLFEGE[i], NOTE_NAMES[i], false, i);
      if (BLACK_AFTER[i]) addKey("", "", true, BLACK_AFTER[i]);
    }
  }

  function openPiano() {
    var m = $("#pianoModal");
    if (m) m.classList.add("show");
  }
  function closePiano() {
    var m = $("#pianoModal");
    if (m) m.classList.remove("show");
  }

  /* ---------- action dock: eat together + poses ---------- */
  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    dock.innerHTML = "";

    var eat = document.createElement("div");
    eat.className = "panel";
    eat.innerHTML = '<h3 class="panel-title">🍽️ Eat Together · 같이 먹어요</h3>';
    var eatRow = document.createElement("div");
    eatRow.className = "btn-row scroll";
    TT.DATA.FOODS.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "food-btn";
      b.dataset.food = f.key;
      b.innerHTML = TT.art.foodSVG(f.key, 34) + "<span>" + f.name + " · " + f.ko + "</span>";
      b.addEventListener("click", function () {
        eatFood(f);
      });
      eatRow.appendChild(b);
    });
    eat.appendChild(eatRow);
    dock.appendChild(eat);

    var pose = document.createElement("div");
    pose.className = "panel";
    pose.innerHTML = '<h3 class="panel-title">💃 Make a Pose · 포즈</h3>';
    var poseRow = document.createElement("div");
    poseRow.className = "btn-row";
    TT.DATA.POSES.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pose-btn";
      b.dataset.pose = p.key;
      b.textContent = p.name + " · " + p.ko;
      b.addEventListener("click", function () {
        doPose(p);
      });
      poseRow.appendChild(b);
    });
    pose.appendChild(poseRow);
    dock.appendChild(pose);
  }

  function doPose(p) {
    stopWalk();
    poseToken++;
    var tok = poseToken;
    TT.ui.sayName(p.voiceKo, p.name, p.rom);
    setPose(p.key);
    TT.ui.bounce(charEl());
    if (p.key !== "sit" && p.key !== "sleep") {
      TT.state.later(function () {
        if (poseToken === tok && D().pose === p.key) standUp();
      }, 3400);
    }
  }

  function eatFood(f) {
    var d = D();
    var plate = $("#homePlate");
    var ch = charEl();
    if (plate) {
      plate.classList.remove("eaten");
      plate.innerHTML = TT.art.foodSVG(f.key, 56);
      plate.style.left = (parseFloat(ch.style.left) || 50) + "%";
      plate.hidden = false;
    }
    TT.audio.playSFX("eat");
    TT.ui.sayName(f.ko, f.name, f.rom);
    TT.ui.bounce(ch);
    ch.classList.add("eating-chomp");
    /* happy chewing face for a moment, then back to the saved expression */
    if (eatSavedExpr === null) eatSavedExpr = d.expression;
    var eTok = ++eatToken;
    d.expression = "eating";
    TT.ui.refreshCharacters();
    TT.state.later(function () {
      if (eTok === eatToken) restoreExpression();
    }, 1500);
    var layer = $("#homePetsLayer");
    if (layer) {
      Array.prototype.forEach.call(layer.children, function (el) {
        TT.ui.bounce(el);
      });
    }
    var loved = (d.activePets || []).filter(function (k) {
      return TT.DATA.PETS[k] && TT.DATA.PETS[k].favoriteFood === f.key;
    })[0];
    if (loved) {
      TT.ui.hearts("sceneHome", parseFloat(ch.style.left) || 50);
      TT.ui.toast(TT.DATA.PETS[loved].name + " loves " + f.name + "! 💖", "good");
    }
    TT.state.later(function () {
      if (plate) {
        plate.classList.add("eaten");
        plate.hidden = true;
        plate.innerHTML = "";
      }
      ch.classList.remove("eating-chomp");
    }, 1500);
  }

  function restoreExpression() {
    eatToken++;
    if (eatSavedExpr === null) return;
    var d = D();
    if (d.expression === "eating") d.expression = eatSavedExpr;
    eatSavedExpr = null;
    TT.ui.refreshCharacters();
  }

  /* ---------- scene refresh (also used by the Bag) ---------- */
  function refresh() {
    renderTabs();
    renderTimeBtn();
    renderBackdrop();
    renderItems();
  }

  function dropFromBag(key, clientX, clientY) {
    var d = D();
    var f = TT.DATA.FURNITURE[key];
    if (!f) return false;
    var box = stageBox();
    var size = itemSize(key);
    var x = ((clientX - box.left - size / 2) / box.w) * 100;
    var y = ((clientY - box.top - size * 0.6) / box.h) * 100;
    var it = { x: x, y: y };
    clampItemPos(it, size);
    TT.state.placeFurniture(key, d.homeRoom, it.x, it.y);
    renderItems();
    TT.ui.updateBagBadge();
    TT.audio.playSFX("pop");
    TT.ui.sayName(f.ko, f.name, f.rom);
    return true;
  }

  /* ---------- scene lifecycle ---------- */
  function init() {
    if (inited) return;
    inited = true;

    var timeBtn = $("#homeTimeBtn");
    if (timeBtn) timeBtn.addEventListener("click", cycleTime);

    var closet = $("#closetBtnHome");
    if (closet) {
      closet.addEventListener("click", function () {
        TT.router.goPlace("closet");
      });
    }

    var bag = $("#bagBtn");
    if (bag) {
      bag.addEventListener("click", function () {
        if (TT.modals && TT.modals.bag) TT.modals.bag.toggle();
      });
    }

    var closeBtn = $("#pianoCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", closePiano);
    var modal = $("#pianoModal");
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) closePiano();
      });
    }
    renderPiano();
    wireChar();

    var homeScene = $("#sceneHome");
    if (homeScene) homeScene.addEventListener("click", onFloorTap);

    TT.state.on("furniture", function () {
      if ($("#sceneHome").classList.contains("on")) renderItems();
    });

    window.addEventListener("resize", function () {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if ($("#sceneHome").classList.contains("on")) {
          renderItems();
          renderPets();
        }
      }, 180);
    });
  }

  function onEnter() {
    stopWalk();
    restoreExpression();
    D().pose = "stand";
    poseToken++;
    closePiano();
    var plate = $("#homePlate");
    if (plate) {
      plate.hidden = true;
      plate.innerHTML = "";
    }
    refresh();
    renderPets();
    restoreChar();
    renderDock();
    TT.ui.refreshCharacters();
    TT.ui.updateBagBadge();
    startWander();
  }

  function onLeave() {
    wanderToken++;
    poseToken++;
    closePiano();
    if (TT.modals && TT.modals.bag && TT.modals.bag.close) TT.modals.bag.close();
    var plate = $("#homePlate");
    if (plate) {
      plate.hidden = true;
      plate.innerHTML = "";
    }
    var ch = charEl();
    if (ch) ch.classList.remove("eating-chomp");
    stopWalk();
    restoreExpression();
    TT.ui.hideBubbles();
  }

  TT.scenes.home = {
    init: init,
    onEnter: onEnter,
    onLeave: onLeave,
    refresh: refresh,
    renderItems: renderItems,
    renderBackdrop: renderBackdrop,
    dropFromBag: dropFromBag
  };
})();
