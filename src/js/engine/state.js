(function () {
  var TT = (window.TT = window.TT || {});
  var SAVE_KEY = "tiny-prototype-save-v2";
  var OLD_SAVE_KEY = "tiny-prototype-save-v1";

  var listeners = {};
  var timers = [];
  var nextPlacementId = 1;

  function defaultData() {
    return {
      place: "home",
      atPlace: "home",
      riding: false,
      selling: false,
      coins: 15,
      outfit: "dress",
      hair: "long",
      hairColor: "#6b3f2a",
      skinTone: "peach",
      expression: "happy",
      accessories: { head: null, face: null, back: null },
      charSize: 1,
      pose: "stand",
      ownedOutfits: { dress: true },
      ownedHair: { long: true },
      ownedAccessories: {},
      ownedFurniture: {},
      placedItems: [],
      ownedWallpapers: { blossom: true, sky: true },
      roomWallpapers: {
        living: "blossom",
        bedroom: "blossom",
        kitchen: "blossom",
        garden: "sky"
      },
      ownedVehicles: {},
      vehicle: null,
      ownedPets: { dragon: true },
      activePets: ["dragon"],
      petPositions: {},
      charPos: {},
      bakedCakes: [],
      homeRoom: "living",
      timeOfDay: "day",
      voiceOn: true,
      sfxOn: true,
      labelsOn: true,
      romOn: true,
      slowSpeech: false,
      autoShopHelper: false,
      cart: [],
      sold: 0,
      shopStreak: 0,
      totalEarned: 15,
      discoveredWords: {},
      questProgress: {},
      questClaimed: {},
      visitedPlaces: { home: true },
      lastKo: "안녕하세요!",
      lastEn: "Hello! Tap anything to hear Korean.",
      lastRom: "annyeonghaseyo!",
      lastGender: "female",
      soundMode: "sound",
      playgroundPlayed: {},
      quizStreak: 0,
      fishCaught: 0,
      ducksFed: 0,
      unlockedStickers: {},
      caughtFish: {},
      bakeryOrdersDone: 0,
      matchGamesWon: 0
    };
  }

  var data = defaultData();

  function on(event, fn) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(fn);
    return function () {
      listeners[event] = (listeners[event] || []).filter(function (f) {
        return f !== fn;
      });
    };
  }

  function emit(event, payload) {
    var list = listeners[event];
    if (!list) return;
    list.slice().forEach(function (fn) {
      try {
        fn(payload);
      } catch (err) {
        if (window.console && console.error) console.error("State listener error:", err);
      }
    });
  }

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    for (var i = 0; i < timers.length; i++) {
      clearTimeout(timers[i]);
    }
    timers = [];
  }

  function persistFields() {
    return {
      coins: data.coins,
      outfit: data.outfit,
      hair: data.hair,
      hairColor: data.hairColor,
      skinTone: data.skinTone,
      expression: data.expression,
      accessories: data.accessories,
      charSize: data.charSize,
      ownedOutfits: data.ownedOutfits,
      ownedHair: data.ownedHair,
      ownedAccessories: data.ownedAccessories,
      ownedFurniture: data.ownedFurniture,
      placedItems: data.placedItems,
      ownedWallpapers: data.ownedWallpapers,
      roomWallpapers: data.roomWallpapers,
      ownedVehicles: data.ownedVehicles,
      vehicle: data.vehicle,
      ownedPets: data.ownedPets,
      activePets: data.activePets,
      petPositions: data.petPositions,
      charPos: data.charPos,
      bakedCakes: data.bakedCakes,
      homeRoom: data.homeRoom,
      timeOfDay: data.timeOfDay,
      voiceOn: data.voiceOn,
      sfxOn: data.sfxOn,
      labelsOn: data.labelsOn,
      romOn: data.romOn,
      slowSpeech: data.slowSpeech,
      autoShopHelper: data.autoShopHelper,
      sold: data.sold,
      shopStreak: data.shopStreak,
      totalEarned: data.totalEarned,
      discoveredWords: data.discoveredWords,
      questProgress: data.questProgress,
      questClaimed: data.questClaimed,
      visitedPlaces: data.visitedPlaces,
      atPlace: data.atPlace,
      soundMode: data.soundMode,
      playgroundPlayed: data.playgroundPlayed,
      quizStreak: data.quizStreak,
      fishCaught: data.fishCaught,
      ducksFed: data.ducksFed,
      unlockedStickers: data.unlockedStickers,
      caughtFish: data.caughtFish,
      bakeryOrdersDone: data.bakeryOrdersDone,
      matchGamesWon: data.matchGamesWon
    };
  }

  var stickerCheckTimer = null;
  var checkingStickers = false;

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(persistFields()));
    } catch (e) {}
    /* progress changed → look for newly earned stickers (debounced, so a
       burst of saves results in a single check) */
    if (!checkingStickers && !stickerCheckTimer) {
      stickerCheckTimer = setTimeout(function () {
        stickerCheckTimer = null;
        checkStickers();
      }, 0);
    }
  }

  /* ---------- stickers ---------- */
  function stickerList() {
    return (TT.QUESTS && TT.QUESTS.STICKERS) || [];
  }

  function findSticker(id) {
    var list = stickerList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function stickerCount() {
    return Object.keys(data.unlockedStickers || {}).filter(function (k) {
      return !!data.unlockedStickers[k];
    }).length;
  }

  function unlockSticker(id) {
    var st = findSticker(id);
    if (!st) return false;
    if (!data.unlockedStickers || typeof data.unlockedStickers !== "object") data.unlockedStickers = {};
    if (data.unlockedStickers[id]) return false;
    data.unlockedStickers[id] = Date.now();
    setQuestProgress("stickers_count", stickerCount());
    save();
    emit("sticker-unlocked", st);
    return true;
  }

  function num(v) {
    return typeof v === "number" && isFinite(v) ? v : 0;
  }

  function ownsVehicleType(type) {
    var V = (TT.DATA && TT.DATA.VEHICLES) || {};
    return Object.keys(data.ownedVehicles || {}).some(function (k) {
      if (!data.ownedVehicles[k]) return false;
      var v = V[k];
      if (!v) return false;
      return v.type === type || v.shop === type;
    });
  }

  function learnedLetterCount() {
    var qp = data.questProgress || {};
    return Object.keys(qp).filter(function (k) {
      return k.indexOf("letter_") === 0 && qp[k] > 0;
    }).length;
  }

  var STICKER_RULES = {
    sakura: function (d) { return Object.keys(d.visitedPlaces || {}).length >= 2; },
    crown: function (d) { return !!d.ownedAccessories.crown; },
    dragon: function (d) { return !!d.ownedPets.dragon; },
    unicorn: function (d) { return !!(d.ownedPets.unicorn || d.ownedOutfits.unicorn || d.ownedFurniture.plushunicorn); },
    cake: function (d) { return (d.bakedCakes || []).length >= 1 || num(d.questProgress.bake_cake) >= 1; },
    goldfish: function (d) { return num(d.fishCaught) >= 1; },
    rainbowfish: function (d) { return !!(d.caughtFish && d.caughtFish.rainbowfish) || num(d.fishCaught) >= 4; },
    hanbok: function (d) { return !!d.ownedOutfits.hanbok; },
    mermaid: function (d) { return !!d.ownedOutfits.mermaid; },
    fairy: function (d) { return !!(d.ownedOutfits.fairy || d.ownedAccessories.fairywings); },
    piano: function (d) { return !!d.ownedFurniture.piano; },
    musicbox: function (d) { return !!d.ownedFurniture.musicbox; },
    butterfly: function (d) { return !!d.ownedAccessories.butterflyclip || Object.keys(d.playgroundPlayed || {}).length >= 1; },
    duck: function (d) { return num(d.ducksFed) >= 1; },
    hangul: function () { return learnedLetterCount() >= 5; },
    quizstar: function (d) { return num(d.quizStreak) >= 1 || num(d.questProgress.quiz_correct) >= 1; },
    matchheart: function (d) { return num(d.matchGamesWon) >= 1; },
    shopstar: function (d) { return num(d.sold) >= 1; },
    bike: function () { return ownsVehicleType("bike"); },
    car: function () { return ownsVehicleType("car"); },
    bungeoppang: function (d) { return num(d.bakeryOrdersDone) >= 1 || !!(d.visitedPlaces && d.visitedPlaces.bakery); },
    teaparty: function (d) { return !!d.ownedFurniture.teatable || (d.placedItems || []).length >= 3; },
    words: function (d) { return Object.keys(d.discoveredWords || {}).length >= 12; },
    superstar: function () { return stickerCount() >= 12; }
  };

  /* unlock every sticker whose condition is met; returns the newly unlocked ids */
  function checkStickers() {
    if (checkingStickers || !stickerList().length) return [];
    checkingStickers = true;
    var fresh = [];
    try {
      var order = Object.keys(STICKER_RULES).filter(function (id) {
        return id !== "superstar";
      });
      order.push("superstar"); /* superstar last: depends on the others */
      order.forEach(function (id) {
        if (data.unlockedStickers && data.unlockedStickers[id]) return;
        var ok = false;
        try {
          ok = !!STICKER_RULES[id](data);
        } catch (e) {
          ok = false;
        }
        if (ok && unlockSticker(id)) fresh.push(id);
      });
    } finally {
      checkingStickers = false;
    }
    return fresh;
  }

  function migrateFromV1(v1) {
    var d = defaultData();
    if (typeof v1.coins === "number" && isFinite(v1.coins)) {
      d.coins = Math.max(0, Math.floor(v1.coins));
    }
    if (typeof v1.outfit === "string") d.outfit = v1.outfit;
    if (typeof v1.hair === "string") d.hair = v1.hair;
    if (typeof v1.hairColor === "string") d.hairColor = v1.hairColor;
    if (typeof v1.charSize === "number" && isFinite(v1.charSize)) d.charSize = v1.charSize;
    if (typeof v1.sold === "number" && isFinite(v1.sold)) d.sold = v1.sold;
    if (typeof v1.atPlace === "string") {
      d.atPlace = v1.atPlace === "closet" ? "home" : v1.atPlace;
    }

    if (v1.ownedOutfits && typeof v1.ownedOutfits === "object") {
      Object.keys(v1.ownedOutfits).forEach(function (k) {
        if (v1.ownedOutfits[k]) d.ownedOutfits[k] = true;
      });
    }
    d.ownedOutfits.dress = true;

    if (v1.ownedHair && typeof v1.ownedHair === "object") {
      Object.keys(v1.ownedHair).forEach(function (k) {
        if (v1.ownedHair[k]) d.ownedHair[k] = true;
      });
    }
    d.ownedHair.long = true;

    if (v1.bought && typeof v1.bought === "object") {
      if (v1.bought.crown) d.ownedAccessories.crown = true;
      if (v1.bought.flowers) d.ownedFurniture.flowers = true;
      if (v1.bought.toy) d.ownedFurniture.toy = true;
    }
    if (v1.crownWorn) {
      d.ownedAccessories.crown = true;
      d.accessories.head = "crown";
    }

    var fpos = v1.fpos || {};
    if (v1.furniture && typeof v1.furniture === "object") {
      Object.keys(v1.furniture).forEach(function (k) {
        if (v1.furniture[k]) {
          d.ownedFurniture[k] = true;
          if (v1.furniturePlaced && v1.furniturePlaced[k]) {
            var p = fpos[k] || {};
            d.placedItems.push({
              id: "p" + nextPlacementId++,
              key: k,
              room: "living",
              x: typeof p.x === "number" ? p.x : 20,
              y: typeof p.y === "number" ? p.y : 58
            });
          }
        }
      });
    }

    var dpos = v1.dpos || {};
    if (v1.decorPlaced && typeof v1.decorPlaced === "object") {
      if (v1.decorPlaced.flowers && d.ownedFurniture.flowers) {
        var fp = dpos.boughtFlowers || {};
        d.placedItems.push({
          id: "p" + nextPlacementId++,
          key: "flowers",
          room: "living",
          x: typeof fp.x === "number" ? fp.x : 47,
          y: typeof fp.y === "number" ? fp.y : 64
        });
      }
      if (v1.decorPlaced.toy && d.ownedFurniture.toy) {
        var tp = dpos.boughtToy || {};
        d.placedItems.push({
          id: "p" + nextPlacementId++,
          key: "toy",
          room: "living",
          x: typeof tp.x === "number" ? tp.x : 52,
          y: typeof tp.y === "number" ? tp.y : 78
        });
      }
    }

    if (v1.vehiclesOwned && typeof v1.vehiclesOwned === "object") {
      d.ownedVehicles = Object.assign({}, v1.vehiclesOwned);
    }
    if (typeof v1.vehicle === "string") d.vehicle = v1.vehicle;

    return d;
  }

  function sanitizeWithCatalog() {
    var D = TT.DATA;
    if (!D) return;
    if (D.OUTFITS && !D.OUTFITS[data.outfit]) data.outfit = "dress";
    if (D.HAIR && !D.HAIR[data.hair]) data.hair = "long";
    if (D.VEHICLES && data.vehicle && !D.VEHICLES[data.vehicle]) data.vehicle = null;
    if (D.ROOMS && !D.ROOMS.some(function (r) { return r.id === data.homeRoom; })) {
      data.homeRoom = "living";
    }
    if (D.FURNITURE) {
      data.placedItems = (data.placedItems || []).filter(function (it) {
        return it && D.FURNITURE[it.key];
      });
    }
  }

  function load() {
    var raw = null;
    try {
      raw = localStorage.getItem(SAVE_KEY);
    } catch (e) {}

    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          var base = defaultData();
          Object.keys(base).forEach(function (k) {
            if (Object.prototype.hasOwnProperty.call(parsed, k) && parsed[k] !== undefined) {
              if (
                base[k] &&
                typeof base[k] === "object" &&
                !Array.isArray(base[k]) &&
                parsed[k] &&
                typeof parsed[k] === "object" &&
                !Array.isArray(parsed[k])
              ) {
                base[k] = Object.assign({}, base[k], parsed[k]);
              } else {
                base[k] = parsed[k];
              }
            }
          });
          data = base;
        }
      } catch (e) {}
    } else {
      try {
        var oldRaw = localStorage.getItem(OLD_SAVE_KEY);
        if (oldRaw) {
          var oldParsed = JSON.parse(oldRaw);
          if (oldParsed && typeof oldParsed === "object") {
            data = migrateFromV1(oldParsed);
          }
        }
      } catch (e) {}
    }

    data.coins = typeof data.coins === "number" && isFinite(data.coins) ? Math.max(0, Math.floor(data.coins)) : 15;
    data.ownedOutfits = Object.assign({ dress: true }, data.ownedOutfits || {});
    data.ownedHair = Object.assign({ long: true }, data.ownedHair || {});
    data.ownedPets = Object.assign({ dragon: true }, data.ownedPets || {});
    data.ownedWallpapers = Object.assign({ blossom: true, sky: true }, data.ownedWallpapers || {});
    if (!Array.isArray(data.activePets) || !data.activePets.length) {
      data.activePets = ["dragon"];
    }
    if (!Array.isArray(data.placedItems)) data.placedItems = [];
    if (!Array.isArray(data.bakedCakes)) data.bakedCakes = [];
    ["ownedAccessories", "ownedFurniture", "ownedVehicles", "questProgress", "questClaimed", "discoveredWords", "visitedPlaces", "playgroundPlayed"].forEach(function (k) {
      if (!data[k] || typeof data[k] !== "object" || Array.isArray(data[k])) data[k] = {};
    });
    /* newer persisted fields (backward-compatible with older saves) */
    function plainObj(v) {
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    }
    function count(v) {
      return typeof v === "number" && isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
    }
    data.unlockedStickers = plainObj(data.unlockedStickers);
    data.caughtFish = plainObj(data.caughtFish);
    Object.keys(data.caughtFish).forEach(function (k) {
      data.caughtFish[k] = count(data.caughtFish[k]);
      if (!data.caughtFish[k]) delete data.caughtFish[k];
    });
    data.bakeryOrdersDone = count(data.bakeryOrdersDone);
    data.matchGamesWon = count(data.matchGamesWon);
    data.fishCaught = count(data.fishCaught);
    data.ducksFed = count(data.ducksFed);
    data.quizStreak = count(data.quizStreak);
    if (data.soundMode !== "sound" && data.soundMode !== "name") data.soundMode = "sound";
    data.cart = [];
    data.riding = false;
    data.selling = false;
    data.place = "home";
    if (!data.atPlace) data.atPlace = "home";

    data.placedItems.forEach(function (it) {
      if (it && typeof it.id === "string" && /^p(\d+)$/.test(it.id)) {
        var n = parseInt(it.id.slice(1), 10);
        if (n >= nextPlacementId) nextPlacementId = n + 1;
      }
    });

    sanitizeWithCatalog();
    save();
  }

  function reset() {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(OLD_SAVE_KEY);
    } catch (e) {}
    data = defaultData();
    location.reload();
  }

  function addCoins(n) {
    var amt = Math.max(0, Math.floor(n || 0));
    if (!amt) return;
    data.coins += amt;
    data.totalEarned = (data.totalEarned || 0) + amt;
    bumpQuest("earn_coins", amt);
    save();
    emit("coins", data.coins);
  }

  function spendCoins(n) {
    var amt = Math.max(0, Math.floor(n || 0));
    if (data.coins < amt) return false;
    data.coins -= amt;
    save();
    emit("coins", data.coins);
    return true;
  }

  function recordWord(ko, en, rom) {
    if (!ko) return;
    var key = String(ko).trim();
    if (!key) return;
    var existing = data.discoveredWords[key];
    var isNew = !existing;
    data.discoveredWords[key] = {
      ko: key,
      en: en || (existing && existing.en) || "",
      rom: rom || (existing && existing.rom) || "",
      count: ((existing && existing.count) || 0) + 1
    };
    if (isNew) {
      setQuestProgress("discover_words", Object.keys(data.discoveredWords).length);
      emit("word-discovered", data.discoveredWords[key]);
    }
    save();
  }

  function setQuestProgress(key, value) {
    if (!key) return;
    var cur = data.questProgress[key] || 0;
    if (value > cur) {
      data.questProgress[key] = value;
      save();
      emit("quests", data.questProgress);
    }
  }

  function bumpQuest(key, amount) {
    if (!key) return;
    var inc = typeof amount === "number" ? amount : 1;
    data.questProgress[key] = (data.questProgress[key] || 0) + inc;
    save();
    emit("quests", data.questProgress);
  }

  function claimQuest(id) {
    if (!TT.QUESTS || !TT.QUESTS.QUESTS) return 0;
    var q = TT.QUESTS.QUESTS.find(function (item) {
      return item.id === id;
    });
    if (!q || data.questClaimed[id]) return 0;
    var prog = data.questProgress[q.progressKey] || 0;
    if (prog < q.target) return 0;
    data.questClaimed[id] = true;
    addCoins(q.rewardCoins || 5);
    save();
    emit("quests", data.questProgress);
    return q.rewardCoins || 5;
  }

  function getPlacedItems(room) {
    var r = room || data.homeRoom;
    return data.placedItems.filter(function (it) {
      return it.room === r;
    });
  }

  function isFurniturePlaced(key) {
    return data.placedItems.some(function (it) {
      return it.key === key;
    });
  }

  function placeFurniture(key, room, x, y) {
    var targetRoom = room || data.homeRoom || "living";
    var existing = data.placedItems.find(function (it) {
      return it.key === key;
    });
    if (existing) {
      existing.room = targetRoom;
      if (typeof x === "number") existing.x = x;
      if (typeof y === "number") existing.y = y;
    } else {
      existing = {
        id: "p" + nextPlacementId++,
        key: key,
        room: targetRoom,
        x: typeof x === "number" ? x : 24,
        y: typeof y === "number" ? y : 58
      };
      data.placedItems.push(existing);
    }
    bumpQuest("place_furniture", 1);
    setQuestProgress("placed_count", data.placedItems.length);
    save();
    emit("furniture", data.placedItems);
    return existing;
  }

  function removePlacedFurniture(key) {
    var before = data.placedItems.length;
    data.placedItems = data.placedItems.filter(function (it) {
      return it.key !== key;
    });
    if (data.placedItems.length !== before) {
      save();
      emit("furniture", data.placedItems);
    }
  }

  function inCart(kind, key) {
    return data.cart.some(function (c) {
      return c.kind === kind && c.key === key;
    });
  }

  function cartTotal() {
    return data.cart.reduce(function (sum, c) {
      return sum + (c.price || 0);
    }, 0);
  }

  function addToCart(entry) {
    if (!entry || !entry.kind || !entry.key) return false;
    if (inCart(entry.kind, entry.key)) return false;
    data.cart.push({
      kind: entry.kind,
      key: entry.key,
      name: entry.name,
      ko: entry.ko,
      rom: entry.rom || "",
      price: entry.price || 0
    });
    emit("cart", data.cart);
    return true;
  }

  function removeFromCart(index) {
    if (index < 0 || index >= data.cart.length) return;
    data.cart.splice(index, 1);
    emit("cart", data.cart);
  }

  function clearCart() {
    data.cart = [];
    emit("cart", data.cart);
  }

  TT.state = {
    SAVE_KEY: SAVE_KEY,
    get data() {
      return data;
    },
    load: load,
    save: save,
    reset: reset,
    addCoins: addCoins,
    spendCoins: spendCoins,
    recordWord: recordWord,
    setQuestProgress: setQuestProgress,
    bumpQuest: bumpQuest,
    claimQuest: claimQuest,
    getPlacedItems: getPlacedItems,
    isFurniturePlaced: isFurniturePlaced,
    placeFurniture: placeFurniture,
    removePlacedFurniture: removePlacedFurniture,
    inCart: inCart,
    cartTotal: cartTotal,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    unlockSticker: unlockSticker,
    checkStickers: checkStickers,
    later: later,
    clearTimers: clearTimers,
    on: on,
    emit: emit
  };
})();
