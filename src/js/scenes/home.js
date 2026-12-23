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
    { id: "day", label: "☀️ Day", icon: "☀️", ko: "낮", en: "Day", rom: "nat" },
    { id: "sunset", label: "🌇 Sunset", icon: "🌇", ko: "저녁", en: "Sunset", rom: "jeonyeok" },
    { id: "night", label: "🌙 Night", icon: "🌙", ko: "밤", en: "Night", rom: "bam" }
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

  /* The stage is drawn on a fixed 900px canvas and scaled as a whole, so
     things inside it keep their size. Only the unscaled phone layout needs
     the scenery to shrink. */
  /* screen pixels per stage pixel */
  function scaleK() {
    return document.body.classList.contains("phone") ? 1 : TT.stageScale || 1;
  }
  function sizeScale() {
    return document.body.classList.contains("phone") ? clamp(stageBox().w / 900, 0.62, 1) : 1;
  }
  function itemSize(key) {
    var f = TT.DATA.FURNITURE[key];
    var base = f ? Math.max(f.w, f.h) : 90;
    return Math.round(base * 0.95 * sizeScale());
  }

  /* the floor is the bottom ~30% of the room: feet on it are 2%..26% up */
  var FLOOR_MIN = 2;
  var FLOOR_MAX = 26;
  /* furniture she can sit or lie on, with where her seat sits inside it */
  var SEATS = { bed: 0.78, sofa: 0.78, cushion: 0.85, armchair: 0.8, beanbag: 0.85, rockingchair: 0.74, bench: 0.8 };

  function clampItemPos(it, size) {
    var box = stageBox();
    var k = scaleK();
    var maxX = Math.max(0, 100 - ((size * k) / box.w) * 100);
    var maxY = Math.max(0, 100 - ((size * k) / box.h) * 100);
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
    var wx = TT.weather && TT.weather.TYPES.filter(function (w) {
      return w.id === TT.weather.current();
    })[0];
    btn.textContent = t.label + (wx && wx.id !== "sunny" ? " + " + wx.icon : "") + " ▾";
    btn.setAttribute("aria-label", "Change the sky: time of day and weather");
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
    /* on a narrow phone the tab row scrolls: keep the current room in view */
    var cur = host.querySelector(".on");
    if (cur && host.scrollWidth > host.clientWidth) host.scrollLeft = Math.max(0, cur.offsetLeft - host.clientWidth / 2 + cur.offsetWidth / 2);
  }

  function setRoom(id, speak) {
    var d = D();
    var r = TT.DATA.ROOMS.filter(function (x) {
      return x.id === id;
    })[0];
    if (!r) return;
    /* she can't take the bed or sofa with her into the next room */
    if (id !== d.homeRoom && (d.pose === "sit" || d.pose === "sleep")) {
      stopWalk();
      poseToken++;
      standUp();
      landOnFloor(false);
    }
    d.homeRoom = id;
    TT.state.save();
    renderTabs();
    renderBackdrop();
    renderItems();
    if (speak) TT.ui.sayName(r.ko, r.name, r.rom);
  }

  /* the Sky window: time of day and weather live together */
  function openSky() {
    TT.modals.picker.open({
      title: "🌈 Sky · 하늘",
      min: 112,
      keepOpen: true,
      build: function () {
        var d = D();
        return [
          {
            title: 'Time of day <i>시간</i>',
            items: TIMES.map(function (t) {
              return {
                html: '<span style="font-size:34px;line-height:48px">' + t.icon + "</span>",
                ko: t.ko,
                en: t.en,
                on: d.timeOfDay === t.id,
                onPick: function () {
                  d.timeOfDay = t.id;
                  TT.state.save();
                  renderTimeBtn();
                  renderBackdrop();
                  TT.audio.playSFX("click");
                  TT.ui.sayName(t.ko, t.en, t.rom);
                }
              };
            })
          },
          {
            title: 'Weather <i>날씨</i>',
            items: TT.weather.TYPES.map(function (w) {
              return {
                html: '<span style="font-size:34px;line-height:48px">' + w.icon + "</span>",
                ko: w.ko,
                en: w.en,
                on: TT.weather.current() === w.id,
                onPick: function () {
                  TT.weather.set(w.id, true);
                }
              };
            })
          }
        ];
      }
    });
  }
  /* ---------- character ---------- */
  function charEl() {
    return $("#homeChar");
  }

  /* keep all of her inside the walls (left is where her middle goes) */
  function insideX(x) {
    var el = charEl();
    var scene = $("#sceneHome");
    var half = el && scene && scene.clientWidth ? (el.offsetWidth / 2 / scene.clientWidth) * 100 : 6;
    half = Math.max(6, half);
    return clamp(x, half, 100 - half);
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
        "button, a, input, .home-item, .home-pet, .home-person, #homeChar, #homePlate, #panelInventory, #pianoModal, .bubble, .modal, [role='tab'], [role='button'], .stage-btn, .pill-row"
      )
    ) return;
    var r = scene.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var x = insideX(((e.clientX - r.left) / r.width) * 100);
    var bottom = clamp((1 - (e.clientY - r.top) / r.height) * 100, FLOOR_MIN, FLOOR_MAX);
    poseToken++;
    var p = D().pose;
    if (p !== "stand") setPose("stand");
    walkChar(Math.round(x * 10) / 10, Math.round(bottom * 10) / 10);
  }

  /* ---------- seats + gravity ---------- */
  function placedItemFor(el) {
    var list = TT.state.getPlacedItems(D().homeRoom) || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(el.dataset.id)) return list[i];
    }
    return null;
  }

  /* is her feet-point over a sofa / bed / cushion? */
  function seatUnderChar() {
    var ch = charEl();
    var layer = $("#homeItemsLayer");
    if (!ch || !layer) return null;
    var cr = ch.getBoundingClientRect();
    var fx = cr.left + cr.width / 2;
    var fy = cr.bottom - cr.height * 0.06;
    var best = null;
    Array.prototype.forEach.call(layer.children, function (el) {
      var key = el.dataset.key;
      if (!SEATS[key] || el.classList.contains("dragging")) return;
      var r = el.getBoundingClientRect();
      var inX = fx >= r.left + r.width * 0.04 && fx <= r.right - r.width * 0.04;
      var inY = fy >= r.top + r.height * 0.2 && fy <= r.bottom + r.height * 0.18;
      if (inX && inY) {
        var dist = Math.abs(fx - (r.left + r.width / 2));
        if (!best || dist < best.dist) best = { el: el, dist: dist };
      }
    });
    if (!best) return null;
    var it = placedItemFor(best.el);
    var f = TT.DATA.FURNITURE[best.el.dataset.key];
    if (!it || !f) return null;
    return { el: best.el, it: it, f: f, size: parseFloat(best.el.style.width) || itemSize(best.el.dataset.key) };
  }

  function markSeat(target) {
    var layer = $("#homeItemsLayer");
    if (!layer) return;
    Array.prototype.forEach.call(layer.children, function (el) {
      el.classList.toggle("seat-ok", !!target && el === target.el);
    });
  }

  /* ---------- tucked into bed ---------- */
  /* On a real bed she is drawn into the bed itself: head on its pillow, under
     its quilt. (A nap on the floor brings its own pillow and blanket.) */
  function sleeperSVG() {
    var d = D();
    return TT.art
      .renderCharacter({
        outfit: d.outfit,
        hair: d.hair,
        hairColor: d.hairColor,
        skinTone: d.skinTone,
        face: d.face,
        accessories: { head: null, face: d.accessories && d.accessories.face, back: null },
        expression: "sleepy",
        part: "head",
        pose: "stand",
        width: 200,
        height: 260
      })
      .replace('class="char-svg pose-stand"', 'class="bed-head"');
  }

  function syncBed() {
    var ch = charEl();
    var layer = $("#homeItemsLayer");
    var scene = $("#sceneHome");
    if (!ch || !layer || !scene || !scene.classList.contains("on")) return;
    var bed = null;
    if (D().pose === "sleep" && !ch.getAttribute("data-pose-mode")) {
      var seat = seatUnderChar();
      if (seat && seat.f.interactive === "bed") bed = seat.el;
    }
    var tucked = bed ? plushOnBed(bed) : [];
    Array.prototype.forEach.call(layer.children, function (el) {
      /* a stuffed animal she put on the bed snuggles in with her */
      if (TT.DATA.PLUSH_KEYS.indexOf(el.dataset.key) >= 0) el.classList.toggle("tucked-in", tucked.indexOf(el.dataset.key) >= 0);
      if (el.dataset.key !== "bed") return;
      if (el !== bed && !el.classList.contains("occupied")) return;
      el.classList.toggle("occupied", el === bed);
      updateItemArt(el, "bed", el === bed ? sleeperSVG() : null, el === bed ? tucked : null);
    });
    ch.classList.toggle("in-bed", !!bed);
  }

  /* the (up to three) stuffed animals that were put on this bed: dragged so
     their middle rests on it. Nothing goes to bed unless it was put there. */
  function plushOnBed(bedEl) {
    var layer = $("#homeItemsLayer");
    var br = bedEl.getBoundingClientRect();
    var out = [];
    Array.prototype.forEach.call(layer.children, function (el) {
      if (TT.DATA.PLUSH_KEYS.indexOf(el.dataset.key) < 0 || el.classList.contains("dragging")) return;
      var r = el.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      if (cx >= br.left && cx <= br.right && cy >= br.top && cy <= br.bottom && out.length < 3) out.push(el.dataset.key);
    });
    return out;
  }

  /* she gets up and steps down in front of the bed */
  function wakeUp() {
    if (D().pose !== "sleep") return;
    poseToken++;
    standUp();
    var el = charEl();
    var x = parseFloat(el.style.left) || 50;
    var b = parseFloat(el.style.bottom) || FLOOR_MIN;
    walkChar(x, clamp(b - 12, FLOOR_MIN, FLOOR_MAX));
  }

  /* put her feet back on the floor: she drops straight down and lands */
  function landOnFloor(animate) {
    var el = charEl();
    if (!el) return;
    var cx = insideX(parseFloat(el.style.left) || 50);
    var b = parseFloat(el.style.bottom);
    if (isNaN(b)) b = 5;
    var land = clamp(b, FLOOR_MIN, FLOOR_MAX);
    if (animate && Math.abs(land - b) > 0.4) {
      walkToken++;
      el.style.transition = "bottom 0.5s cubic-bezier(0.3, 1.6, 0.5, 1), left 0.3s ease";
      el.style.left = cx + "%";
      el.style.bottom = land + "%";
      TT.audio.playSFX("pop");
      var tok = walkToken;
      TT.state.later(function () {
        if (tok === walkToken) el.style.transition = "";
      }, 560);
    } else {
      el.style.left = cx + "%";
      el.style.bottom = land + "%";
    }
    placeChar(cx, land);
  }

  /* after furniture moves (or the room changes): if her seat is gone she
     stands up and drops to the floor */
  function groundChar(animate) {
    var el = charEl();
    if (!el) return;
    var p = D().pose;
    if ((p === "sit" || p === "sleep") && seatUnderChar()) return;
    if (p === "sit" || p === "sleep") setPose("stand");
    landOnFloor(animate);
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
        markSeat(seatUnderChar());
      },
      dragStart: function () {
        stopWalk();
        el.style.transition = "none";
        poseToken++;
        var p = D().pose;
        if (p === "sit" || p === "sleep") standUp();
      },
      drop: function (st) {
        var seat = seatUnderChar();
        markSeat(null);
        if (seat) {
          /* let go over a sofa or bed: she sits / lies down on it */
          onItemTap(seat.it, seat.f, seat.el, seat.size);
          return;
        }
        /* anywhere else: she can't float - she falls to the floor */
        landOnFloor(true);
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
  function itemSvg(key, size, sleeper, plushies) {
    return TT.art.furnitureSVG(key, { width: size, height: size, lampOn: lampOn, tvChannel: tvChannel, sleeper: sleeper, plushies: plushies || null });
  }

  function itemCenter(el) {
    var box = stageBox();
    var r = el.getBoundingClientRect();
    return {
      x: ((r.left + r.width / 2 - box.left) / box.w) * 100,
      bottom: ((box.h - (r.top - box.top + r.height * 0.93)) / box.h) * 100
    };
  }

  function updateItemArt(el, key, sleeper, plushies) {
    var svg = el.querySelector("svg");
    var size = parseFloat(el.style.width) || itemSize(key);
    if (!svg) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = itemSvg(key, size, sleeper, plushies);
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
    syncBed();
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
          groundChar(true);
          return;
        }
        it.x = clamp(parseFloat(el.style.left), 0, 100);
        it.y = clamp(parseFloat(el.style.top), 0, 100);
        el.style.zIndex = it.key === "rug" ? "1" : String(2 + Math.round(it.y / 4));
        TT.state.save();
        /* if she was sitting on this and it moved away, she falls to the floor */
        groundChar(true);
        /* a stuffed animal dropped on (or lifted off) the bed she sleeps in */
        syncBed();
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
    var bottom = ((box.h - (r.top - box.top + size * scaleK() * fraction)) / box.h) * 100;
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
        /* tapping the bed she is asleep in wakes her up */
        if (el.classList.contains("occupied")) {
          wakeUp();
          TT.ui.bubbleSay($("#bubbleHome"), "좋은 아침", "Good morning!", "joeun achim");
          break;
        }
        poseToken++;
        var myTok = poseToken;
        D().pose = "sleep";
        /* speak once she is in bed, so the bubble sits above her and not on her */
        seatCharAt(el, size, 0.78, function () {
          if (poseToken === myTok) TT.ui.bubbleSay($("#bubbleHome"), "잘 자요", "Sweet dreams!", "jal jayo");
        });
        /* she stays tucked in until a tap sends her somewhere else */
        TT.ui.refreshCharacters();
        break;
      case "sofa":
        poseToken++;
        D().pose = "sit";
        seatCharAt(el, size, SEATS[it.key] || 0.78);
        TT.ui.refreshCharacters();
        TT.audio.playSFX("pop");
        break;
      case "wardrobe":
        TT.audio.playSFX("pop");
        TT.ui.sayName("옷장", "Wardrobe — time to get dressed!", "otjang");
        TT.router.goPlace("closet");
        break;
      case "easel":
        c = itemCenter(el);
        TT.audio.playSFX("sparkle");
        TT.ui.floaty("sceneHome", '<span style="font-size:28px">' + ["🎨", "🖌️", "🌈"][Math.floor(Math.random() * 3)] + "</span>", c.x, c.bottom + 24);
        TT.ui.hearts("sceneHome", c.x);
        TT.ui.bubbleSay($("#bubbleHome"), "그림을 그려요", "Let's paint a picture!", "geurimeul geuryeoyo");
        break;
      case "globe":
        c = itemCenter(el);
        TT.audio.playSFX("click");
        TT.ui.bounce(el, "wiggle");
        var land = [["한국", "Korea", "hanguk"], ["일본", "Japan", "ilbon"], ["미국", "America", "miguk"], ["프랑스", "France", "peurangseu"], ["브라질", "Brazil", "beurajil"], ["호주", "Australia", "hoju"]][Math.floor(Math.random() * 6)];
        TT.ui.bubbleSay($("#bubbleHome"), land[0], land[1], land[2]);
        break;
      case "chest":
        c = itemCenter(el);
        TT.audio.playSFX("sparkle");
        TT.ui.bounce(el, "wiggle");
        ["💎", "👑", "🪙"].forEach(function (g, i) {
          TT.state.later(function () {
            TT.ui.floaty("sceneHome", '<span style="font-size:26px">' + g + "</span>", c.x + (i - 1) * 5, c.bottom + 26 + i * 4);
          }, i * 160);
        });
        TT.ui.bubbleSay($("#bubbleHome"), "보물이다!", "Treasure!", "bomuri-da!");
        break;
      case "plush":
        c = itemCenter(el);
        TT.audio.playSFX("pop");
        TT.ui.hearts("sceneHome", c.x);
        TT.ui.bounce(el, "wiggle");
        TT.ui.bubbleSay($("#bubbleHome"), "포근해요", "So soft and cuddly!", "pogeunhaeyo");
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
        feedFish(el, size);
        break;
      case "rock":
        c = itemCenter(el);
        TT.audio.playSFX("pop");
        rockItem(el, "rocking");
        TT.ui.hearts("sceneHome", c.x);
        TT.ui.bubbleSay($("#bubbleHome"), "이랴! 달려라!", "Giddy-up, horsey!", "irya! dallyeora!");
        break;
      case "train":
        c = itemCenter(el);
        TT.audio.playSFX("horn");
        rockItem(el, "chugging");
        ["💨", "💨"].forEach(function (g, i) {
          TT.state.later(function () {
            TT.ui.floaty("sceneHome", '<span style="font-size:22px">' + g + "</span>", c.x - 3 - i * 3, c.bottom + 18);
          }, i * 260);
        });
        TT.ui.bubbleSay($("#bubbleHome"), "칙칙폭폭!", "Choo-choo!", "chikchik pokpok!");
        break;
      case "birdhouse":
        c = itemCenter(el);
        TT.audio.playSFX("note", 3);
        TT.ui.bounce(el, "wiggle");
        TT.ui.floaty("sceneHome", '<span style="font-size:26px">🐦</span>', c.x + 2, c.bottom + 30);
        TT.ui.bubbleSay($("#bubbleHome"), "짹짹! 새가 왔어요", "Tweet tweet! A little bird!", "jjaekjjaek! saega wasseoyo");
        break;
      case "cuckoo":
        c = itemCenter(el);
        TT.audio.playSFX("bell");
        rockItem(el, "cuckooing");
        TT.ui.bubbleSay($("#bubbleHome"), "뻐꾹! 뻐꾹!", "Cuckoo! Cuckoo!", "ppeokkuk! ppeokkuk!");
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

  /* a quick wobble that the CSS draws from a class (rocking horse, train...) */
  function rockItem(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    TT.state.later(function () {
      el.classList.remove(cls);
    }, 1700);
  }

  /* ---------- feeding the fish ---------- */
  function feedFish(el, size) {
    var d = D();
    var c = itemCenter(el);
    TT.audio.playSFX("splash");
    /* the tank redraws with flakes on the water and the fish swimming up */
    var svg = el.querySelector("svg");
    if (svg) {
      var tmp = document.createElement("div");
      tmp.innerHTML = TT.art.furnitureSVG("aquarium", { width: size, height: size, fed: true });
      if (tmp.firstChild) svg.parentNode.replaceChild(tmp.firstChild, svg);
    }
    el.classList.add("fish-fed");
    [-4, 0, 4].forEach(function (dx, i) {
      TT.state.later(function () {
        TT.ui.floaty(
          "sceneHome",
          '<svg width="18" height="12" viewBox="0 0 18 12"><circle cx="4" cy="6" r="3" fill="#ff9a3c" stroke="#a8541c" stroke-width="1.2"/><circle cx="12" cy="4" r="2.6" fill="#ffd23f" stroke="#a8541c" stroke-width="1.2"/><circle cx="14" cy="9" r="2" fill="#e8454f"/></svg>',
          c.x + dx,
          c.bottom + 22 - i * 2
        );
      }, i * 120);
    });
    TT.state.later(function () {
      TT.ui.hearts("sceneHome", c.x);
      TT.audio.playSFX("bite");
    }, 650);
    TT.state.later(function () {
      el.classList.remove("fish-fed");
      var s2 = el.querySelector("svg");
      if (!s2) return;
      var t2 = document.createElement("div");
      t2.innerHTML = TT.art.furnitureSVG("aquarium", { width: size, height: size });
      if (t2.firstChild) s2.parentNode.replaceChild(t2.firstChild, s2);
    }, 3200);
    d.fishFed = (d.fishFed || 0) + 1;
    TT.state.save();
    TT.ui.bubbleSay($("#bubbleHome"), "물고기야, 밥 먹어!", "Fishies, dinner time!", "mulgogiya, bap meogeo!");
  }

  /* ---------- pets ---------- */
  var PET_DEFAULTS = [{ x: 64, y: 8 }, { x: 22, y: 6 }, { x: 78, y: 12 }];

  function petSize() {
    return Math.round(84 * (document.body.classList.contains("phone") ? clamp(stageBox().w / 900, 0.7, 1) : 1));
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
          /* pets can't float either: they land on the floor */
          var b = clamp(parseFloat(el.style.bottom), FLOOR_MIN, FLOOR_MAX - 2);
          el.style.transition = "bottom 0.45s cubic-bezier(0.3, 1.6, 0.5, 1)";
          setPetPos(el, key, clamp(parseFloat(el.style.left), 0, 92), b, true);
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
    var half = (petSize() / 2 / (document.body.classList.contains("phone") ? stageBox().w : 900)) * 100;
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

  /* ---------- people who live in the house ---------- */
  var PEOPLE_SPOTS = [{ x: 30, y: 8 }, { x: 70, y: 7 }, { x: 84, y: 5 }, { x: 12, y: 18 }, { x: 56, y: 17 }];

  var peopleEating = false;
  var MAX_FOLLOWERS = 3;

  function personSvg(hm, hh, still) {
    var p = TT.DATA.PEOPLE[hm.key];
    return TT.art.renderNPC({
      gender: p.gender,
      skin: p.skin,
      hairC: hm.hairC,
      hair: hm.hair,
      outfit: hm.outfit,
      glasses: p.glasses, beard: p.beard,
      pose: still ? "stand" : hm.pose || "stand",
      expression: peopleEating && !still ? "eating" : "happy",
      height: Math.round((hh || p.h) * sizeScale())
    });
  }

  /* the sofa / bed under a person's feet, if any */
  function seatUnder(el) {
    var layer = $("#homeItemsLayer");
    if (!layer) return null;
    var cr = el.getBoundingClientRect();
    var fx = cr.left + cr.width / 2;
    var fy = cr.bottom - cr.height * 0.06;
    var hit = null;
    Array.prototype.forEach.call(layer.children, function (it) {
      if (!SEATS[it.dataset.key]) return;
      var r = it.getBoundingClientRect();
      if (fx >= r.left && fx <= r.right && fy >= r.top + r.height * 0.15 && fy <= r.bottom + r.height * 0.2) hit = it;
    });
    return hit;
  }

  function followerCount() {
    return (D().housemates || []).filter(function (h) {
      return h.follow;
    }).length;
  }

  function findHousemate(key) {
    var list = D().housemates || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }

  function renderPeople() {
    var d = D();
    var layer = $("#homePeopleLayer");
    if (!layer) return;
    layer.innerHTML = "";
    (d.housemates || []).forEach(function (hm, idx) {
      var p = TT.DATA.PEOPLE[hm.key];
      if (!p) return;
      var spot = PEOPLE_SPOTS[idx % PEOPLE_SPOTS.length];
      var x = typeof hm.x === "number" ? hm.x : spot.x;
      var y = typeof hm.y === "number" ? hm.y : spot.y;
      var el = document.createElement("div");
      var seated = hm.pose === "sit" || hm.pose === "sleep";
      el.className = "home-person person-" + hm.key + (peopleEating ? " eating-chomp" : "");
      el.dataset.person = hm.key;
      el.style.left = clamp(x, 0, 90) + "%";
      el.style.bottom = (seated ? clamp(y, FLOOR_MIN, 70) : clamp(y, FLOOR_MIN, FLOOR_MAX)) + "%";
      el.innerHTML = personSvg(hm) + '<span class="drag-label">' + p.ko + (hm.follow ? " 🚶" : "") + "</span>";
      layer.appendChild(el);
      dragify(el, {
        move: function (l, t, st) {
          el.style.left = (l / st.box.w) * 100 + "%";
          el.style.bottom = ((st.box.h - (t + st.h)) / st.box.h) * 100 + "%";
        },
        drop: function () {
          /* let go over a sofa or bed: they sit or lie down on it; anywhere
             else they stand on the floor */
          var seat = seatUnder(el);
          hm.x = clamp(parseFloat(el.style.left), 0, 90);
          if (seat) {
            var f = TT.DATA.FURNITURE[seat.dataset.key];
            hm.pose = f && f.interactive === "bed" ? "sleep" : "sit";
            hm.y = clamp(parseFloat(el.style.bottom), FLOOR_MIN, 70);
            TT.audio.playSFX("pop");
            TT.ui.sayName(p.ko, p.name, p.rom);
          } else {
            if (hm.pose === "sit" || hm.pose === "sleep") hm.pose = "stand";
            hm.y = clamp(parseFloat(el.style.bottom), FLOOR_MIN, FLOOR_MAX);
          }
          TT.state.save();
          renderPeople();
        },
        tap: function () {
          TT.ui.sayName(p.ko, p.name, p.rom);
          TT.ui.bounce(el);
          TT.ui.hearts("sceneHome", parseFloat(el.style.left) + 4);
          openDressUp(hm.key);
        }
      });
    });
  }

  function togglePerson(key) {
    var d = D();
    var p = TT.DATA.PEOPLE[key];
    var here = findHousemate(key);
    if (here) {
      d.housemates = d.housemates.filter(function (h) {
        return h.key !== key;
      });
      TT.ui.toast(p.name + " waves goodbye! 👋", "good");
    } else {
      if (d.housemates.length >= TT.DATA.MAX_HOUSEMATES) {
        TT.ui.toast("The house is full! Send someone off first (up to " + TT.DATA.MAX_HOUSEMATES + " people).", "warn");
        return;
      }
      d.housemates.push({ key: key, outfit: p.outfit, hair: p.hair, hairC: p.hairC, x: null, y: null, pose: "stand", follow: false });
      TT.ui.sayName(p.ko, p.name, p.rom);
      TT.ui.toast(p.name + " moved in! Tap them to dress them up.", "good");
      TT.ui.bubbleSay($("#bubbleHome"), "안녕하세요!", "Hello, everyone!", "annyeonghaseyo!");
    }
    TT.audio.playSFX("pop");
    TT.state.save();
    renderPeople();
  }

  function openFamilyPicker() {
    TT.modals.picker.open({
      title: "👨‍👩‍👧 Who's Home? · 가족",
      min: 112,
      keepOpen: true,
      build: function () {
        return [
          {
            title: "Tap to invite or send off <i>(up to " + TT.DATA.MAX_HOUSEMATES + ")</i>",
            items: TT.DATA.PEOPLE_ORDER.map(function (k) {
              var p = TT.DATA.PEOPLE[k];
              var hm = findHousemate(k);
              return {
                html: personSvg(hm || { key: k, outfit: p.outfit, hair: p.hair, hairC: p.hairC }, 66, true),
                ko: p.ko,
                en: p.name,
                on: !!hm,
                note: hm ? (hm.follow ? "Comes along 🚶" : "At home ✓") : "",
                onPick: function () {
                  togglePerson(k);
                }
              };
            })
          }
        ];
      }
    });
  }

  function openDressUp(key) {
    var p = TT.DATA.PEOPLE[key];
    if (!p || !findHousemate(key)) return;
    TT.modals.picker.open({
      title: "✨ Dress Up · 옷 입히기",
      min: 104,
      keepOpen: true,
      build: function () {
        var hm = findHousemate(key);
        if (!hm) return [];
        function set(field, val) {
          hm[field] = val;
          TT.state.save();
          renderPeople();
          TT.audio.playSFX("sparkle");
        }
        return [
          {
            title: '<div style="text-align:center;padding:2px 0">' + personSvg(hm, 120) + "<br><b>" + p.ko + "</b> · " + p.name + "</div>",
            items: [
              {
                html: '<span style="font-size:34px;line-height:48px">' + (hm.follow ? "🏠" : "🚶") + "</span>",
                ko: hm.follow ? "집에 있어요" : "같이 가요",
                en: hm.follow ? "Stay home" : "Come with me!",
                on: !!hm.follow,
                note: hm.follow ? "Comes everywhere ✓" : "",
                onPick: function () {
                  if (!hm.follow && followerCount() >= MAX_FOLLOWERS) {
                    TT.ui.toast("Up to " + MAX_FOLLOWERS + " people can come along. Ask someone to stay home first!", "warn");
                    return;
                  }
                  hm.follow = !hm.follow;
                  TT.state.save();
                  renderPeople();
                  TT.audio.playSFX("pop");
                  if (hm.follow) {
                    TT.ui.bubbleSay($("#bubbleHome"), p.ko + ", 같이 가요!", p.name + ", come with me!", p.rom + ", gachi gayo!");
                    TT.ui.toast(p.name + " will come with you everywhere! 🚶", "good");
                  } else {
                    TT.ui.toast(p.name + " will stay at home.", "good");
                  }
                }
              }
            ]
          },
          {
            title: 'Pose <i>포즈</i>',
            items: [{ key: "stand", name: "Stand", ko: "서기", rom: "seogi" }].concat(TT.DATA.POSES).map(function (ps) {
              return {
                html: '<span style="font-size:30px;line-height:44px">' + (POSE_ICON[ps.key] || "🧍") + "</span>",
                ko: ps.ko,
                en: ps.name,
                on: (hm.pose || "stand") === ps.key,
                onPick: function () {
                  set("pose", ps.key);
                  TT.ui.sayName(ps.ko, ps.name, ps.rom);
                }
              };
            })
          },
          {
            title: 'Clothes <i>옷</i>',
            items: Object.keys(TT.DATA.OUTFITS)
              .filter(function (k) {
                return TT.DATA.outfitFits(k, p.gender);
              })
              .map(function (k) {
                var o = TT.DATA.OUTFITS[k];
                return {
                  html: TT.art.outfitIconSVG(k, 52),
                  ko: o.ko,
                  en: o.name,
                  on: hm.outfit === k,
                  onPick: function () {
                    set("outfit", k);
                    TT.ui.sayName(o.ko, o.name, o.rom);
                  }
                };
              })
          },
          {
            title: 'Hair style <i>머리</i>',
            items: Object.keys(TT.DATA.HAIR).map(function (k) {
              var h = TT.DATA.HAIR[k];
              return {
                html: TT.art.hairIconSVG(k, hm.hairC, 52),
                ko: h.ko,
                en: h.name,
                on: hm.hair === k,
                onPick: function () {
                  set("hair", k);
                  TT.ui.sayName(h.ko, h.name, h.rom);
                }
              };
            })
          },
          {
            title: 'Hair colour <i>머리 색</i>',
            items: TT.DATA.HAIR_COLORS.map(function (c) {
              return {
                html: '<span class="swatch" style="display:inline-block;width:44px;height:44px;border-radius:50%;border:3px solid var(--ink);background:' + c.hex + '"></span>',
                ko: c.ko,
                en: c.name,
                on: String(hm.hairC).toLowerCase() === c.hex.toLowerCase(),
                onPick: function () {
                  set("hairC", c.hex);
                  TT.ui.sayName(c.ko, c.name, c.rom);
                }
              };
            })
          },
          {
            items: [
              {
                html: '<span style="font-size:34px;line-height:48px">👋</span>',
                ko: "잘 가요",
                en: "Say goodbye",
                onPick: function () {
                  TT.modals.picker.close();
                  togglePerson(key);
                }
              }
            ]
          }
        ];
      }
    });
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

  /* ---------- action dock: two buttons, each opens a picker window ---------- */
  var POSE_ICON = { wave: "👋", dance: "💃", sit: "🧘", spin: "🌀", jump: "🤸", sleep: "😴", cheer: "🙌" };

  function openFoodPicker() {
    /* the usual foods, then whatever she bought at the grocery store */
    var owned = D().ownedGroceries || {};
    var foods = TT.DATA.FOODS.concat(
      Object.keys(TT.DATA.GROCERIES)
        .filter(function (k) {
          return owned[k];
        })
        .map(function (k) {
          return TT.DATA.GROCERIES[k];
        })
    );
    TT.modals.picker.open({
      title: "🍽️ Eat Together · 같이 먹어요",
      items: foods.map(function (f) {
        return { html: TT.art.foodSVG(f.key, 52), ko: f.ko, en: f.name, onPick: function () { eatFood(f); } };
      })
    });
  }

  function openPosePicker() {
    TT.modals.picker.open({
      title: "💃 Make a Pose · 포즈",
      min: 112,
      items: TT.DATA.POSES.map(function (p) {
        return {
          html: '<span style="font-size:34px;line-height:48px">' + (POSE_ICON[p.key] || "✨") + "</span>",
          ko: p.ko,
          en: p.name,
          on: D().pose === p.key,
          onPick: function () { doPose(p); }
        };
      })
    });
  }

  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    dock.innerHTML =
      '<div class="panel dock-pick"><button type="button" class="btn" id="eatPickBtn">🍽️ Eat Together · 같이 먹어요</button></div>' +
      '<div class="panel dock-pick"><button type="button" class="btn" id="posePickBtn">💃 Make a Pose · 포즈</button></div>' +
      '<div class="panel dock-pick"><button type="button" class="btn" id="familyPickBtn">👨‍👩‍👧 Family · 가족</button></div>';
    $("#familyPickBtn", dock).addEventListener("click", openFamilyPicker);
    $("#eatPickBtn", dock).addEventListener("click", openFoodPicker);
    $("#posePickBtn", dock).addEventListener("click", openPosePicker);
  }
  function doPose(p) {
    stopWalk();
    poseToken++;
    TT.ui.sayName(p.voiceKo, p.name, p.rom);
    setPose(p.key);
    TT.ui.bounce(charEl());
    /* everyone at home copies her */
    var mates = D().housemates || [];
    if (mates.length) {
      mates.forEach(function (hm) {
        hm.pose = p.key;
      });
      TT.state.save();
      renderPeople();
      TT.state.later(function () {
        TT.ui.toast("Everyone copies you! 따라 해요 (ttara haeyo)", "good");
      }, 300);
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
    /* the family eats together with her */
    if ((d.housemates || []).length) {
      peopleEating = true;
      renderPeople();
      Array.prototype.forEach.call(document.querySelectorAll("#homePeopleLayer .home-person"), function (pe) {
        var pl = parseFloat(pe.style.left) || 0;
        var pb = parseFloat(pe.style.bottom) || 0;
        TT.ui.floaty("sceneHome", TT.art.foodSVG(f.key, 30), pl + 4, pb + 26);
      });
    }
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
    if (peopleEating) {
      peopleEating = false;
      renderPeople();
    }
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
    var x = ((clientX - box.left - (size * scaleK()) / 2) / box.w) * 100;
    var y = ((clientY - box.top - size * scaleK() * 0.6) / box.h) * 100;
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
    if (timeBtn) timeBtn.addEventListener("click", openSky);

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
          renderPeople();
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
    renderPeople();
    restoreChar();
    groundChar(false);
    renderDock();
    TT.ui.refreshCharacters();
    TT.ui.updateBagBadge();
    startWander();
  }

  function onLeave() {
    wanderToken++;
    poseToken++;
    D().pose = "stand";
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
    renderTimeBtn: renderTimeBtn,
    init: init,
    onEnter: onEnter,
    onLeave: onLeave,
    refresh: refresh,
    renderItems: renderItems,
    syncBed: syncBed,
    renderBackdrop: renderBackdrop,
    dropFromBag: dropFromBag
  };
})();
