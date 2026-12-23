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
  function doorOf(key) {
    var k = key === "closet" ? "home" : key === "playground" ? "school" : key === "trip" ? "airport" : key;
    var list = TT.WORLD.MAP_BUILDINGS;
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === k) return list[i].door;
    }
    return list[0].door;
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
    var here = key === "closet" ? "home" : key === "playground" ? "school" : key === "trip" ? "airport" : key;
    if (pin) {
      if (!pin.firstChild) pin.innerHTML = PIN_SVG;
      pin.style.left = pos.x + "%";
      pin.style.top = pos.y + "%";
    }
    Array.prototype.forEach.call(document.querySelectorAll("#mapBuildings .map-building"), function (el) {
      el.classList.toggle("here", el.dataset.goto === here);
    });
  }

  /* ---------- street routing ---------- */
  function nodeId(p) {
    return p.x + "," + p.y;
  }

  /* straight street pieces between neighbouring doors and corners */
  function streetSegments() {
    var W = TT.WORLD;
    var segs = [];
    function add(a, b) {
      segs.push([a, b]);
    }
    W.MAP_ROWS.forEach(function (y) {
      var xs = W.MAP_LANES.slice();
      W.MAP_BUILDINGS.forEach(function (b) {
        if (b.door.y === y && xs.indexOf(b.door.x) < 0) xs.push(b.door.x);
      });
      xs.sort(function (a, b) {
        return a - b;
      });
      for (var i = 1; i < xs.length; i++) add({ x: xs[i - 1], y: y }, { x: xs[i], y: y });
    });
    W.MAP_LANES.forEach(function (x) {
      for (var i = 1; i < W.MAP_ROWS.length; i++) add({ x: x, y: W.MAP_ROWS[i - 1] }, { x: x, y: W.MAP_ROWS[i] });
    });
    return segs;
  }

  function dist(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  function onSegment(p, s) {
    return Math.abs(dist(s[0], p) + dist(p, s[1]) - dist(s[0], s[1])) < 0.01;
  }

  /* shortest way along the streets from any point on a street to a door */
  function findPath(from, to) {
    var nodes = {};
    var links = {};
    function node(p) {
      var id = nodeId(p);
      if (!nodes[id]) {
        nodes[id] = p;
        links[id] = [];
      }
      return id;
    }
    function link(a, b) {
      var i = node(a);
      var j = node(b);
      if (i === j) return;
      links[i].push({ id: j, d: dist(a, b) });
      links[j].push({ id: i, d: dist(a, b) });
    }
    var start = node(from);
    var goal = node(to);
    streetSegments().forEach(function (s) {
      link(s[0], s[1]);
      /* the traveller may be part-way along a street (new destination tapped) */
      if (onSegment(from, s)) {
        link(from, s[0]);
        link(from, s[1]);
      }
    });
    var best = {};
    var prev = {};
    var open = [start];
    best[start] = 0;
    while (open.length) {
      var at = 0;
      for (var i = 1; i < open.length; i++) {
        if (best[open[i]] < best[open[at]]) at = i;
      }
      var cur = open.splice(at, 1)[0];
      if (cur === goal) break;
      links[cur].forEach(function (l) {
        var d = best[cur] + l.d;
        if (best[l.id] === undefined || d < best[l.id]) {
          best[l.id] = d;
          prev[l.id] = cur;
          if (open.indexOf(l.id) < 0) open.push(l.id);
        }
      });
    }
    var path = [nodes[goal]];
    var step = goal;
    while (step !== start && prev[step] !== undefined) {
      step = prev[step];
      path.unshift(nodes[step]);
    }
    return path;
  }

  /* the path with cumulative length, so we can move at a constant speed */
  function buildRoute(from, to) {
    var pts = findPath(from, to);
    if (pts.length < 2) pts = [from, to];
    var lens = [0];
    for (var i = 1; i < pts.length; i++) lens.push(lens[i - 1] + dist(pts[i - 1], pts[i]));
    return { pts: pts, lens: lens, total: lens[lens.length - 1] };
  }

  function routeAt(route, d) {
    var lens = route.lens;
    var pts = route.pts;
    var hi = 1;
    while (hi < pts.length - 1 && lens[hi] < d) hi++;
    var lo = hi - 1;
    var span = lens[hi] - lens[lo];
    var f = span ? Math.max(0, Math.min(1, (d - lens[lo]) / span)) : 1;
    return {
      x: pts[lo].x + (pts[hi].x - pts[lo].x) * f,
      y: pts[lo].y + (pts[hi].y - pts[lo].y) * f,
      dx: pts[hi].x - pts[lo].x
    };
  }
  /* travel run state (so onLeave can cancel cleanly) */
  var travelRaf = 0;
  var travelToken = 0;
  var travelPending = false;
  var travelAt = null; /* where on the streets the traveler is right now */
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
  /* fromPt (optional): start part-way along a street instead of at a door -
     used when the player taps a different place while already walking */
  function animateTravel(fromKey, toKey, onArrive, fromPt) {
    var resumed = !!fromPt;
    var from = resumed ? fromPt : doorOf(fromKey);
    var to = doorOf(toKey);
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
    if (!trav || (!resumed && nodeId(from) === nodeId(to))) {
      arrive();
      return;
    }
    travelPending = true;
    travelDestKey = toKey;
    travelAt = from;
    var route = buildRoute(from, to);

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
        face: d.face,
        accessories: d.accessories,
        width: width
      });
      /* the family members who come along walk right behind her */
      if (TT.ui.followersHTML) trav.insertAdjacentHTML("beforeend", TT.ui.followersHTML({ base: 46, pose: "walk", cls: "map-followers" }));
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
      travelAt = { x: pos.x, y: pos.y };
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
    animateTravel(null, toKey, onArrive, travelAt);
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
