(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var STORE_TABS = {
    hair: [
      { id: "styles", label: "💇 Styles" },
      { id: "colors", label: "🎨 Colors" }
    ],
    clothing: [
      { id: "dresses", label: "👗 Dresses", only: "girl" },
      { id: "boys", label: "🧢 Outfits", only: "boy" },
      { id: "casual", label: "👕 Casual" },
      { id: "special", label: "✨ Special" },
      { id: "accessories", label: "👑 Accessories" }
    ],
    furniture: [
      { id: "furniture", label: "🛋️ Furniture" },
      { id: "interactive", label: "🎹 Interactive" },
      { id: "decor", label: "🌿 Decor" },
      { id: "wallpapers", label: "🖼️ Wallpapers" }
    ],
    bike: [{ id: "rides", label: "🚲 Bikes & Scooters" }],
    car: [{ id: "rides", label: "🚗 Cars & Vans" }],
    petshop: [{ id: "pets", label: "🐾 Adopt Pets" }],
    grocery: [
      { id: "produce", label: "🍎 Fruit & Veg" },
      { id: "fresh", label: "🥖 Fresh" },
      { id: "pantry", label: "🍜 Pantry" }
    ],
    woodshop: [
      { id: "toys", label: "🐴 Wooden Toys" },
      { id: "furniture", label: "🪑 Furniture" },
      { id: "decor", label: "🏡 Decor" }
    ]
  };

  /* a boy never sees the dresses tab, a girl never sees the boys' one */
  function tabsFor(p) {
    var g = D().gender === "boy" ? "boy" : "girl";
    return (STORE_TABS[p] || []).filter(function (t) {
      return !t.only || t.only === g;
    });
  }

  var place = null;
  var tab = null;
  var active = false;
  var inited = false;
  var keeperTimer = null;

  function coinIcon() {
    return (
      '<svg width="14" height="14" viewBox="0 0 24 24" style="vertical-align:-2px;margin-right:2px" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="10" fill="#ffc93c" stroke="#d9a40f" stroke-width="2"/>' +
      '<circle cx="12" cy="12" r="5.5" fill="none" stroke="#d9a40f" stroke-width="2"/></svg>'
    );
  }

  /* ---------- catalog -> showcase entries ---------- */
  function entry(kind, key, src, extra) {
    var e = {
      kind: kind,
      key: key,
      name: src.name,
      ko: src.ko,
      rom: src.rom || "",
      price: src.price || 0
    };
    if (extra) Object.keys(extra).forEach(function (k) {
      e[k] = extra[k];
    });
    return e;
  }

  /* catalog items whose category isn't one of this store's tabs fall back to
     a sensible tab so every existing (and future) catalog entry is sold. */
  var CATEGORY_FALLBACK = { clothing: "special", furniture: "decor", woodshop: "decor" };

  function tabCategory(p, cat) {
    var tabs = tabsFor(p);
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].id === cat) return cat;
    }
    return CATEGORY_FALLBACK[p] || (tabs[0] && tabs[0].id);
  }

  function vehicleShop(v) {
    if (v.shop === "bike" || v.shop === "car") return v.shop;
    return v.type === "car" ? "car" : "bike";
  }

  function entriesFor(p, t) {
    var C = TT.DATA;
    var out = [];
    if (p === "hair") {
      if (t === "colors") {
        C.HAIR_COLORS.forEach(function (c) {
          out.push(entry("haircolor", c.hex, c, { hex: c.hex }));
        });
      } else {
        Object.keys(C.HAIR).forEach(function (key) {
          out.push(entry("hair", key, C.HAIR[key]));
        });
      }
    } else if (p === "clothing") {
      if (t === "accessories") {
        Object.keys(C.ACCESSORIES).forEach(function (key) {
          out.push(entry("accessory", key, C.ACCESSORIES[key], { slot: C.ACCESSORIES[key].slot }));
        });
      } else {
        Object.keys(C.OUTFITS).forEach(function (key) {
          if (C.outfitFits(key, D().gender) && tabCategory("clothing", C.OUTFITS[key].category) === t) out.push(entry("outfit", key, C.OUTFITS[key]));
        });
      }
    } else if (p === "furniture") {
      if (t === "wallpapers") {
        Object.keys(C.WALLPAPERS).forEach(function (key) {
          out.push(entry("wallpaper", key, C.WALLPAPERS[key]));
        });
      } else {
        Object.keys(C.FURNITURE).forEach(function (key) {
          var f = C.FURNITURE[key];
          if (f.shop !== "wood" && tabCategory("furniture", f.category) === t) out.push(entry("furniture", key, f));
        });
      }
    } else if (p === "woodshop") {
      Object.keys(C.FURNITURE).forEach(function (key) {
        var f = C.FURNITURE[key];
        if (f.shop === "wood" && tabCategory("woodshop", f.category) === t) out.push(entry("furniture", key, f));
      });
    } else if (p === "bike" || p === "car") {
      Object.keys(C.VEHICLES).forEach(function (key) {
        if (vehicleShop(C.VEHICLES[key]) === p) out.push(entry("vehicle", key, C.VEHICLES[key]));
      });
    } else if (p === "petshop") {
      Object.keys(C.PETS).forEach(function (key) {
        out.push(entry("pet", key, C.PETS[key]));
      });
    } else if (p === "grocery") {
      Object.keys(C.GROCERIES).forEach(function (key) {
        if (C.GROCERIES[key].aisle === t) out.push(entry("grocery", key, C.GROCERIES[key]));
      });
    }
    return out;
  }

  function isOwned(e) {
    var d = D();
    switch (e.kind) {
      case "outfit":
        return !!d.ownedOutfits[e.key];
      case "hair":
        return !!d.ownedHair[e.key];
      case "accessory":
        return !!d.ownedAccessories[e.key];
      case "furniture":
        return !!d.ownedFurniture[e.key];
      case "wallpaper":
        return !!d.ownedWallpapers[e.key];
      case "vehicle":
        return !!d.ownedVehicles[e.key];
      case "pet":
        return !!d.ownedPets[e.key];
      case "grocery":
        return !!d.ownedGroceries[e.key];
    }
    return false;
  }

  function isEquipped(e) {
    var d = D();
    switch (e.kind) {
      case "outfit":
        return d.outfit === e.key;
      case "hair":
        return d.hair === e.key;
      case "haircolor":
        return String(d.hairColor).toLowerCase() === e.hex.toLowerCase();
      case "accessory":
        return d.accessories[e.slot] === e.key;
      case "vehicle":
        return d.vehicle === e.key;
      case "wallpaper":
        return d.roomWallpapers[d.homeRoom] === e.key;
      case "pet":
        return d.activePets.indexOf(e.key) >= 0;
    }
    return false;
  }

  function iconFor(kind, key, size, hairColor) {
    try {
      return iconSVG(kind, key, size, hairColor) || "";
    } catch (err) {
      /* missing art for a new catalog item must never break the showcase */
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#ffe3ee" stroke="#3d2c29" stroke-width="3"/><text x="32" y="40" text-anchor="middle" font-size="22">✨</text></svg>';
    }
  }

  function iconSVG(kind, key, size, hairColor) {
    switch (kind) {
      case "outfit":
        return TT.art.outfitIconSVG(key, size);
      case "hair":
        return TT.art.hairIconSVG(key, hairColor || D().hairColor, size);
      case "accessory":
        return TT.art.accessoryIconSVG(key, size);
      case "furniture":
        return TT.art.furnitureSVG(key, { width: size, height: size });
      case "wallpaper":
        return TT.art.wallpaperPreviewSVG(key, size);
      case "vehicle":
        return TT.art.vehicleSVG(key, size);
      case "pet":
        return TT.art.petIconSVG(key, size);
      case "grocery":
        return TT.art.foodSVG(key, size);
    }
    return "";
  }

  /* ---------- try-on preview (derived from the cart) ---------- */
  function previewFromCart() {
    var pv = { outfit: null, hair: null, accessories: {} };
    D().cart.forEach(function (c) {
      if (c.kind === "outfit") pv.outfit = c.key;
      else if (c.kind === "hair") pv.hair = c.key;
      else if (c.kind === "accessory") {
        var a = TT.DATA.ACCESSORIES[c.key];
        if (a) pv.accessories[a.slot] = c.key;
      }
    });
    return pv;
  }

  function renderStoreChar() {
    var slot = $("#storeChar");
    if (!slot) return;
    var d = D();
    var pv = previewFromCart();
    var acc = Object.assign({}, d.accessories);
    Object.keys(pv.accessories).forEach(function (s) {
      acc[s] = pv.accessories[s];
    });
    var scale = d.charSize || 1;
    var bw = parseFloat(slot.getAttribute("data-bw")) || 84;
    var bh = parseFloat(slot.getAttribute("data-bh")) || 110;
    slot.innerHTML = TT.art.renderCharacter({
      outfit: pv.outfit || d.outfit,
      hair: pv.hair || d.hair,
      hairColor: d.hairColor,
      skinTone: d.skinTone,
      face: d.face,
      expression: d.expression,
      accessories: acc,
      pose: d.pose,
      width: Math.round(bw * scale),
      height: Math.round(bh * scale)
    });
    if (TT.ui.appendFollowers) TT.ui.appendFollowers(slot);
  }

  /* ---------- keeper ---------- */
  function keeperData() {
    return TT.WORLD.SHOPKEEPERS[place];
  }

  function renderKeeper() {
    var k = keeperData();
    var host = $("#storeKeeper");
    if (!host || !k) return;
    host.innerHTML = TT.art.renderNPC(Object.assign({}, k, { height: k.h }));
    var tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = k.tag;
    tag.style.cssText =
      "position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);padding:1px 10px 2px;border:2px solid var(--ink);" +
      "border-radius:999px;background:#fff;font:700 11px/1.3 var(--font-head);white-space:nowrap;pointer-events:none;z-index:2";
    host.appendChild(tag);
  }

  function keeperGreet(priority) {
    var k = keeperData();
    if (!k) return;
    TT.ui.bubbleSay($("#bubbleKeeper"), k.greetKo, k.greetEn, k.greetRom, k.gender, { priority: priority || "tap" });
  }

  function scheduleKeeperBrowse(p) {
    var k = TT.WORLD.SHOPKEEPERS[p];
    if (!k || !k.browseKo) return;
    if (keeperTimer) clearTimeout(keeperTimer);
    keeperTimer = TT.state.later(function () {
      keeperTimer = null;
      if (!active || place !== p) return;
      TT.ui.bubbleSay($("#bubbleKeeper"), k.browseKo, k.browseEn, k.browseRom, k.gender, { priority: "queue" });
    }, 1300);
  }

  /* ---------- tabs + showcase ---------- */
  function renderTabs() {
    var host = $("#storeCategoryTabs");
    if (!host) return;
    host.innerHTML = "";
    /* a shop with only one kind of thing has nothing to switch between */
    var single = tabsFor(place).length < 2;
    host.hidden = single;
    $("#sceneStore").classList.toggle("no-tabs", single);
    if (single) return;
    tabsFor(place).forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.tab = t.id;
      /* icon and word apart, so a narrow phone can stack them */
      var cut = t.label.indexOf(" ");
      b.innerHTML = '<span class="tab-ico">' + t.label.slice(0, cut) + '</span> <span class="tab-word">' + t.label.slice(cut + 1) + "</span>";
      var on = t.id === tab;
      if (on) b.classList.add("on");
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.addEventListener("click", function () {
        tab = t.id;
        TT.audio.playSFX("click");
        renderTabs();
        renderShowcase();
      });
      host.appendChild(b);
    });
  }

  function renderShowcase() {
    var host = $("#storeShowcase");
    if (!host) return;
    var d = D();
    host.innerHTML = "";
    host.scrollTop = 0;
    entriesFor(place, tab).forEach(function (e) {
      var owned = e.kind === "haircolor" ? true : isOwned(e);
      var inCart = TT.state.inCart(e.kind, e.key);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "store-item" + (owned ? " owned" : "") + (isEquipped(e) || inCart ? " on" : "");
      b.dataset.kind = e.kind;
      b.dataset.key = e.key;
      b.title = e.name + " · " + e.ko;
      b.setAttribute("aria-label", e.name + " " + e.ko);
      var icon;
      if (e.kind === "haircolor") {
        icon = '<span class="swatch" style="width:56px;height:56px;margin:4px 0;background:' + e.hex + '"></span>';
      } else {
        icon = iconFor(e.kind, e.key, 64, d.hairColor);
      }
      var tag;
      if (e.kind === "haircolor") tag = '<span class="owned-tag">Free ✨</span>';
      else if (owned) tag = '<span class="owned-tag">' + (isEquipped(e) ? (e.kind === "pet" ? "With you ✓" : "Wearing ✓") : "Owned ✓") + "</span>";
      else if (inCart) tag = '<span class="price">In cart ✓</span>';
      else tag = '<span class="price">' + coinIcon() + e.price + "</span>";
      b.innerHTML = icon + '<span class="item-name">' + e.ko + "</span>" + tag;
      b.addEventListener("click", function () {
        onItemTap(e);
      });
      host.appendChild(b);
    });
  }

  function refreshLook() {
    TT.ui.refreshCharacters();
    renderStoreChar();
  }

  function onItemTap(e) {
    var d = D();

    if (e.kind === "haircolor") {
      d.hairColor = e.hex;
      TT.state.save();
      refreshLook();
      TT.audio.playSFX("sparkle");
      TT.ui.sayName(e.ko, e.name, e.rom);
      TT.ui.bounce($("#storeChar"));
      renderShowcase();
      return;
    }

    if (isOwned(e)) {
      equipOwned(e);
      return;
    }

    if (TT.state.inCart(e.kind, e.key)) {
      TT.ui.sayName(e.ko, e.name, e.rom);
      TT.ui.toast("Already in your cart! Press Pay when you're ready.", "good");
      return;
    }

    TT.state.addToCart({ kind: e.kind, key: e.key, name: e.name, ko: e.ko, rom: e.rom, price: e.price });
    TT.audio.playSFX("pop");
    TT.ui.sayName(e.ko, e.name, e.rom);
    TT.ui.toast("Added to cart!", "good");
    renderStoreChar();
    TT.ui.bounce($("#storeChar"));
    var panel = $("#cartPanel");
    if (panel && panel.classList.contains("collapsed")) TT.ui.bounce(panel, "pop");
    if (Math.random() < 0.5) scheduleKeeperBrowse(place);
  }

  function equipOwned(e) {
    var d = D();
    var roomName = "";
    TT.ui.sayName(e.ko, e.name, e.rom);
    switch (e.kind) {
      case "outfit":
        d.outfit = e.key;
        TT.audio.playSFX("sparkle");
        TT.ui.toast("Wearing " + e.name + "!", "good");
        break;
      case "hair":
        d.hair = e.key;
        TT.audio.playSFX("sparkle");
        TT.ui.toast("New hairstyle: " + e.name + "!", "good");
        break;
      case "accessory":
        d.accessories[e.slot] = e.key;
        TT.audio.playSFX("sparkle");
        TT.ui.toast("Wearing " + e.name + "!", "good");
        break;
      case "vehicle":
        d.vehicle = e.key;
        TT.audio.playSFX("pop");
        TT.ui.toast("Ready on Map!", "good");
        break;
      case "wallpaper":
        TT.DATA.ROOMS.forEach(function (r) {
          if (r.id === d.homeRoom) roomName = r.name;
        });
        d.roomWallpapers[d.homeRoom] = e.key;
        TT.audio.playSFX("pop");
        TT.ui.toast("Wallpaper set in your " + roomName + "!", "good");
        break;
      case "pet":
        TT.audio.playSFX("pop");
        if (d.activePets.indexOf(e.key) >= 0) {
          /* tapping the pet that is out sends it to rest */
          d.activePets = d.activePets.filter(function (k) {
            return k !== e.key;
          });
          TT.ui.toast(e.name + " is resting.", "good");
        } else if (d.activePets.length < 3) {
          d.activePets.push(e.key);
          TT.ui.toast(e.name + " is home with you!", "good");
        } else {
          TT.ui.toast("Up to 3 pets can be out. Tap one to let it rest first!", "warn");
        }
        break;
      case "furniture":
        TT.audio.playSFX("pop");
        TT.ui.toast("Already owned! Open Bag at Home to place more or rearrange!", "good");
        break;
      case "grocery":
        TT.audio.playSFX("eat");
        TT.ui.toast("In your pantry! Eat it together at Home.", "good");
        break;
    }
    TT.state.save();
    refreshLook();
    renderShowcase();
    if (e.kind !== "furniture") TT.ui.bounce($("#storeChar"));
  }

  /* ---------- cart ---------- */
  function renderCart() {
    var d = D();
    var count = $("#cartCount");
    var list = $("#cartList");
    var total = $("#cartTotal");
    var pay = $("#checkoutBtn");
    var panel = $("#cartPanel");
    if (panel) panel.classList.toggle("has-items", d.cart.length > 0);
    if (count) count.textContent = d.cart.length;
    if (total) total.innerHTML = TT.state.cartTotal() + " " + coinIcon();
    if (pay) pay.disabled = d.cart.length === 0;
    if (!list) return;
    list.innerHTML = "";
    if (!d.cart.length) {
      var empty = document.createElement("div");
      empty.style.cssText = "padding:10px 2px;font:700 12px var(--font-body);color:var(--ink-soft);text-align:center";
      empty.textContent = "Tap items to add them to your cart.";
      list.appendChild(empty);
      return;
    }
    d.cart.forEach(function (c, i) {
      var row = document.createElement("div");
      row.className = "cart-line";
      row.innerHTML =
        iconFor(c.kind, c.key, 28, d.hairColor) +
        '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' +
        c.name +
        '">' +
        c.ko +
        "</span><span>" +
        c.price +
        ' <i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#ffc93c;border:2px solid #d9a40f;vertical-align:-1px"></i>' +
        "</span>";
      var x = document.createElement("button");
      x.type = "button";
      x.textContent = "×";
      x.setAttribute("aria-label", "Remove " + c.name);
      x.style.cssText =
        "flex:none;width:26px;height:26px;border:2px solid var(--line-strong);border-radius:50%;background:#fff;font:700 15px/1 var(--font-head);padding:0";
      x.addEventListener("click", function () {
        TT.state.removeFromCart(i);
        TT.audio.playSFX("click");
      });
      row.appendChild(x);
      list.appendChild(row);
    });
  }

  function grant(c) {
    var d = D();
    var a;
    switch (c.kind) {
      case "outfit":
        d.ownedOutfits[c.key] = true;
        d.outfit = c.key;
        TT.state.bumpQuest("buy_outfit", 1);
        break;
      case "hair":
        d.ownedHair[c.key] = true;
        d.hair = c.key;
        break;
      case "accessory":
        d.ownedAccessories[c.key] = true;
        a = TT.DATA.ACCESSORIES[c.key];
        if (a) d.accessories[a.slot] = c.key;
        break;
      case "furniture":
        d.ownedFurniture[c.key] = true;
        break;
      case "wallpaper":
        d.ownedWallpapers[c.key] = true;
        break;
      case "vehicle":
        d.ownedVehicles[c.key] = true;
        d.vehicle = c.key;
        break;
      case "pet":
        d.ownedPets[c.key] = true;
        if (d.activePets.indexOf(c.key) < 0 && d.activePets.length < 3) d.activePets.push(c.key);
        TT.state.bumpQuest("adopt_pet", 1);
        break;
      case "grocery":
        d.ownedGroceries[c.key] = true;
        break;
    }
  }

  function checkoutCart() {
    var d = D();
    var btn = $("#checkoutBtn");
    if (!d.cart.length) return;
    var total = TT.state.cartTotal();
    if (d.coins < total) {
      if (btn) TT.ui.bounce(btn, "shake");
      TT.audio.playSFX("error");
      TT.ui.say("돈이 부족해요!", "Not enough coins yet — earn coins in My Shop!", "doni bujokhaeyo!");
      TT.ui.toast("Not enough coins! Need " + total, "warn");
      return;
    }
    var items = d.cart.slice();
    TT.state.spendCoins(total);
    var hasFurniture = false;
    var hasWallpaper = false;
    items.forEach(function (c) {
      grant(c);
      if (c.kind === "furniture") hasFurniture = true;
      if (c.kind === "wallpaper") hasWallpaper = true;
    });
    TT.state.save();
    TT.state.clearCart();

    TT.audio.playSFX("cash");
    TT.ui.confetti("sceneStore");
    TT.ui.hearts("sceneStore");
    TT.ui.say("샀어요!", "I bought it!", "sasseoyo!");
    var k = keeperData();
    if (k) {
      var tok = place;
      TT.state.later(function () {
        if (!active || place !== tok) return;
        TT.ui.bubbleSay($("#bubbleKeeper"), k.leaveKo, k.leaveEn, k.leaveRom, k.gender, { priority: "queue" });
      }, 1200);
    }
    if (items.some(function (c) { return c.kind === "grocery"; })) {
      TT.state.later(function () {
        TT.ui.toast("Open \"Eat Together\" at Home to taste what you bought!", "good");
      }, 1800);
    }
    if (hasFurniture || hasWallpaper) {
      TT.state.later(function () {
        TT.ui.toast("Open your Bag at Home to place furniture and wallpapers!", "good");
      }, 1800);
    }
    TT.ui.updateBagBadge();
    refreshLook();
    renderShowcase();
    renderCart();
  }

  function setCartCollapsed(collapsed) {
    var panel = $("#cartPanel");
    var scene = $("#sceneStore");
    var tgl = $("#cartToggleBtn");
    if (panel) panel.classList.toggle("collapsed", !!collapsed);
    if (scene) scene.classList.toggle("cart-collapsed", !!collapsed);
    if (tgl) tgl.setAttribute("aria-expanded", collapsed ? "false" : "true");
    /* speech bubbles live in the floor corridor below the cart, so toggling
       the cart never needs to hide or move the shopkeeper's speech. */
    ensureSideBubbles();
  }

  /* keeper speaks to the LEFT of #storeKeeper, the girl to the RIGHT of
     #storeChar; ui.anchorBubble leaves side-* bubbles to CSS. */
  function ensureSideBubbles() {
    var keeperB = $("#bubbleKeeper");
    var meB = $("#bubbleStore");
    [[keeperB, "side-left", "side-right"], [meB, "side-right", "side-left"]].forEach(function (row) {
      var el = row[0];
      if (!el) return;
      el.classList.remove(row[2]);
      if (!el.classList.contains(row[1])) el.classList.add(row[1]);
      el.style.left = "";
      el.style.top = "";
      el.style.bottom = "";
      el.style.removeProperty("--tail-x");
    });
  }

  /* ---------- lifecycle ---------- */
  function init() {
    if (inited) return;
    inited = true;
    ensureSideBubbles();

    var toggle = $("#cartToggleBtn");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var panel = $("#cartPanel");
        var collapsed = !panel.classList.contains("collapsed");
        setCartCollapsed(collapsed);
        TT.audio.playSFX("click");
      });
    }

    var lastNarrow = window.innerWidth <= 600;
    window.addEventListener("resize", function () {
      var nowNarrow = window.innerWidth <= 600;
      if (nowNarrow !== lastNarrow) {
        lastNarrow = nowNarrow;
        if (active) setCartCollapsed(nowNarrow);
      }
    });

    var pay = $("#checkoutBtn");
    if (pay) pay.addEventListener("click", checkoutCart);

    var keeper = $("#storeKeeper");
    if (keeper) {
      keeper.style.background = "transparent";
      keeper.style.border = "0";
      keeper.style.padding = "0";
      keeper.addEventListener("click", function () {
        if (!active) return;
        keeperGreet("tap");
        TT.ui.bounce(keeper);
      });
    }

    var me = $("#storeChar");
    if (me) {
      me.addEventListener("click", function () {
        TT.ui.sayName("나", "Me — your character", "na");
        TT.ui.bounce(me);
      });
    }

    TT.state.on("cart", function () {
      if (!active) return;
      renderCart();
      renderShowcase();
      renderStoreChar();
    });
  }

  function onEnter(placeKey) {
    active = false;
    place = placeKey && STORE_TABS[placeKey] ? placeKey : D().place;
    if (!STORE_TABS[place]) place = "clothing";
    TT.state.clearCart();
    active = true;
    tab = tabsFor(place)[0].id;
    D().pose = "stand";

    var scene = $("#sceneStore");
    scene.dataset.place = place;
    scene.className = scene.className.replace(/\bplace-\w+\b/g, "").trim() + " place-" + place;
    var info = TT.WORLD.STORES[place];
    var sign = $("#storeSign");
    if (sign) sign.textContent = info.sign;
    var fixtures = $("#storeFixtures");
    if (fixtures) fixtures.innerHTML = TT.art.storeFixturesSVG(place);

    ensureSideBubbles();
    renderKeeper();
    renderTabs();
    renderShowcase();
    renderCart();
    TT.ui.refreshCharacters();
    renderStoreChar();

    setCartCollapsed(window.innerWidth <= 600);

    var k = keeperData();
    var p = place;
    if (k) {
      TT.state.later(function () {
        if (!active || place !== p) return;
        keeperGreet("queue");
      }, 2600);
      TT.state.later(function () {
        if (!active || place !== p || !k.girlKo) return;
        TT.ui.bubbleSay($("#bubbleStore"), k.girlKo, k.girlEn, k.girlRom, "female", { priority: "queue" });
      }, 5200);
    }
  }

  function onLeave() {
    active = false;
    if (keeperTimer) {
      clearTimeout(keeperTimer);
      keeperTimer = null;
    }
    TT.state.clearCart();
    D().pose = "stand";
    TT.ui.refreshCharacters();
    TT.ui.hideBubbles();
  }

  /* weather changed while a store is open: repaint the painted window */
  function refreshWeather() {
    var fixtures = $("#storeFixtures");
    if (active && fixtures) fixtures.innerHTML = TT.art.storeFixturesSVG(place);
  }

  TT.scenes.stores = { init: init, onEnter: onEnter, onLeave: onLeave, refreshWeather: refreshWeather };
})();
