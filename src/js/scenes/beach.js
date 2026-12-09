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

  /* the end of the pier, where she fishes from (percent of the stage) */
  var HOME_X = 11;
  var HOME_BOTTOM = 32;
  var BOB = { x: 50, y: 54 };
  var VB_W = 840;
  var VB_H = 480;
  var WALK_MS = 700;

  var fishState = "idle";
  var fishTok = 0;
  var walkTok = 0;
  var popTok = 0;
  var lineRaf = 0;
  var castleBuilt = false;
  var sitting = false;
  var inited = false;

  function sceneActive() {
    var s = $("#sceneBeach");
    return !!(s && s.classList.contains("on"));
  }
  function bubble(ko, en, rom) {
    TT.ui.displayBubble($("#bubbleBeach"), ko, en, rom);
  }

  function fishKey(f) {
    return "fish_" + f.key;
  }
  function fishCaughtCount(f) {
    return (TT.state.data.caughtFish || {})[f.key] || 0;
  }
  function isCaught(f) {
    return ((TT.state.data.questProgress || {})[fishKey(f)] || 0) > 0 || fishCaughtCount(f) > 0;
  }

  /* ---------- walking ---------- */
  function charX(ch) {
    var v = ch.style.left;
    return v && /%$/.test(v) ? parseFloat(v) : HOME_X;
  }
  function charBottom(ch) {
    var v = ch.style.bottom;
    return v && /%$/.test(v) ? parseFloat(v) : HOME_BOTTOM;
  }
  function walkTo(left, bottom, done) {
    var ch = $("#beachChar");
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
  function snapHome() {
    var ch = $("#beachChar");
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

  /* tap the sand to stroll there */
  function onSceneTap(e) {
    if (!sceneActive() || fishState !== "idle" || sitting) return;
    var t = e.target;
    if (t && t.closest && t.closest("button, #beachSea, #beachChar, .bubble, #beachCatchPop, .stage-btn")) return;
    var scene = $("#sceneBeach");
    var r = scene.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var px = (e.clientX - r.left) / r.width;
    var py = (e.clientY - r.top) / r.height;
    if (py < 0.7) return; /* the sea: no wading */
    walkTo(Math.round(clamp(px * 100, 6, 92) * 10) / 10, Math.round(clamp((1 - py) * 100, 4, 30) * 10) / 10);
  }

  /* ---------- sandcastle + towel ---------- */
  function renderCastle() {
    var host = $("#beachCastle");
    if (host) host.innerHTML = TT.art.sandcastleSVG(castleBuilt);
  }
  function buildCastle() {
    castleBuilt = !castleBuilt;
    renderCastle();
    TT.ui.say("모래성", "Sandcastle", "moraeseong");
    bubble("모래성", "Sandcastle", "moraeseong");
    sfx(castleBuilt ? "sparkle" : "pop");
    TT.ui.hearts("sceneBeach", 44);
    renderDock();
  }
  function standUp() {
    var ch = $("#beachChar");
    if (!ch || !sitting) return;
    sitting = false;
    ch.removeAttribute("data-pose-mode");
    refreshChars();
    walkTo(null, null);
  }
  function towel() {
    var ch = $("#beachChar");
    if (fishState !== "idle") resetFishing();
    TT.ui.say("수건", "Beach towel", "sugeon");
    bubble("수건", "Beach towel", "sugeon");
    sfx("eat");
    if (ch && !sitting) {
      walkTok++;
      ch.classList.remove("char-facing-left");
      ch.style.transition = "left 0.8s ease-in-out, bottom 0.8s ease-in-out";
      ch.style.left = "62%";
      ch.style.bottom = "9%";
      sitting = true;
      ch.setAttribute("data-pose-mode", "sit");
      refreshChars();
      var tok = walkTok;
      TT.state.later(function () {
        if (sitting && tok === walkTok && sceneActive()) standUp();
      }, 4200);
    }
    TT.ui.hearts("sceneBeach", 66);
  }

  /* ---------- fishing ---------- */
  function updateFishUI() {
    var label = FISH_LABEL[fishState];
    var btn = $("#beachFishBtn");
    if (btn) {
      btn.textContent = label;
      btn.classList.toggle("ready", fishState === "bite");
    }
    $$("#actionDock [data-fish]").forEach(function (b) {
      b.textContent = label;
      b.classList.toggle("good", fishState === "bite");
    });
    var bob = $("#beachBobber");
    if (bob) {
      if (fishState === "idle") bob.hidden = true;
      bob.classList.toggle("bite", fishState === "bite");
    }
  }
  function setFishPose(mode) {
    var ch = $("#beachChar");
    if (!ch) return;
    if (mode) ch.setAttribute("data-pose-mode", mode);
    else if (/^fish-/.test(ch.getAttribute("data-pose-mode") || "")) ch.removeAttribute("data-pose-mode");
    refreshChars();
  }
  function hideFx() {
    var sh = $("#beachFishShadow");
    if (sh) {
      sh.classList.remove("show", "near");
      sh.hidden = true;
    }
    var bang = $("#beachBiteBang");
    if (bang) {
      bang.classList.remove("show");
      bang.hidden = true;
    }
    var bob = $("#beachBobber");
    if (bob) {
      bob.hidden = true;
      bob.classList.remove("bite");
    }
  }
  function hideCatchPop() {
    popTok++;
    var pop = $("#beachCatchPop");
    if (pop) {
      pop.classList.remove("show");
      pop.hidden = true;
      pop.innerHTML = "";
    }
  }
  function stopLine() {
    if (lineRaf) {
      cancelAnimationFrame(lineRaf);
      lineRaf = 0;
    }
    var layer = $("#beachFishingLayer");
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
    var layer = $("#beachFishingLayer");
    var bob = $("#beachBobber");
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
    var bx = (BOB.x / 100) * VB_W;
    var by = (BOB.y / 100) * VB_H;
    var br = bob.getBoundingClientRect();
    if (br.width && box.width) {
      bx = (br.left + br.width / 2 - box.left) * sx;
      by = (br.top + br.height * 0.3 - box.top) * sy;
    }
    var rx = null;
    var ry = null;
    var tip = $("#beachChar .rod-tip");
    var tr = tip ? tip.getBoundingClientRect() : null;
    if (tr && (tr.width || tr.height) && box.width) {
      rx = (tr.left + tr.width / 2 - box.left) * sx;
      ry = (tr.top + tr.height / 2 - box.top) * sy;
    } else {
      var ch = $("#beachChar");
      var cr = ch ? ch.getBoundingClientRect() : null;
      if (cr && cr.width && box.width) {
        rx = (cr.right - box.left) * sx + 14;
        ry = (cr.top - box.top) * sy + cr.height * sy * 0.12;
      } else {
        rx = (HOME_X / 100) * VB_W + 92;
        ry = (1 - HOME_BOTTOM / 100) * VB_H - 96;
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
    stopLine();
    hideFx();
    setFishPose(null);
    updateFishUI();
  }
  function pickFish() {
    var list = TT.DATA.BEACH_FISH;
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
  function seaSplash() {
    var sea = $("#beachSea");
    if (!sea) return;
    sea.style.setProperty("--splash-x", BOB.x + "%");
    sea.style.setProperty("--splash-y", "44%");
    sea.classList.remove("splash");
    void sea.offsetWidth;
    sea.classList.add("splash");
    TT.state.later(function () {
      sea.classList.remove("splash");
    }, 800);
  }
  function swimShadow(tok) {
    var sh = $("#beachFishShadow");
    if (!sh) return;
    if (TT.art.fishShadowSVG) sh.innerHTML = TT.art.fishShadowSVG();
    sh.classList.remove("near");
    sh.style.left = BOB.x - 13 + "%";
    sh.style.top = BOB.y + 8 + "%";
    sh.hidden = false;
    void sh.offsetWidth;
    sh.classList.add("show");
    [
      { l: BOB.x - 9, t: BOB.y + 5, ms: 260 },
      { l: BOB.x - 5, t: BOB.y + 3, ms: 620 },
      { l: BOB.x - 2, t: BOB.y + 1.5, ms: 980 }
    ].forEach(function (h) {
      TT.state.later(function () {
        if (tok !== fishTok || fishState === "idle") return;
        sh.style.left = h.l + "%";
        sh.style.top = h.t + "%";
      }, h.ms);
    });
  }
  function triggerBite(tok) {
    if (tok !== fishTok || fishState !== "waiting" || !sceneActive()) return;
    fishState = "bite";
    setFishPose("fish-reel");
    var sh = $("#beachFishShadow");
    if (sh) {
      sh.style.left = BOB.x + "%";
      sh.style.top = BOB.y + 1 + "%";
      sh.classList.add("near");
    }
    var bang = $("#beachBiteBang");
    if (bang) {
      bang.style.left = BOB.x + "%";
      bang.style.top = BOB.y + "%";
      bang.hidden = false;
      void bang.offsetWidth;
      bang.classList.add("show");
    }
    sfx("bite");
    updateFishUI();
  }
  function castLine(tok) {
    if (tok !== fishTok || fishState !== "waiting" || !sceneActive()) return;
    var ch = $("#beachChar");
    if (ch) ch.classList.remove("char-facing-left");
    setFishPose("fish-cast");
    TT.state.later(function () {
      if (tok !== fishTok || fishState !== "waiting") return;
      setFishPose("fish-wait");
      var bob = $("#beachBobber");
      if (bob) {
        bob.style.left = BOB.x + "%";
        bob.style.top = BOB.y + "%";
        bob.classList.remove("bite");
        bob.hidden = false;
      }
      seaSplash();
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
    stopLine();
    hideFx();
    var ch = $("#beachChar");
    if (ch) ch.removeAttribute("data-pose-mode");
    refreshChars();
    updateFishUI();

    sfx("reel");
    sfx("coin");
    TT.state.addCoins(fish.coins);
    if (TT.ui.renderCoins) TT.ui.renderCoins();
    TT.ui.coinsBurst("sceneBeach", 50);
    TT.ui.confetti("sceneBeach");
    TT.ui.toast("Caught " + fish.name + "! +" + fish.coins + " coins", "coin");
    TT.ui.sayName(fish.ko, fish.name, fish.rom);
    bubble(fish.ko, fish.name, fish.rom);

    d.caughtFish = d.caughtFish || {};
    d.caughtFish[fish.key] = (d.caughtFish[fish.key] || 0) + 1;
    d.fishCaught = (d.fishCaught || 0) + 1;
    TT.state.bumpQuest("catch_fish", 1);
    TT.state.bumpQuest("beach_catch", 1);
    TT.state.bumpQuest(fishKey(fish), 1);
    if (TT.state.checkStickers) TT.state.checkStickers();
    TT.state.save();
    if (TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();

    var pop = $("#beachCatchPop");
    if (pop) {
      var ptok = ++popTok;
      pop.innerHTML =
        TT.art.parkCatchSVG(fish.key, 72) +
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
        var chs = $("#beachChar");
        if (chs) chs.removeAttribute("data-pose-mode");
      }
      hideCatchPop();
      fishState = "waiting";
      var tok = ++fishTok;
      sfx("splash");
      updateFishUI();
      startLine();
      walkTo(null, null, function () {
        castLine(tok);
      });
    } else if (fishState === "waiting") {
      bubble("조금만 기다려요!", "Wait just a little!", "jogeumman gidaryeoyo!");
    } else if (fishState === "bite") {
      catchFish();
    }
  }

  /* ---------- dock ---------- */
  function fishPillHTML(f) {
    var has = isCaught(f);
    var n = fishCaughtCount(f);
    var art = TT.art.parkCatchSVG ? TT.art.parkCatchSVG(f.key, 36) : "";
    if (has) {
      return (
        '<span class="fish-pill caught" title="' + esc(f.name + " · " + f.rarity) + '">' +
        '<span class="fp-art">' + art + "</span>" + esc(f.ko) + " · " + esc(f.name) + (n > 1 ? " <small>×" + n + "</small>" : "") + "</span>"
      );
    }
    return '<span class="fish-pill" title="Not caught yet"><span class="fp-art locked" aria-hidden="true">' + art + "</span>???</span>";
  }
  function openFindsBook() {
    var fish = TT.DATA.BEACH_FISH;
    TT.modals.picker.open({
      title: "🐚 Beach finds · "  + fish.filter(isCaught).length + " / " + fish.length,
      keepOpen: true,
      items: fish.map(function (f) {
        var has = isCaught(f);
        var n = fishCaughtCount(f);
        var art = TT.art.parkCatchSVG ? TT.art.parkCatchSVG(f.key, 52) : "";
        return {
          html: has ? art : '<span style="display:inline-flex;filter:brightness(0);opacity:0.25">' + art + "</span>",
          ko: has ? f.ko : "???",
          en: has ? f.name : "Not found yet",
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
    var fish = TT.DATA.BEACH_FISH;
    var owned = fish.filter(isCaught).length;
    var html =
      '<div class="panel"><h3 class="panel-title">🏖️ 바닷가 · Beach</h3>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn sky" data-fish="1">' + FISH_LABEL[fishState] + "</button>" +
      '<button type="button" class="btn" data-beach="castle">🏰 ' + (castleBuilt ? "Wash away" : "Sandcastle") + " · 모래성</button>" +
      '<button type="button" class="btn" data-beach="towel">🏖️ Towel · 수건</button>' +
      "</div></div>" +
      '<div class="panel dock-pick"><button type="button" class="btn" id="findsBookBtn">🐚 Finds · ' + owned + " / " + fish.length + "</button></div>";
    dock.innerHTML = html;
    $("#findsBookBtn", dock).addEventListener("click", openFindsBook);
    $$("[data-fish]", dock).forEach(function (b) {
      b.addEventListener("click", fishAction);
    });
    $$("[data-beach]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.getAttribute("data-beach") === "castle") buildCastle();
        else towel();
      });
    });
    void d;
  }

  function renderBackdrop() {
    var bg = $("#beachBg");
    if (bg) bg.innerHTML = TT.art.beachBackdropSVG(TT.state.data.timeOfDay);
  }

  function init() {
    if (inited) return;
    inited = true;
    renderBackdrop();
    renderCastle();
    var tw = $("#beachTowel");
    if (tw) {
      tw.innerHTML = TT.art.beachTowelSVG();
      tw.addEventListener("click", towel);
    }
    var castle = $("#beachCastle");
    if (castle) castle.addEventListener("click", buildCastle);
    var sea = $("#beachSea");
    if (sea) {
      var onSea = function () {
        if (fishState === "bite") catchFish();
        else {
          sfx("splash");
          TT.ui.say("바다", "The sea", "bada");
          bubble("바다", "The sea", "bada");
          sea.classList.remove("rippling");
          void sea.offsetWidth;
          sea.classList.add("rippling");
          TT.state.later(function () {
            sea.classList.remove("rippling");
          }, 1000);
        }
      };
      sea.addEventListener("click", onSea);
      sea.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSea();
        }
      });
    }
    var bob = $("#beachBobber");
    if (bob) {
      bob.addEventListener("click", function () {
        if (fishState === "bite") catchFish();
      });
    }
    var fishBtn = $("#beachFishBtn");
    if (fishBtn) fishBtn.addEventListener("click", fishAction);
    var scene = $("#sceneBeach");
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
    var sea = $("#beachSea");
    if (sea) sea.classList.remove("rippling", "splash");
    var b = $("#bubbleBeach");
    if (b) b.classList.remove("show");
  }

  TT.scenes.beach = { init: init, onEnter: onEnter, onLeave: onLeave, renderBackdrop: renderBackdrop };
})();
