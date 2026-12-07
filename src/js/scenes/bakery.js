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
      order = {
        customerName: cust.name,
        customerKo: cust.ko,
        base: base.id,
        frosting: frosting.id,
        topping: topping.id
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
    var d = D();
    var order = ensureOrder();
    var oBase = findOption(B.bases, order.base);
    var oFrost = findOption(B.frostings, order.frosting);
    var oTop = findOption(B.toppings, order.topping);
    var readyOrder = orderMatchesDraft(order);

    dock.innerHTML = "";
    var panel = document.createElement("div");
    panel.className = "panel";
    panel.innerHTML =
      '<h3 class="panel-title">🎂 Cake Studio · 케이크 만들기 <small>Baked: ' +
      d.bakedCakes.length +
      " · Orders: " +
      (d.bakeryOrdersDone || 0) +
      "</small></h3>";

    var orderCard = document.createElement("div");
    orderCard.className = "cake-order-card" + (readyOrder ? " ready" : "");
    orderCard.style.cssText =
      "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;margin-bottom:8px;border-radius:16px;border:2px solid " +
      (readyOrder ? "var(--mint,#3ecf8e);background:var(--mint-soft,#e6faf1)" : "#ffd45a;background:var(--gold-soft,#fff6d6)");

    function partTag(opt, ok) {
      return (
        '<span style="display:inline-flex;align-items:center;gap:2px;padding:1px 7px;border-radius:999px;background:' +
        (ok ? "#d6f5e6;color:#176947" : "#fff;color:var(--ink)") +
        ';border:1.5px solid ' +
        (ok ? "#3ecf8e" : "var(--line)") +
        '">' +
        (ok ? "✓ " : "") +
        opt.name +
        "</span>"
      );
    }

    var orderInfo = document.createElement("div");
    orderInfo.style.cssText = "flex:1 1 220px;min-width:0";
    orderInfo.innerHTML =
      '<div style="font:700 13px var(--font-head);color:var(--ink);margin-bottom:3px">🎂 Cake Order · 케이크 주문' +
      (readyOrder ? ' <span style="color:#1b8a5a">· Ready! (+8 coins)</span>' : ' <span style="color:var(--ink-soft)">· +8 bonus coins</span>') +
      "</div>" +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;font:700 13px var(--font-body);color:var(--ink)">' +
      "<span>🧁 Order from <b>" +
      order.customerName +
      "</b> (" +
      order.customerKo +
      "):</span> " +
      partTag(oBase, cakeDraft.base === order.base) +
      "<span>+</span>" +
      partTag(oFrost, cakeDraft.frosting === order.frosting) +
      "<span>+</span>" +
      partTag(oTop, cakeDraft.topping === order.topping) +
      "</div>";
    orderCard.appendChild(orderInfo);

    var orderBtns = document.createElement("div");
    orderBtns.className = "btn-row";
    orderBtns.style.gap = "6px";

    var hearBtn = document.createElement("button");
    hearBtn.type = "button";
    hearBtn.className = "choice";
    hearBtn.dataset.act = "hear-order";
    hearBtn.style.cssText = "min-height:36px;padding:4px 10px;font-size:13px";
    hearBtn.textContent = "🔊 Hear Order";
    hearBtn.addEventListener("click", hearOrder);
    orderBtns.appendChild(hearBtn);

    var newBtn = document.createElement("button");
    newBtn.type = "button";
    newBtn.className = "choice";
    newBtn.dataset.act = "new-order";
    newBtn.style.cssText = "min-height:36px;padding:4px 10px;font-size:13px";
    newBtn.textContent = "🎲 New Order";
    newBtn.addEventListener("click", function () {
      dealOrder();
      TT.audio.playSFX("click");
      renderDock();
    });
    orderBtns.appendChild(newBtn);

    orderCard.appendChild(orderBtns);
    panel.appendChild(orderCard);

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
    bake.textContent = readyOrder ? "🎂 Bake Order! (+8 coins)" : "🎂 Bake Cake! (굽기)";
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
