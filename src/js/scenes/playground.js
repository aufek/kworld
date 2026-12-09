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
  /* which ride she is on right now; she stays there until the player takes her off */
  var currentRide = null;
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

  var RIDE_CLASSES = ["at-slide", "slide-down", "at-swing", "at-seesaw", "at-sandbox", "at-tramp", "jumping"];
  /* ground spots the character walks to before hopping on (percent of stage) */
  var RIDE_SPOTS = {
    slide: { left: 21, bottom: 8 },
    swing: { left: 48.5, bottom: 12 },
    seesaw: { left: 20, bottom: 10 },
    sandbox: { left: 63, bottom: 11 },
    tramp: { left: 83, bottom: 12 }
  };
  var HOME_SPOT = { left: 46, bottom: 8 };
  var WALK_MS = 550;

  function clearTimers() {
    rideTimers.forEach(function (id) {
      clearTimeout(id);
    });
    rideTimers = [];
  }

  function stopEquip() {
    $$("#equipSwing .swing-move").forEach(function (g) {
      g.classList.remove("swinging");
    });
    $$("#equipSeesaw .seesaw-plank").forEach(function (g) {
      g.classList.remove("tilting");
    });
  }

  function clearPoseMode(ch) {
    var had = ch.hasAttribute("data-pose-mode") || ch.classList.contains("char-facing-left");
    ch.removeAttribute("data-pose-mode");
    ch.classList.remove("char-facing-left");
    if (had && TT.ui.refreshCharacters) TT.ui.refreshCharacters();
  }

  /* instant clean reset (scene enter / leave) */
  function resetPlay() {
    clearTimers();
    currentRide = null;
    var ch = $("#playChar");
    if (ch) {
      RIDE_CLASSES.forEach(function (c) {
        ch.classList.remove(c);
      });
      ch.style.transition = "none";
      ch.style.left = "";
      ch.style.bottom = "";
      void ch.offsetWidth;
      ch.style.transition = "";
      clearPoseMode(ch);
    }
    stopEquip();
  }

  /* where the character is right now (percent), even mid-ride/animation */
  function currentSpot(ch) {
    var parent = ch.offsetParent || ch.parentNode;
    var pw = (parent && parent.clientWidth) || 0;
    var ph = (parent && parent.clientHeight) || 0;
    var cs = window.getComputedStyle ? getComputedStyle(ch) : null;
    var l = cs ? parseFloat(cs.left) : NaN;
    var b = cs ? parseFloat(cs.bottom) : NaN;
    if (cs && /%$/.test(cs.left)) l = l * pw / 100;
    if (cs && /%$/.test(cs.bottom)) b = b * ph / 100;
    if (!pw || !ph || isNaN(l) || isNaN(b)) {
      var il = parseFloat(ch.style.left);
      var ib = parseFloat(ch.style.bottom);
      return { left: isNaN(il) ? HOME_SPOT.left : il, bottom: isNaN(ib) ? HOME_SPOT.bottom : ib };
    }
    return { left: (l / pw) * 100, bottom: (b / ph) * 100 };
  }

  /* freeze the character at its visual spot (inline), then drop the ride classes */
  function freezeAtCurrent(ch) {
    var p = currentSpot(ch);
    ch.style.transition = "none";
    ch.style.left = p.left + "%";
    ch.style.bottom = p.bottom + "%";
    RIDE_CLASSES.forEach(function (c) {
      ch.classList.remove(c);
    });
    void ch.offsetWidth;
    return p;
  }

  /* smooth walk to a ground spot; calls done() after arriving */
  function walkTo(ch, spot, done) {
    var from = freezeAtCurrent(ch);
    var near = Math.abs(from.left - spot.left) < 0.5 && Math.abs(from.bottom - spot.bottom) < 0.5;
    if (near) {
      ch.style.transition = "";
      clearPoseMode(ch);
      if (done) done();
      return;
    }
    ch.classList.toggle("char-facing-left", spot.left < from.left);
    ch.setAttribute("data-pose-mode", "walk");
    if (TT.ui.refreshCharacters) TT.ui.refreshCharacters();
    ch.style.transition = "left 0.55s ease-in-out, bottom 0.55s ease-in-out";
    ch.style.left = spot.left + "%";
    ch.style.bottom = spot.bottom + "%";
    sched(function () {
      clearPoseMode(ch);
      if (done) done();
    }, WALK_MS);
  }

  /* hand the position over from inline styles to a ride class without a jump */
  function enterRideClass(ch, cls, transition) {
    ch.style.transition = transition == null ? "" : transition;
    ch.style.left = "";
    ch.style.bottom = "";
    ch.classList.add(cls);
  }

  /* ride over: stroll back to the default spot, then hand back to CSS */
  function finishRide() {
    var ch = $("#playChar");
    clearTimers();
    stopEquip();
    currentRide = null;
    renderDock();
    if (!ch) return;
    walkTo(ch, HOME_SPOT, function () {
      ch.style.transition = "none";
      ch.style.left = "";
      ch.style.bottom = "";
      void ch.offsetWidth;
      ch.style.transition = "";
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
    /* already swinging / seesawing / bouncing: just stay put, no hop down and up */
    if (currentRide === kind && (kind === "swing" || kind === "seesaw" || kind === "tramp")) {
      say(r);
      sfx("pop");
      return;
    }
    clearTimers();
    stopEquip();
    currentRide = kind;

    /* record the ride right away so quick taps always count */
    markPlayed(kind);

    walkTo(ch, RIDE_SPOTS[kind], function () {
      startRide(kind, r, ch);
    });
  }

  /* player lifts her off the equipment */
  function getOff() {
    if (!currentRide) return;
    sfx("pop");
    TT.ui.sayName("내려요", "Getting off!", "naeryeoyo");
    TT.ui.displayBubble($("#bubblePlay"), "내려요", "Getting off!", "naeryeoyo");
    finishRide();
  }

  function startRide(kind, r, ch) {
    if (!sceneActive()) return;
    if (kind === "slide") {
      say(r);
      /* short climb up the ladder, then whoosh down */
      enterRideClass(ch, "at-slide", "left 0.2s ease-out, bottom 0.2s ease-out");
      sched(function () {
        ch.style.transition = "";
        ch.classList.add("slide-down");
        sfx("whoosh");
      }, 200);
      sched(function () {
        TT.ui.bounce(ch, "bounce");
      }, 1350);
    } else if (kind === "swing") {
      say(r);
      enterRideClass(ch, "at-swing");
      var sw = $("#equipSwing .swing-move");
      if (sw) sw.classList.add("swinging");
      sfx("whoosh");
    } else if (kind === "seesaw") {
      say(r);
      enterRideClass(ch, "at-seesaw");
      var plank = $("#equipSeesaw .seesaw-plank");
      if (plank) plank.classList.add("tilting");
      sfx("pop");
    } else if (kind === "sandbox") {
      sandboxLevel = (sandboxLevel + 1) % 4;
      renderSandbox();
      enterRideClass(ch, "at-sandbox");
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
    } else if (kind === "tramp") {
      say(r);
      enterRideClass(ch, "at-tramp");
      sfx("pop");
      TT.ui.hearts("scenePlayground", 85);
    }
  }

  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var html =
      '<div class="panel"><h3 class="panel-title">🎠 놀이터 · Playground <small>Rides tried: ' + triedCount() + " / 5</small></h3>" +
      "<p>" + (currentRide
        ? "She stays on the " + RIDES[currentRide].en.toLowerCase() + " until you take her off. Tap her, or press Get off."
        : "Tap a ride on the stage or use these buttons. Try 3 different rides for a quest reward!") + "</p>" +
      '<div class="btn-row">';
    if (currentRide) {
      html += '<button type="button" class="btn warn" data-getoff aria-label="Get off">🙋 내려요 · Get off</button>';
    }
    RIDE_ORDER.forEach(function (k) {
      var r = RIDES[k];
      var done = TT.state.data.playgroundPlayed && TT.state.data.playgroundPlayed[k];
      html +=
        '<button type="button" class="btn' + (done ? " good" : "") + '" data-ride="' + k + '" title="' + r.en + '" aria-label="' + r.en + '">' +
        r.icon + " " + r.ko + (done ? " ✓" : "") + "</button>";
    });
    html += "</div></div>";
    dock.innerHTML = html;
    var off = $("[data-getoff]", dock);
    if (off) off.addEventListener("click", getOff);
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

    /* tap her, or tap empty ground/sky, to take her off the equipment */
    var pc = $("#playChar");
    if (pc) pc.addEventListener("click", function (e) {
      e.stopPropagation();
      getOff();
    });
    var scene = $("#scenePlayground");
    if (scene) scene.addEventListener("click", function (e) {
      if (!currentRide) return;
      if (e.target.closest && e.target.closest("[id^=equip], .bf, #playChar, button, .bubble, .panel")) return;
      getOff();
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
