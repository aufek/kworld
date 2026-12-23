(function () {
  var TT = (window.TT = window.TT || {});

  var PLACES = {
    home: {
      key: "home",
      ko: "우리 집",
      en: "Our Home",
      rom: "uri jip",
      hint: "Your 6-room house with an upstairs and a basement! <b>Drag furniture &amp; pets</b>, tap furniture to interact, or tap foods below to eat together.",
      isStore: false
    },
    closet: {
      key: "closet",
      ko: "옷장",
      en: "My Closet",
      rom: "otjang",
      hint: "Your dressing room! Switch outfits, accessories, skin tone, expressions, size, and companion pets.",
      isStore: false
    },
    shop: {
      key: "shop",
      ko: "내 가게",
      en: "My Shop",
      rom: "nae gage",
      hint: "Your cozy shop! Open the shop, read what customers ask for in Korean, and tap the matching item on the shelf.",
      isStore: false
    },
    map: {
      key: "map",
      ko: "지도",
      en: "World Map",
      rom: "jido",
      hint: "Tap any building on the town loop to walk, ride your bike, or drive your car there!",
      isStore: false
    },
    hair: {
      key: "hair",
      ko: "미용실",
      en: "Hairdresser",
      rom: "miyongsil",
      hint: "Welcome to Mrs Seo's Salon! Tap hairstyles to preview &amp; add to cart, or dye your hair color for free.",
      isStore: true
    },
    clothing: {
      key: "clothing",
      ko: "옷 가게",
      en: "Clothing Shop",
      rom: "ot gage",
      hint: "Welcome to Hana's Boutique! Tap outfits &amp; accessories to try them on and add them to your cart.",
      isStore: true
    },
    bike: {
      key: "bike",
      ko: "자전거 가게",
      en: "Bike Shop",
      rom: "jajeongeo gage",
      hint: "Welcome to Mr Jun's Bike Shop! Pick a bike or scooter to ride faster along the town map.",
      isStore: true
    },
    car: {
      key: "car",
      ko: "자동차 가게",
      en: "Car Shop",
      rom: "jadongcha gage",
      hint: "Welcome to Mr Dae's Car Showroom! Pick a car, ice cream truck, or cozy camper for the road.",
      isStore: true
    },
    furniture: {
      key: "furniture",
      ko: "가구 가게",
      en: "Furniture Shop",
      rom: "gagu gage",
      hint: "Welcome to Aunt Mi's Home Shop! Buy furniture, interactive toys, and wallpapers for your 6 rooms.",
      isStore: true
    },
    petshop: {
      key: "petshop",
      ko: "동물 가게",
      en: "Pet Shop",
      rom: "dongmul gage",
      hint: "Welcome to Suji's Pet Corner! Adopt cute companions and pet accessories for your home.",
      isStore: true
    },
    grocery: {
      key: "grocery",
      ko: "식료품점",
      en: "Grocery Store",
      rom: "singnyopumjeom",
      hint: "Welcome to Mrs Gu's Market! Buy fruit, vegetables and tasty things, then <b>eat them together</b> at home.",
      isStore: true
    },
    school: {
      key: "school",
      ko: "학교",
      en: "School",
      rom: "hakgyo",
      hint: "Welcome to Ms Kim's Classroom! Learn Hangul letters, build syllables, play the listening quiz, or study flashcards.",
      isStore: false
    },
    playground: {
      key: "playground",
      ko: "놀이터",
      en: "Playground",
      rom: "noriteo",
      hint: "Recess time! Tap the slide, swing, seesaw, sandbox, trampoline, or fluttering butterflies.",
      isStore: false
    },
    bakery: {
      key: "bakery",
      ko: "빵집",
      en: "Bakery",
      rom: "ppangjip",
      hint: "Chef Minho's Bakery! Decorate a custom Korean cake or taste warm street snacks.",
      isStore: false
    },
    park: {
      key: "park",
      ko: "공원",
      en: "Park",
      rom: "gongwon",
      hint: "Cozy Town Park! Feed the ducks, water the flowers, relax on the picnic mat, or go fishing in the pond.",
      isStore: false
    },
    beach: {
      key: "beach",
      ko: "바닷가",
      en: "Beach",
      rom: "badatga",
      hint: "Sunny Beach! Fish for sea creatures from the pier, build a sandcastle, or relax on the towel.",
      isStore: false
    },
    ballet: {
      key: "ballet",
      ko: "발레 교실",
      en: "Ballet Studio",
      rom: "balle gyosil",
      hint: "Ms Bora's Ballet Class! Press <b>Start class</b>, listen to the Korean call and tap the matching move, or try each move for fun.",
      isStore: false
    },
    woodshop: {
      key: "woodshop",
      ko: "목공소",
      en: "Woodworker",
      rom: "mokgongso",
      hint: "Welcome to Mr Namu's Woodshop! Everything here is made from wood: rocking horses, toy trains, birdhouses and more.",
      isStore: true
    },
    castle: {
      key: "castle",
      ko: "성",
      en: "Castle",
      rom: "seong",
      hint: "The Royal Castle! Sit on the throne, try on the crown, wake the friendly dragon or start a <b>Royal Ball</b>.",
      isStore: false
    },
    airport: {
      key: "airport",
      ko: "공항",
      en: "Airport",
      rom: "gonghang",
      hint: "The Airport! Tap a country on the board to fly there by airplane, and collect a passport stamp from each one.",
      isStore: false
    },
    trip: {
      key: "trip",
      ko: "여행",
      en: "Trip",
      rom: "yeohaeng",
      hint: "You're abroad! Tap the landmark, the animal and the food stall, and say hello the local way.",
      isStore: false
    }
  };

  var PLACE_KO = {};
  var PLACE_EN = {};
  var PLACE_ROM = {};
  Object.keys(PLACES).forEach(function (k) {
    PLACE_KO[k] = PLACES[k].ko;
    PLACE_EN[k] = PLACES[k].en;
    PLACE_ROM[k] = PLACES[k].rom;
  });

  function isStore(place) {
    return !!(PLACES[place] && PLACES[place].isStore);
  }

  var STORES = {
    hair: { sign: "미용실 · Hairdresser", wall: "#ffe0ec", floor: "#ffd3e2" },
    clothing: { sign: "옷 가게 · Clothing Shop", wall: "#efe3ff", floor: "#f3cfa6" },
    bike: { sign: "자전거 가게 · Bike Shop", wall: "#dff1ff", floor: "#c9d3e0" },
    car: { sign: "자동차 가게 · Car Shop", wall: "#e4e8f0", floor: "#b8c0cf" },
    furniture: { sign: "가구 가게 · Furniture Shop", wall: "#fff0d0", floor: "#e0b07a" },
    petshop: { sign: "동물 가게 · Pet Shop", wall: "#dff7e8", floor: "#f4e4c4" },
    grocery: { sign: "식료품점 · Grocery Store", wall: "#e8f8d6", floor: "#f0dcb4" },
    woodshop: { sign: "목공소 · Woodworker", wall: "#f6e3c4", floor: "#d9a46a" }
  };

  var MAP_VIEW = { w: 840, h: 590 };

  /* The town is a simple street grid (map units): four east-west streets
     joined by three north-south lanes. Every building stands just above its
     street, and the traveller walks the streets between the doors. */
  var MAP_ROWS = [128, 268, 408, 548];
  var MAP_LANES = [22, 334, 654];
  var MAP_SPOTS = [
    { k: "hair", x: 110, row: 0 },
    { k: "clothing", x: 258, row: 0 },
    { k: "bike", x: 410, row: 0 },
    { k: "furniture", x: 564, row: 0 },
    { k: "school", x: 110, row: 1 },
    { k: "home", x: 258, row: 1 },
    { k: "petshop", x: 410, row: 1 },
    { k: "car", x: 564, row: 1 },
    { k: "beach", x: 724, row: 1 },
    { k: "bakery", x: 110, row: 2 },
    { k: "shop", x: 258, row: 2 },
    { k: "park", x: 410, row: 2 },
    { k: "ballet", x: 564, row: 2 },
    { k: "grocery", x: 724, row: 0 },
    { k: "woodshop", x: 178, row: 3 },
    { k: "castle", x: 494, row: 3 },
    { k: "airport", x: 724, row: 3 }
  ];
  /* how far a building's centre sits above its street */
  var MAP_LIFT = 48;

  var MAP_BUILDINGS = MAP_SPOTS.map(function (spot) {
    var p = PLACES[spot.k];
    var door = { x: spot.x, y: MAP_ROWS[spot.row] };
    var y = door.y - MAP_LIFT;
    return {
      key: spot.k,
      x: spot.x,
      y: y,
      door: door,
      xPct: +((spot.x / MAP_VIEW.w) * 100).toFixed(2),
      yPct: +((y / MAP_VIEW.h) * 100).toFixed(2),
      ko: p.ko,
      en: p.en,
      rom: p.rom
    };
  });
  var PLACE_POS = {};
  MAP_BUILDINGS.forEach(function (b) {
    PLACE_POS[b.key] = { x: b.xPct, y: b.yPct };
  });
  PLACE_POS.closet = PLACE_POS.home;
  PLACE_POS.playground = PLACE_POS.school;
  PLACE_POS.trip = PLACE_POS.airport;

  var SHOPKEEPERS = {
    hair: {
      tag: "서 선생님 · Mrs Seo",
      gender: "female",
      skin: "#ffd9bf",
      hairC: "#4a2f22",
      hair: "bun",
      outfit: "party",
      h: 118,
      glasses: false,
      greetKo: "어서 오세요! 머리 하러 오셨죠?",
      greetEn: "Welcome! Here to have your hair done? (Mrs Seo)",
      greetRom: "eoseo oseyo! meori hareo osyeotjyo?",
      girlKo: "네! 머리를 보고 싶어요.",
      girlEn: "Yes! I'd like to look at hairstyles.",
      girlRom: "ne! meorireul bogo sipeoyo.",
      browseKo: "그 머리, 잘 어울려요!",
      browseEn: "That hairstyle suits you! (Mrs Seo)",
      browseRom: "geu meori, jal eoullyeoyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    clothing: {
      tag: "하나 · Hana",
      gender: "female",
      skin: "#ffe9d2",
      hairC: "#2e2a26",
      hair: "long",
      outfit: "dress",
      h: 122,
      glasses: false,
      greetKo: "어서 오세요! 예쁜 옷이 많아요.",
      greetEn: "Welcome! We have lots of pretty clothes. (Hana)",
      greetRom: "eoseo oseyo! yeppeun osi manayo.",
      girlKo: "네! 옷을 보고 싶어요.",
      girlEn: "Yes! I'd like to look at the clothes.",
      girlRom: "ne! oseul bogo sipeoyo.",
      browseKo: "그 옷, 정말 예뻐요!",
      browseEn: "That outfit is really pretty! (Hana)",
      browseRom: "geu ot, jeongmal yeppeoyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    bike: {
      tag: "준 아저씨 · Mr Jun",
      gender: "male",
      skin: "#f4c79f",
      hairC: "#2e2a26",
      hair: "cap",
      capC: "#4db8ff",
      outfit: "overalls",
      h: 126,
      glasses: false,
      greetKo: "어서 오세요! 자전거 보러 오셨나요?",
      greetEn: "Welcome! Are you here to look at bikes? (Mr Jun)",
      greetRom: "eoseo oseyo! jajeongeo boreo osyeonnayo?",
      girlKo: "네! 자전거를 보고 싶어요.",
      girlEn: "Yes! I'd like to look at the bikes.",
      girlRom: "ne! jajeongeoreul bogo sipeoyo.",
      browseKo: "좋은 자전거예요!",
      browseEn: "That's a good bike! (Mr Jun)",
      browseRom: "joeun jajeongeoyeyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    car: {
      tag: "대 아저씨 · Mr Dae",
      gender: "male",
      skin: "#f4c79f",
      hairC: "#3a3230",
      hair: "short",
      outfit: "hoodie",
      h: 128,
      glasses: true,
      greetKo: "어서 오세요! 자동차를 보여 드릴게요.",
      greetEn: "Welcome! Let me show you the cars. (Mr Dae)",
      greetRom: "eoseo oseyo! jadongchareul boyeo deurilgeyo.",
      girlKo: "네! 자동차를 보고 싶어요.",
      girlEn: "Yes! I'd like to look at the cars.",
      girlRom: "ne! jadongchareul bogo sipeoyo.",
      browseKo: "멋진 자동차예요!",
      browseEn: "That's a cool car! (Mr Dae)",
      browseRom: "meotjin jadongchayeyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    furniture: {
      tag: "미 이모 · Aunt Mi",
      gender: "female",
      skin: "#ffd9bf",
      hairC: "#6b3f2a",
      hair: "bob",
      outfit: "sweater",
      h: 122,
      glasses: false,
      greetKo: "어서 오세요! 가구가 많아요.",
      greetEn: "Welcome! We have lots of furniture. (Aunt Mi)",
      greetRom: "eoseo oseyo! gaguga manayo.",
      girlKo: "네! 우리 집 가구를 사고 싶어요.",
      girlEn: "Yes! I'd like to buy furniture for my house.",
      girlRom: "ne! uri jip gagureul sago sipeoyo.",
      browseKo: "우리 집에 잘 어울려요!",
      browseEn: "That will look lovely in your house! (Aunt Mi)",
      browseRom: "uri jibe jal eoullyeoyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    petshop: {
      tag: "수지 · Suji",
      gender: "female",
      skin: "#ffe9d2",
      hairC: "#b84a27",
      hair: "pigtails",
      outfit: "cat",
      h: 118,
      glasses: false,
      greetKo: "어서 오세요!",
      greetEn: "Welcome to the Pet Shop! (Suji)",
      greetRom: "eoseo oseyo!",
      girlKo: "귀여운 친구들이 많아요!",
      girlEn: "There are so many cute friends here!",
      girlRom: "gwiyeoun chingudeuri manayo!",
      browseKo: "정말 귀여워요!",
      browseEn: "So adorable! (Suji)",
      browseRom: "jeongmal gwiyeowoyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    grocery: {
      tag: "구 아주머니 · Mrs Gu",
      gender: "female",
      skin: "#ffd9bf",
      hairC: "#3a3230",
      hair: "bun",
      outfit: "farmer",
      h: 120,
      glasses: false,
      greetKo: "어서 오세요! 신선한 과일이 있어요.",
      greetEn: "Welcome! We have fresh fruit. (Mrs Gu)",
      greetRom: "eoseo oseyo! sinseonhan gwail isseoyo.",
      girlKo: "네! 맛있는 걸 사고 싶어요.",
      girlEn: "Yes! I'd like to buy something tasty.",
      girlRom: "ne! masinneun geol sago sipeoyo.",
      browseKo: "아주 신선해요!",
      browseEn: "That's very fresh! (Mrs Gu)",
      browseRom: "aju sinseonhaeyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    woodshop: {
      tag: "나무 아저씨 · Mr Namu",
      gender: "male",
      skin: "#f4c79f",
      hairC: "#6b3f2a",
      hair: "cap",
      capC: "#c98a52",
      outfit: "overalls",
      h: 128,
      glasses: false,
      greetKo: "어서 오세요! 나무로 만들었어요.",
      greetEn: "Welcome! I made all of these from wood. (Mr Namu)",
      greetRom: "eoseo oseyo! namuro mandeureosseoyo.",
      girlKo: "와! 나무 장난감이 많아요.",
      girlEn: "Wow! There are lots of wooden toys.",
      girlRom: "wa! namu jangnangami manayo.",
      browseKo: "아주 튼튼해요!",
      browseEn: "It's very sturdy! (Mr Namu)",
      browseRom: "aju teunteunhaeyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Come again!",
      leaveRom: "gamsahamnida! tto oseyo!"
    },
    bakery: {
      tag: "민호 셰프 · Chef Minho",
      gender: "male",
      skin: "#ffd9bf",
      hairC: "#2e2a26",
      hair: "chef",
      outfit: "baker",
      h: 124,
      glasses: false,
      greetKo: "어서 오세요!",
      greetEn: "Welcome to the Bakery! Let's bake together! (Chef Minho)",
      greetRom: "eoseo oseyo!",
      leaveKo: "감사합니다! 또 오세요!",
      leaveEn: "Thank you! Enjoy your treat!",
      leaveRom: "gamsahamnida! tto oseyo!"
    }
  };

  var TEACHER = {
    tag: "김 선생님 · Ms Kim",
    gender: "female",
    skin: "#ffe9d2",
    hairC: "#3a3230",
    hair: "bun",
    outfit: "sailor",
    h: 120,
    glasses: true,
    greetKo: "어서 오세요! 한글을 배워요.",
    greetEn: "Welcome! Let's learn Hangul. (Ms Kim)",
    greetRom: "eoseo oseyo! hangeureul baewoyo.",
    girlKo: "네! 한글을 배우고 싶어요.",
    girlEn: "Yes! I want to learn Hangul.",
    girlRom: "ne! hangeureul baeugo sipeoyo."
  };

  var BALLET_TEACHER = {
    tag: "보라 선생님 · Ms Bora",
    gender: "female",
    skin: "#ffe9d2",
    hairC: "#3a3230",
    hair: "bun",
    outfit: "ballet",
    h: 124,
    glasses: false,
    greetKo: "어서 오세요! 발레를 해요.",
    greetEn: "Welcome! Let's do ballet. (Ms Bora)",
    greetRom: "eoseo oseyo! ballereul haeyo.",
    girlKo: "네! 발레를 배우고 싶어요.",
    girlEn: "Yes! I want to learn ballet.",
    girlRom: "ne! ballereul baeugo sipeoyo.",
    startKo: "수업 시작!",
    startEn: "Class begins!",
    startRom: "sueop sijak!",
    goodKo: "잘했어요!",
    goodEn: "Well done!",
    goodRom: "jal haesseoyo!",
    retryKo: "다시 해요!",
    retryEn: "Try again!",
    retryRom: "dasi haeyo!",
    doneKo: "최고예요!",
    doneEn: "You're the best!",
    doneRom: "choegoyeyo!"
  };

  var ROYALS = {
    queen: { tag: "여왕님 · The Queen", gender: "female", skin: "#ffe9d2", hairC: "#e0a64a", hair: "long", outfit: "princess", h: 132, glasses: false, accessories: { head: "crown" } },
    king: { tag: "왕 · The King", gender: "male", skin: "#f4c79f", hairC: "#6b3f2a", hair: "short", outfit: "suit", h: 140, glasses: false, accessories: { head: "crown" } }
  };

  var PILOT = {
    tag: "이 기장님 · Captain Lee",
    gender: "female",
    skin: "#ffd9bf",
    hairC: "#2e2a26",
    hair: "bob",
    outfit: "sailor",
    h: 130,
    glasses: false
  };

  var SHOPPERS = [
    { id: "mina", label: "Mina", gender: "female", skin: "#ffd9bf", hairC: "#6b3f2a", hair: "pigtails", outfit: "dress", h: 108, glasses: false },
    { id: "juno", label: "Juno", gender: "male", skin: "#f4c79f", hairC: "#2e2a26", hair: "cap", capC: "#3ecf8e", outfit: "overalls", h: 108, glasses: false },
    { id: "sora", label: "Sora", gender: "female", skin: "#ffe9d2", hairC: "#2e2a26", hair: "bob", outfit: "party", h: 120, glasses: false },
    { id: "tae", label: "Tae", gender: "male", skin: "#f4c79f", hairC: "#2e2a26", hair: "short", outfit: "hoodie", h: 124, glasses: false },
    { id: "mshan", label: "Mrs Han", gender: "female", skin: "#ffd9bf", hairC: "#6b3f2a", hair: "bun", outfit: "hanbok", h: 128, glasses: false },
    { id: "mrpark", label: "Mr Park", gender: "male", skin: "#d9a06f", hairC: "#3a3230", hair: "short", outfit: "sailor", h: 132, glasses: true },
    { id: "grandma", label: "Grandma Ok", gender: "female", skin: "#ffd9bf", hairC: "#cfcfcf", hair: "bun", outfit: "rainbow", h: 122, glasses: true },
    { id: "grandpa", label: "Grandpa Man", gender: "male", skin: "#f4c79f", hairC: "#e8e8e8", hair: "bald", outfit: "sweater", h: 128, glasses: true },
    { id: "yuna", label: "Yuna", gender: "female", skin: "#ffe9d2", hairC: "#b84a27", hair: "wavy", outfit: "berry", h: 122, glasses: false },
    { id: "minsu", label: "Minsu", gender: "male", skin: "#d9a06f", hairC: "#2e2a26", hair: "cap", capC: "#ff8a5b", outfit: "raincoat", h: 112, glasses: false },
    { id: "haeun", label: "Haeun", gender: "female", skin: "#a56b45", hairC: "#2e2a26", hair: "curly", outfit: "lemon", h: 118, glasses: false },
    { id: "jiho", label: "Jiho", gender: "male", skin: "#ffe9d2", hairC: "#6b3f2a", hair: "short", outfit: "star", h: 116, glasses: true }
  ];

  TT.WORLD = {
    PLACES: PLACES,
    PLACE_KO: PLACE_KO,
    PLACE_EN: PLACE_EN,
    PLACE_ROM: PLACE_ROM,
    isStore: isStore,
    STORES: STORES,
    MAP_VIEW: MAP_VIEW,
    MAP_ROWS: MAP_ROWS,
    MAP_LANES: MAP_LANES,
    MAP_BUILDINGS: MAP_BUILDINGS,
    PLACE_POS: PLACE_POS,
    SHOPKEEPERS: SHOPKEEPERS,
    TEACHER: TEACHER,
    BALLET_TEACHER: BALLET_TEACHER,
    ROYALS: ROYALS,
    PILOT: PILOT,
    SHOPPERS: SHOPPERS
  };
})();
