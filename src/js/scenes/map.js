(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var PIN_SVG =
    '<svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 36 C15 36 3 23 3 14 A12 12 0 1 1 27 14 C27 23 15 36 15 36Z" fill="#ff6b9d" stroke="#3d2c29" stroke-width="3"/>' +
    '<circle cx="15" cy="14" r="4.6" fill="#fff"/></svg>';

  var TRAVEL_LINES = {
    walk: { ko: "걸어가요!", en: "I'm walking!", rom: "georeogayo!", sfx: "whoosh", cls: "walking" },
    bike: { ko: "자전거 타요!", en: "I'm riding my bike!", rom: "jajeongeo tayo!", sfx: "bell", cls: "riding" },
    car: { ko: "부릉부릉!", en: "Vroom vroom!", rom: "bureungbureung!", sfx: "horn", cls: "driving" }
  };

  var inited = false;

  /* ---------- helpers ---------- */
  function loopIndex(key) {
    var loop = TT.WORLD.ROAD_LOOP;
    var k = key === "closet" ? "home" : key === "playground" ? "school" : key;
    for (var i = 0; i < loop.length; i++) {
      if (loop[i].k === k) return i;
    }
    return 0;
  }

  function pct(pt) {
    var v = TT.WORLD.MAP_VIEW;
    return { x: (pt.x / v.w) * 100, y: (pt.y / v.h) * 100 };
  }

  function travelMode() {
    var v = D().vehicle && TT.DATA.VEHICLES[D().vehicle];
    if (v && v.type === "car") return "car";
    if (v && v.type === "bike") return "bike";
    return "walk";
  }

  /* ---------- building buttons ---------- */
  function renderBuildings() {
    var host = $("#mapBuildings");
    if (!host) return;
    host.innerHTML = "";
    TT.WORLD.MAP_BUILDINGS.forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-building";
      btn.dataset.goto = b.key;
      btn.style.left = b.xPct + "%";
      btn.style.top = b.yPct + "%";
      btn.setAttribute("aria-label", b.en + " " + b.ko);
      btn.innerHTML = TT.art.mapBuildingSVG(b.key) + '<span class="map-label"><span class="ml-ko">' + b.ko + '</span><span class="ml-en"> · ' + b.en + '</span></span>';
      btn.addEventListener("click", function () {
        TT.router.travelTo(b.key);
      });
      host.appendChild(btn);
    });
  }

  function updatePin(atPlace) {
    var key = atPlace || D().atPlace || "home";
    var pin = $("#mapPin");
    var pos = TT.WORLD.PLACE_POS[key] || TT.WORLD.PLACE_POS.home;
    var here = key === "closet" ? "home" : key === "playground" ? "school" : key;
    if (pin) {
      if (!pin.firstChild) pin.innerHTML = PIN_SVG;
      pin.style.left = pos.x + "%";
      pin.style.top = pos.y + "%";
    }
    Array.prototype.forEach.call(document.querySelectorAll("#mapBuildings .map-building"), function (el) {
      el.classList.toggle("here", el.dataset.goto === here);
    });
  }

  /* ---------- dock ---------- */
  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var d = D();
    var here = d.atPlace === "closet" ? "home" : d.atPlace === "playground" ? "school" : d.atPlace;
    var veh = d.vehicle && TT.DATA.VEHICLES[d.vehicle];
    dock.innerHTML = "";

    var ride = document.createElement("div");
    ride.className = "panel";
    ride.innerHTML =
      '<h3 class="panel-title">' +
      (veh ? (veh.type === "car" ? "🚗" : "🚲") : "🚶") +
      " Your ride · " +
      (veh ? veh.ko : "걷기") +
      "</h3>";
    var rideRow = document.createElement("div");
    rideRow.className = "btn-row";
    rideRow.style.alignItems = "center";
    if (veh) {
      var art = document.createElement("span");
      art.innerHTML = TT.art.vehicleSVG(d.vehicle, 64);
      rideRow.appendChild(art);
    }
    var txt = document.createElement("span");
    txt.style.cssText = "font:700 14px var(--font-body);color:var(--ink-soft)";
    txt.textContent = veh
      ? veh.name + " — choose another ride in your Bag at Home."
      : "On foot. Buy a bike or car in town to travel faster!";
    rideRow.appendChild(txt);
    ride.appendChild(rideRow);
    dock.appendChild(ride);

    var quick = document.createElement("div");
    quick.className = "panel";
    quick.innerHTML = '<h3 class="panel-title">🗺️ Quick travel · 빠른 이동</h3>';
    var row = document.createElement("div");
    row.className = "btn-row scroll";
    TT.WORLD.MAP_BUILDINGS.forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "food-btn" + (b.key === here ? " on" : "");
      btn.dataset.goto = b.key;
      btn.innerHTML = TT.art.mapBuildingSVG(b.key) + "<span>" + b.ko + "</span><small>" + b.en + "</small>";
      btn.addEventListener("click", function () {
        TT.router.travelTo(b.key);
      });
      row.appendChild(btn);
    });
    quick.appendChild(row);
    dock.appendChild(quick);
  }

  /* ---------- travel animation ---------- */
  function animateTravel(fromKey, toKey, onArrive) {
    var loop = TT.WORLD.ROAD_LOOP;
    var n = loop.length;
    var from = loopIndex(fromKey);
    var to = loopIndex(toKey);
    var trav = $("#mapTraveler");
    function arrive() {
      if (typeof onArrive === "function") onArrive();
    }
    if (!trav || from === to) {
      arrive();
      return;
    }

    var fwd = (to - from + n) % n;
    var back = n - fwd;
    var dir = fwd <= back ? 1 : -1;
    var steps = Math.min(fwd, back);
    var pts = [];
    for (var s = 0; s <= steps; s++) pts.push(loop[(from + dir * s + n) % n]);

    var mode = travelMode();
    var d = D();
    var veh = d.vehicle && TT.DATA.VEHICLES[d.vehicle];
    var line = TRAVEL_LINES[mode];
    var width = mode === "walk" ? 54 : 104;

    trav.innerHTML = TT.art.renderTravelRider({
      mode: mode,
      vehicleKey: veh ? d.vehicle : null,
      color: veh ? veh.color : null,
      accent: veh ? veh.accent : null,
      outfit: d.outfit,
      hair: d.hair,
      hairColor: d.hairColor,
      skinTone: d.skinTone,
      accessories: d.accessories,
      width: width
    });
    trav.className = line.cls;
    trav.style.transition = "none";
    var p0 = pct(pts[0]);
    trav.style.left = p0.x + "%";
    trav.style.top = p0.y + "%";
    trav.classList.toggle("flip", pts[1].x < pts[0].x);
    void trav.offsetWidth;

    TT.ui.say(line.ko, line.en, line.rom);
    TT.audio.playSFX(line.sfx);

    var pxPerSec = mode === "walk" ? 150 : mode === "bike" ? (veh ? veh.speed : 440) * 0.6 : (veh ? veh.speed : 440) * 0.75;
    var t = 80;
    for (var i = 1; i < pts.length; i++) {
      (function (a, b) {
        var dist = Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
        var ms = Math.max(260, Math.round((dist / pxPerSec) * 1000));
        TT.state.later(function () {
          var p = pct(b);
          trav.classList.toggle("flip", b.x < a.x);
          trav.style.transition = "left " + ms + "ms linear, top " + ms + "ms linear";
          trav.style.left = p.x + "%";
          trav.style.top = p.y + "%";
        }, t);
        t += ms + 30;
      })(pts[i - 1], pts[i]);
    }

    TT.state.later(function () {
      trav.classList.add("arrived");
      if (mode === "car") TT.audio.playSFX("horn");
    }, t + 40);

    TT.state.later(function () {
      trav.innerHTML = "";
      trav.className = "";
      trav.style.transition = "none";
      arrive();
    }, t + 420);
  }

  /* ---------- lifecycle ---------- */
  function init() {
    if (inited) return;
    inited = true;
    var bg = $("#mapBackdrop");
    if (bg) bg.innerHTML = TT.art.mapBackdropSVG();
    renderBuildings();
    var pin = $("#mapPin");
    if (pin) pin.innerHTML = PIN_SVG;
    updatePin(D().atPlace);
  }

  function onEnter() {
    var trav = $("#mapTraveler");
    if (trav) {
      trav.innerHTML = "";
      trav.className = "";
    }
    updatePin(D().atPlace);
    renderDock();
  }

  function onLeave() {
    var trav = $("#mapTraveler");
    if (trav) {
      trav.innerHTML = "";
      trav.className = "";
    }
  }

  TT.scenes.map = {
    init: init,
    onEnter: onEnter,
    onLeave: onLeave,
    updatePin: updatePin,
    animateTravel: animateTravel
  };
})();
