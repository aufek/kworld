(function () {
  var TT = (window.TT = window.TT || {});

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var TYPES = [
    { id: "sunny", icon: "☀️", ko: "맑음", rom: "malgeum", en: "Sunny", say: "날씨가 맑아요!", sayEn: "The weather is sunny!", sayRom: "nalssiga malgayo!" },
    { id: "cloudy", icon: "☁️", ko: "흐림", rom: "heurim", en: "Cloudy", say: "날씨가 흐려요.", sayEn: "The weather is cloudy.", sayRom: "nalssiga heuryeoyo." },
    { id: "rainy", icon: "🌧️", ko: "비", rom: "bi", en: "Rainy", say: "비가 와요!", sayEn: "It's raining!", sayRom: "biga wayo!" },
    { id: "snowy", icon: "❄️", ko: "눈", rom: "nun", en: "Snowy", say: "눈이 와요!", sayEn: "It's snowing!", sayRom: "nuni wayo!" }
  ];

  /* scenes that are outdoors and get falling rain / snow and a mood tint */
  var OUTDOOR = ["sceneMap", "scenePark", "scenePlayground", "sceneBeach"];
  var inited = false;

  function typeOf(id) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i];
    return TYPES[0];
  }
  function current() {
    return typeOf(D().weather).id;
  }

  function rnd(i, m) {
    return ((i * 7919 + 13) % m) / m;
  }

  function layerHTML(type) {
    var h = "";
    var i;
    if (type === "sunny") return h;
    h += '<div class="wx-tint ' + type + '"></div>';
    if (type === "cloudy" || type === "rainy" || type === "snowy") {
      for (i = 0; i < 3; i++) {
        h += '<div class="wx-cloud ' + type + '" style="left:' + (i * 34 - 6) + "%;top:" + (2 + (i % 2) * 6) + "%;animation-delay:-" + i * 5 + 's"></div>';
      }
    }
    if (type === "rainy") {
      for (i = 0; i < 46; i++) {
        h += '<i class="wx-drop" style="left:' + (rnd(i, 101) * 108 - 4).toFixed(1) + "%;animation-delay:-" + (rnd(i + 3, 17) * 1.1).toFixed(2) + "s;animation-duration:" + (0.85 + rnd(i + 9, 13) * 0.5).toFixed(2) + 's"></i>';
      }
    }
    if (type === "snowy") {
      h += '<div class="wx-snowground"></div>';
      for (i = 0; i < 38; i++) {
        var s = 4 + Math.round(rnd(i + 5, 7) * 5);
        h += '<i class="wx-flake" style="left:' + (rnd(i, 103) * 100).toFixed(1) + "%;width:" + s + "px;height:" + s + "px;animation-delay:-" + (rnd(i + 1, 23) * 9).toFixed(2) + "s;animation-duration:" + (6 + rnd(i + 4, 11) * 5).toFixed(2) + 's"></i>';
      }
    }
    return h;
  }

  function setLayer(scene, type) {
    if (!scene) return;
    var layer = scene.querySelector(":scope > .wx-layer");
    if (type === "sunny") {
      if (layer) layer.remove();
      return;
    }
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "wx-layer";
      layer.setAttribute("aria-hidden", "true");
      scene.appendChild(layer);
    }
    if (layer.getAttribute("data-wx") !== type) {
      layer.setAttribute("data-wx", type);
      layer.innerHTML = layerHTML(type);
    }
  }

  /* put the right weather on every outdoor scene (+ the garden room) */
  function refresh() {
    if (!TT.state) return;
    var type = current();
    if (TT.art && TT.art.setWeather) TT.art.setWeather(type);
    OUTDOOR.forEach(function (id) {
      setLayer(document.getElementById(id), type);
    });
    var home = document.getElementById("sceneHome");
    setLayer(home, D().homeRoom === "garden" ? type : "sunny");
    document.body.setAttribute("data-weather", type);
    var btn = $("#weatherBtn");
    if (btn) {
      var t = typeOf(type);
      btn.textContent = t.icon;
      btn.setAttribute("aria-label", "Weather: " + t.en + ". Tap to change.");
    }
  }

  function set(id, speak) {
    var d = D();
    var t = typeOf(id);
    if (d.weather === t.id && !speak) return;
    d.weather = t.id;
    TT.state.save();
    refresh();
    /* windows are painted into the room art, so repaint the room */
    if (TT.scenes && TT.scenes.home && TT.scenes.home.renderBackdrop) TT.scenes.home.renderBackdrop();
    if (TT.scenes && TT.scenes.home && TT.scenes.home.renderTimeBtn) TT.scenes.home.renderTimeBtn();
    ["stores", "shop", "bakery"].forEach(function (k) {
      var sc = TT.scenes && TT.scenes[k];
      if (sc && sc.refreshWeather) sc.refreshWeather();
    });
    if (speak) {
      if (TT.audio) TT.audio.playSFX(t.id === "rainy" ? "splash" : t.id === "snowy" ? "sparkle" : "pop");
      TT.ui.say(t.say, t.sayEn, t.sayRom, "female", { priority: "tap" });
    }
    renderPop();
  }

  function closePop() {
    var pop = $("#weatherPop");
    if (pop) pop.hidden = true;
    var btn = $("#weatherBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function renderPop() {
    var pop = $("#weatherPop");
    if (!pop) return;
    var cur = current();
    pop.innerHTML =
      '<div class="wx-list">' +
      TYPES.map(function (t) {
        return (
          '<button type="button" role="menuitemradio" aria-checked="' + (t.id === cur) + '" class="wx-opt' + (t.id === cur ? " on" : "") + '" data-wx="' + t.id + '">' +
          '<span class="wx-ico">' + t.icon + "</span><span>" + t.ko + "</span><small>" + t.en + "</small></button>"
        );
      }).join("") +
      "</div>";
  }

  function openPop() {
    var pop = $("#weatherPop");
    var btn = $("#weatherBtn");
    if (!pop || !btn) return;
    if (!pop.hidden) {
      closePop();
      return;
    }
    renderPop();
    pop.hidden = false;
    var r = btn.getBoundingClientRect();
    var w = Math.min(260, window.innerWidth - 20);
    pop.style.width = w + "px";
    var left = Math.max(10, Math.min(window.innerWidth - w - 10, r.left + r.width / 2 - w / 2));
    pop.style.left = left + "px";
    pop.style.top = r.bottom + 12 + "px";
    pop.style.setProperty("--tip-x", r.left + r.width / 2 - left + "px");
    btn.setAttribute("aria-expanded", "true");
  }

  function init() {
    if (inited) return;
    inited = true;
    var btn = $("#weatherBtn");
    if (btn) btn.addEventListener("click", openPop);
    var pop = $("#weatherPop");
    if (pop) {
      pop.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-wx]") : null;
        if (!b) return;
        set(b.getAttribute("data-wx"), true);
        closePop();
      });
    }
    document.addEventListener("pointerdown", function (e) {
      var p = $("#weatherPop");
      if (!p || p.hidden) return;
      var t = e.target;
      if (t.closest && (t.closest("#weatherPop") || t.closest("#weatherBtn"))) return;
      closePop();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closePop();
    });
    window.addEventListener("resize", closePop);
    refresh();
  }

  TT.weather = { init: init, refresh: refresh, set: set, current: current, TYPES: TYPES };
})();
