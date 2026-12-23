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
      park: "scenePark",
      beach: "sceneBeach",
      ballet: "sceneBallet",
      castle: "sceneCastle",
      airport: "sceneAirport",
      trip: "sceneTrip"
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
    if (place !== "map" && place !== "closet" && place !== "playground" && place !== "trip") {
      data.atPlace = place;
    }
    data.visitedPlaces[place] = true;
    TT.state.missionEvent("visit_places", place);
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
    var map = TT.scenes.map;
    var arrived = function () {
      data.riding = false;
      goPlace(dest);
    };
    /* already on the way somewhere? just change course to the new place */
    if (data.riding && data.place === "map" && map && typeof map.retarget === "function") {
      if (map.retarget(dest, arrived)) return;
    }
    if (data.riding) return;
    if (data.place !== "map" || data.atPlace === dest || !map || typeof map.animateTravel !== "function") {
      goPlace(dest);
      return;
    }
    data.riding = true;
    map.animateTravel(data.atPlace, dest, arrived);
  }

  TT.router = {
    goPlace: goPlace,
    travelTo: travelTo
  };

  /* =====================================================
     STAGE FIT: scale the fixed 900 x 514 canvas to whatever space is left
     ===================================================== */
  var VIEW_W = 900;
  var VIEW_H = 514;
  var MAX_SCALE = 1.5;

  function fitStage() {
    var root = document.documentElement;
    var phone = window.innerWidth <= 600;
    document.body.classList.toggle("phone", phone);
    if (phone) {
      root.style.setProperty("--k", "1");
      TT.stageScale = 1;
      return;
    }
    var area = $("#stageArea");
    if (!area) return;
    var aw = area.clientWidth;
    var ah = area.clientHeight;
    if (!aw || !ah) return;
    var k = Math.max(0.3, Math.min(aw / VIEW_W, ah / VIEW_H, MAX_SCALE));
    k = Math.floor(k * 1000) / 1000;
    if (k !== TT.stageScale) {
      TT.stageScale = k;
      root.style.setProperty("--k", String(k));
    }
  }
  TT.stageScale = 1;
  TT.fitStage = fitStage;

  function wireStageFit() {
    fitStage();
    window.addEventListener("resize", fitStage);
    window.addEventListener("orientationchange", function () {
      setTimeout(fitStage, 120);
    });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(fitStage);
      var area = $("#stageArea");
      if (area) ro.observe(area);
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

    var sl = $("#slowSpeechToggle");
    if (sl) {
      sl.addEventListener("click", function () {
        d.slowSpeech = !d.slowSpeech;
        if (TT.settings) TT.settings.sync();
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

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (TT.modals && TT.modals.book) TT.modals.book.close();
        if (TT.modals && TT.modals.bag) TT.modals.bag.close();
        if (TT.settings) TT.settings.close();
        var piano = $("#pianoModal");
        if (piano) piano.classList.remove("show");
      }
    });
  }

  var booted = false;
  var gameStarted = false;

  function startGame(playerId) {
    if (gameStarted) return;
    gameStarted = true;
    TT.state.selectPlayer(playerId);

    var initList = [
      TT.weather,
      TT.settings,
      TT.missions,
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
      TT.scenes && TT.scenes.park,
      TT.scenes && TT.scenes.beach,
      TT.scenes && TT.scenes.ballet,
      TT.scenes && TT.scenes.castle,
      TT.scenes && TT.scenes.airport,
      TT.scenes && TT.scenes.trip,
      TT.camera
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
    if (TT.settings) TT.settings.sync();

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
    if (TT.ui.renderPlayerChip) TT.ui.renderPlayerChip();

    goPlace("home", { silent: true, noScroll: true });

    TT.ui.say(
      "안녕하세요!",
      "Hello, " + (TT.state.data.playerName || "friend") + "! Tap anything to hear Korean.",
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

  function bootstrap() {
    wireStageFit();
    TT.state.readProfiles();
    if (TT.modals && TT.modals.start) {
      TT.modals.start.show(startGame);
    } else {
      var list = TT.state.listPlayers();
      var id = list.length ? list[0].id : TT.state.createPlayer({ name: "Player", gender: "girl" }).id;
      startGame(id);
    }
  }
  TT.startGame = startGame;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();