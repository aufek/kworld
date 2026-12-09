(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var ROUND_SIZE = 3;
  var AUTO_DELAY = 2200;

  var inited = false;
  var currentOrder = null;
  var roundToken = 0;
  var served = 0;
  var lastShopperId = null;
  var orderSeq = 0;

  /* ---------- unlock tiers ---------- */
  function unlockedKeys() {
    var sold = D().sold || 0;
    return Object.keys(TT.DATA.SELL_GOODS).filter(function (k) {
      var t = TT.DATA.SELL_GOODS[k].tier;
      return t <= 1 || (t === 2 && sold >= 2) || (t === 3 && sold >= 5);
    });
  }

  function tierOf(sold) {
    return sold >= 5 ? 3 : sold >= 2 ? 2 : 1;
  }

  /* ---------- shelf ---------- */
  function renderShelf() {
    var host = $("#shelfGoods");
    if (!host) return;
    host.innerHTML = "";
    unlockedKeys().forEach(function (key) {
      var it = TT.DATA.SELL_GOODS[key];
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.key = key;
      b.title = it.name + " · " + it.ko;
      b.setAttribute("aria-label", it.name + " " + it.ko);
      b.innerHTML = TT.art.sellSVG(key, 58);
      b.addEventListener("click", function () {
        onGoodsTap(key);
      });
      host.appendChild(b);
    });
  }

  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var d = D();
    var sold = d.sold || 0;
    dock.innerHTML = "";
    var panel = document.createElement("div");
    panel.className = "panel";
    var next = sold < 2 ? 2 - sold : sold < 5 ? 5 - sold : 0;
    panel.innerHTML =
      '<h3 class="panel-title">🛍️ Quick Serve · 빠른 서빙 <small>Sold: ' +
      sold +
      "</small></h3>" +
      "<p>" +
      (next
        ? "Serve " + next + " more shopper" + (next === 1 ? "" : "s") + " to unlock new goods! 🎁"
        : "All goods unlocked — amazing shopkeeper! 🌟") +
      "</p>";
    var row = document.createElement("div");
    row.className = "btn-row scroll";
    unlockedKeys().forEach(function (key) {
      var it = TT.DATA.SELL_GOODS[key];
      var b = document.createElement("button");
      b.type = "button";
      b.className = "food-btn";
      b.dataset.key = key;
      b.innerHTML = TT.art.sellSVG(key, 34) + "<span><span class=\"en\">" + it.name + " · </span>" + it.ko + "</span>";
      b.addEventListener("click", function () {
        onGoodsTap(key);
      });
      row.appendChild(b);
    });
    panel.appendChild(row);
    dock.appendChild(panel);
  }

  /* ---------- small UI updates ---------- */
  function renderAutoBtn() {
    var btn = $("#autoHelperBtn");
    if (!btn) return;
    var on = !!D().autoShopHelper;
    btn.textContent = on ? "🤖 Helper: On" : "🤖 Helper: Off";
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function renderStreak() {
    var el = $("#shopStreak");
    if (el) el.textContent = "⭐ Streak: " + (D().shopStreak || 0);
  }

  function renderOpenBtn() {
    var btn = $("#openShopBtn");
    if (!btn) return;
    var open = !!D().selling;
    btn.textContent = open ? "Shop Open! · 영업 중" : "Open Shop · 가게 열기";
    btn.classList.toggle("on", open);
    btn.disabled = open;
  }

  function styleCounter() {
    var c = $("#counterDisplay");
    if (!c || c.dataset.styled) return;
    c.dataset.styled = "1";
    c.style.cssText =
      "position:absolute;left:50%;bottom:23%;transform:translateX(-50%);z-index:8;display:none;align-items:center;gap:8px;" +
      "padding:4px 14px 4px 8px;border:3px solid var(--ink);border-radius:18px;background:#fff;font:700 18px var(--font-head);" +
      "box-shadow:0 4px 0 rgba(61,44,41,0.18);white-space:nowrap;pointer-events:none";
  }

  function showCounter(itemKey, mode) {
    var c = $("#counterDisplay");
    if (!c) return;
    var it = TT.DATA.SELL_GOODS[itemKey];
    if (!it) {
      c.style.display = "none";
      c.innerHTML = "";
      return;
    }
    c.innerHTML =
      TT.art.sellSVG(itemKey, 44) + "<span>" + (mode === "ask" ? it.ko + " 주세요!" : it.ko) + "</span>";
    c.style.display = "flex";
    TT.ui.bounce(c, "pop");
  }

  function hideCounter() {
    var c = $("#counterDisplay");
    if (!c) return;
    c.style.display = "none";
    c.innerHTML = "";
  }

  /* ---------- shopper flow ---------- */
  function pickShopper() {
    var list = TT.WORLD.SHOPPERS.filter(function (s) {
      return s.id !== lastShopperId;
    });
    var s = list[Math.floor(Math.random() * list.length)] || TT.WORLD.SHOPPERS[0];
    lastShopperId = s.id;
    return s;
  }

  function openShop() {
    var d = D();
    if (d.selling) return;
    d.selling = true;
    roundToken++;
    served = 0;
    currentOrder = null;
    renderOpenBtn();
    TT.audio.playSFX("bell");
    TT.ui.toast("Shop is open! Listen to what your customers ask for.", "good");
    nextShopper(roundToken);
  }

  function nextShopper(tok) {
    if (tok !== roundToken || !D().selling) return;
    if (served >= ROUND_SIZE) {
      finishRound();
      return;
    }
    var shopper = pickShopper();
    var cust = $("#customer");
    var npc = Object.assign({}, shopper, { height: shopper.h });
    cust.classList.remove("in", "leaving");
    cust.innerHTML = TT.art.renderNPC(npc);
    cust.title = shopper.label;
    void cust.offsetWidth;
    TT.state.later(function () {
      if (tok !== roundToken) return;
      cust.classList.add("in");
      TT.audio.playSFX("pop");
    }, 120);

    TT.state.later(function () {
      if (tok !== roundToken) return;
      TT.ui.bubbleSay($("#bubbleCustomer"), "안녕하세요!", "Hello!", "annyeonghaseyo!", shopper.gender, { priority: "queue" });
    }, 950);

    TT.state.later(function () {
      if (tok !== roundToken) return;
      askForItem(shopper, tok);
    }, 2500);
  }

  function askForItem(shopper, tok) {
    var keys = unlockedKeys();
    var key = keys[Math.floor(Math.random() * keys.length)];
    var item = TT.DATA.SELL_GOODS[key];
    currentOrder = { shopper: shopper, itemKey: key, item: item, served: false, id: ++orderSeq };
    sayOrder(currentOrder, "queue");
    showCounter(key, "ask");
    scheduleAuto(currentOrder);
  }

  function sayOrder(order, priority) {
    TT.ui.bubbleSay(
      $("#bubbleCustomer"),
      order.item.ko + " 주세요!",
      "Can I have " + order.item.name + ", please?",
      order.item.rom + " juseyo!",
      order.shopper.gender,
      { priority: priority || "queue" }
    );
  }

  function scheduleAuto(order) {
    if (!D().autoShopHelper || !order) return;
    var tok = roundToken;
    TT.state.later(function () {
      if (tok !== roundToken) return;
      if (currentOrder === order && !order.served && D().autoShopHelper) {
        serveOrder(order.itemKey, true);
      }
    }, AUTO_DELAY);
  }

  function onGoodsTap(key) {
    var it = TT.DATA.SELL_GOODS[key];
    if (!it) return;
    if (!currentOrder || currentOrder.served) {
      TT.ui.sayName(it.ko, it.name, it.rom);
      return;
    }
    if (key === currentOrder.itemKey) {
      serveOrder(key, false);
    } else {
      wrongItem(key);
    }
  }

  function wrongItem(key) {
    var d = D();
    var want = currentOrder.item;
    TT.audio.playSFX("error");
    d.shopStreak = 0;
    TT.state.save();
    renderStreak();
    var btn = $('#shelfGoods [data-key="' + currentOrder.itemKey + '"]');
    if (btn) TT.ui.bounce(btn, "wiggle");
    TT.ui.toast("Oops! They asked for " + want.name + " (" + want.ko + ")!", "warn");
    sayOrder(currentOrder, "queue");
  }

  function serveOrder(key, byHelper) {
    var d = D();
    var order = currentOrder;
    if (!order || order.served) return;
    order.served = true;
    var tok = roundToken;
    var item = order.item;
    var shopper = order.shopper;
    var prevTier = tierOf(d.sold || 0);

    d.sold = (d.sold || 0) + 1;
    d.shopStreak = (d.shopStreak || 0) + 1;
    var bonus = Math.min(4, Math.floor(d.shopStreak / 3));
    var earned = item.price + bonus;
    TT.state.addCoins(earned);
    TT.state.save();
    TT.state.bumpQuest("sell_items", 1);

    TT.audio.playSFX("cash");
    TT.ui.coinsBurst("sceneShop");
    TT.ui.hearts("sceneShop");
    TT.ui.toast("+" + earned + " coins" + (bonus ? " (streak bonus +" + bonus + ")" : "") + (byHelper ? " · helper" : ""), "coin");
    TT.ui.bubbleSay($("#bubblePlayer"), "여기 있어요!", "Here you go!", "yeogi isseoyo!");
    showCounter(key, "served");
    renderStreak();

    if (tierOf(d.sold) > prevTier) {
      renderShelf();
      TT.state.later(function () {
        TT.ui.toast("New goods unlocked on your shelf! 🎁", "good");
      }, 1500);
    }
    renderDock();

    TT.state.later(function () {
      if (tok !== roundToken) return;
      TT.ui.bubbleSay($("#bubbleCustomer"), "고마워요!", "Thank you!", "gomawoyo!", shopper.gender, { priority: "queue" });
    }, 900);

    TT.state.later(function () {
      if (tok !== roundToken) return;
      var cust = $("#customer");
      cust.classList.add("leaving");
      hideCounter();
    }, 2300);

    TT.state.later(function () {
      if (tok !== roundToken) return;
      var cust = $("#customer");
      cust.classList.remove("in", "leaving");
      cust.innerHTML = "";
      currentOrder = null;
      served++;
      nextShopper(tok);
    }, 3100);
  }

  function finishRound() {
    var d = D();
    d.selling = false;
    currentOrder = null;
    hideCounter();
    renderOpenBtn();
    TT.audio.playSFX("fanfare");
    TT.ui.confetti("sceneShop");
    TT.ui.say("감사합니다! 또 오세요!", "Thank you! Come again!", "gamsahamnida! tto oseyo!");
    TT.ui.toast("Shop closed — great job today! 🌟", "good");
  }

  /* ---------- lifecycle ---------- */
  function renderBackdrop() {
    var bg = $("#shopBg");
    if (bg && TT.art.shopBackdropSVG) bg.innerHTML = TT.art.shopBackdropSVG();
  }

  function init() {
    if (inited) return;
    inited = true;
    renderBackdrop();
    styleCounter();

    var openBtn = $("#openShopBtn");
    if (openBtn) openBtn.addEventListener("click", openShop);

    var auto = $("#autoHelperBtn");
    if (auto) {
      auto.addEventListener("click", function () {
        var d = D();
        d.autoShopHelper = !d.autoShopHelper;
        TT.state.save();
        renderAutoBtn();
        TT.audio.playSFX("click");
        if (d.autoShopHelper && currentOrder && !currentOrder.served) scheduleAuto(currentOrder);
      });
    }

    var cust = $("#customer");
    if (cust) {
      cust.addEventListener("click", function () {
        if (currentOrder && !currentOrder.served) {
          sayOrder(currentOrder, "tap");
        } else if (cust.classList.contains("in")) {
          TT.ui.bubbleSay($("#bubbleCustomer"), "안녕하세요!", "Hello!", "annyeonghaseyo!", "female");
        }
      });
    }

    var me = $("#shopChar");
    if (me) {
      me.addEventListener("click", function () {
        TT.ui.sayName("나", "Me — your character", "na");
        TT.ui.bounce(me);
      });
    }
  }

  function onEnter() {
    var d = D();
    d.selling = false;
    currentOrder = null;
    served = 0;
    roundToken++;
    d.pose = "stand";
    styleCounter();
    renderBackdrop();
    var cust = $("#customer");
    if (cust) {
      cust.classList.remove("in", "leaving");
      cust.innerHTML = "";
    }
    hideCounter();
    renderShelf();
    renderDock();
    renderAutoBtn();
    renderStreak();
    renderOpenBtn();
    TT.ui.refreshCharacters();
  }

  function onLeave() {
    var d = D();
    d.selling = false;
    currentOrder = null;
    roundToken++;
    var cust = $("#customer");
    if (cust) {
      cust.classList.remove("in", "leaving");
      cust.innerHTML = "";
    }
    hideCounter();
    renderOpenBtn();
    TT.ui.hideBubbles();
  }

  TT.scenes.shop = { init: init, onEnter: onEnter, onLeave: onLeave, refreshWeather: renderBackdrop };
})();
