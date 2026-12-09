(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var ORDER_CUSTOMERS = [
    { name: "Jiho", ko: "지호" },
    { name: "Mina", ko: "미나" },
    { name: "Sora", ko: "소라" },
    { name: "Yuna", ko: "유나" },
    { name: "Haeun", ko: "하은" },
    { name: "Juno", ko: "주노" },
    { name: "Tae", ko: "태" },
    { name: "Minsu", ko: "민수" }
  ];

  /* why a customer wants a cake: it gives the baking a purpose */
  var WHYS = [
    { ko: "생일 파티", en: "For a birthday party" },
    { ko: "소풍", en: "For a picnic" },
    { ko: "티 파티", en: "For a tea party" },
    { ko: "할머니 댁", en: "For Grandma's visit" },
    { ko: "축하해요", en: "To celebrate" }
  ];
  var cakeDraft = { base: "vanilla", frosting: "pink", topping: "strawberry", candle: true };
  var currentOrder = null;
  var baked = false;
  var inited = false;
  var active = false;

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function findOption(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || { id: id, name: id, ko: id, rom: "" };
  }

  function dealOrder() {
    var B = TT.DATA.BAKERY;
    var order = null;
    for (var tries = 0; tries < 5; tries++) {
      var cust = pickRandom(ORDER_CUSTOMERS);
      var base = pickRandom(B.bases);
      var frosting = pickRandom(B.frostings);
      var topping = pickRandom(B.toppings);
      var why = pickRandom(WHYS);
      order = {
        customerName: cust.name,
        customerKo: cust.ko,
        base: base.id,
        frosting: frosting.id,
        topping: topping.id,
        whyKo: why.ko,
        whyEn: why.en
      };
      if (
        !currentOrder ||
        order.base !== currentOrder.base ||
        order.frosting !== currentOrder.frosting ||
        order.topping !== currentOrder.topping
      ) {
        break;
      }
    }
    currentOrder = order;
    return currentOrder;
  }

  function ensureOrder() {
    return currentOrder || dealOrder();
  }

  function orderMatchesDraft(order) {
    return !!(
      order &&
      cakeDraft.base === order.base &&
      cakeDraft.frosting === order.frosting &&
      cakeDraft.topping === order.topping
    );
  }

  function hearOrder() {
    var B = TT.DATA.BAKERY;
    var order = ensureOrder();
    var base = findOption(B.bases, order.base);
    var frosting = findOption(B.frostings, order.frosting);
    var topping = findOption(B.toppings, order.topping);
    var ko = base.ko + " " + frosting.ko + " " + topping.ko + " 케이크 주세요!";
    var en = order.customerName + ": " + base.name + " + " + frosting.name + " + " + topping.name + " cake, please!";
    var rom = base.rom + " " + frosting.rom + " " + topping.rom + " keikeu juseyo!";
    TT.audio.playSFX("click");
    TT.ui.displayBubble($("#bubbleBaker"), ko, en, rom);
    if (TT.audio) TT.audio.speakKO(ko, "female");
  }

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

  /* ---------- helpers for the studio ---------- */
  var TOPPING_ICON = { strawberry: "🍓", stars: "⭐", choco: "🍫", rainbow: "🌈", cherry: "🍒", bear: "🧸" };
  var studioOpen = false;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function orderParts() {
    var B = TT.DATA.BAKERY;
    var order = ensureOrder();
    return [
      { field: "base", label: "Sponge", ko: "빵", opt: findOption(B.bases, order.base) },
      { field: "frosting", label: "Frosting", ko: "크림", opt: findOption(B.frostings, order.frosting) },
      { field: "topping", label: "Topping", ko: "토핑", opt: findOption(B.toppings, order.topping) }
    ];
  }

  function ticketChips() {
    var order = ensureOrder();
    return orderParts()
      .map(function (p) {
        var ok = cakeDraft[p.field] === order[p.field];
        return '<span class="tk-chip' + (ok ? " ok" : "") + '">' + (ok ? "✓ " : "") + esc(p.opt.name) + "</span>";
      })
      .join('<span class="tk-plus">+</span>');
  }

  /* ---------- action dock: one tidy row ---------- */
  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var d = D();
    var order = ensureOrder();
    var ready = orderMatchesDraft(order);
    dock.innerHTML =
      '<div class="panel bk-dock">' +
      '<div class="bk-dock-order"><b>🧁 ' + esc(order.customerName) + " (" + esc(order.customerKo) + ') ordered a cake ' +
      '<i>' + esc(order.whyKo) + " · " + esc(order.whyEn) + '</i></b>' +
      '<span class="bk-dock-chips">' + ticketChips() + "</span></div>" +
      '<div class="btn-row bk-dock-btns">' +
      '<button type="button" class="choice" data-act="hear-order" aria-label="Hear the order">🔊 Hear</button>' +
      '<button type="button" class="choice" data-act="new-order" aria-label="Get a different order">🎲 Other</button>' +
      '<button type="button" class="btn primary" id="openStudioBtn">🎂 ' + (ready ? "Bake it!" : "Decorate the cake!") + " · 만들기</button>" +
      (baked ? '<button type="button" class="btn good" id="shareCakeBtn">🍽️ Share &amp; Eat</button>' : "") +
      "</div></div>";
    $("[data-act=hear-order]", dock).addEventListener("click", hearOrder);
    $("[data-act=new-order]", dock).addEventListener("click", function () {
      dealOrder();
      TT.audio.playSFX("click");
      renderDock();
      renderStudio();
      sayOrder();
    });
    $("#openStudioBtn", dock).addEventListener("click", openStudio);
    var share = $("#shareCakeBtn", dock);
    if (share) share.addEventListener("click", shareCake);
  }

  /* chef tells the order out loud in the speech bubble */
  function sayOrder() {
    var order = ensureOrder();
    var parts = orderParts();
    var en = order.customerName + " needs a cake " + order.whyEn.toLowerCase() + ": " + parts.map(function (p) { return p.opt.name; }).join(" + ") + ".";
    var ko = order.customerKo + "의 케이크 주문이에요!";
    TT.ui.displayBubble($("#bubbleBaker"), ko, en, "");
  }

  /* ---------- the cake studio (everything on one screen) ---------- */
  function chipGroup(field, title, titleKo, list, swatch) {
    var html = '<div class="st-group"><div class="st-label">' + title + " <i>" + titleKo + "</i></div><div class=\"st-chips\">";
    list.forEach(function (it) {
      var on = cakeDraft[field] === it.id;
      var mark = swatch && it.color
        ? '<span class="st-sw" style="background:' + it.color + '"></span>'
        : '<span class="st-emo">' + (TOPPING_ICON[it.id] || "✨") + "</span>";
      html +=
        '<button type="button" class="st-chip' + (on ? " on" : "") + '" data-field="' + field + '" data-id="' + it.id + '" aria-pressed="' + on + '">' +
        mark + "<b>" + esc(it.ko) + "</b><small>" + esc(it.name) + "</small></button>";
    });
    return html + "</div></div>";
  }

  function renderStudio() {
    var host = $("#cakeStudio");
    if (!host) return;
    var B = TT.DATA.BAKERY;
    var order = ensureOrder();
    var ready = orderMatchesDraft(order);
    host.innerHTML =
      '<div class="st-head">' +
      '<div class="st-title"><span class="st-note">🧁</span><span><b>' + esc(order.customerName) + "'s cake order · " + esc(order.customerKo) + " 주문</b>" +
      "<small>" + esc(order.customerName) + " is ordering a cake " + esc(order.whyEn.toLowerCase()) + ". Build it just like the ticket!</small></span></div>" +
      '<div class="st-ticket"><span class="st-ticket-h">TICKET</span>' + ticketChips() + "</div>" +
      '<button type="button" class="st-x" id="studioCloseBtn" aria-label="Close the cake studio">✕</button></div>' +
      '<div class="st-body">' +
      '<div class="st-left"><div class="st-plate" id="studioCake"></div>' +
      '<button type="button" class="st-chip st-candle' + (cakeDraft.candle ? " on" : "") + '" id="candleBtn" aria-pressed="' + !!cakeDraft.candle + '">🕯️ <b>Candle</b><small>' + (cakeDraft.candle ? "On" : "Off") + "</small></button></div>" +
      '<div class="st-right">' +
      chipGroup("base", "1 · Sponge", "빵", B.bases, true) +
      chipGroup("frosting", "2 · Frosting", "크림", B.frostings, true) +
      chipGroup("topping", "3 · Topping", "토핑", B.toppings, false) +
      "</div></div>" +
      '<div class="st-foot">' +
      '<span class="st-hint">' + (ready ? "✨ Matches the ticket — bake it for +8 bonus coins!" : "Tap a choice to change the cake. Match the ticket for +8 bonus coins.") + "</span>" +
      '<button type="button" class="btn primary" id="bakeCakeBtn">🎂 ' + (ready ? "Bake order! +8" : "Bake cake") + " · 굽기</button>" +
      (baked ? '<button type="button" class="btn good" id="studioShareBtn">🍽️ Share &amp; Eat</button>' : "") +
      "</div>";
    var cake = $("#studioCake", host);
    if (cake) {
      cake.innerHTML = TT.art.cakeSVG({ base: cakeDraft.base, frosting: cakeDraft.frosting, topping: cakeDraft.topping, candle: cakeDraft.candle });
    }
    Array.prototype.forEach.call(host.querySelectorAll(".st-chip[data-field]"), function (b) {
      b.addEventListener("click", function () {
        var field = b.getAttribute("data-field");
        var list = field === "base" ? B.bases : field === "frosting" ? B.frostings : B.toppings;
        var it = findOption(list, b.getAttribute("data-id"));
        cakeDraft[field] = it.id;
        baked = false;
        TT.audio.playSFX("pop");
        TT.ui.sayName(it.ko, it.name, it.rom);
        renderPreview(true);
        renderStudio();
        renderDock();
        var c = $("#studioCake");
        if (c) TT.ui.bounce(c, "pop");
      });
    });
    $("#candleBtn", host).addEventListener("click", function () {
      cakeDraft.candle = !cakeDraft.candle;
      baked = false;
      TT.audio.playSFX("click");
      renderPreview(true);
      renderStudio();
      renderDock();
    });
    $("#studioCloseBtn", host).addEventListener("click", closeStudio);
    $("#bakeCakeBtn", host).addEventListener("click", bakeCake);
    var sh = $("#studioShareBtn", host);
    if (sh) sh.addEventListener("click", shareCake);
  }

  function openStudio() {
    var host = $("#cakeStudio");
    if (!host) return;
    studioOpen = true;
    /* on a phone the stage is tiny: lift the studio out so it can use the whole screen */
    if (window.innerWidth <= 600 && host.parentNode !== document.body) document.body.appendChild(host);
    if (TT.ui.hideBubbles) TT.ui.hideBubbles();
    renderStudio();
    host.hidden = false;
    host.classList.add("show");
    TT.audio.playSFX("pop");
  }

  function closeStudio() {
    var host = $("#cakeStudio");
    studioOpen = false;
    if (host) {
      host.hidden = true;
      host.classList.remove("show");
    }
  }

  /* ---------- actions ---------- */
  function bakeCake() {
    var d = D();
    var first = d.bakedCakes.length === 0;
    var order = ensureOrder();
    var matchedOrder = orderMatchesDraft(order);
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
    if (matchedOrder) {
      TT.ui.coinsBurst("sceneBakery");
      TT.state.later(function () {
        if (active) TT.ui.confetti("sceneBakery");
      }, 240);
      TT.state.addCoins(8 + (first ? 2 : 0));
      TT.ui.renderCoins();
      d.bakeryOrdersDone = (d.bakeryOrdersDone || 0) + 1;
      TT.state.bumpQuest("bakery_orders", 1);
      TT.ui.toast("Perfect Cake Order! +8 coins", "coin");
      dealOrder();
    } else if (first) {
      TT.state.addCoins(2);
      TT.ui.renderCoins();
      TT.ui.toast("Your first cake! +2 bonus coins 🎉", "coin");
    } else {
      TT.ui.toast("Beautiful cake number " + d.bakedCakes.length + "! 🎂✨", "good");
    }
    TT.state.save();
    TT.state.bumpQuest("bake_cake", 1);
    if (TT.state.checkStickers) TT.state.checkStickers();
    if (TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();
    if (!studioOpen) TT.ui.bubbleSay($("#bubbleBakery"), "케이크", "Cake is baked!", "keikeu");
    baked = true;
    renderDock();
    if (studioOpen) renderStudio();
  }

  function shareCake() {
    closeStudio();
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

  function renderBackdrop() {
    var bg = $("#bakeryBg");
    if (bg) bg.innerHTML = TT.art.bakeryBackdropSVG();
  }

  /* ---------- lifecycle ---------- */
  function init() {
    if (inited) return;
    inited = true;
    renderBackdrop();
    renderChef();
    renderSnacks();
    renderPreview(false);
    var cp = $("#cakePreview");
    if (cp) {
      cp.style.cursor = "pointer";
      cp.addEventListener("click", openStudio);
    }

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
    closeStudio();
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
    closeStudio();
    var ch = $("#bakeryChar");
    if (ch) ch.classList.remove("eating-chomp");
    var prev = $("#cakePreview");
    if (prev) prev.style.opacity = "";
    TT.ui.hideBubbles();
  }

  TT.scenes.bakery = { init: init, onEnter: onEnter, onLeave: onLeave, refreshWeather: renderBackdrop };
})();
