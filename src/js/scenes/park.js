(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function sfx(name) {
    if (TT.audio) TT.audio.playSFX(name);
  }

  var FISH_LABEL = {
    idle: "🎣 Cast Line · 낚시하기",
    waiting: "⏳ Waiting for a bite...",
    bite: "🐟 Reel In! · 잡기!"
  };
  var RARITY_WEIGHT = { Common: 4, Cute: 3, Uncommon: 2, Rare: 1 };

  var fishState = "idle";
  var flowersBloomed = false;
  var sitting = false;
  var inited = false;

  function sceneActive() {
    var s = $("#scenePark");
    return !!(s && s.classList.contains("on"));
  }

  function bubble(ko, en, rom) {
    TT.ui.displayBubble($("#bubblePark"), ko, en, rom);
  }

  /* ---------- fish collection (persisted via questProgress flags) ---------- */
  function fishKey(fish) {
    return "fish_" + fish.key;
  }
  function fishOwned(fish) {
    return ((TT.state.data.questProgress || {})[fishKey(fish)] || 0) > 0;
  }

  /* =====================================================
     DUCKS + POND
     ===================================================== */
  function feedDucks() {
    var pond = $("#parkPond");
    if (pond) {
      pond.classList.remove("rippling");
      void pond.offsetWidth;
      pond.classList.add("rippling");
      TT.state.later(function () {
        pond.classList.remove("rippling");
      }, 1000);
    }
    sfx("quack");
    TT.ui.say("오리야, 안녕!", "Hello, little ducks!", "oriya, annyeong!");
    bubble("오리야, 안녕!", "Hello, little ducks!", "oriya, annyeong!");
    var d = TT.state.data;
    d.ducksFed = (d.ducksFed || 0) + 1;
    TT.state.bumpQuest("feed_ducks", 1);
    TT.ui.hearts("scenePark", 60);
    TT.state.save();
    if (TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();
    renderDock();
  }

  /* =====================================================
     FLOWERS
     ===================================================== */
  function renderFlowers() {
    var host = $("#parkFlowers");
    if (host) host.innerHTML = TT.art.flowerPatchSVG(flowersBloomed);
  }

  function waterFlowers() {
    flowersBloomed = !flowersBloomed;
    renderFlowers();
    TT.ui.sayName("꽃", "Flowers", "kkot");
    bubble("꽃", "Flowers", "kkot");
    sfx("sparkle");
    TT.ui.hearts("scenePark", 12);
    renderDock();
  }

  /* =====================================================
     PICNIC
     ===================================================== */
  function standUp() {
    var ch = $("#parkChar");
    if (!ch) return;
    if (sitting) {
      sitting = false;
      ch.removeAttribute("data-pose-mode");
      if (TT.ui.refreshCharacters) TT.ui.refreshCharacters();
    }
    ch.style.left = "";
    ch.style.bottom = "";
    ch.style.transition = "";
  }

  function picnic() {
    var ch = $("#parkChar");
    TT.ui.sayName("소풍", "Picnic", "sopung");
    bubble("소풍", "Picnic", "sopung");
    sfx("eat");
    if (ch) {
      ch.style.transition = "left 0.8s ease-in-out, bottom 0.8s ease-in-out";
      ch.style.left = "27%";
      ch.style.bottom = "8%";
      sitting = true;
      ch.setAttribute("data-pose-mode", "sit");
      if (TT.ui.refreshCharacters) TT.ui.refreshCharacters();
      TT.state.later(function () {
        if (sitting && sceneActive()) standUp();
      }, 4200);
    }
    TT.ui.hearts("scenePark", 30);
  }

  /* =====================================================
     FISHING MINI-GAME
     ===================================================== */
  function updateFishUI() {
    var label = FISH_LABEL[fishState];
    var btn = $("#parkFishBtn");
    if (btn) {
      btn.textContent = label;
      btn.classList.toggle("ready", fishState === "bite");
      btn.setAttribute("aria-label", label.replace(/[^\w\s·!.가-힣]/g, ""));
    }
    $$("#actionDock [data-fish]").forEach(function (b) {
      b.textContent = label;
      b.classList.toggle("good", fishState === "bite");
    });
    var bob = $("#parkBobber");
    if (bob) {
      bob.hidden = fishState === "idle";
      bob.classList.toggle("bite", fishState === "bite");
    }
  }

  function resetFishing() {
    fishState = "idle";
    updateFishUI();
  }

  function pickFish() {
    var list = TT.DATA.PARK_FISH;
    var total = 0;
    list.forEach(function (f) {
      total += RARITY_WEIGHT[f.rarity] || 2;
    });
    var roll = Math.random() * total;
    for (var i = 0; i < list.length; i++) {
      roll -= RARITY_WEIGHT[list[i].rarity] || 2;
      if (roll <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  function catchFish() {
    var fish = pickFish();
    var d = TT.state.data;
    fishState = "idle";
    updateFishUI();

    TT.state.addCoins(fish.coins);
    if (TT.ui.renderCoins) TT.ui.renderCoins();
    TT.ui.coinsBurst("scenePark", 62);
    TT.ui.confetti("scenePark");
    sfx("coin");
    TT.ui.toast("Caught " + fish.name + "! +" + fish.coins + " coins", "coin");
    TT.ui.sayName(fish.ko, fish.name, fish.rom);
    bubble(fish.ko, fish.name, fish.rom);

    d.fishCaught = (d.fishCaught || 0) + 1;
    TT.state.bumpQuest("catch_fish", 1);
    TT.state.bumpQuest(fishKey(fish), 1);
    TT.state.save();
    if (TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();
    renderDock();
  }

  function fishAction() {
    if (fishState === "idle") {
      fishState = "waiting";
      sfx("splash");
      updateFishUI();
      TT.state.later(function () {
        if (fishState !== "waiting" || !sceneActive()) return;
        fishState = "bite";
        sfx("bell");
        updateFishUI();
      }, 1400);
    } else if (fishState === "waiting") {
      bubble("조금만 기다려요!", "Wait just a little!", "jogeumman gidaryeoyo!");
    } else if (fishState === "bite") {
      catchFish();
    }
  }

  /* =====================================================
     DOCK
     ===================================================== */
  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var d = TT.state.data;
    var fish = TT.DATA.PARK_FISH;
    var owned = fish.filter(fishOwned).length;
    var html =
      '<div class="panel"><h3 class="panel-title">🦆 공원 · Park <small>Fish caught: ' + (d.fishCaught || 0) + " · Ducks fed: " + (d.ducksFed || 0) + "</small></h3>" +
      "<p>Feed the ducks, water the flowers, relax on the picnic mat, or go fishing!</p>" +
      '<div class="btn-row">' +
      '<button type="button" class="btn sky" data-fish="1">' + FISH_LABEL[fishState] + "</button>" +
      '<button type="button" class="btn" data-park="ducks">🦆 Feed ducks · 오리</button>' +
      '<button type="button" class="btn" data-park="flowers">🌸 Flowers · 꽃</button>' +
      '<button type="button" class="btn" data-park="picnic">🧺 Picnic · 소풍</button>' +
      "</div>" +
      '<div class="sub">🎣 Fish collection · ' + owned + " / " + fish.length + "</div>" +
      '<div class="btn-row">';
    fish.forEach(function (f) {
      var has = fishOwned(f);
      html +=
        '<span title="' + (has ? esc(f.name + " · " + f.rarity) : "Not caught yet") + '" style="display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border:2px solid ' +
        (has ? "var(--ink)" : "var(--line)") + ";border-radius:999px;background:" + (has ? "#fff" : "#f3ece6") +
        ";font:700 13px var(--font-head);color:" + (has ? "var(--ink)" : "var(--ink-soft)") + ";opacity:" + (has ? "1" : "0.65") + '">' +
        '<span style="width:12px;height:12px;border-radius:50%;background:' + (has ? esc(f.color) : "#cfc6bf") + ';border:2px solid var(--ink)"></span>' +
        (has ? esc(f.ko) + " · " + esc(f.name) : "???") + "</span>";
    });
    html += "</div></div>";
    dock.innerHTML = html;

    $$("[data-fish]", dock).forEach(function (b) {
      b.addEventListener("click", fishAction);
    });
    $$("[data-park]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-park");
        if (k === "ducks") feedDucks();
        else if (k === "flowers") waterFlowers();
        else if (k === "picnic") picnic();
      });
    });
  }

  /* =====================================================
     LIFECYCLE
     ===================================================== */
  function renderBackdrop() {
    var bg = $("#parkBg");
    if (bg) bg.innerHTML = TT.art.parkBackdropSVG(TT.state.data.timeOfDay);
  }

  function init() {
    if (inited) return;
    inited = true;

    renderBackdrop();

    var ducks = $("#parkDucks");
    if (ducks) {
      ducks.innerHTML = "";
      for (var i = 0; i < 3; i++) {
        var duck = document.createElement("div");
        duck.className = "duck";
        duck.setAttribute("role", "button");
        duck.setAttribute("aria-label", "Duck");
        duck.innerHTML = TT.art.duckSVG();
        duck.addEventListener("click", feedDucks);
        ducks.appendChild(duck);
      }
    }

    var pond = $("#parkPond");
    if (pond) {
      pond.addEventListener("click", feedDucks);
      pond.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          feedDucks();
        }
      });
    }

    renderFlowers();
    var flowers = $("#parkFlowers");
    if (flowers) flowers.addEventListener("click", waterFlowers);

    var pic = $("#parkPicnic");
    if (pic) {
      pic.innerHTML = TT.art.foodSVG("gimbap", 38);
      pic.addEventListener("click", picnic);
    }

    var fishBtn = $("#parkFishBtn");
    if (fishBtn) fishBtn.addEventListener("click", fishAction);
  }

  function onEnter() {
    init();
    renderBackdrop();
    standUp();
    resetFishing();
    renderDock();
  }

  function onLeave() {
    standUp();
    resetFishing();
    var pond = $("#parkPond");
    if (pond) pond.classList.remove("rippling");
    var b = $("#bubblePark");
    if (b) b.classList.remove("show");
  }

  TT.scenes.park = { init: init, onEnter: onEnter, onLeave: onLeave };
})();
