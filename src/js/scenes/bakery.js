(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var cakeDraft = { base: "vanilla", frosting: "pink", topping: "strawberry", candle: true };
  var baked = false;
  var inited = false;
  var active = false;

  function chefData() {
    return TT.WORLD.SHOPKEEPERS.bakery;
  }

  /* ---------- scene art ---------- */
  function renderChef() {
    var k = chefData();
    var host = $("#bakeryChef");
    if (!host || !k) return;
    host.innerHTML = TT.art.renderNPC(Object.assign({}, k, { height: k.h, role: "baker" }));
    host.title = k.tag;
  }

  function snackIcon(s) {
    if (s.key === "hotteok") return TT.art.sellSVG("cookie", 46);
    return TT.art.foodSVG(s.key, 46);
  }

  function renderSnacks() {
    var host = $("#bakerySnacks");
    if (!host) return;
    host.innerHTML = "";
    TT.DATA.BAKERY.snacks.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "snack";
      b.dataset.key = s.key;
      b.title = s.name + " · " + s.ko;
      b.innerHTML = snackIcon(s) + '<span class="name">' + s.ko + "</span>";
      b.addEventListener("click", function () {
        TT.ui.sayName(s.ko, s.name, s.rom);
        TT.audio.playSFX("eat");
        TT.ui.bounce($("#bakeryChar"));
        TT.ui.bounce(b, "wiggle");
      });
      host.appendChild(b);
    });
  }

  function renderPreview(pop) {
    var host = $("#cakePreview");
    if (!host) return;
    host.innerHTML = TT.art.cakeSVG({
      base: cakeDraft.base,
      frosting: cakeDraft.frosting,
      topping: cakeDraft.topping,
      candle: cakeDraft.candle
    });
    if (pop) TT.ui.bounce(host, "pop");
  }

  /* ---------- action dock ---------- */
  function choiceRow(title, list, current, onPick, swatch) {
    var wrap = document.createElement("div");
    var h = document.createElement("div");
    h.className = "sub";
    h.textContent = title;
    wrap.appendChild(h);
    var row = document.createElement("div");
    row.className = "btn-row scroll";
    list.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice" + (it.id === current ? " on" : "");
      b.dataset.id = it.id;
      b.title = it.name;
      b.innerHTML = (swatch && it.color ? '<span class="swatch" style="background:' + it.color + '"></span>' : "") + "<span>" + it.ko + "</span>";
      b.addEventListener("click", function () {
        onPick(it);
      });
      row.appendChild(b);
    });
    wrap.appendChild(row);
    return wrap;
  }

  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var B = TT.DATA.BAKERY;
    dock.innerHTML = "";
    var panel = document.createElement("div");
    panel.className = "panel";
    panel.innerHTML = '<h3 class="panel-title">🎂 Cake Studio · 케이크 만들기 <small>Baked: ' + D().bakedCakes.length + "</small></h3>";

    function pick(field, it) {
      cakeDraft[field] = it.id;
      baked = false;
      TT.audio.playSFX("pop");
      TT.ui.sayName(it.ko, it.name, it.rom);
      renderPreview(true);
      renderDock();
    }

    panel.appendChild(choiceRow("Sponge · 빵", B.bases, cakeDraft.base, function (it) {
      pick("base", it);
    }, true));
    panel.appendChild(choiceRow("Frosting · 크림", B.frostings, cakeDraft.frosting, function (it) {
      pick("frosting", it);
    }, true));
    panel.appendChild(choiceRow("Topping · 토핑", B.toppings, cakeDraft.topping, function (it) {
      pick("topping", it);
    }, false));

    var actions = document.createElement("div");
    actions.className = "btn-row";
    actions.style.marginTop = "10px";

    var candle = document.createElement("button");
    candle.type = "button";
    candle.className = "choice" + (cakeDraft.candle ? " on" : "");
    candle.setAttribute("aria-pressed", cakeDraft.candle ? "true" : "false");
    candle.textContent = "🕯️ Candle: " + (cakeDraft.candle ? "On" : "Off");
    candle.addEventListener("click", function () {
      cakeDraft.candle = !cakeDraft.candle;
      baked = false;
      TT.audio.playSFX("click");
      renderPreview(true);
      renderDock();
    });
    actions.appendChild(candle);

    var bake = document.createElement("button");
    bake.type = "button";
    bake.className = "btn primary";
    bake.id = "bakeCakeBtn";
    bake.textContent = "🎂 Bake Cake! (굽기)";
    bake.addEventListener("click", bakeCake);
    actions.appendChild(bake);

    if (baked) {
      var share = document.createElement("button");
      share.type = "button";
      share.className = "btn good";
      share.id = "shareCakeBtn";
      share.textContent = "🍽️ Share & Eat";
      share.addEventListener("click", shareCake);
      actions.appendChild(share);
    }
    panel.appendChild(actions);
    dock.appendChild(panel);
  }

  /* ---------- actions ---------- */
  function bakeCake() {
    var d = D();
    var first = d.bakedCakes.length === 0;
    TT.audio.playSFX("fanfare");
    var prev = $("#cakePreview");
    TT.ui.bounce(prev, "pop");
    TT.ui.confetti("sceneBakery");
    TT.ui.hearts("sceneBakery");
    d.bakedCakes.push({
      base: cakeDraft.base,
      frosting: cakeDraft.frosting,
      topping: cakeDraft.topping,
      candle: cakeDraft.candle,
      t: Date.now()
    });
    if (d.bakedCakes.length > 50) d.bakedCakes.shift();
    if (first) {
      TT.state.addCoins(2);
      TT.ui.toast("Your first cake! +2 bonus coins 🎉", "coin");
    } else {
      TT.ui.toast("Beautiful cake number " + d.bakedCakes.length + "! 🎂✨", "good");
    }
    TT.state.save();
    TT.state.bumpQuest("bake_cake", 1);
    TT.ui.bubbleSay($("#bubbleBakery"), "케이크", "Cake is baked!", "keikeu");
    baked = true;
    renderDock();
  }

  function shareCake() {
    var k = chefData();
    var ch = $("#bakeryChar");
    var prev = $("#cakePreview");
    TT.audio.playSFX("eat");
    TT.ui.bounce(ch);
    if (ch) ch.classList.add("eating-chomp");
    TT.ui.bounce($("#bakeryChef"));
    TT.ui.hearts("sceneBakery");
    if (prev) prev.style.opacity = "0.15";
    TT.state.later(function () {
      if (ch) ch.classList.remove("eating-chomp");
      if (prev) prev.style.opacity = "";
      renderPreview(true);
    }, 1400);
    if (k) {
      TT.state.later(function () {
        if (!active) return;
        TT.ui.bubbleSay($("#bubbleBaker"), k.leaveKo, k.leaveEn, k.leaveRom, k.gender, { priority: "queue" });
      }, 600);
    }
    baked = false;
    renderDock();
  }

  /* ---------- lifecycle ---------- */
  function init() {
    if (inited) return;
    inited = true;
    var bg = $("#bakeryBg");
    if (bg) bg.innerHTML = TT.art.bakeryBackdropSVG();
    renderChef();
    renderSnacks();
    renderPreview(false);

    var chef = $("#bakeryChef");
    if (chef) {
      chef.style.background = "transparent";
      chef.style.border = "0";
      chef.style.padding = "0";
      chef.addEventListener("click", function () {
        var k = chefData();
        TT.ui.bubbleSay($("#bubbleBaker"), k.greetKo, k.greetEn, k.greetRom, k.gender);
        TT.ui.bounce(chef);
      });
    }
    var me = $("#bakeryChar");
    if (me) {
      me.addEventListener("click", function () {
        TT.ui.sayName("나", "Me — your character", "na");
        TT.ui.bounce(me);
      });
    }
  }

  function onEnter() {
    active = true;
    baked = false;
    D().pose = "stand";
    renderPreview(false);
    renderDock();
    TT.ui.refreshCharacters();
    var k = chefData();
    if (k) {
      TT.state.later(function () {
        if (!active) return;
        TT.ui.bubbleSay($("#bubbleBaker"), k.greetKo, k.greetEn, k.greetRom, k.gender, { priority: "queue" });
      }, 1300);
    }
  }

  function onLeave() {
    active = false;
    var ch = $("#bakeryChar");
    if (ch) ch.classList.remove("eating-chomp");
    var prev = $("#cakePreview");
    if (prev) prev.style.opacity = "";
    TT.ui.hideBubbles();
  }

  TT.scenes.bakery = { init: init, onEnter: onEnter, onLeave: onLeave };
})();
