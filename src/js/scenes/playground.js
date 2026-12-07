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

  var RIDES = {
    slide: { id: "#equipSlide", ko: "미끄럼틀", en: "Slide", rom: "mikkeureomteul", icon: "🎢" },
    swing: { id: "#equipSwing", ko: "그네", en: "Swing", rom: "geune", icon: "🎈" },
    seesaw: { id: "#equipSeesaw", ko: "시소", en: "Seesaw", rom: "siso", icon: "⚖️" },
    sandbox: { id: "#equipSandbox", ko: "모래놀이", en: "Sandbox", rom: "moraenori", icon: "🏖️" },
    tramp: { id: "#equipTrampoline", ko: "트램펄린", en: "Trampoline", rom: "teuraempeollin", icon: "🤸" }
  };
  var RIDE_ORDER = ["slide", "swing", "seesaw", "sandbox", "tramp"];

  var BUTTERFLY_COLORS = ["#ff9ec0", "#b388ff", "#ffd23f", "#4db8ff"];
  var BUTTERFLY_POS = [
    { left: "18%", top: "14%" },
    { left: "40%", top: "26%" },
    { left: "58%", top: "12%" },
    { left: "74%", top: "30%" }
  ];

  var sandboxLevel = 0;
  var rideTimers = [];
  var inited = false;

  function sceneActive() {
    var s = $("#scenePlayground");
    return !!(s && s.classList.contains("on"));
  }

  /* timers go through TT.state.later (cleared by the router on exit);
     we also remember the ids so resetPlay() can cancel a ride mid-way */
  function sched(fn, ms) {
    var id = TT.state.later(function () {
      var i = rideTimers.indexOf(id);
      if (i >= 0) rideTimers.splice(i, 1);
      fn();
    }, ms);
    rideTimers.push(id);
    return id;
  }

  function resetPlay() {
    rideTimers.forEach(function (id) {
      clearTimeout(id);
    });
    rideTimers = [];
    var ch = $("#playChar");
    if (ch) {
      ["at-slide", "slide-down", "at-swing", "at-seesaw", "at-sandbox", "at-tramp", "jumping"].forEach(function (c) {
        ch.classList.remove(c);
      });
    }
    $$("#equipSwing .swing-move").forEach(function (g) {
      g.classList.remove("swinging");
    });
    $$("#equipSeesaw .seesaw-plank").forEach(function (g) {
      g.classList.remove("tilting");
    });
  }

  function equipHTML(svg, label) {
    return svg + '<span class="drag-label">' + label + "</span>";
  }

  function renderSandbox() {
    var host = $("#equipSandbox");
    if (host) host.innerHTML = equipHTML(TT.art.playgroundSVG.sandbox(sandboxLevel), "모래놀이 Sandbox");
  }

  function triedCount() {
    return Object.keys(TT.state.data.playgroundPlayed || {}).length;
  }

  function markPlayed(kind) {
    var d = TT.state.data;
    if (!d.playgroundPlayed) d.playgroundPlayed = {};
    d.playgroundPlayed[kind] = true;
    TT.state.setQuestProgress("playground_rides", Object.keys(d.playgroundPlayed).length);
    TT.state.save();
    if (TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();
    renderDock();
  }

  function say(r) {
    TT.ui.sayName(r.ko, r.en, r.rom);
    TT.ui.displayBubble($("#bubblePlay"), r.ko, r.en, r.rom);
  }

  function ride(kind) {
    var r = RIDES[kind];
    var ch = $("#playChar");
    if (!r || !ch) return;
    resetPlay();

    if (kind === "slide") {
      say(r);
      ch.classList.add("at-slide");
      sched(function () {
        ch.classList.add("slide-down");
        sfx("whoosh");
      }, 350);
      sched(function () {
        resetPlay();
        TT.ui.bounce(ch, "bounce");
      }, 1500);
    } else if (kind === "swing") {
      say(r);
      ch.classList.add("at-swing");
      var sw = $("#equipSwing .swing-move");
      if (sw) sw.classList.add("swinging");
      sfx("whoosh");
      sched(resetPlay, 3400);
    } else if (kind === "seesaw") {
      say(r);
      ch.classList.add("at-seesaw");
      var plank = $("#equipSeesaw .seesaw-plank");
      if (plank) plank.classList.add("tilting");
      sfx("pop");
      sched(resetPlay, 3200);
    } else if (kind === "sandbox") {
      sandboxLevel = (sandboxLevel + 1) % 4;
      renderSandbox();
      ch.classList.add("at-sandbox");
      sfx("pop");
      if (sandboxLevel === 0) {
        r = RIDES.sandbox;
        say(r);
        TT.ui.toast("The sand is smooth again — build a new castle!", "");
      } else {
        var castle = { ko: "모래성", en: "Sandcastle", rom: "moraeseong" };
        say(castle);
        if (sandboxLevel < 3) TT.ui.toast("Sand building: step " + sandboxLevel + " / 3", "");
      }
      if (sandboxLevel === 3) {
        sfx("sparkle");
        TT.ui.confetti("scenePlayground");
        TT.state.addCoins(2);
        if (TT.ui.renderCoins) TT.ui.renderCoins();
        TT.ui.toast("Sandcastle finished! +2 bonus coins", "coin");
      }
      sched(resetPlay, 2600);
    } else if (kind === "tramp") {
      say(r);
      ch.classList.add("at-tramp");
      sfx("pop");
      TT.ui.hearts("scenePlayground", 85);
      sched(resetPlay, 2800);
    }

    markPlayed(kind);
  }

  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var html =
      '<div class="panel"><h3 class="panel-title">🎠 놀이터 · Playground <small>Rides tried: ' + triedCount() + " / 5</small></h3>" +
      "<p>Tap a ride on the stage or use these buttons. Try 3 different rides for a quest reward!</p>" +
      '<div class="btn-row">';
    RIDE_ORDER.forEach(function (k) {
      var r = RIDES[k];
      var done = TT.state.data.playgroundPlayed && TT.state.data.playgroundPlayed[k];
      html +=
        '<button type="button" class="btn' + (done ? " good" : "") + '" data-ride="' + k + '" aria-label="' + r.en + '">' +
        r.icon + " " + r.ko + " · " + r.en + (done ? " ✓" : "") + "</button>";
    });
    html += "</div></div>";
    dock.innerHTML = html;
    $$("[data-ride]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        ride(b.getAttribute("data-ride"));
      });
    });
  }

  function init() {
    if (inited) return;
    inited = true;
    var P = TT.art.playgroundSVG;

    var slide = $("#equipSlide");
    var swing = $("#equipSwing");
    var seesaw = $("#equipSeesaw");
    var tramp = $("#equipTrampoline");
    if (slide) slide.innerHTML = equipHTML(P.slide(), "미끄럼틀 Slide");
    if (swing) swing.innerHTML = equipHTML(P.swing(false), "그네 Swing");
    if (seesaw) seesaw.innerHTML = equipHTML(P.seesaw(false), "시소 Seesaw");
    if (tramp) tramp.innerHTML = equipHTML(P.trampoline(), "트램펄린 Trampoline");
    renderSandbox();

    RIDE_ORDER.forEach(function (k) {
      var el = $(RIDES[k].id);
      if (el) {
        el.addEventListener("click", function () {
          ride(k);
        });
      }
    });

    var layer = $("#butterfliesLayer");
    if (layer) {
      layer.innerHTML = "";
      BUTTERFLY_COLORS.forEach(function (color, i) {
        var b = document.createElement("div");
        b.className = "bf";
        b.setAttribute("role", "button");
        b.setAttribute("tabindex", "0");
        b.setAttribute("aria-label", "Butterfly");
        b.style.left = BUTTERFLY_POS[i].left;
        b.style.top = BUTTERFLY_POS[i].top;
        b.innerHTML = P.butterfly(color);
        var tap = function () {
          TT.ui.sayName("나비", "Butterfly", "nabi");
          TT.ui.displayBubble($("#bubblePlay"), "나비", "Butterfly", "nabi");
          sfx("sparkle");
          TT.ui.hearts("scenePlayground");
        };
        b.addEventListener("click", tap);
        b.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            tap();
          }
        });
        layer.appendChild(b);
      });
    }

    var back = $("#classroomBtn");
    if (back) {
      back.addEventListener("click", function () {
        sfx("click");
        TT.router.goPlace("school");
      });
    }
  }

  function onEnter() {
    init();
    resetPlay();
    renderDock();
  }

  function onLeave() {
    resetPlay();
    var b = $("#bubblePlay");
    if (b) b.classList.remove("show");
  }

  TT.scenes.playground = { init: init, onEnter: onEnter, onLeave: onLeave };
})();
