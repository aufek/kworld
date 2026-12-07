(function () {
  var TT = (window.TT = window.TT || {});
  TT.modals = TT.modals || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }

  var TABS = [
    { id: "furniture", label: "🛋️ Furniture" },
    { id: "decor", label: "🌿 Decor" },
    { id: "wallpapers", label: "🖼️ Walls" },
    { id: "vehicles", label: "🚲 Rides" }
  ];

  var tab = "furniture";
  var inited = false;

  function isOpen() {
    var p = $("#panelInventory");
    return !!(p && p.classList.contains("show"));
  }

  function roomOf(id) {
    var r = TT.DATA.ROOMS.filter(function (x) {
      return x.id === id;
    })[0];
    return r || { id: id, ko: id, name: id, rom: "" };
  }

  function placedItem(key) {
    return D().placedItems.filter(function (it) {
      return it.key === key;
    })[0];
  }

  function homeRefresh() {
    if (TT.scenes && TT.scenes.home) {
      if (TT.scenes.home.refresh) TT.scenes.home.refresh();
    }
  }

  /* ---------- tabs ---------- */
  function renderTabs() {
    var host = $("#bagTabs");
    if (!host) return;
    host.innerHTML = "";
    TABS.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.tab = t.id;
      b.textContent = t.label;
      var on = t.id === tab;
      if (on) b.classList.add("on");
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.addEventListener("click", function () {
        tab = t.id;
        TT.audio.playSFX("click");
        render();
      });
      host.appendChild(b);
    });
  }

  function empty(grid, text) {
    var e = document.createElement("div");
    e.className = "inv-empty";
    e.textContent = text;
    grid.appendChild(e);
  }

  /* ---------- furniture / decor ---------- */
  function defaultPos() {
    var d = D();
    var n = TT.state.getPlacedItems(d.homeRoom).length;
    return { x: 12 + (n % 4) * 14, y: 48 + (n % 3) * 9 };
  }

  function placeFromTap(key) {
    var d = D();
    var f = TT.DATA.FURNITURE[key];
    if (!f) return;
    var it = placedItem(key);
    var room = roomOf(d.homeRoom);
    if (it && it.room === d.homeRoom) {
      TT.ui.sayName(f.ko, f.name, f.rom);
      TT.ui.toast("Already here! Drag it to move it, or tap Put Away.", "good");
      return;
    }
    if (it) {
      TT.state.placeFurniture(key, d.homeRoom);
      TT.ui.toast("Moved to the " + room.name + "!", "good");
    } else {
      var p = defaultPos();
      TT.state.placeFurniture(key, d.homeRoom, p.x, p.y);
      TT.ui.toast("Placed in the " + room.name + "! Drag it anywhere.", "good");
    }
    TT.audio.playSFX("pop");
    TT.ui.sayName(f.ko, f.name, f.rom);
    homeRefresh();
    TT.ui.updateBagBadge();
    render();
  }

  function putAway(key) {
    var f = TT.DATA.FURNITURE[key];
    if (!f) return;
    TT.state.removePlacedFurniture(key);
    TT.audio.playSFX("pop");
    TT.ui.toast(f.name + " is back in your Bag.", "good");
    homeRefresh();
    TT.ui.updateBagBadge();
    render();
  }

  function dropIntoRoom(key, x, y) {
    var f = TT.DATA.FURNITURE[key];
    if (!f) return;
    var done = false;
    if (TT.scenes && TT.scenes.home && TT.scenes.home.dropFromBag) {
      done = TT.scenes.home.dropFromBag(key, x, y);
    }
    if (!done) {
      var box = $("#stage").getBoundingClientRect();
      TT.state.placeFurniture(key, D().homeRoom, ((x - box.left - 40) / box.width) * 100, ((y - box.top - 60) / box.height) * 100);
      TT.ui.sayName(f.ko, f.name, f.rom);
    }
    TT.ui.toast("Placed in the " + roomOf(D().homeRoom).name + "!", "good");
    TT.ui.updateBagBadge();
    render();
  }

  function wireCard(card, key) {
    var st = null;
    var pointerTapped = false;
    var panel = $("#panelInventory");

    function pointInRect(x, y, r) {
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    }

    card.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest(".put-away")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, ghost: null };
      try {
        card.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    card.addEventListener("pointermove", function (e) {
      if (!st || e.pointerId !== st.id) return;
      if (!st.moved) {
        var dx = e.clientX - st.sx;
        var dy = e.clientY - st.sy;
        if (Math.sqrt(dx * dx + dy * dy) < 8) return;
        st.moved = true;
        card.classList.add("dragging");
        var ghost = document.createElement("div");
        ghost.className = "inv-ghost";
        ghost.innerHTML = TT.art.furnitureSVG(key, { width: 92, height: 92 });
        document.body.appendChild(ghost);
        st.ghost = ghost;
      }
      st.ghost.style.left = e.clientX + "px";
      st.ghost.style.top = e.clientY + "px";
      var outside = !pointInRect(e.clientX, e.clientY, panel.getBoundingClientRect());
      panel.classList.toggle("dragging-out", outside);
    });

    function finish(e, cancelled) {
      if (!st || e.pointerId !== st.id) return;
      var s = st;
      st = null;
      try {
        card.releasePointerCapture(e.pointerId);
      } catch (err) {}
      if (s.moved) {
        card.classList.remove("dragging");
        panel.classList.remove("dragging-out");
        if (s.ghost) s.ghost.remove();
        if (cancelled) return;
        var stageRect = $("#stage").getBoundingClientRect();
        var inStage = pointInRect(e.clientX, e.clientY, stageRect);
        var inPanel = pointInRect(e.clientX, e.clientY, panel.getBoundingClientRect());
        if (inStage && !inPanel) dropIntoRoom(key, e.clientX, e.clientY);
      } else if (!cancelled) {
        pointerTapped = true;
        setTimeout(function () { pointerTapped = false; }, 0);
        placeFromTap(key);
      }
    }
    card.addEventListener("pointerup", function (e) {
      finish(e, false);
    });
    card.addEventListener("pointercancel", function (e) {
      finish(e, true);
    });
    card.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".put-away")) return;
      if (pointerTapped || card.classList.contains("dragging")) return;
      placeFromTap(key);
    });
  }

  function renderFurniture(grid, categories) {
    var d = D();
    var isDecor = categories.indexOf("decor") >= 0;
    var keys = Object.keys(TT.DATA.FURNITURE).filter(function (k) {
      if (!d.ownedFurniture[k]) return false;
      var cat = TT.DATA.FURNITURE[k].category || "furniture";
      return isDecor ? cat === "decor" : cat !== "decor";
    });
    if (!keys.length) {
      empty(
        grid,
        isDecor
          ? "No decor yet! Visit the Furniture Shop on the Map."
          : "Your bag is empty! Visit the Furniture Shop on the Map."
      );
      return;
    }
    keys.forEach(function (key) {
      var f = TT.DATA.FURNITURE[key];
      var it = placedItem(key);
      var card = document.createElement("div");
      card.className = "inv-card" + (it ? " placed" : "");
      card.dataset.key = key;
      card.title = f.name + " · " + f.ko;
      card.innerHTML =
        TT.art.furnitureSVG(key, { width: 56, height: 56 }) +
        '<span class="name">' +
        f.ko +
        "</span>" +
        (it ? '<span style="font:700 11px var(--font-head);color:var(--ink-soft)">Placed ✓ · ' + roomOf(it.room).ko + "</span>" : "");
      if (it) {
        var away = document.createElement("button");
        away.type = "button";
        away.className = "put-away";
        away.textContent = "Put Away";
        away.style.cssText =
          "min-height:28px;padding:1px 10px;border:2px solid var(--ink);border-radius:999px;background:#fff;font:700 11px var(--font-head)";
        away.addEventListener("click", function (e) {
          e.stopPropagation();
          putAway(key);
        });
        card.appendChild(away);
      }
      wireCard(card, key);
      grid.appendChild(card);
    });
  }

  /* ---------- wallpapers ---------- */
  function renderWallpapers(grid) {
    var d = D();
    var room = roomOf(d.homeRoom);
    var keys = Object.keys(TT.DATA.WALLPAPERS).filter(function (k) {
      return d.ownedWallpapers[k];
    });
    if (!keys.length) {
      empty(grid, "No wallpapers yet! Visit the Furniture Shop on the Map.");
      return;
    }
    var hint = document.createElement("div");
    hint.className = "inv-empty";
    hint.style.padding = "2px 4px 6px";
    hint.textContent = "Tap to paint the " + room.name + " (" + room.ko + ").";
    grid.appendChild(hint);
    keys.forEach(function (key) {
      var w = TT.DATA.WALLPAPERS[key];
      var on = d.roomWallpapers[d.homeRoom] === key;
      var card = document.createElement("button");
      card.type = "button";
      card.className = "closet-card" + (on ? " on" : "");
      card.dataset.key = key;
      card.title = w.name + " · " + w.ko;
      card.innerHTML = TT.art.wallpaperPreviewSVG(key, 56) + '<span class="name">' + w.ko + "</span>";
      card.addEventListener("click", function () {
        d.roomWallpapers[d.homeRoom] = key;
        TT.state.save();
        TT.audio.playSFX("sparkle");
        TT.ui.sayName(w.ko, w.name, w.rom);
        TT.ui.toast("Applied to the " + room.name + "!", "good");
        homeRefresh();
        render();
      });
      grid.appendChild(card);
    });
  }

  /* ---------- vehicles ---------- */
  function renderVehicles(grid) {
    var d = D();
    var keys = Object.keys(TT.DATA.VEHICLES).filter(function (k) {
      return d.ownedVehicles[k];
    });
    if (!keys.length) {
      empty(grid, "No rides yet! Visit the Bike Shop or Car Shop on the Map.");
      return;
    }
    var foot = document.createElement("button");
    foot.type = "button";
    foot.className = "closet-card" + (!d.vehicle ? " on" : "");
    foot.innerHTML = '<span style="font-size:40px;line-height:62px">🚶</span><span class="name">걷기</span>';
    foot.title = "On foot";
    foot.addEventListener("click", function () {
      d.vehicle = null;
      TT.state.save();
      TT.audio.playSFX("pop");
      TT.ui.toast("Walking on the Map!", "good");
      render();
    });
    grid.appendChild(foot);
    keys.forEach(function (key) {
      var v = TT.DATA.VEHICLES[key];
      var card = document.createElement("button");
      card.type = "button";
      card.className = "closet-card" + (d.vehicle === key ? " on" : "");
      card.dataset.key = key;
      card.title = v.name + " · " + v.ko;
      card.innerHTML = TT.art.vehicleSVG(key, 56) + '<span class="name">' + v.ko + "</span>";
      card.addEventListener("click", function () {
        d.vehicle = key;
        TT.state.save();
        TT.audio.playSFX(v.type === "car" ? "horn" : "bell");
        TT.ui.sayName(v.ko, v.name, v.rom);
        TT.ui.toast("Ready on Map!", "good");
        render();
      });
      grid.appendChild(card);
    });
  }

  /* ---------- public ---------- */
  function render() {
    renderTabs();
    var grid = $("#inventoryGrid");
    if (!grid) return;
    grid.innerHTML = "";
    if (tab === "furniture") renderFurniture(grid, ["furniture", "interactive"]);
    else if (tab === "decor") renderFurniture(grid, ["decor"]);
    else if (tab === "wallpapers") renderWallpapers(grid);
    else renderVehicles(grid);
    TT.ui.updateBagBadge();
  }

  function open() {
    var p = $("#panelInventory");
    if (!p) return;
    render();
    p.classList.add("show");
    p.setAttribute("aria-hidden", "false");
    var btn = $("#bagBtn");
    if (btn) btn.setAttribute("aria-expanded", "true");
    TT.audio.playSFX("pop");
  }

  function close() {
    var p = $("#panelInventory");
    if (!p) return;
    var was = p.classList.contains("show");
    p.classList.remove("show");
    p.classList.remove("dragging-out");
    p.setAttribute("aria-hidden", "true");
    var btn = $("#bagBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (was) TT.audio.playSFX("click");
  }

  function toggle() {
    if (isOpen()) close();
    else open();
  }

  function init() {
    if (inited) return;
    inited = true;
    var closeBtn = $("#bagCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", close);
    var p = $("#panelInventory");
    if (p) p.setAttribute("aria-hidden", "true");
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) close();
    });
    TT.state.on("furniture", function () {
      if (isOpen()) render();
      else TT.ui.updateBagBadge();
    });
    renderTabs();
  }

  TT.modals.bag = { init: init, open: open, close: close, toggle: toggle, render: render };
})();
