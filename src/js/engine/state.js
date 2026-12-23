(function () {
  var TT = (window.TT = window.TT || {});
  var SAVE_KEY = "tiny-prototype-save-v2";
  var OLD_SAVE_KEY = "tiny-prototype-save-v1";
  var PROFILES_KEY = "tiny-prototype-profiles-v1";
  /* the save slot of the player who is playing right now (legacy single-player
     saves keep using SAVE_KEY itself, new players get SAVE_KEY + ":" + id) */
  var currentKey = SAVE_KEY;
  var profiles = { players: [], last: null };
  var currentId = null;
  var lastProfileSnap = "";

  var listeners = {};
  var timers = [];
  var nextPlacementId = 1;
  var MAX_PHOTOS = 30;

  function defaultData() {
    return {
      place: "home",
      atPlace: "home",
      playerName: "",
      gender: "girl",
      weather: "sunny",
      riding: false,
      selling: false,
      coins: 15,
      outfit: "dress",
      hair: "long",
      hairColor: "#6b3f2a",
      skinTone: "peach",
      face: { eyes: "round", eyeColor: "dark", brows: "soft", nose: "tiny", mouth: "smile", cheeks: "rosy" },
      expression: "happy",
      accessories: { head: null, face: null, back: null },
      charSize: 1,
      pose: "stand",
      ownedOutfits: { dress: true },
      ownedHair: { long: true },
      ownedAccessories: {},
      ownedFurniture: {},
      ownedGroceries: {},
      housemates: [],
      placedItems: [],
      ownedWallpapers: { blossom: true, sky: true },
      roomWallpapers: {
        living: "blossom",
        bedroom: "blossom",
        kitchen: "blossom",
        garden: "sky",
        upstairs: "sky"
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
      /* progress of the missions on offer right now; others wait their turn */
      missionRuns: null,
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
      fishFed: 0,
      photos: [],
      photosTaken: 0,
      stamps: {},
      flights: 0,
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
      playerName: data.playerName,
      gender: data.gender,
      weather: data.weather,
      coins: data.coins,
      outfit: data.outfit,
      hair: data.hair,
      hairColor: data.hairColor,
      skinTone: data.skinTone,
      face: data.face,
      expression: data.expression,
      accessories: data.accessories,
      charSize: data.charSize,
      ownedOutfits: data.ownedOutfits,
      ownedHair: data.ownedHair,
      ownedAccessories: data.ownedAccessories,
      ownedFurniture: data.ownedFurniture,
      ownedGroceries: data.ownedGroceries,
      housemates: data.housemates,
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
      missionRuns: data.missionRuns,
      visitedPlaces: data.visitedPlaces,
      atPlace: data.atPlace,
      soundMode: data.soundMode,
      playgroundPlayed: data.playgroundPlayed,
      quizStreak: data.quizStreak,
      fishCaught: data.fishCaught,
      ducksFed: data.ducksFed,
      fishFed: data.fishFed,
      photos: data.photos,
      photosTaken: data.photosTaken,
      stamps: data.stamps,
      flights: data.flights,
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
      localStorage.setItem(currentKey, JSON.stringify(persistFields()));
    } catch (e) {}
    syncProfileSnapshot();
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
    ballet: function (d) { return num(d.questProgress.ballet_routines) >= 1; },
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

  /* ---------- players (profiles) ---------- */
  var GENDER_DEFAULTS = {
    girl: { outfit: "dress", hair: "long" },
    boy: { outfit: "overalls", hair: "short" }
  };

  function writeProfiles() {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch (e) {}
  }

  function readProfiles() {
    profiles = { players: [], last: null };
    try {
      var raw = localStorage.getItem(PROFILES_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && Array.isArray(p.players)) {
          profiles = { players: p.players.filter(function (x) { return x && x.id && x.key; }), last: p.last || null };
        }
      }
    } catch (e) {}
    if (!profiles.players.length) {
      /* a save from before profiles existed becomes the first player */
      var legacy = null;
      try {
        legacy = localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_SAVE_KEY);
      } catch (e) {}
      if (legacy) {
        var look = {};
        var gender = "girl";
        var name = "";
        try {
          var lp = JSON.parse(legacy);
          if (lp && typeof lp === "object") {
            look = { outfit: lp.outfit, hair: lp.hair, hairColor: lp.hairColor, skinTone: lp.skinTone, face: lp.face };
            if (lp.gender === "boy" || lp.gender === "girl") gender = lp.gender;
            if (typeof lp.playerName === "string") name = lp.playerName;
          }
        } catch (e) {}
        profiles.players.push({ id: "p1", key: SAVE_KEY, name: name || "Player 1", gender: gender, look: look });
        profiles.last = "p1";
        writeProfiles();
      }
    }
    return profiles;
  }

  function listPlayers() {
    return profiles.players.slice();
  }

  function findPlayer(id) {
    for (var i = 0; i < profiles.players.length; i++) {
      if (profiles.players[i].id === id) return profiles.players[i];
    }
    return null;
  }

  function cleanName(n) {
    return String(n == null ? "" : n).replace(/[<>&"]/g, "").replace(/\s+/g, " ").trim().slice(0, 14);
  }

  /* the new-player look: gender decides the starting clothes & hair */
  function lookFor(opts) {
    var g = opts.gender === "boy" ? "boy" : "girl";
    return {
      outfit: opts.outfit || GENDER_DEFAULTS[g].outfit,
      hair: opts.hair || GENDER_DEFAULTS[g].hair,
      hairColor: opts.hairColor || "#6b3f2a",
      skinTone: opts.skinTone || "peach",
      face: TT.DATA.cleanFace(opts.face)
    };
  }

  function createPlayer(opts) {
    opts = opts || {};
    var id = "p" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    var entry = {
      id: id,
      key: SAVE_KEY + ":" + id,
      name: cleanName(opts.name) || "Player",
      gender: opts.gender === "boy" ? "boy" : "girl",
      look: lookFor(opts)
    };
    profiles.players.push(entry);
    profiles.last = id;
    writeProfiles();
    return entry;
  }

  function updatePlayer(id, opts) {
    var p = findPlayer(id);
    if (!p) return null;
    if (opts.name != null) p.name = cleanName(opts.name) || p.name;
    if (opts.gender === "boy" || opts.gender === "girl") p.gender = opts.gender;
    p.look = Object.assign({}, p.look || {}, lookFor(Object.assign({ gender: p.gender }, p.look || {}, opts)));
    writeProfiles();
    /* an existing save keeps its progress; just carry the new name/look over */
    if (id === currentId) {
      data.playerName = p.name;
      data.gender = p.gender;
      data.skinTone = p.look.skinTone;
      data.hairColor = p.look.hairColor;
      data.face = TT.DATA.cleanFace(p.look.face);
      save();
    } else {
      try {
        var raw = localStorage.getItem(p.key);
        if (raw) {
          var sd = JSON.parse(raw);
          sd.playerName = p.name;
          sd.gender = p.gender;
          sd.skinTone = p.look.skinTone;
          sd.hairColor = p.look.hairColor;
          sd.face = p.look.face;
          localStorage.setItem(p.key, JSON.stringify(sd));
        }
      } catch (e) {}
    }
    return p;
  }

  function deletePlayer(id) {
    var p = findPlayer(id);
    if (!p) return;
    try {
      localStorage.removeItem(p.key);
    } catch (e) {}
    profiles.players = profiles.players.filter(function (x) {
      return x.id !== id;
    });
    if (profiles.last === id) profiles.last = profiles.players.length ? profiles.players[0].id : null;
    writeProfiles();
  }

  /* keep the card on the start screen in sync with how the player looks now */
  function syncProfileSnapshot() {
    var p = currentId && findPlayer(currentId);
    if (!p) return;
    var snap = JSON.stringify([data.playerName || p.name, data.gender, data.outfit, data.hair, data.hairColor, data.skinTone, data.face, data.accessories && data.accessories.head]);
    if (snap === lastProfileSnap) return;
    lastProfileSnap = snap;
    p.name = data.playerName || p.name;
    p.gender = data.gender === "boy" ? "boy" : "girl";
    p.look = { outfit: data.outfit, hair: data.hair, hairColor: data.hairColor, skinTone: data.skinTone, face: TT.DATA.cleanFace(data.face), head: (data.accessories && data.accessories.head) || null };
    writeProfiles();
  }

  /* pick who is playing, then load their save (or a fresh game for a new player) */
  function selectPlayer(id) {
    var p = findPlayer(id);
    if (!p) return false;
    currentId = id;
    currentKey = p.key;
    profiles.last = id;
    writeProfiles();
    lastProfileSnap = "";
    load();
    return true;
  }

  function applyProfileDefaults(d, p) {
    if (!p) return;
    var look = lookFor({ gender: p.gender, outfit: p.look && p.look.outfit, hair: p.look && p.look.hair, hairColor: p.look && p.look.hairColor, skinTone: p.look && p.look.skinTone, face: p.look && p.look.face });
    d.playerName = p.name;
    d.gender = p.gender;
    d.outfit = look.outfit;
    d.hair = look.hair;
    d.hairColor = look.hairColor;
    d.skinTone = look.skinTone;
    d.face = look.face;
    d.ownedOutfits = Object.assign({}, d.ownedOutfits);
    d.ownedOutfits[look.outfit] = true;
    d.ownedHair = Object.assign({}, d.ownedHair);
    d.ownedHair[look.hair] = true;
  }

  function load() {
    var raw = null;
    try {
      raw = localStorage.getItem(currentKey);
    } catch (e) {}
    var prof = currentId ? findPlayer(currentId) : null;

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
      var migrated = false;
      if (currentKey === SAVE_KEY) {
        try {
          var oldRaw = localStorage.getItem(OLD_SAVE_KEY);
          if (oldRaw) {
            var oldParsed = JSON.parse(oldRaw);
            if (oldParsed && typeof oldParsed === "object") {
              data = migrateFromV1(oldParsed);
              migrated = true;
            }
          }
        } catch (e) {}
      }
      if (!migrated) {
        data = defaultData();
        applyProfileDefaults(data, prof);
      }
    }
    if (prof) {
      if (!data.playerName) data.playerName = prof.name;
      if (data.gender !== "boy" && data.gender !== "girl") data.gender = prof.gender || "girl";
    }
    if (data.gender !== "boy") data.gender = "girl";
    if (["sunny", "cloudy", "rainy", "snowy"].indexOf(data.weather) < 0) data.weather = "sunny";

    data.coins = typeof data.coins === "number" && isFinite(data.coins) ? Math.max(0, Math.floor(data.coins)) : 15;
    data.ownedOutfits = Object.assign({ dress: true }, data.ownedOutfits || {});
    /* clothes that don't suit this player (a dress on a boy) give way to the starter outfit */
    if (TT.DATA.outfitFits && !TT.DATA.outfitFits(data.outfit, data.gender)) {
      data.outfit = GENDER_DEFAULTS[data.gender].outfit;
      data.ownedOutfits[data.outfit] = true;
    }
    data.ownedHair = Object.assign({ long: true }, data.ownedHair || {});
    data.ownedPets = Object.assign({ dragon: true }, data.ownedPets || {});
    data.ownedWallpapers = Object.assign({ blossom: true, sky: true }, data.ownedWallpapers || {});
    /* an empty list is a real choice: no pets out */
    if (!Array.isArray(data.activePets)) data.activePets = ["dragon"];
    data.face = TT.DATA.cleanFace(data.face);
    if (!Array.isArray(data.placedItems)) data.placedItems = [];
    if (!Array.isArray(data.bakedCakes)) data.bakedCakes = [];
    /* people living in the house: known people only, each once, a few at most */
    var seenPeople = {};
    data.housemates = (Array.isArray(data.housemates) ? data.housemates : []).filter(function (h) {
      if (!h || !TT.DATA.PEOPLE[h.key] || seenPeople[h.key]) return false;
      seenPeople[h.key] = true;
      return true;
    }).slice(0, TT.DATA.MAX_HOUSEMATES).map(function (h) {
      var p = TT.DATA.PEOPLE[h.key];
      return {
        key: h.key,
        outfit: TT.DATA.OUTFITS[h.outfit] && TT.DATA.outfitFits(h.outfit, p.gender) ? h.outfit : p.outfit,
        hair: TT.DATA.HAIR[h.hair] || h.hair === "bald" ? h.hair : p.hair,
        hairC: typeof h.hairC === "string" && /^#[0-9a-f]{6}$/i.test(h.hairC) ? h.hairC : p.hairC,
        x: typeof h.x === "number" && isFinite(h.x) ? h.x : null,
        y: typeof h.y === "number" && isFinite(h.y) ? h.y : null,
        pose: typeof h.pose === "string" && /^(stand|wave|dance|sit|spin|jump|sleep|cheer)$/.test(h.pose) ? h.pose : "stand",
        follow: !!h.follow
      };
    });
    /* at most three of them come along on outings */
    data.housemates.filter(function (h) {
      return h.follow;
    }).slice(3).forEach(function (h) {
      h.follow = false;
    });
    ["ownedAccessories", "ownedFurniture", "ownedGroceries", "ownedVehicles", "questProgress", "questClaimed", "discoveredWords", "visitedPlaces", "playgroundPlayed"].forEach(function (k) {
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
    data.fishFed = count(data.fishFed);
    data.photosTaken = count(data.photosTaken);
    data.flights = count(data.flights);
    data.stamps = plainObj(data.stamps);
    Object.keys(data.stamps).forEach(function (k) {
      if (!TT.DATA.COUNTRIES || !TT.DATA.COUNTRIES[k]) delete data.stamps[k];
      else data.stamps[k] = true;
    });
    /* photos are small recipes (where, who, which pose), redrawn when shown */
    data.photos = (Array.isArray(data.photos) ? data.photos : []).filter(function (ph) {
      return ph && typeof ph === "object" && typeof ph.place === "string" && TT.WORLD.PLACES[ph.place] && ph.look && typeof ph.look === "object";
    }).slice(-MAX_PHOTOS);
    data.quizStreak = count(data.quizStreak);
    if (data.soundMode !== "sound" && data.soundMode !== "name") data.soundMode = "sound";
    data.cart = [];
    data.riding = false;
    data.selling = false;
    data.place = "home";
    if (!data.atPlace || !TT.WORLD.PLACES[data.atPlace] || data.atPlace === "trip") data.atPlace = "home";

    data.placedItems.forEach(function (it) {
      if (it && typeof it.id === "string" && /^p(\d+)$/.test(it.id)) {
        var n = parseInt(it.id.slice(1), 10);
        if (n >= nextPlacementId) nextPlacementId = n + 1;
      }
    });

    sanitizeWithCatalog();
    syncMissions();
    save();
  }

  /* start this player's adventure over (their name, gender & look stay) */
  function reset() {
    try {
      localStorage.removeItem(currentKey);
      if (currentKey === SAVE_KEY) localStorage.removeItem(OLD_SAVE_KEY);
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
    missionEvent("discover_words", key);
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
    activeQuests().forEach(function (q) {
      if (q.progressKey === key && !q.distinct && !q.total) runOf(q).n += inc;
    });
    save();
    emit("quests", data.questProgress);
  }

  /* ---------- missions ----------
     Each category is a queue. Only its first unclaimed mission is on offer,
     and only that one counts what she does. The next one starts from zero
     after the reward is collected. */
  function activeQuests() {
    var Q = TT.QUESTS;
    if (!Q) return [];
    var out = [];
    Q.CATEGORIES.forEach(function (c) {
      for (var i = 0; i < Q.QUESTS.length; i++) {
        var q = Q.QUESTS[i];
        if (q.category === c.id && !data.questClaimed[q.id]) {
          out.push(q);
          return;
        }
      }
    });
    return out;
  }

  function runOf(q) {
    if (!data.missionRuns) data.missionRuns = {};
    var run = data.missionRuns[q.id];
    if (!run) run = data.missionRuns[q.id] = { n: 0, seen: {} };
    if (!run.seen) run.seen = {};
    return run;
  }

  /* "different things" goals (places, rides, letters, words) */
  function missionEvent(key, thing) {
    var changed = false;
    activeQuests().forEach(function (q) {
      if (!q.distinct || q.progressKey !== key) return;
      var run = runOf(q);
      if (run.seen[thing] || run.n >= q.target) return;
      run.seen[thing] = true;
      run.n += 1;
      changed = true;
    });
    if (!changed) return;
    save();
    emit("quests", data.questProgress);
  }

  function questProgressOf(q) {
    var n;
    if (q.total) n = data.questProgress[q.progressKey] || 0;
    else n = (data.missionRuns && data.missionRuns[q.id] && data.missionRuns[q.id].n) || 0;
    /* nobody left to adopt: don't leave her stuck on a pet mission */
    if (q.progressKey === "adopt_pet" && TT.DATA && TT.DATA.PETS) {
      var left = Object.keys(TT.DATA.PETS).some(function (k) { return !data.ownedPets[k]; });
      if (!left) n = q.target;
    }
    return Math.min(n, q.target);
  }

  function questReady(q) {
    return !data.questClaimed[q.id] && questProgressOf(q) >= q.target;
  }

  /* a save from before missions queued up keeps what it had done on the
     missions she can see */
  function syncMissions() {
    if (data.missionRuns && typeof data.missionRuns === "object") return;
    data.missionRuns = {};
    activeQuests().forEach(function (q) {
      runOf(q).n = Math.min(data.questProgress[q.progressKey] || 0, q.target);
    });
  }

  function claimQuest(id) {
    var q = activeQuests().filter(function (item) {
      return item.id === id;
    })[0];
    if (!q || !questReady(q)) return 0;
    data.questClaimed[id] = true;
    if (data.missionRuns) delete data.missionRuns[id];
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
    get playerId() {
      return currentId;
    },
    readProfiles: readProfiles,
    listPlayers: listPlayers,
    findPlayer: findPlayer,
    createPlayer: createPlayer,
    updatePlayer: updatePlayer,
    deletePlayer: deletePlayer,
    selectPlayer: selectPlayer,
    lastPlayerId: function () {
      return profiles.last;
    },
    GENDER_DEFAULTS: GENDER_DEFAULTS,
    load: load,
    save: save,
    reset: reset,
    addCoins: addCoins,
    spendCoins: spendCoins,
    recordWord: recordWord,
    setQuestProgress: setQuestProgress,
    bumpQuest: bumpQuest,
    claimQuest: claimQuest,
    activeQuests: activeQuests,
    questProgressOf: questProgressOf,
    questReady: questReady,
    missionEvent: missionEvent,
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
