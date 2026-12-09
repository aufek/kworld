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
  }

  /* ---------- road spline (matches svg-scenes closedSpline exactly) ---------- */
  /* Closed Catmull-Rom → cubic Bézier: segment i runs loop[i] → loop[i+1] with
     control points c1 = p1 + (p2 - p0)/6 and c2 = p2 - (p3 - p1)/6. */
  function segmentBezier(loop, i) {
    var n = loop.length;
    var p0 = loop[(i - 1 + n) % n];
    var p1 = loop[i];
    var p2 = loop[(i + 1) % n];
    var p3 = loop[(i + 2) % n];
    return [
      { x: p1.x, y: p1.y },
      { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
      { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
      { x: p2.x, y: p2.y }
    ];
  }

  function bezierAt(b, t) {
    var u = 1 - t;
    var a = u * u * u;
    var c1 = 3 * u * u * t;
    var c2 = 3 * u * t * t;
    var d = t * t * t;
    return {
      x: a * b[0].x + c1 * b[1].x + c2 * b[2].x + d * b[3].x,
      y: a * b[0].y + c1 * b[1].y + c2 * b[2].y + d * b[3].y
    };
  }

  /* Dense polyline along the route (in map-view units) with cumulative
     arc length, so we can move at a constant speed along the real road. */
  /* The road is a closed loop parameterised by u in [0, n): segment i covers
     u in [i, i + 1]. A route runs from any u0 (it may be mid-road, e.g. when
     the player picks a new destination while walking) to the stop at index
     `to`, in direction dir (+1 / -1). */
  function pointAtU(loop, u) {
    var n = loop.length;
    var uu = ((u % n) + n) % n;
    var seg = Math.floor(uu + 1e-9);
    if (seg >= n) seg = 0;
    var t = Math.min(1, Math.max(0, uu - seg));
    return bezierAt(segmentBezier(loop, seg), t);
  }
  function buildRoute(u0, to, dir) {
    var loop = TT.WORLD.ROAD_LOOP;
    var n = loop.length;
    var SAMPLES = 28;
    var du = dir > 0 ? (((to - u0) % n) + n) % n : (((u0 - to) % n) + n) % n;
    if (du < 1e-6 || du > n - 1e-6) du = du < 1e-6 ? 0 : du;
    var count = Math.max(2, Math.ceil(du * SAMPLES));
    var pts = [];
    var us = [];
    for (var k = 0; k <= count; k++) {
      var u = u0 + dir * du * (k / count);
      pts.push(pointAtU(loop, u));
      us.push(((u % n) + n) % n);
    }
    var lens = [0];
    for (var i = 1; i < pts.length; i++) {
      var dx = pts[i].x - pts[i - 1].x;
      var dy = pts[i].y - pts[i - 1].y;
      lens.push(lens[i - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    return { pts: pts, us: us, lens: lens, total: lens[lens.length - 1], du: du };
  }

  function routeAt(route, dist) {
    var lens = route.lens;
    var pts = route.pts;
    if (dist <= 0) return { x: pts[0].x, y: pts[0].y, dx: pts[1].x - pts[0].x, u: route.us[0] };
    if (dist >= route.total) {
      var L = pts.length - 1;
      return { x: pts[L].x, y: pts[L].y, dx: pts[L].x - pts[L - 1].x, u: route.us[L] };
    }
    var lo = 0;
    var hi = lens.length - 1;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (lens[mid] <= dist) lo = mid;
      else hi = mid;
    }
    var segLen = lens[hi] - lens[lo] || 1;
    var f = (dist - lens[lo]) / segLen;
    return {
      x: pts[lo].x + (pts[hi].x - pts[lo].x) * f,
      y: pts[lo].y + (pts[hi].y - pts[lo].y) * f,
      dx: pts[hi].x - pts[lo].x,
      u: route.us[lo]
    };
  }

  /* travel run state (so onLeave can cancel cleanly) */
  var travelRaf = 0;
  var travelToken = 0;
  var travelPending = false;
  var travelU = 0; /* where on the road the traveler is right now */
  var travelDestKey = null;

  function stopTravel() {
    travelToken++;
    if (travelRaf) {
      cancelAnimationFrame(travelRaf);
      travelRaf = 0;
    }
  }

  var PUFF_SVG = {
    walk: '<svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="11" r="6" fill="#f3e2c7" stroke="#d9bf98" stroke-width="2"/></svg>',
    bike: '<svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z" fill="#fff6b0" stroke="#ffc93c" stroke-width="1.5"/></svg>',
    car: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="11" r="5" fill="#eef1f6" stroke="#c9d0dc" stroke-width="2"/><circle cx="13" cy="9" r="4" fill="#eef1f6" stroke="#c9d0dc" stroke-width="2"/></svg>'
  };

  function puff(mode, pt) {
    var host = $("#sceneMap") || (($("#mapTraveler") || {}).parentNode);
    var trav = $("#mapTraveler");
    if (!host || !trav) return;
    var el = document.createElement("div");
    el.className = "floaty travel-puff";
    el.innerHTML = PUFF_SVG[mode] || PUFF_SVG.walk;
    var p = pct(pt);
    el.style.left = p.x + "%";
    el.style.top = p.y + "%";
    el.style.zIndex = "14";
    el.style.setProperty("--base-tf", "translate(-50%, -50%)");
    el.style.animationDuration = "0.9s";
    (trav.parentNode || host).appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 950);
  }

  /* ---------- travel animation ---------- */
  /* fromU (optional): start somewhere along the road instead of at a stop -
     used when the player taps a different place while already walking */
  function animateTravel(fromKey, toKey, onArrive, fromU) {
    var loop = TT.WORLD.ROAD_LOOP;
    var n = loop.length;
    var resumed = typeof fromU === "number";
    var from = resumed ? fromU : loopIndex(fromKey);
    var to = loopIndex(toKey);
    var trav = $("#mapTraveler");
    stopTravel();
    var token = travelToken;
    var done = false;
    function arrive() {
      if (done) return;
      done = true;
      travelPending = false;
      travelDestKey = null;
      if (typeof onArrive === "function") onArrive();
    }
    if (!trav || (!resumed && from === to)) {
      arrive();
      return;
    }
    travelPending = true;
    travelDestKey = toKey;
    travelU = from;

    var fwd = (((to - from) % n) + n) % n;
    var back = (n - fwd) % n;
    var dir = fwd <= back ? 1 : -1;
    var route = buildRoute(from, to, dir);

    var mode = travelMode();
    var d = D();
    var veh = d.vehicle && TT.DATA.VEHICLES[d.vehicle];
    var line = TRAVEL_LINES[mode];
    var width = mode === "walk" ? 54 : 104;

    if (!resumed || !trav.firstChild) {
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
    }
    trav.className = "moving " + line.cls;
    trav.style.transition = "none";
    var start = routeAt(route, 0);
    var p0 = pct(start);
    trav.style.left = p0.x + "%";
    trav.style.top = p0.y + "%";
    var facingLeft = start.dx < 0;
    trav.classList.toggle("flip", facingLeft);

    TT.ui.say(line.ko, line.en, line.rom);
    TT.audio.playSFX(line.sfx);

    var pxPerSec = mode === "walk" ? 150 : mode === "bike" ? (veh ? veh.speed : 440) * 0.6 : (veh ? veh.speed : 440) * 0.75;
    pxPerSec = Math.max(60, pxPerSec || 150);
    var duration = Math.max(520, (route.total / pxPerSec) * 1000);
    var t0 = 0;
    var lastPuff = 0;

    /* ease in/out at both ends only (smoothstep over the first/last 12%) so
       the traveler glides at constant speed along the road in between. */
    function progress(r) {
      var e = 0.12;
      if (r <= 0) return 0;
      if (r >= 1) return 1;
      /* piecewise: quadratic ease over [0,e] and [1-e,1], linear in between,
         continuous in value and velocity */
      var v = 1 / (1 - e); /* cruise speed so total distance = 1 */
      if (r < e) return (v / (2 * e)) * r * r;
      if (r > 1 - e) {
        var q = 1 - r;
        return 1 - (v / (2 * e)) * q * q;
      }
      return (v * e) / 2 + v * (r - e);
    }

    function frame(now) {
      if (token !== travelToken) return;
      if (!t0) t0 = now;
      var r = Math.min(1, (now - t0) / duration);
      var pos = routeAt(route, progress(r) * route.total);
      travelU = pos.u;
      var p = pct(pos);
      trav.style.left = p.x + "%";
      trav.style.top = p.y + "%";
      /* only flip on a clear horizontal heading to avoid flicker on vertical bends */
      if (Math.abs(pos.dx) > 0.35) {
        var left = pos.dx < 0;
        if (left !== facingLeft) {
          facingLeft = left;
          trav.classList.toggle("flip", left);
        }
      }
      if (now - lastPuff >= 220 && r > 0.03 && r < 0.97) {
        lastPuff = now;
        puff(mode, pos);
      }
      if (r < 1) {
        travelRaf = requestAnimationFrame(frame);
        return;
      }
      travelRaf = 0;
      finish();
    }

    function finish() {
      trav.classList.remove("moving", "walking", "riding", "driving");
      void trav.offsetWidth;
      trav.classList.add("arrived");
      if (mode === "car") TT.audio.playSFX("horn");
      TT.state.later(function () {
        if (token !== travelToken) return;
        trav.innerHTML = "";
        trav.className = "";
        trav.style.transition = "none";
        arrive();
      }, 260);
    }

    travelRaf = requestAnimationFrame(frame);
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
    var wasTraveling = travelPending;
    travelPending = false;
    stopTravel();
    /* router sets data.riding while a trip is underway; a cancelled trip
       must not leave travel locked */
    if (wasTraveling && D().riding) D().riding = false;
    var trav = $("#mapTraveler");
    if (trav) {
      trav.innerHTML = "";
      trav.className = "";
      trav.style.transition = "none";
    }
  }

  /* the player picked another place while still travelling: turn around /
     carry on toward the new place from wherever we are on the road */
  function retarget(toKey, onArrive) {
    if (!travelPending) return false;
    if (toKey === travelDestKey) return true;
    animateTravel(null, toKey, onArrive, travelU);
    return true;
  }
  function isTraveling() {
    return travelPending;
  }

  TT.scenes.map = {
    init: init,
    onEnter: onEnter,
    onLeave: onLeave,
    updatePin: updatePin,
    animateTravel: animateTravel,
    retarget: retarget,
    isTraveling: isTraveling
  };
})();
