(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function sfx(name) {
    if (TT.audio) TT.audio.playSFX(name);
  }
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function refreshChars() {
    if (TT.ui && TT.ui.refreshCharacters) TT.ui.refreshCharacters();
  }

  var FISH_LABEL = {
    idle: "🎣 Cast Line · 낚시하기",
    waiting: "⏳ Waiting for a bite...",
    bite: "🐟 Reel In! · 잡기!"
  };
  var RARITY_WEIGHT = { Common: 4, Cute: 3, Uncommon: 2, Rare: 1 };

  /* #parkChar's CSS home spot (scenes.css) and the fishing spot on the dock */
  var HOME_X = 25;
  var HOME_BOTTOM = 27;
  function fishSpot() {
    return window.innerWidth <= 600 ? { left: 24, bottom: 27 } : { left: 39, bottom: 27 };
  }
  function bobPos() {
    return window.innerWidth <= 600 ? { x: 70, y: 63 } : { x: 61, y: 66 };
  }
  /* SVG viewBox of #parkFishingLayer */
  var VB_W = 840;
  var VB_H = 480;
  var WALK_MS = 700;

  var fishState = "idle";
  var fishTok = 0;
  var walkTok = 0;
  var popTok = 0;
  var lineRaf = 0;
  var currentFish = null;
  var flowersBloomed = false;
  var sitting = false;
  var inited = false;

  function sceneActive() {
    var s = $("#scenePark");
    return !!(s && s.classList.contains("on"));
  }

  function bubble(ko, en, rom) {
    TT.ui.displayBubble($("#bubblePark"), ko, en, rom);
  }

  /* ---------- fish collection (legacy questProgress flags + caughtFish counts) ---------- */
  function fishKey(fish) {
    return "fish_" + fish.key;
  }
  function fishOwned(fish) {
    return ((TT.state.data.questProgress || {})[fishKey(fish)] || 0) > 0;
  }
  function fishCaughtCount(fish) {
    return ((TT.state.data.caughtFish || {})[fish.key] || 0);
  }
  function isCaught(fish) {
    return fishOwned(fish) || fishCaughtCount(fish) > 0;
  }

  /* =====================================================
     WALKING (smooth, never snaps back)
     ===================================================== */
  function charX(ch) {
    var v = ch.style.left;
    return v && /%$/.test(v) ? parseFloat(v) : HOME_X;
  }
  function charBottom(ch) {
    var v = ch.style.bottom;
    return v && /%$/.test(v) ? parseFloat(v) : HOME_BOTTOM;
  }

  /* left/bottom are numbers (percent) or null for the CSS home spot */
  function walkTo(left, bottom, done) {
    var ch = $("#parkChar");
    if (!ch) return;
    var tok = ++walkTok;
    var tx = left == null ? HOME_X : left;
    var tb = bottom == null ? HOME_BOTTOM : bottom;
    var cx = charX(ch);
    var cb = charBottom(ch);
    var tl = left == null ? "" : left + "%";
    var tbs = bottom == null ? "" : bottom + "%";
    if (Math.abs(tx - cx) < 0.5 && Math.abs(tb - cb) < 0.5) {
      ch.style.left = tl;
      ch.style.bottom = tbs;
      if (done) done();
      return;
    }
    ch.classList.toggle("char-facing-left", tx < cx);
    ch.setAttribute("data-pose-mode", "walk");
    refreshChars();
    ch.style.transition = "left 0.7s ease-in-out, bottom 0.7s ease-in-out";
    ch.style.left = tl;
    ch.style.bottom = tbs;
    TT.state.later(function () {
      if (tok !== walkTok) return;
      if (ch.getAttribute("data-pose-mode") === "walk") ch.removeAttribute("data-pose-mode");
      ch.classList.remove("char-facing-left");
      refreshChars();
      if (done) done();
    }, WALK_MS + 20);
  }

  /* instant, safe reset used on scene enter/leave */
  function snapHome() {
    var ch = $("#parkChar");
    walkTok++;
    sitting = false;
    if (!ch) return;
    ch.style.transition = "none";
    ch.style.left = "";
    ch.style.bottom = "";
    ch.removeAttribute("data-pose-mode");
    ch.classList.remove("char-facing-left");
    void ch.offsetWidth;
    ch.style.transition = "";
    refreshChars();
  }

  /* tap the grass / dock to stroll there */
  function onSceneTap(e) {
    if (!sceneActive() || fishState !== "idle" || sitting) return;
    var t = e.target;
    if (
      t && t.closest &&
      t.closest("button, .duck, #parkDucks, #parkPond, #parkFlowers, #parkPicnic, #parkChar, .bubble, #parkCatchPop, #parkBobber, .stage-btn")
    ) return;
    var scene = $("#scenePark");
    var r = scene.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var px = (e.clientX - r.left) / r.width;
    var py = (e.clientY - r.top) / r.height;
    /* feet can't land in the pond (ellipse center 540,342 r 238x76 of 840x480) unless on the dock */
    var ex = (px * VB_W - 540) / 238;
    var ey = (py * VB_H - 342) / 76;
    var onDock = px * VB_W >= 190 && px * VB_W <= 396 && py * VB_H >= 300 && py * VB_H <= 362;
    if (ex * ex + ey * ey < 1 && !onDock) return;
    var x = clamp(px * 100, 6, 94);
    var b = clamp((1 - py) * 100, 4, 40);
    if (onDock) {
      x = clamp(x, 24, 45);
      b = HOME_BOTTOM;
    }
    walkTo(Math.round(x * 10) / 10, Math.round(b * 10) / 10);
  }

  /* =====================================================
     DUCKS + POND
     ===================================================== */
  function feedDucks() {
    var pond = $("#parkPond");
    if (pond) {
      pond.classList.remove("rippling");
      void pond.offsetWidth;
      pond.classList.add("rippling");
      TT.state.later(function () {
        pond.classList.remove("rippling");
      }, 1000);
    }
    sfx("quack");
    TT.ui.say("오리야, 안녕!", "Hello, little ducks!", "oriya, annyeong!");
    bubble("오리야, 안녕!", "Hello, little ducks!", "oriya, annyeong!");
    var d = TT.state.data;
    d.ducksFed = (d.ducksFed || 0) + 1;
    TT.state.bumpQuest("feed_ducks", 1);
    TT.ui.hearts("scenePark", 60);
    TT.state.save();
    if (TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();
    renderDock();
  }

  function onPondTap() {
    if (fishState === "bite") catchFish();
    else feedDucks();
  }

  /* =====================================================
     FLOWERS
     ===================================================== */
  function renderFlowers() {
    var host = $("#parkFlowers");
    if (host) host.innerHTML = TT.art.flowerPatchSVG(flowersBloomed);
  }

  function waterFlowers() {
    flowersBloomed = !flowersBloomed;
    renderFlowers();
    TT.ui.sayName("꽃", "Flowers", "kkot");
    bubble("꽃", "Flowers", "kkot");
    sfx("sparkle");
    TT.ui.hearts("scenePark", 12);
    renderDock();
  }

  /* =====================================================
     PICNIC
     ===================================================== */
  function standUp() {
    var ch = $("#parkChar");
    if (!ch || !sitting) return;
    sitting = false;
    ch.removeAttribute("data-pose-mode");
    refreshChars();
    /* stroll back to the dock instead of snapping */
    walkTo(null, null);
  }

  function picnic() {
    var ch = $("#parkChar");
    if (fishState !== "idle") resetFishing();
    TT.ui.sayName("소풍", "Picnic", "sopung");
    bubble("소풍", "Picnic", "sopung");
    sfx("eat");
    if (ch && !sitting) {
      walkTok++;
      ch.classList.remove("char-facing-left");
      ch.style.transition = "left 0.8s ease-in-out, bottom 0.8s ease-in-out";
      ch.style.left = "27%";
      ch.style.bottom = "8%";
      sitting = true;
      ch.setAttribute("data-pose-mode", "sit");
      refreshChars();
      var tok = walkTok;
      TT.state.later(function () {
        if (sitting && tok === walkTok && sceneActive()) standUp();
      }, 4200);
    }
    TT.ui.hearts("scenePark", 30);
  }

  /* =====================================================
     FISHING MINI-GAME
     ===================================================== */
  function updateFishUI() {
    var label = FISH_LABEL[fishState];
    var btn = $("#parkFishBtn");
    if (btn) {
      btn.textContent = label;
      btn.classList.toggle("ready", fishState === "bite");
      btn.setAttribute("aria-label", label.replace(/[^\w\s·!.가-힣]/g, ""));
    }
    $$("#actionDock [data-fish]").forEach(function (b) {
      b.textContent = label;
      b.classList.toggle("good", fishState === "bite");
    });
    var bob = $("#parkBobber");
    if (bob) {
      if (fishState === "idle") bob.hidden = true;
      bob.classList.toggle("bite", fishState === "bite");
    }
  }

  function setFishPose(mode) {
    var ch = $("#parkChar");
    if (!ch) return;
    if (mode) ch.setAttribute("data-pose-mode", mode);
    else if (/^fish-/.test(ch.getAttribute("data-pose-mode") || "")) ch.removeAttribute("data-pose-mode");
    refreshChars();
  }

  function hideFx() {
    var sh = $("#parkFishShadow");
    if (sh) {
      sh.classList.remove("show", "near");
      sh.hidden = true;
    }
    var bang = $("#parkBiteBang");
    if (bang) {
      bang.classList.remove("show");
      bang.hidden = true;
    }
    var bob = $("#parkBobber");
    if (bob) {
      bob.hidden = true;
      bob.classList.remove("bite");
    }
  }

  function hideCatchPop() {
    popTok++;
    var pop = $("#parkCatchPop");
    if (pop) {
      pop.classList.remove("show");
      pop.hidden = true;
      pop.innerHTML = "";
    }
  }

  /* ---------- fishing line (rAF) ---------- */
  function stopLine() {
    if (lineRaf) {
      cancelAnimationFrame(lineRaf);
      lineRaf = 0;
    }
    var layer = $("#parkFishingLayer");
    if (layer) layer.innerHTML = "";
  }

  function ensureLinePaths(layer) {
    var paths = layer.querySelectorAll("path");
    if (paths.length === 2) return paths;
    layer.innerHTML =
      '<path class="line-outline" d="" fill="none" stroke="#3d2c29" stroke-width="3.6" stroke-linecap="round" stroke-opacity="0.55"/>' +
      '<path class="line-main" d="" fill="none" stroke="#fffdf8" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 3"/>';
    return layer.querySelectorAll("path");
  }

  function drawLine() {
    lineRaf = 0;
    if (fishState === "idle" || !sceneActive()) {
      stopLine();
      return;
    }
    var layer = $("#parkFishingLayer");
    var bob = $("#parkBobber");
    if (!layer) return;
    if (!bob || bob.hidden) {
      layer.innerHTML = "";
      lineRaf = requestAnimationFrame(drawLine);
      return;
    }
    var box = layer.getBoundingClientRect();
    if (!box.width || !box.height) {
      var st = $("#stage");
      if (st) box = st.getBoundingClientRect();
    }
    var sx = box.width ? VB_W / box.width : 1;
    var sy = box.height ? VB_H / box.height : 1;

    /* bobber */
    var bp = bobPos();
    var bx = (bp.x / 100) * VB_W;
    var by = (bp.y / 100) * VB_H;
    var br = bob.getBoundingClientRect();
    if (br.width && box.width) {
      bx = (br.left + br.width / 2 - box.left) * sx;
      by = (br.top + br.height * 0.3 - box.top) * sy;
    }

    /* rod tip, with a sensible fallback while the character re-renders */
    var rx = null;
    var ry = null;
    var tip = $("#parkChar .rod-tip");
    var tr = tip ? tip.getBoundingClientRect() : null;
    if (tr && (tr.width || tr.height) && box.width) {
      rx = (tr.left + tr.width / 2 - box.left) * sx;
      ry = (tr.top + tr.height / 2 - box.top) * sy;
    } else {
      var ch = $("#parkChar");
      var cr = ch ? ch.getBoundingClientRect() : null;
      if (cr && cr.width && box.width) {
        rx = (cr.right - box.left) * sx + 14;
        ry = (cr.top - box.top) * sy + cr.height * sy * 0.12;
      } else {
        var fs = fishSpot();
        rx = (fs.left / 100) * VB_W + 62;
        ry = (1 - fs.bottom / 100) * VB_H - 96;
      }
    }

    var sag = fishState === "bite" ? 8 : 38;
    var cx = (rx + bx) / 2;
    var cy = Math.max(ry, by) + sag;
    var d = "M" + rx.toFixed(1) + " " + ry.toFixed(1) + " Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + bx.toFixed(1) + " " + by.toFixed(1);
    var paths = ensureLinePaths(layer);
    paths[0].setAttribute("d", d);
    paths[1].setAttribute("d", d);
    lineRaf = requestAnimationFrame(drawLine);
  }

  function startLine() {
    if (lineRaf || typeof requestAnimationFrame !== "function") return;
    lineRaf = requestAnimationFrame(drawLine);
  }

  function resetFishing() {
    fishTok++;
    fishState = "idle";
    currentFish = null;
    stopLine();
    hideFx();
    setFishPose(null);
    updateFishUI();
  }

  function pickFish() {
    var list = TT.DATA.PARK_FISH;
    var total = 0;
    list.forEach(function (f) {
      total += RARITY_WEIGHT[f.rarity] || 2;
    });
    var roll = Math.random() * total;
    for (var i = 0; i < list.length; i++) {
      roll -= RARITY_WEIGHT[list[i].rarity] || 2;
      if (roll <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  function pondSplash() {
    var pond = $("#parkPond");
    if (!pond) return;
    pond.style.setProperty("--splash-x", "44%");
    pond.style.setProperty("--splash-y", "35%");
    pond.classList.remove("splash");
    void pond.offsetWidth;
    pond.classList.add("splash");
    TT.state.later(function () {
      pond.classList.remove("splash");
      pond.style.removeProperty("--splash-x");
      pond.style.removeProperty("--splash-y");
    }, 800);
  }

  function swimShadow(tok) {
    var sh = $("#parkFishShadow");
    if (!sh) return;
    var bp = bobPos();
    if (TT.art.fishShadowSVG) sh.innerHTML = TT.art.fishShadowSVG();
    sh.classList.remove("near");
    sh.style.left = (bp.x - 13) + "%";
    sh.style.top = (bp.y + 8) + "%";
    sh.hidden = false;
    void sh.offsetWidth;
    sh.classList.add("show");
    var hops = [
      { l: bp.x - 9, t: bp.y + 5, ms: 260 },
      { l: bp.x - 5, t: bp.y + 3, ms: 620 },
      { l: bp.x - 2, t: bp.y + 1.5, ms: 980 }
    ];
    hops.forEach(function (h) {
      TT.state.later(function () {
        if (tok !== fishTok || fishState === "idle") return;
        sh.style.left = h.l + "%";
        sh.style.top = h.t + "%";
      }, h.ms);
    });
  }

  function triggerBite(tok) {
    if (tok !== fishTok || fishState !== "waiting" || !sceneActive()) return;
    var bp = bobPos();
    fishState = "bite";
    setFishPose("fish-reel");
    var sh = $("#parkFishShadow");
    if (sh) {
      sh.style.left = bp.x + "%";
      sh.style.top = (bp.y + 1) + "%";
      sh.classList.add("near");
    }
    var bang = $("#parkBiteBang");
    if (bang) {
      bang.style.left = bp.x + "%";
      bang.style.top = bp.y + "%";
      bang.hidden = false;
      void bang.offsetWidth;
      bang.classList.add("show");
    }
    sfx("bite");
    updateFishUI();
  }

  function castLine(tok) {
    if (tok !== fishTok || fishState !== "waiting" || !sceneActive()) return;
    var ch = $("#parkChar");
    if (ch) ch.classList.remove("char-facing-left");
    setFishPose("fish-cast");
    TT.state.later(function () {
      if (tok !== fishTok || fishState !== "waiting") return;
      var bp = bobPos();
      setFishPose("fish-wait");
      var bob = $("#parkBobber");
      if (bob) {
        bob.style.left = bp.x + "%";
        bob.style.top = bp.y + "%";
        bob.classList.remove("bite");
        bob.hidden = false;
      }
      pondSplash();
      swimShadow(tok);
    }, 420);
    TT.state.later(function () {
      triggerBite(tok);
    }, 1500);
  }

  function catchFish() {
    if (fishState !== "bite") return;
    var fish = pickFish();
    var d = TT.state.data;
    fishTok++;
    fishState = "idle";
    currentFish = fish;
    stopLine();
    hideFx();
    var ch = $("#parkChar");
    if (ch) ch.removeAttribute("data-pose-mode");
    refreshChars();
    updateFishUI();

    sfx("reel");
    sfx("coin");
    TT.state.addCoins(fish.coins);
    if (TT.ui.renderCoins) TT.ui.renderCoins();
    TT.ui.coinsBurst("scenePark", 62);
    TT.ui.confetti("scenePark");
    TT.ui.toast("Caught " + fish.name + "! +" + fish.coins + " coins", "coin");
    TT.ui.sayName(fish.ko, fish.name, fish.rom);
    bubble(fish.ko, fish.name, fish.rom);

    d.caughtFish = d.caughtFish || {};
    d.caughtFish[fish.key] = (d.caughtFish[fish.key] || 0) + 1;
    d.fishCaught = (d.fishCaught || 0) + 1;
    TT.state.bumpQuest("catch_fish", 1);
    TT.state.bumpQuest(fishKey(fish), 1);
    if (TT.state.checkStickers) TT.state.checkStickers();
    TT.state.save();
    if (TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();

    var pop = $("#parkCatchPop");
    if (pop) {
      var ptok = ++popTok;
      pop.innerHTML =
        (TT.art.parkCatchSVG ? TT.art.parkCatchSVG(fish.key, 72) : "") +
        '<span class="catch-ko">' + esc(fish.ko) + '</span><span class="catch-en">' + esc(fish.name) + " · +" + fish.coins + "</span>";
      pop.classList.remove("show");
      pop.hidden = false;
      void pop.offsetWidth;
      pop.classList.add("show");
      TT.state.later(function () {
        if (ptok === popTok) hideCatchPop();
      }, 2200);
    }
    renderDock();
  }

  function fishAction() {
    if (fishState === "idle") {
      if (sitting) {
        sitting = false;
        var chs = $("#parkChar");
        if (chs) chs.removeAttribute("data-pose-mode");
      }
      hideCatchPop();
      fishState = "waiting";
      var tok = ++fishTok;
      sfx("splash");
      updateFishUI();
      startLine();
      var spot = fishSpot();
      walkTo(spot.left, spot.bottom, function () {
        castLine(tok);
      });
    } else if (fishState === "waiting") {
      bubble("조금만 기다려요!", "Wait just a little!", "jogeumman gidaryeoyo!");
    } else if (fishState === "bite") {
      catchFish();
    }
  }

  /* =====================================================
     DOCK
     ===================================================== */
  function fishPillHTML(f) {
    var has = isCaught(f);
    var n = fishCaughtCount(f);
    var art = TT.art.parkCatchSVG ? TT.art.parkCatchSVG(f.key, 36) : "";
    if (has) {
      return (
        '<span class="fish-pill caught" title="' + esc(f.name + " · " + f.rarity) + '" style="display:inline-flex;align-items:center;gap:6px;padding:3px 12px 3px 6px;border:2px solid var(--ink);border-radius:999px;background:#fff;font:700 13px var(--font-head);color:var(--ink)">' +
        '<span style="display:inline-flex;width:36px;height:28px;align-items:center;justify-content:center">' + art + "</span>" +
        esc(f.ko) + " · " + esc(f.name) + (n > 1 ? ' <small style="color:var(--ink-soft)">×' + n + "</small>" : "") +
        "</span>"
      );
    }
    return (
      '<span class="fish-pill" title="Not caught yet" style="display:inline-flex;align-items:center;gap:6px;padding:3px 12px 3px 6px;border:2px solid var(--line);border-radius:999px;background:#f3ece6;font:700 13px var(--font-head);color:var(--ink-soft);opacity:0.7">' +
      '<span aria-hidden="true" style="display:inline-flex;width:36px;height:28px;align-items:center;justify-content:center;filter:brightness(0);opacity:0.25">' + art + "</span>" +
      "???</span>"
    );
  }

  function openFishBook() {
    var fish = TT.DATA.PARK_FISH;
    TT.modals.picker.open({
      title: "🎣 Fish collection · "  + fish.filter(isCaught).length + " / " + fish.length,
      keepOpen: true,
      items: fish.map(function (f) {
        var has = isCaught(f);
        var n = fishCaughtCount(f);
        var art = TT.art.parkCatchSVG ? TT.art.parkCatchSVG(f.key, 52) : "";
        return {
          html: has ? art : '<span style="display:inline-flex;filter:brightness(0);opacity:0.25">' + art + "</span>",
          ko: has ? f.ko : "???",
          en: has ? f.name : "Not caught yet",
          note: has ? f.rarity + (n > 1 ? " · ×" + n : "") : "",
          on: has
        };
      })
    });
  }

  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var d = TT.state.data;
    var fish = TT.DATA.PARK_FISH;
    var owned = fish.filter(isCaught).length;
    var html =
      '<div class="panel"><h3 class="panel-title">🦆 공원 · Park <small>Fish caught: ' + (d.fishCaught || 0) + " · Ducks fed: " + (d.ducksFed || 0) + "</small></h3>" +
      "<p>Feed the ducks, water the flowers, relax on the picnic mat, or go fishing!</p>" +
      '<div class="btn-row">' +
      '<button type="button" class="btn sky" data-fish="1">' + FISH_LABEL[fishState] + "</button>" +
      '<button type="button" class="btn" data-park="ducks">🦆 <span class="en">Feed ducks · </span>오리</button>' +
      '<button type="button" class="btn" data-park="flowers">🌸 <span class="en">Flowers · </span>꽃</button>' +
      '<button type="button" class="btn" data-park="picnic">🧺 <span class="en">Picnic · </span>소풍</button>' +
      "</div>" +
      "</div></div>" +
      '<div class="panel dock-pick"><button type="button" class="btn" id="fishBookBtn">🎣 Fish collection · ' + owned + " / " + fish.length + "</button></div>";
    dock.innerHTML = html;
    var fb = $("#fishBookBtn", dock);
    if (fb) fb.addEventListener("click", function () { openFishBook(); });

    $$("[data-fish]", dock).forEach(function (b) {
      b.addEventListener("click", fishAction);
    });
    $$("[data-park]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-park");
        if (k === "ducks") feedDucks();
        else if (k === "flowers") waterFlowers();
        else if (k === "picnic") picnic();
      });
    });
  }

  /* =====================================================
     LIFECYCLE
     ===================================================== */
  function renderBackdrop() {
    var bg = $("#parkBg");
    if (bg) bg.innerHTML = TT.art.parkBackdropSVG(TT.state.data.timeOfDay);
  }

  function init() {
    if (inited) return;
    inited = true;

    renderBackdrop();

    var ducks = $("#parkDucks");
    if (ducks) {
      ducks.innerHTML = "";
      for (var i = 0; i < 3; i++) {
        var duck = document.createElement("div");
        duck.className = "duck";
        duck.setAttribute("role", "button");
        duck.setAttribute("aria-label", "Duck");
        duck.innerHTML = TT.art.duckSVG();
        /* ducks keep their duckSwim CSS animation: no bounce / inline animation here */
        duck.addEventListener("click", function (e) {
          e.stopPropagation();
          if (fishState === "bite") catchFish();
          else feedDucks();
        });
        ducks.appendChild(duck);
      }
    }

    var pond = $("#parkPond");
    if (pond) {
      pond.addEventListener("click", onPondTap);
      pond.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPondTap();
        }
      });
    }

    var bob = $("#parkBobber");
    if (bob) {
      bob.addEventListener("click", function () {
        if (fishState === "bite") catchFish();
      });
    }

    renderFlowers();
    var flowers = $("#parkFlowers");
    if (flowers) flowers.addEventListener("click", waterFlowers);

    var pic = $("#parkPicnic");
    if (pic) {
      pic.innerHTML = TT.art.foodSVG("gimbap", 38);
      pic.addEventListener("click", picnic);
    }

    var fishBtn = $("#parkFishBtn");
    if (fishBtn) fishBtn.addEventListener("click", fishAction);

    var scene = $("#scenePark");
    if (scene) scene.addEventListener("click", onSceneTap);
  }

  function onEnter() {
    init();
    renderBackdrop();
    snapHome();
    resetFishing();
    hideCatchPop();
    renderDock();
  }

  function onLeave() {
    resetFishing();
    hideCatchPop();
    snapHome();
    var pond = $("#parkPond");
    if (pond) pond.classList.remove("rippling", "splash");
    var b = $("#bubblePark");
    if (b) b.classList.remove("show");
  }

  TT.scenes.park = { init: init, onEnter: onEnter, onLeave: onLeave };
})();
