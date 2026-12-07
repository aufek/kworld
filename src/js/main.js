(function () {
  var TT = (window.TT = window.TT || {});

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function getController(place) {
    if (!TT.scenes) return null;
    if (TT.WORLD && TT.WORLD.isStore(place)) return TT.scenes.stores || null;
    return TT.scenes[place] || null;
  }

  function sceneDomId(place) {
    if (TT.WORLD && TT.WORLD.isStore(place)) return "sceneStore";
    var map = {
      home: "sceneHome",
      closet: "sceneCloset",
      shop: "sceneShop",
      map: "sceneMap",
      school: "sceneSchool",
      playground: "scenePlayground",
      bakery: "sceneBakery",
      park: "scenePark"
    };
    return map[place] || "sceneHome";
  }

  function goPlace(place, opts) {
    opts = opts || {};
    if (!TT.WORLD || !TT.WORLD.PLACES[place]) place = "home";
    var data = TT.state.data;
    var prev = data.place;

    var prevCtrl = getController(prev);
    if (prevCtrl && typeof prevCtrl.onLeave === "function") {
      try {
        prevCtrl.onLeave(prev);
      } catch (e) {
        if (window.console && console.error) console.error(e);
      }
    }

    TT.state.clearTimers();
    TT.audio.clearQueue();
    TT.ui.hideBubbles();
    if (TT.ui.hideToast) TT.ui.hideToast();
    data.riding = false;

    if (TT.modals && TT.modals.bag && typeof TT.modals.bag.close === "function") {
      TT.modals.bag.close();
    }
    var piano = $("#pianoModal");
    if (piano) piano.classList.remove("show");

    data.place = place;
    if (place !== "map" && place !== "closet" && place !== "playground") {
      data.atPlace = place;
    }
    data.visitedPlaces[place] = true;
    TT.state.setQuestProgress("visit_places", Object.keys(data.visitedPlaces).length);

    var tabHome = $("#tabHome");
    var tabShop = $("#tabShop");
    var tabMap = $("#tabMap");
    var homeActive = place === "home" || place === "closet";
    var shopActive = place === "shop";
    var mapActive = !homeActive && !shopActive;

    if (tabHome) {
      tabHome.classList.toggle("active", homeActive);
      tabHome.setAttribute("aria-selected", String(homeActive));
    }
    if (tabShop) {
      tabShop.classList.toggle("active", shopActive);
      tabShop.setAttribute("aria-selected", String(shopActive));
    }
    if (tabMap) {
      tabMap.classList.toggle("active", mapActive);
      tabMap.setAttribute("aria-selected", String(mapActive));
    }

    var activeId = sceneDomId(place);
    $$(".scene").forEach(function (el) {
      el.classList.toggle("on", el.id === activeId);
    });

    var hintEl = $("#hintText");
    var placeInfo = TT.WORLD.PLACES[place];
    if (hintEl && placeInfo) {
      hintEl.innerHTML = placeInfo.hint;
    }

    var dock = $("#actionDock");
    if (dock) dock.innerHTML = "";

    TT.ui.refreshCharacters();

    var nextCtrl = getController(place);
    if (nextCtrl && typeof nextCtrl.onEnter === "function") {
      try {
        nextCtrl.onEnter(place);
      } catch (e) {
        if (window.console && console.error) console.error(e);
      }
    }

    if (!opts.silent && placeInfo) {
      TT.ui.sayName(placeInfo.ko, placeInfo.en, placeInfo.rom, { priority: "tap" });
    }

    TT.ui.updateBagBadge();
    TT.ui.updateQuestBadge();
    TT.ui.updateWordBadge();
    TT.state.save();

    if (!opts.noScroll && window.scrollTo) {
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (e) {}
    }
  }

  function travelTo(dest) {
    var data = TT.state.data;
    if (data.riding) return;
    if (data.place !== "map" || data.atPlace === dest || !TT.scenes.map || typeof TT.scenes.map.animateTravel !== "function") {
      goPlace(dest);
      return;
    }
    data.riding = true;
    TT.scenes.map.animateTravel(data.atPlace, dest, function () {
      data.riding = false;
      goPlace(dest);
    });
  }

  TT.router = {
    goPlace: goPlace,
    travelTo: travelTo
  };

  function syncTopToggles() {
    var d = TT.state.data;
    var vt = $("#voiceToggle");
    if (vt) {
      vt.classList.toggle("on", !!d.voiceOn);
      vt.setAttribute("aria-pressed", String(!!d.voiceOn));
      vt.textContent = d.voiceOn ? "🔊 Voice" : "🔇 Voice";
    }
    var st = $("#sfxToggle");
    if (st) {
      st.classList.toggle("on", !!d.sfxOn);
      st.setAttribute("aria-pressed", String(!!d.sfxOn));
      st.textContent = d.sfxOn ? "🎵 SFX" : "🔕 SFX";
    }
    var rt = $("#romToggle");
    if (rt) {
      rt.classList.toggle("on", !!d.romOn);
      rt.setAttribute("aria-pressed", String(!!d.romOn));
      rt.textContent = d.romOn ? "Aa Rom" : "가 Only";
    }
    var lt = $("#labelsToggle");
    if (lt) {
      lt.classList.toggle("on", !!d.labelsOn);
      lt.setAttribute("aria-pressed", String(!!d.labelsOn));
      lt.textContent = d.labelsOn ? "🏷️ Labels" : "🏷️ Hidden";
    }
    document.body.classList.toggle("labels-off", !d.labelsOn);

    var sl = $("#slowSpeechToggle");
    if (sl) {
      sl.classList.toggle("on", !!d.slowSpeech);
      sl.setAttribute("aria-pressed", String(!!d.slowSpeech));
      sl.textContent = d.slowSpeech ? "🐢 Slow" : "🐇 Normal";
    }
  }

  function wireShellControls() {
    var d = TT.state.data;

    var tabHome = $("#tabHome");
    var tabShop = $("#tabShop");
    var tabMap = $("#tabMap");
    if (tabHome) tabHome.addEventListener("click", function () { TT.audio.playSFX("click"); goPlace("home"); });
    if (tabShop) tabShop.addEventListener("click", function () { TT.audio.playSFX("click"); goPlace("shop"); });
    if (tabMap) tabMap.addEventListener("click", function () { TT.audio.playSFX("click"); goPlace("map"); });

    var bookBtn = $("#bookBtn");
    if (bookBtn) {
      bookBtn.addEventListener("click", function () {
        TT.audio.playSFX("click");
        if (TT.modals && TT.modals.book) TT.modals.book.open();
      });
    }
    var questsBtn = $("#questsBtn");
    if (questsBtn) {
      questsBtn.addEventListener("click", function () {
        TT.audio.playSFX("click");
        if (TT.modals && TT.modals.quests) TT.modals.quests.open();
      });
    }

    var vt = $("#voiceToggle");
    if (vt) {
      vt.addEventListener("click", function () {
        d.voiceOn = !d.voiceOn;
        if (!d.voiceOn) TT.audio.stopAll();
        syncTopToggles();
        TT.state.save();
        if (d.voiceOn) TT.audio.speakKO(d.lastKo, d.lastGender, { priority: "tap" });
      });
    }

    var st = $("#sfxToggle");
    if (st) {
      st.addEventListener("click", function () {
        d.sfxOn = !d.sfxOn;
        syncTopToggles();
        TT.state.save();
        if (d.sfxOn) TT.audio.playSFX("pop");
      });
    }

    var rt = $("#romToggle");
    if (rt) {
      rt.addEventListener("click", function () {
        d.romOn = !d.romOn;
        syncTopToggles();
        TT.state.save();
        var dRom = $("#dialogueRom");
        if (dRom) {
          dRom.hidden = !(d.romOn && d.lastRom);
          dRom.textContent = d.romOn ? d.lastRom : "";
        }
      });
    }

    var lt = $("#labelsToggle");
    if (lt) {
      lt.addEventListener("click", function () {
        d.labelsOn = !d.labelsOn;
        syncTopToggles();
        TT.state.save();
      });
    }

    var sl = $("#slowSpeechToggle");
    if (sl) {
      sl.addEventListener("click", function () {
        d.slowSpeech = !d.slowSpeech;
        syncTopToggles();
        TT.state.save();
        TT.audio.speakKO(d.lastKo, d.lastGender, { priority: "tap" });
      });
    }

    var sa = $("#speakAgain");
    if (sa) {
      sa.addEventListener("click", function () {
        TT.audio.speakKO(d.lastKo, d.lastGender, { priority: "tap" });
      });
    }

    var resetArmed = false;
    var resetTimer = null;
    var rb = $("#resetSaveBtn");
    if (rb) {
      rb.addEventListener("click", function () {
        if (!resetArmed) {
          resetArmed = true;
          rb.classList.add("armed");
          rb.textContent = "Really erase everything? Tap again to confirm";
          resetTimer = setTimeout(function () {
            resetArmed = false;
            rb.classList.remove("armed");
            rb.textContent = "Start over — erase saved game";
          }, 5500);
          return;
        }
        clearTimeout(resetTimer);
        TT.state.reset();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (TT.modals && TT.modals.book) TT.modals.book.close();
        if (TT.modals && TT.modals.bag) TT.modals.bag.close();
        var piano = $("#pianoModal");
        if (piano) piano.classList.remove("show");
      }
    });
  }

  var booted = false;

  function bootstrap() {
    TT.state.load();
    syncTopToggles();

    var initList = [
      TT.modals && TT.modals.bag,
      TT.modals && TT.modals.book,
      TT.modals && TT.modals.quests,
      TT.modals && TT.modals.stickers,
      TT.scenes && TT.scenes.home,
      TT.scenes && TT.scenes.closet,
      TT.scenes && TT.scenes.shop,
      TT.scenes && TT.scenes.map,
      TT.scenes && TT.scenes.stores,
      TT.scenes && TT.scenes.school,
      TT.scenes && TT.scenes.playground,
      TT.scenes && TT.scenes.bakery,
      TT.scenes && TT.scenes.park
    ];

    var seen = [];
    initList.forEach(function (mod) {
      if (mod && typeof mod.init === "function" && seen.indexOf(mod) < 0) {
        seen.push(mod);
        try {
          mod.init();
        } catch (e) {
          if (window.console && console.error) console.error("Init error:", e);
        }
      }
    });

    wireShellControls();

    TT.state.on("coins", function () {
      TT.ui.renderCoins();
      TT.ui.updateQuestBadge();
      if (TT.state.checkStickers) TT.state.checkStickers();
    });
    TT.state.on("quests", function () {
      TT.ui.updateQuestBadge();
      if (TT.state.checkStickers) TT.state.checkStickers();
    });
    TT.state.on("word-discovered", function () {
      TT.ui.updateWordBadge();
      if (TT.state.checkStickers) TT.state.checkStickers();
    });
    TT.state.on("furniture", function () {
      TT.ui.updateBagBadge();
      if (TT.state.checkStickers) TT.state.checkStickers();
    });
    TT.state.on("sticker-unlocked", function (st) {
      TT.ui.updateQuestBadge();
      if (booted && st) {
        if (TT.audio) TT.audio.playSFX("sparkle");
        TT.ui.toast("🎀 New Sticker! " + st.ko + " · " + st.en, "coin");
      }
    });

    TT.ui.renderCoins();
    TT.ui.updateBagBadge();
    TT.ui.updateQuestBadge();
    TT.ui.updateWordBadge();

    goPlace("home", { silent: true, noScroll: true });

    TT.ui.say(
      "안녕하세요!",
      "Hello! Tap anything to hear Korean — explore your 4-room house, shops, school, bakery & park!",
      "annyeonghaseyo!",
      "female",
      { priority: "tap" }
    );

    setTimeout(function () {
      booted = true;
    }, 800);

    setInterval(TT.state.save, 4000);
    window.addEventListener("pagehide", TT.state.save);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) TT.state.save();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
