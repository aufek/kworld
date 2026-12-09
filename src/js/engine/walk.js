/* Walking around an outdoor scene without crossing water.
   Positions are the character's FEET in the scene art's own units (840 x 480),
   so the same shoreline maths works at every screen size. */
(function () {
  var TT = (window.TT = window.TT || {});
  var VW = 840;
  var VH = 480;

  /* the art is drawn "slice" (cover), so convert through the same crop */
  function fit(scene) {
    var w = scene.clientWidth || VW;
    var h = scene.clientHeight || VH;
    var s = Math.max(w / VW, h / VH);
    var x = scene.getAttribute("data-art-align") === "left" ? 0 : (w - VW * s) / 2;
    return { w: w, h: h, s: s, x: x, y: (h - VH * s) / 2 };
  }

  function fromTap(scene, e) {
    var r = scene.getBoundingClientRect();
    var f = fit(scene);
    var px = ((e.clientX - r.left) / r.width) * f.w;
    var py = ((e.clientY - r.top) / r.height) * f.h;
    return { x: (px - f.x) / f.s, y: (py - f.y) / f.s };
  }

  /* where the character is right now (also mid-walk) */
  function feet(scene, ch) {
    var f = fit(scene);
    return {
      x: (ch.offsetLeft + ch.offsetWidth / 2 - f.x) / f.s,
      y: (ch.offsetTop + ch.offsetHeight - f.y) / f.s
    };
  }

  function style(scene, ch, p) {
    var f = fit(scene);
    var half = (ch.offsetWidth || 80) / 2;
    ch.style.left = (((p.x * f.s + f.x - half) / f.w) * 100).toFixed(2) + "%";
    ch.style.bottom = (((f.h - (p.y * f.s + f.y)) / f.h) * 100).toFixed(2) + "%";
  }

  function stop(ch) {
    ch._walk = (ch._walk || 0) + 1;
    ch.removeAttribute("data-pose-mode");
    ch.classList.remove("char-facing-left");
  }

  /* jump there with no animation (entering or leaving the scene) */
  function place(scene, ch, p) {
    stop(ch);
    ch.style.transition = "none";
    style(scene, ch, p);
    void ch.offsetWidth;
    ch.style.transition = "";
  }

  function clear(a, b, blocked) {
    var n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
    for (var i = 1; i <= n; i++) {
      if (blocked({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n })) return false;
    }
    return true;
  }

  /* first of the candidate detours whose every leg stays on dry ground */
  function route(from, to, detours, blocked) {
    for (var d = 0; d < detours.length; d++) {
      var pts = [from].concat(detours[d](from, to), [to]);
      var ok = true;
      for (var i = 1; i < pts.length && ok; i++) ok = clear(pts[i - 1], pts[i], blocked);
      if (ok) return pts.slice(1);
    }
    return null;
  }

  function walk(scene, ch, legs, done) {
    stop(ch);
    var token = ch._walk;
    var at = feet(scene, ch);
    var i = 0;
    ch.setAttribute("data-pose-mode", "walk");
    if (TT.ui && TT.ui.refreshCharacters) TT.ui.refreshCharacters();
    function next() {
      if (token !== ch._walk) return;
      if (i >= legs.length) {
        ch.removeAttribute("data-pose-mode");
        ch.classList.remove("char-facing-left");
        if (TT.ui && TT.ui.refreshCharacters) TT.ui.refreshCharacters();
        if (done) done();
        return;
      }
      var p = legs[i++];
      var d = Math.hypot(p.x - at.x, p.y - at.y);
      var ms = d < 2 ? 0 : Math.round(Math.max(180, d * 3));
      if (Math.abs(p.x - at.x) > 4) ch.classList.toggle("char-facing-left", p.x < at.x);
      at = p;
      ch.style.transition = "left " + ms + "ms linear, bottom " + ms + "ms linear";
      style(scene, ch, p);
      TT.state.later(next, ms + 20);
    }
    next();
  }

  TT.walk = { fromTap: fromTap, feet: feet, place: place, stop: stop, route: route, walk: walk };
})();
