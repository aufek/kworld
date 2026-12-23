/* The airport, the airplane flight and the countries she can visit. */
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
  function C() {
    return TT.DATA.COUNTRIES;
  }
  function voice() {
    return D().gender === "boy" ? "male" : "female";
  }
  function active(id) {
    var s = $(id);
    return !!(s && s.classList.contains("on"));
  }

  var FLIGHT_MS = 2800;
  var STAMP_COINS = 3;
  /* the country she is visiting (not saved: a reload starts at home) */
  var country = null;
  var flying = false;
  var airportInited = false;
  var tripInited = false;

  function hide(id) {
    var b = $(id);
    if (b) b.classList.remove("show");
  }

  /* =====================================================
     THE FLIGHT
     ===================================================== */
  function faceChip(look, size) {
    var svg = TT.art.renderCharacter({
      outfit: look.outfit,
      hair: look.hair,
      hairColor: look.hairColor,
      skinTone: look.skinTone,
      face: look.face,
      accessories: { head: look.head || null, face: null, back: null },
      expression: "happy",
      pose: "stand",
      width: size,
      height: size
    });
    return svg.replace(/width="\d+" height="\d+" viewBox="0 0 200 260"/, 'width="' + size + '" height="' + size + '" viewBox="34 22 132 132"');
  }
  function followerChip(hm, size) {
    var p = TT.DATA.PEOPLE[hm.key];
    var svg = TT.art.renderNPC({ gender: p.gender, skin: p.skin, hairC: hm.hairC, hair: hm.hair, outfit: hm.outfit, glasses: p.glasses, beard: p.beard, height: size });
    return svg.replace(/width="\d+" height="\d+" viewBox="0 0 200 260"/, 'width="' + size + '" height="' + size + '" viewBox="34 22 132 132"');
  }

  function planeHTML() {
    var d = D();
    var worn = TT.ui.wornAccessories ? TT.ui.wornAccessories() : d.accessories;
    var faces = '<span class="plane-face">' + faceChip({ outfit: d.outfit, hair: d.hair, hairColor: d.hairColor, skinTone: d.skinTone, face: d.face, head: worn && worn.head }, 34) + "</span>";
    (TT.ui.followers ? TT.ui.followers() : []).forEach(function (hm) {
      faces += '<span class="plane-face">' + followerChip(hm, 34) + "</span>";
    });
    return TT.art.planeSVG(330) + '<div class="plane-faces">' + faces + "</div>";
  }

  /* fly off; done() runs once the plane has crossed the sky */
  function fly(titleKo, titleEn, rom, done) {
    var ov = $("#flightOverlay");
    if (!ov || flying) return;
    flying = true;
    $("#flightPlane").innerHTML = planeHTML();
    $("#flightTitle").innerHTML = '<span class="ft-ko">' + titleKo + '</span><span class="ft-en">' + titleEn + "</span>";
    ov.hidden = false;
    ov.classList.remove("go");
    void ov.offsetWidth;
    ov.classList.add("go");
    sfx("plane");
    TT.ui.say(titleKo, titleEn, rom, voice(), { priority: "tap" });
    TT.state.later(function () {
      flying = false;
      endFlight();
      if (done) done();
    }, FLIGHT_MS);
  }
  function endFlight() {
    flying = false;
    var ov = $("#flightOverlay");
    if (!ov) return;
    ov.hidden = true;
    ov.classList.remove("go");
  }

  function flyTo(key) {
    var c = C()[key];
    if (!c || flying) return;
    D().flights = (D().flights || 0) + 1;
    TT.state.save();
    fly(c.ko + "에 가요!", "Off to " + c.name + "!", c.rom + "e gayo!", function () {
      country = key;
      TT.router.goPlace("trip", { silent: true });
    });
  }

  function flyHome() {
    if (flying) return;
    fly("집에 가요!", "Flying home!", "jibe gayo!", function () {
      country = null;
      TT.router.goPlace("airport", { silent: true });
    });
  }

  /* =====================================================
     AIRPORT
     ===================================================== */
  function stampCount() {
    return Object.keys(D().stamps || {}).length;
  }

  function renderBoard() {
    var host = $("#airportBoard");
    if (!host) return;
    var stamps = D().stamps || {};
    var html = '<div class="board-head">✈️ 어디로 가요? <small>Where shall we fly?</small></div><div class="board-grid">';
    TT.DATA.COUNTRY_ORDER.forEach(function (k) {
      var c = C()[k];
      html +=
        '<button type="button" class="board-btn' + (stamps[k] ? " visited" : "") + '" data-fly="' + k + '" aria-label="Fly to ' + c.name + '">' +
        TT.art.flagSVG(k, 40) + '<span class="bb-ko">' + c.ko + '</span><span class="bb-en">' + c.name + "</span>" + (stamps[k] ? '<span class="bb-stamp">✓</span>' : "") + "</button>";
    });
    html += "</div>";
    host.innerHTML = html;
    $$("[data-fly]", host).forEach(function (b) {
      b.addEventListener("click", function () {
        flyTo(b.getAttribute("data-fly"));
      });
    });
  }

  function openPassport() {
    var stamps = D().stamps || {};
    TT.modals.picker.open({
      title: "🛂 여권 · My Passport (" + stampCount() + " / " + TT.DATA.COUNTRY_ORDER.length + ")",
      min: 104,
      items: TT.DATA.COUNTRY_ORDER.map(function (k) {
        var c = C()[k];
        return {
          html: TT.art.stampSVG(k, 64, !!stamps[k]),
          ko: c.ko,
          en: stamps[k] ? c.name : "Not visited yet",
          on: !!stamps[k],
          onPick: function () {
            TT.ui.sayName(c.ko, c.name, c.rom);
          }
        };
      })
    });
  }

  function renderAirportDock() {
    var dock = $("#actionDock");
    if (!dock || !active("#sceneAirport")) return;
    dock.innerHTML =
      '<div class="panel"><h3 class="panel-title">✈️ 공항 · Airport <small>Stamps: ' + stampCount() + " / " + TT.DATA.COUNTRY_ORDER.length + "</small></h3>" +
      "<p>Tap a country on the board to fly there by airplane! Your family members who come along fly with you.</p>" +
      '<div class="btn-row"><button type="button" class="btn" id="passportBtn">🛂 <span class="ko">여권</span> <span class="en">Passport</span></button></div></div>';
    $("#passportBtn", dock).addEventListener("click", openPassport);
  }

  function pilotSay(ko, en, rom, opts) {
    hide("#bubbleAirport");
    TT.ui.displayBubble($("#bubblePilot"), ko, en, rom);
    TT.ui.say(ko, en, rom, "female", opts);
  }

  function airportInit() {
    if (airportInited) return;
    airportInited = true;
    var bg = $("#airportBg");
    if (bg) bg.innerHTML = TT.art.airportBackdropSVG();
    var p = TT.WORLD.PILOT;
    var pilot = $("#airportPilot");
    if (pilot) {
      pilot.innerHTML = TT.art.renderNPC(Object.assign({}, p, { height: p.h })) + '<span class="tag drag-label">' + p.tag + "</span>";
      pilot.addEventListener("click", function () {
        sfx("click");
        TT.ui.bounce(pilot);
        pilotSay("어디로 가요? 비행기를 타요!", "Where are we going? Let's take the airplane! (Captain Lee)", "eodiro gayo? bihaenggireul tayo!", { priority: "tap" });
      });
    }
    var me = $("#airportChar");
    if (me) {
      me.addEventListener("click", function () {
        sfx("pop");
        TT.ui.bounce(me);
        hide("#bubblePilot");
        TT.ui.displayBubble($("#bubbleAirport"), "비행기 타고 싶어요!", "I want to ride the airplane!", "bihaenggi tago sipeoyo!");
        TT.ui.say("비행기 타고 싶어요!", "I want to ride the airplane!", "bihaenggi tago sipeoyo!", voice(), { priority: "tap" });
      });
    }
  }

  TT.scenes.airport = {
    init: airportInit,
    onEnter: function () {
      airportInit();
      endFlight();
      country = null;
      renderBoard();
      renderAirportDock();
      TT.state.later(function () {
        if (active("#sceneAirport")) pilotSay("어서 오세요! 어디로 가요?", "Welcome! Where would you like to fly? (Captain Lee)", "eoseo oseyo! eodiro gayo?", { priority: "queue" });
      }, 900);
    },
    onLeave: function () {
      endFlight();
      hide("#bubblePilot");
      hide("#bubbleAirport");
    },
    flyTo: flyTo
  };

  /* =====================================================
     TRIP (a country)
     ===================================================== */
  function guideLook(key) {
    var looks = {
      japan: { gender: "female", skin: "#ffe9d2", hairC: "#2e2a26", hair: "bun", outfit: "picnic" },
      china: { gender: "male", skin: "#ffe9d2", hairC: "#2e2a26", hair: "short", outfit: "navy" },
      france: { gender: "female", skin: "#ffe9d2", hairC: "#b84a27", hair: "wavy", outfit: "red" },
      usa: { gender: "male", skin: "#a56b45", hairC: "#2e2a26", hair: "cap", capC: "#4db8ff", outfit: "soccer" },
      egypt: { gender: "female", skin: "#d9a06f", hairC: "#2e2a26", hair: "long", outfit: "lemon" },
      australia: { gender: "male", skin: "#f4c79f", hairC: "#f2b134", hair: "short", outfit: "overalls" }
    };
    return looks[key] || looks.japan;
  }

  function guideSay(ko, en, rom, opts) {
    hide("#bubbleTrip");
    TT.ui.displayBubble($("#bubbleGuide"), ko, en, rom);
    TT.ui.say(ko, en, rom, guideLook(country).gender, opts);
  }
  function meSay(ko, en, rom) {
    hide("#bubbleGuide");
    TT.ui.displayBubble($("#bubbleTrip"), ko, en, rom);
    TT.ui.say(ko, en, rom, voice(), { priority: "tap" });
  }

  function sayHello() {
    var c = C()[country];
    if (!c) return;
    sfx("bell");
    hide("#bubbleTrip");
    TT.ui.displayBubble($("#bubbleGuide"), c.helloLocal, c.helloSay + " — that's 안녕하세요 in " + c.name + "!", c.helloSay);
    TT.ui.say("안녕하세요!", c.helloSay + "! That's how you say hello in " + c.name + ".", "annyeonghaseyo!", guideLook(country).gender, { priority: "tap" });
    TT.ui.hearts("sceneTrip", 70);
  }

  function tapLandmark() {
    var c = C()[country];
    var el = $("#tripLandmark");
    sfx("sparkle");
    if (el) TT.ui.bounce(el, "wiggle");
    TT.ui.confetti("sceneTrip");
    meSay("와! " + c.landmark.ko + "!", "Wow! " + c.landmark.en + "!", "wa! " + c.landmark.rom + "!");
  }
  function tapAnimal() {
    var c = C()[country];
    var el = $("#tripAnimal");
    sfx("pop");
    if (el) TT.ui.bounce(el);
    TT.ui.hearts("sceneTrip", 88);
    meSay(c.animal.ko + "야, 안녕!", "Hello, " + c.animal.en.toLowerCase() + "! " + c.animal.sound, c.animal.rom + "ya, annyeong!");
  }
  function tapFood() {
    var c = C()[country];
    var el = $("#tripFood");
    sfx("eat");
    if (el) TT.ui.bounce(el);
    var ch = $("#tripChar");
    if (ch) {
      ch.classList.add("eating-chomp");
      TT.state.later(function () {
        ch.classList.remove("eating-chomp");
      }, 1400);
    }
    TT.ui.floaty("sceneTrip", TT.art.worldFoodSVG(c.food.key, 40), 14, 34);
    meSay(c.food.ko + " 맛있어요!", c.food.en + " — yummy!", c.food.rom + " masisseoyo!");
  }

  function renderTrip() {
    var c = C()[country];
    if (!c) return;
    var bg = $("#tripBg");
    if (bg) bg.innerHTML = TT.art.tripBackdropSVG(country);
    var lm = $("#tripLandmark");
    if (lm) {
      lm.innerHTML = TT.art.landmarkSVG(country, 260) + '<span class="drag-label">' + c.landmark.ko + " " + c.landmark.en + "</span>";
      lm.setAttribute("aria-label", c.landmark.en);
    }
    var an = $("#tripAnimal");
    if (an) {
      an.innerHTML = TT.art.animalSVG(c.animal.key, 104) + '<span class="drag-label">' + c.animal.ko + " " + c.animal.en + "</span>";
      an.setAttribute("aria-label", c.animal.en);
    }
    var fd = $("#tripFood");
    if (fd) {
      fd.innerHTML = TT.art.foodCartSVG(country, 150) + '<span class="cart-food">' + TT.art.worldFoodSVG(c.food.key, 40) + '</span><span class="drag-label">' + c.food.ko + " " + c.food.en + "</span>";
      fd.setAttribute("aria-label", c.food.en);
    }
    var g = $("#tripGuide");
    if (g) g.innerHTML = TT.art.renderNPC(Object.assign({ height: 124, glasses: false }, guideLook(country))) + '<span class="tag drag-label">가이드 · Guide</span>';
    var title = $("#tripTitle");
    if (title) title.innerHTML = TT.art.flagSVG(country, 38) + '<span><b>' + c.ko + "</b> · " + c.name + "</span>";
    var sc = $("#sceneTrip");
    if (sc) sc.className = sc.className.replace(/\btrip-\w+\b/g, "").trim() + " trip-" + country;
  }

  function renderTripDock() {
    var dock = $("#actionDock");
    var c = C()[country];
    if (!dock || !c || !active("#sceneTrip")) return;
    dock.innerHTML =
      '<div class="panel"><h3 class="panel-title">🌏 ' + c.ko + " · " + c.name + " <small>Passport: " + stampCount() + " / " + TT.DATA.COUNTRY_ORDER.length + "</small></h3>" +
      "<p>Tap the " + c.landmark.en + ", the " + c.animal.en.toLowerCase() + " and the food stall. Hello here is <b>" + c.helloLocal + "</b> (" + c.helloSay + ").</p>" +
      '<div class="btn-row">' +
      '<button type="button" class="btn" data-trip="hello">👋 <span class="ko">' + c.helloLocal + '</span> <span class="en">Say hello</span></button>' +
      '<button type="button" class="btn" data-trip="food">🍽️ <span class="ko">' + c.food.ko + '</span> <span class="en">' + c.food.en + "</span></button>" +
      '<button type="button" class="btn" data-trip="passport">🛂 <span class="ko">여권</span> <span class="en">Passport</span></button>' +
      '<button type="button" class="btn good" data-trip="home">✈️ <span class="ko">집으로</span> <span class="en">Fly home</span></button>' +
      "</div></div>";
    $$("[data-trip]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-trip");
        if (k === "hello") sayHello();
        else if (k === "food") tapFood();
        else if (k === "passport") openPassport();
        else if (k === "home") flyHome();
      });
    });
  }

  /* first visit: a passport stamp and a few coins */
  function stampPassport() {
    var d = D();
    var c = C()[country];
    if (d.stamps[country]) return;
    d.stamps[country] = true;
    TT.state.addCoins(STAMP_COINS);
    TT.ui.renderCoins();
    TT.state.save();
    TT.state.later(function () {
      if (!active("#sceneTrip")) return;
      sfx("fanfare");
      TT.ui.coinsBurst("sceneTrip", 50);
      TT.ui.toast("🛂 New passport stamp: " + c.name + "! +" + STAMP_COINS + " coins", "coin");
      if (TT.state.checkStickers) TT.state.checkStickers();
    }, 1200);
  }

  function tripInit() {
    if (tripInited) return;
    tripInited = true;
    var lm = $("#tripLandmark");
    if (lm) lm.addEventListener("click", tapLandmark);
    var an = $("#tripAnimal");
    if (an) an.addEventListener("click", tapAnimal);
    var fd = $("#tripFood");
    if (fd) fd.addEventListener("click", tapFood);
    var g = $("#tripGuide");
    if (g) {
      g.addEventListener("click", function () {
        TT.ui.bounce(g);
        sayHello();
      });
    }
    var home = $("#tripHomeBtn");
    if (home) home.addEventListener("click", flyHome);
    var me = $("#tripChar");
    if (me) {
      me.addEventListener("click", function () {
        var c = C()[country];
        if (!c) return;
        sfx("pop");
        TT.ui.bounce(me);
        meSay(c.ko + "에 왔어요!", "I'm in " + c.name + "!", c.rom + "e wasseoyo!");
      });
    }
  }

  TT.scenes.trip = {
    init: tripInit,
    onEnter: function () {
      tripInit();
      endFlight();
      /* she can only be abroad after a flight; otherwise land at the airport */
      if (!country || !C()[country]) {
        TT.state.later(function () {
          TT.router.goPlace("airport", { silent: true });
        }, 0);
        return;
      }
      renderTrip();
      renderTripDock();
      stampPassport();
      var c = C()[country];
      TT.state.later(function () {
        if (!active("#sceneTrip")) return;
        guideSay(c.helloLocal + " " + "안녕하세요!", c.helloSay + "! Welcome to " + c.name + "!", c.helloSay + " annyeonghaseyo!", { priority: "queue" });
      }, 900);
    },
    onLeave: function () {
      endFlight();
      hide("#bubbleGuide");
      hide("#bubbleTrip");
    },
    country: function () {
      return country;
    }
  };
})();
