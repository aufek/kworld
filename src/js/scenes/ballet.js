(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }
  function sfx(name) {
    if (TT.audio) TT.audio.playSFX(name);
  }
  function refreshChars() {
    if (TT.ui && TT.ui.refreshCharacters) TT.ui.refreshCharacters();
  }

  /* the five moves Ms Bora calls out; each one is also a pose she can hold */
  var MOVES = {
    tiptoe: { icon: "🩰", pose: "tiptoe", ko: "발끝으로 서요!", en: "Stand on tiptoe!", rom: "balkkeuteuro seoyo!", btnKo: "발끝으로 서요", btnEn: "Tiptoe" },
    spin: { icon: "🌀", pose: "spin", ko: "돌아요!", en: "Spin around!", rom: "dorayo!", btnKo: "돌아요", btnEn: "Spin" },
    jump: { icon: "🤸", pose: "jump", ko: "뛰어요!", en: "Jump!", rom: "ttwieoyo!", btnKo: "뛰어요", btnEn: "Jump" },
    dance: { icon: "💃", pose: "dance", ko: "춤춰요!", en: "Dance!", rom: "chumchwoyo!", btnKo: "춤춰요", btnEn: "Dance" },
    bow: { icon: "🙇", pose: "bow", ko: "인사해요!", en: "Take a bow!", rom: "insahaeyo!", btnKo: "인사해요", btnEn: "Bow" }
  };
  var MOVE_ORDER = ["tiptoe", "spin", "jump", "dance", "bow"];
  var ROUTINE_LENGTH = 4;
  var ROUTINE_COINS = 3;
  var MOVE_MS = 1800; /* how long a move is held during class */
  var RETRY_MS = 1500;

  var inited = false;
  var classOn = false;
  var locked = false;
  var seq = [];
  var idx = 0;
  /* the move she is holding outside class; she keeps it until the player says otherwise */
  var held = null;
  /* bumped whenever a class starts or stops, so a timer from an old class never fires into a new one */
  var token = 0;

  function sceneActive() {
    var s = $("#sceneBallet");
    return !!(s && s.classList.contains("on"));
  }
  function sched(fn, ms) {
    return TT.state.later(function () {
      if (sceneActive()) fn();
    }, ms);
  }
  function schedClass(fn, ms) {
    var mine = token;
    return sched(function () {
      if (mine === token) fn();
    }, ms);
  }
  function T() {
    return TT.WORLD.BALLET_TEACHER;
  }
  function routines() {
    return (TT.state.data.questProgress || {}).ballet_routines || 0;
  }

  /* ---------- speech ---------- */
  /* one bubble at a time, so on a phone they never sit on top of each other */
  function hideBubble(id) {
    var b = $(id);
    if (b) b.classList.remove("show");
  }
  function teacherBubble(ko, en, rom) {
    hideBubble("#bubbleBallet");
    TT.ui.displayBubble($("#bubbleBalletTeacher"), ko, en, rom);
  }
  function teacherSay(ko, en, rom, opts) {
    teacherBubble(ko, en, rom);
    TT.ui.say(ko, en, rom, "female", opts);
  }
  function childBubble(ko, en, rom) {
    hideBubble("#bubbleBalletTeacher");
    TT.ui.displayBubble($("#bubbleBallet"), ko, en, rom);
  }

  /* ---------- her pose ---------- */
  function setPose(key) {
    var ch = $("#balletChar");
    if (!ch) return;
    var mode = key ? MOVES[key].pose : "";
    if ((ch.getAttribute("data-pose-mode") || "") === mode) return;
    if (mode) ch.setAttribute("data-pose-mode", mode);
    else ch.removeAttribute("data-pose-mode");
    refreshChars();
  }

  /* ---------- the class ---------- */
  function makeRoutine() {
    var out = [];
    var last = "";
    while (out.length < ROUTINE_LENGTH) {
      var k = MOVE_ORDER[Math.floor(Math.random() * MOVE_ORDER.length)];
      if (k === last) continue;
      out.push(k);
      last = k;
    }
    return out;
  }

  function renderStars() {
    var host = $("#balletStars");
    if (!host) return;
    if (!seq.length) {
      host.innerHTML = "";
      host.classList.remove("show");
      return;
    }
    host.innerHTML = seq
      .map(function (k, i) {
        return '<span class="bs' + (i < idx ? " done" : i === idx ? " now" : "") + '">' + (i < idx ? "⭐" : "☆") + "</span>";
      })
      .join("");
    host.classList.add("show");
  }

  function renderClassBtn() {
    var b = $("#balletClassBtn");
    if (!b) return;
    b.textContent = classOn ? "✋ 그만 · Stop" : "🩰 수업 시작 · Start Class";
    b.classList.toggle("on", classOn);
  }

  function callMove() {
    if (!classOn) return;
    var m = MOVES[seq[idx]];
    locked = false;
    renderStars();
    renderDock();
    teacherSay(m.ko, m.en, m.rom);
  }

  function startClass() {
    if (classOn) return;
    token++;
    held = null;
    setPose(null);
    classOn = true;
    locked = true; /* wait for the first call */
    seq = makeRoutine();
    idx = 0;
    renderStars();
    renderClassBtn();
    renderDock();
    var t = T();
    teacherSay(t.startKo, t.startEn, t.startRom);
    sfx("bell");
    schedClass(callMove, 1500);
  }

  function stopClass() {
    token++;
    classOn = false;
    locked = false;
    seq = [];
    idx = 0;
    setPose(null);
    renderStars();
    renderClassBtn();
    renderDock();
  }

  /* the routine is done: reward, celebrate, then tidy the stars away */
  function finishClass() {
    var t = T();
    idx = seq.length;
    classOn = false;
    locked = true;
    setPose(null);
    renderStars();
    renderClassBtn();
    renderDock();
    TT.state.bumpQuest("ballet_routines", 1);
    TT.state.addCoins(ROUTINE_COINS);
    TT.ui.renderCoins();
    sfx("fanfare");
    TT.ui.confetti("sceneBallet");
    TT.ui.coinsBurst("sceneBallet", 46);
    teacherSay(t.doneKo, t.doneEn, t.doneRom);
    TT.ui.toast("Routine complete! +" + ROUTINE_COINS + " coins", "coin");
    var mine = token;
    sched(function () {
      if (mine !== token) return;
      seq = [];
      idx = 0;
      locked = false;
      renderStars();
    }, 2400);
  }

  function answer(key) {
    var m = MOVES[key];
    if (!m) return;
    if (!classOn) {
      tryMove(key);
      return;
    }
    if (locked) return;
    var t = T();
    locked = true;
    if (key === seq[idx]) {
      setPose(key);
      childBubble(m.ko, m.en, m.rom);
      sfx("sparkle");
      TT.ui.hearts("sceneBallet", 52);
      teacherSay(t.goodKo, t.goodEn, t.goodRom, { priority: "queue" });
      idx++;
      renderStars();
      schedClass(function () {
        setPose(null);
        if (idx >= seq.length) finishClass();
        else callMove();
      }, MOVE_MS);
    } else {
      sfx("error");
      teacherSay(t.retryKo, t.retryEn, t.retryRom);
      schedClass(callMove, RETRY_MS);
    }
  }

  /* outside class: try a move for fun, and hold it */
  function tryMove(key) {
    var m = MOVES[key];
    held = key;
    setPose(key);
    sfx("pop");
    TT.ui.say(m.ko, m.en, m.rom, "female", { priority: "tap" });
    childBubble(m.ko, m.en, m.rom);
    TT.ui.hearts("sceneBallet", 52);
    renderDock();
  }

  function onChildTap(e) {
    e.stopPropagation();
    if (held && !classOn) {
      held = null;
      setPose(null);
      sfx("pop");
      TT.ui.say("쉬어요", "Rest", "swieoyo", "female", { priority: "tap" });
      childBubble("쉬어요", "Rest", "swieoyo");
      renderDock();
      return;
    }
    sfx("pop");
    TT.ui.say("발레", "Ballet", "balle", "female", { priority: "tap" });
    childBubble("발레", "Ballet", "balle");
    TT.ui.hearts("sceneBallet", 52);
  }

  function onTeacherTap() {
    var t = T();
    sfx("click");
    if (classOn && !locked && seq[idx]) {
      var m = MOVES[seq[idx]];
      teacherSay(m.ko, m.en, m.rom);
      return;
    }
    teacherSay(t.greetKo, t.greetEn, t.greetRom, { priority: "tap" });
  }

  function onMusicTap() {
    var box = $("#balletMusic");
    sfx("musicbox");
    TT.ui.say("음악", "Music", "eumak", "female", { priority: "tap" });
    TT.ui.hearts("sceneBallet", 78);
    if (box) {
      box.classList.remove("playing");
      void box.offsetWidth;
      box.classList.add("playing");
      TT.state.later(function () {
        box.classList.remove("playing");
      }, 2400);
    }
  }

  /* ---------- dock ---------- */
  function renderDock() {
    var dock = $("#actionDock");
    if (!dock || !sceneActive()) return;
    var text = classOn
      ? "Listen to Ms Bora, then tap the move you hear! (" + Math.min(idx + 1, seq.length) + " / " + seq.length + ")"
      : held
        ? "She keeps the pose until you tap her. Press Start Class for a routine!"
        : "Press Start Class, or tap a move to try it. Finish 2 routines for a mission!";
    var html =
      '<div class="panel"><h3 class="panel-title">🩰 발레 교실 · Ballet <small>Routines: ' + routines() + "</small></h3>" +
      "<p>" + text + "</p>" +
      '<div class="btn-row">';
    if (classOn) html += '<button type="button" class="btn warn" data-again aria-label="Hear it again">🔊 다시 · Again</button>';
    MOVE_ORDER.forEach(function (k) {
      var m = MOVES[k];
      html +=
        '<button type="button" class="btn' + (held === k && !classOn ? " good" : "") + '" data-move="' + k + '" aria-label="' + m.btnEn + '">' +
        m.icon + ' <span class="ko">' + m.btnKo + '</span> <span class="en">' + m.btnEn + "</span></button>";
    });
    html += "</div></div>";
    dock.innerHTML = html;
    var again = $("[data-again]", dock);
    if (again) again.addEventListener("click", onTeacherTap);
    $$("[data-move]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        answer(b.getAttribute("data-move"));
      });
    });
  }

  /* ---------- lifecycle ---------- */
  function renderBackdrop() {
    var bg = $("#balletBg");
    if (bg) bg.innerHTML = TT.art.balletBackdropSVG();
  }

  function init() {
    if (inited) return;
    inited = true;
    renderBackdrop();

    var teacherEl = $("#balletTeacher");
    if (teacherEl) {
      var t = T();
      var npc = {};
      Object.keys(t).forEach(function (k) {
        npc[k] = t[k];
      });
      npc.height = t.h;
      teacherEl.innerHTML = TT.art.renderNPC(npc) + '<span class="tag drag-label">' + t.tag + "</span>";
      teacherEl.addEventListener("click", onTeacherTap);
    }
    var music = $("#balletMusic");
    if (music) {
      music.innerHTML = TT.art.balletMusicSVG() + '<span class="drag-label">음악 Music</span>';
      music.addEventListener("click", onMusicTap);
    }
    var ch = $("#balletChar");
    if (ch) ch.addEventListener("click", onChildTap);
    var btn = $("#balletClassBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        sfx("click");
        if (classOn) stopClass();
        else startClass();
      });
    }
  }

  function reset() {
    token++;
    classOn = false;
    locked = false;
    seq = [];
    idx = 0;
    held = null;
    var ch = $("#balletChar");
    if (ch) ch.removeAttribute("data-pose-mode");
    renderStars();
    renderClassBtn();
  }

  function onEnter() {
    init();
    reset();
    renderDock();
    var t = T();
    sched(function () {
      teacherBubble(t.greetKo, t.greetEn, t.greetRom);
      TT.ui.say(t.greetKo, t.greetEn, t.greetRom, "female", { priority: "queue" });
    }, 900);
    sched(function () {
      childBubble(t.girlKo, t.girlEn, t.girlRom);
    }, 3300);
  }

  function onLeave() {
    reset();
    ["#bubbleBalletTeacher", "#bubbleBallet"].forEach(function (id) {
      var b = $(id);
      if (b) b.classList.remove("show");
    });
    var box = $("#balletMusic");
    if (box) box.classList.remove("playing");
  }

  TT.scenes.ballet = { init: init, onEnter: onEnter, onLeave: onLeave, renderBackdrop: renderBackdrop };
})();
