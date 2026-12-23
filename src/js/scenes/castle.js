(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }
  function D() {
    return TT.state.data;
  }
  function sfx(name) {
    if (TT.audio) TT.audio.playSFX(name);
  }

  var inited = false;
  var onThrone = false;
  /* the crown from the cushion is only borrowed while she is in the castle */
  var borrowed = false;
  var balling = false;
  var chestOpened = false;

  function sceneActive() {
    var s = $("#sceneCastle");
    return !!(s && s.classList.contains("on"));
  }
  function sched(fn, ms) {
    return TT.state.later(function () {
      if (sceneActive()) fn();
    }, ms);
  }
  function isBoy() {
    return D().gender === "boy";
  }
  /* 공주님 (princess) or 왕자님 (prince) */
  function royalTitle() {
    return isBoy() ? { ko: "왕자님", en: "Prince", rom: "wangjanim" } : { ko: "공주님", en: "Princess", rom: "gongjunim" };
  }

  /* ---------- speech ---------- */
  function hideBubble(id) {
    var b = $(id);
    if (b) b.classList.remove("show");
  }
  function queenSay(ko, en, rom, opts) {
    hideBubble("#bubbleCastle");
    TT.ui.displayBubble($("#bubbleQueen"), ko, en, rom);
    TT.ui.say(ko, en, rom, "female", opts);
  }
  function meSay(ko, en, rom) {
    hideBubble("#bubbleQueen");
    TT.ui.displayBubble($("#bubbleCastle"), ko, en, rom);
    TT.ui.say(ko, en, rom, isBoy() ? "male" : "female", { priority: "tap" });
  }

  /* ---------- her pose ---------- */
  function setMode(mode) {
    var ch = $("#castleChar");
    if (!ch) return;
    if (mode) ch.setAttribute("data-pose-mode", mode);
    else ch.removeAttribute("data-pose-mode");
    TT.ui.refreshCharacters();
  }

  function sitOnThrone() {
    var ch = $("#castleChar");
    if (!ch || balling) return;
    if (onThrone) {
      onThrone = false;
      ch.classList.remove("on-throne");
      setMode(null);
      sfx("pop");
      meSay("일어나요", "Up I get!", "ireonayo");
      renderDock();
      return;
    }
    onThrone = true;
    ch.classList.add("on-throne");
    setMode("sit");
    sfx("fanfare");
    TT.ui.hearts("sceneCastle", 50);
    var t = royalTitle();
    meSay("왕좌에 앉았어요!", "I'm sitting on the throne!", "wangjwae anjasseoyo!");
    sched(function () {
      queenSay("멋져요, " + t.ko + "!", "How lovely, " + t.en + "!", "meotjyeoyo, " + t.rom + "!", { priority: "queue" });
    }, 1500);
    renderDock();
  }

  function renderCrown() {
    var host = $("#castleCrown");
    if (host) host.innerHTML = TT.art.crownCushionSVG(96, borrowed) + '<span class="drag-label">왕관 Crown</span>';
  }

  function tryCrown() {
    var d = D();
    if (borrowed) {
      TT.ui.wearOverride = null;
      borrowed = false;
      sfx("pop");
      meSay("왕관을 돌려놔요", "I'll put the crown back.", "wanggwaneul dollyeonwayo");
    } else if (d.accessories.head === "crown") {
      sfx("sparkle");
      meSay("벌써 왕관을 썼어요!", "I'm already wearing my crown!", "beolsseo wanggwaneul sseosseoyo!");
      return;
    } else {
      TT.ui.wearOverride = { head: "crown" };
      borrowed = true;
      sfx("sparkle");
      TT.ui.confetti("sceneCastle");
      var t = royalTitle();
      meSay("왕관을 써요!", "I'm wearing the crown! I'm a " + t.en.toLowerCase() + "!", "wanggwaneul sseoyo!");
    }
    renderCrown();
    TT.ui.refreshCharacters();
    renderDock();
  }

  function returnCrown() {
    if (!borrowed) return;
    TT.ui.wearOverride = null;
    borrowed = false;
  }

  function dragonTap() {
    var host = $("#castleDragon");
    if (!host) return;
    host.innerHTML = TT.art.dragonSVG(130, true);
    host.classList.remove("peek");
    void host.offsetWidth;
    host.classList.add("peek");
    sfx("whoosh");
    TT.ui.hearts("sceneCastle", 82);
    meSay("용이에요! 안녕, 용아!", "A dragon! Hello, little dragon!", "yongieyo! annyeong, yonga!");
    sched(function () {
      host.innerHTML = TT.art.dragonSVG(130, false);
      host.classList.remove("peek");
    }, 1800);
  }

  function chestTap() {
    var el = $("#castleChest");
    sfx("sparkle");
    if (el) TT.ui.bounce(el, "wiggle");
    if (!chestOpened) {
      chestOpened = true;
      TT.state.addCoins(2);
      TT.ui.renderCoins();
      TT.ui.coinsBurst("sceneCastle", 90);
      TT.ui.toast("Royal treasure! +2 coins", "coin");
    }
    meSay("보물이에요!", "Treasure!", "bomurieyo!");
  }

  /* everyone dances: her, the royals and the family who came along */
  function royalBall() {
    if (balling) return;
    balling = true;
    var ch = $("#castleChar");
    if (ch && onThrone) {
      onThrone = false;
      ch.classList.remove("on-throne");
    }
    setMode("dance");
    $$("#sceneCastle .world-npc").forEach(function (el) {
      el.classList.add("dancing");
    });
    renderRoyals("dance");
    sfx("fanfare");
    sched(function () {
      sfx("musicbox");
    }, 500);
    TT.ui.confetti("sceneCastle");
    queenSay("무도회 시작! 춤춰요!", "The Royal Ball begins! Let's dance!", "mudohoe sijak! chumchwoyo!");
    sched(function () {
      setMode("spin");
      TT.ui.hearts("sceneCastle", 40);
    }, 1600);
    sched(function () {
      setMode("dance");
      TT.ui.confetti("sceneCastle");
    }, 3000);
    sched(function () {
      balling = false;
      setMode(null);
      renderRoyals();
      $$("#sceneCastle .world-npc").forEach(function (el) {
        el.classList.remove("dancing");
      });
      var t = royalTitle();
      queenSay("최고예요, " + t.ko + "!", "Wonderful dancing, " + t.en + "!", "choegoyeyo, " + t.rom + "!", { priority: "queue" });
      renderDock();
    }, 4600);
    renderDock();
  }

  function renderRoyals(pose) {
    ["queen", "king"].forEach(function (k) {
      var el = $(k === "queen" ? "#castleQueen" : "#castleKing");
      var r = TT.WORLD.ROYALS[k];
      if (!el || !r) return;
      el.innerHTML = TT.art.renderNPC(Object.assign({}, r, { height: r.h, pose: pose || "stand" })) + '<span class="tag drag-label">' + r.tag + "</span>";
    });
  }

  /* ---------- dock ---------- */
  function renderDock() {
    var dock = $("#actionDock");
    if (!dock || !sceneActive()) return;
    var t = royalTitle();
    dock.innerHTML =
      '<div class="panel"><h3 class="panel-title">🏰 성 · Castle <small>' + t.ko + " · " + t.en + "</small></h3>" +
      "<p>Sit on the throne, try on the crown, say hello to the dragon, or start the Royal Ball!</p>" +
      '<div class="btn-row">' +
      '<button type="button" class="btn' + (onThrone ? " good" : "") + '" data-castle="throne">👑 <span class="ko">왕좌</span> <span class="en">Throne</span></button>' +
      '<button type="button" class="btn' + (borrowed ? " good" : "") + '" data-castle="crown">💎 <span class="ko">왕관</span> <span class="en">Crown</span></button>' +
      '<button type="button" class="btn" data-castle="dragon">🐉 <span class="ko">용</span> <span class="en">Dragon</span></button>' +
      '<button type="button" class="btn' + (balling ? " good" : "") + '" data-castle="ball">💃 <span class="ko">무도회</span> <span class="en">Royal Ball</span></button>' +
      "</div></div>";
    $$("[data-castle]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-castle");
        if (k === "throne") sitOnThrone();
        else if (k === "crown") tryCrown();
        else if (k === "dragon") dragonTap();
        else if (k === "ball") royalBall();
      });
    });
  }

  /* ---------- lifecycle ---------- */
  function init() {
    if (inited) return;
    inited = true;
    var bg = $("#castleBg");
    if (bg) bg.innerHTML = TT.art.castleBackdropSVG();
    renderRoyals();
    var q = $("#castleQueen");
    if (q) {
      q.addEventListener("click", function () {
        var t = royalTitle();
        sfx("click");
        TT.ui.bounce(q);
        queenSay("어서 오세요, " + t.ko + "!", "Welcome to my castle, " + t.en + "! (The Queen)", "eoseo oseyo, " + t.rom + "!", { priority: "tap" });
      });
    }
    var k = $("#castleKing");
    if (k) {
      k.addEventListener("click", function () {
        sfx("click");
        TT.ui.bounce(k);
        TT.ui.say("반가워요! 나는 왕이에요.", "Nice to meet you! I am the King.", "bangawoyo! naneun wangieyo.", "male", { priority: "tap" });
      });
    }
    var th = $("#castleThrone");
    if (th) th.addEventListener("click", sitOnThrone);
    var cr = $("#castleCrown");
    if (cr) cr.addEventListener("click", tryCrown);
    var dr = $("#castleDragon");
    if (dr) {
      dr.innerHTML = TT.art.dragonSVG(130, false);
      dr.addEventListener("click", dragonTap);
    }
    var chest = $("#castleChest");
    if (chest) {
      chest.innerHTML = TT.art.furnitureSVG("treasurechest", { width: 84, height: 84 }) + '<span class="drag-label">보물 Treasure</span>';
      chest.addEventListener("click", chestTap);
    }
    var ball = $("#castleBallBtn");
    if (ball) ball.addEventListener("click", royalBall);
    var ch = $("#castleChar");
    if (ch) {
      ch.addEventListener("click", function () {
        if (onThrone) {
          sitOnThrone();
          return;
        }
        var t = royalTitle();
        sfx("pop");
        TT.ui.bounce(ch);
        meSay("나는 " + t.ko + "!", "I'm a " + t.en.toLowerCase() + "!", "naneun " + t.rom + "!");
      });
    }
  }

  function reset() {
    onThrone = false;
    balling = false;
    var ch = $("#castleChar");
    if (ch) {
      ch.classList.remove("on-throne");
      ch.removeAttribute("data-pose-mode");
    }
    $$("#sceneCastle .world-npc").forEach(function (el) {
      el.classList.remove("dancing");
    });
  }

  function onEnter() {
    init();
    reset();
    chestOpened = false;
    renderRoyals();
    renderCrown();
    renderDock();
    TT.ui.refreshCharacters();
    var t = royalTitle();
    sched(function () {
      queenSay("어서 오세요, " + t.ko + "!", "Welcome to the castle, " + t.en + "! (The Queen)", "eoseo oseyo, " + t.rom + "!", { priority: "queue" });
    }, 900);
  }

  function onLeave() {
    reset();
    returnCrown();
    TT.ui.refreshCharacters();
    ["#bubbleQueen", "#bubbleCastle"].forEach(hideBubble);
  }

  TT.scenes.castle = { init: init, onEnter: onEnter, onLeave: onLeave };
})();
