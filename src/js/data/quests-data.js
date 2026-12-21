(function () {
  var TT = (window.TT = window.TT || {});

  var QUESTS = [
    {
      id: "sell_3",
      title: "Friendly Shopkeeper",
      ko: "친절한 가게 주인",
      desc: "Serve 3 happy shoppers in My Shop.",
      progressKey: "sell_items",
      target: 3,
      rewardCoins: 10,
      icon: "🛍️"
    },
    {
      id: "sell_10",
      title: "Town Star Merchant",
      ko: "인기 만점 가게",
      desc: "Serve 10 shoppers in My Shop.",
      progressKey: "sell_items",
      target: 10,
      rewardCoins: 20,
      icon: "🌟"
    },
    {
      id: "learn_5_letters",
      title: "Hangul Explorer",
      ko: "한글 탐험가",
      desc: "Tap 5 Hangul letters on the School board.",
      progressKey: "learn_letters",
      target: 5,
      rewardCoins: 8,
      icon: "🔤"
    },
    {
      id: "build_3_syllables",
      title: "Syllable Builder",
      ko: "글자 만들기",
      desc: "Build 3 Korean syllables in the Syllable Builder.",
      progressKey: "build_syllables",
      target: 3,
      rewardCoins: 10,
      icon: "🧩"
    },
    {
      id: "quiz_3",
      title: "Sharp Ears",
      ko: "듣기 퀴즈 왕",
      desc: "Answer 3 Listen & Find questions correctly.",
      progressKey: "quiz_correct",
      target: 3,
      rewardCoins: 12,
      icon: "🎧"
    },
    {
      id: "place_2_furniture",
      title: "Cozy Decorator",
      ko: "집 꾸미기",
      desc: "Place 2 pieces of furniture or decor at Home.",
      progressKey: "place_furniture",
      target: 2,
      rewardCoins: 8,
      icon: "🛋️"
    },
    {
      id: "buy_outfit",
      title: "Fashion Lover",
      ko: "멋쟁이 옷장",
      desc: "Buy a new outfit at the Clothing Shop.",
      progressKey: "buy_outfit",
      target: 1,
      rewardCoins: 10,
      icon: "👗"
    },
    {
      id: "adopt_pet",
      title: "Best Friends",
      ko: "동물 친구",
      desc: "Adopt a new companion pet at the Pet Shop.",
      progressKey: "adopt_pet",
      target: 1,
      rewardCoins: 12,
      icon: "🐾"
    },
    {
      id: "bake_cake",
      title: "Little Patissier",
      ko: "꼬마 제빵사",
      desc: "Decorate and bake a custom cake at the Bakery.",
      progressKey: "bake_cake",
      target: 1,
      rewardCoins: 10,
      icon: "🎂"
    },
    {
      id: "catch_2_fish",
      title: "Pond Angler",
      ko: "공원 낚시꾼",
      desc: "Catch 2 fish or treasures at the Park pond or the Beach.",
      progressKey: "catch_fish",
      target: 2,
      rewardCoins: 10,
      icon: "🎣"
    },
    {
      id: "feed_ducks",
      title: "Duck Caretaker",
      ko: "오리 돌보기",
      desc: "Feed the friendly ducks at the Park twice.",
      progressKey: "feed_ducks",
      target: 2,
      rewardCoins: 6,
      icon: "🦆"
    },
    {
      id: "play_playground",
      title: "Recess Champ",
      ko: "놀이터 대장",
      desc: "Play on 3 different playground rides.",
      progressKey: "playground_rides",
      target: 3,
      rewardCoins: 8,
      icon: "🎠"
    },
    {
      id: "visit_6_places",
      title: "Town Traveler",
      ko: "마을 여행자",
      desc: "Visit 6 different places around town.",
      progressKey: "visit_places",
      target: 6,
      rewardCoins: 12,
      icon: "🗺️"
    },
    {
      id: "discover_15_words",
      title: "Korean Word Collector",
      ko: "단어 수집가",
      desc: "Tap around town and hear 15 different Korean words.",
      progressKey: "discover_words",
      target: 15,
      rewardCoins: 15,
      icon: "📖"
    },
    {
      id: "earn_50_coins",
      title: "Golden Piggy Bank",
      ko: "황금 저금통",
      desc: "Earn 50 total coins across your adventures.",
      progressKey: "earn_coins",
      target: 50,
      rewardCoins: 18,
      icon: "💰"
    },
    {
      id: "bakery_orders",
      title: "Sweet Order Helper",
      ko: "빵집 주문 도우미",
      desc: "Complete 2 customer orders at the Bakery.",
      progressKey: "bakery_orders",
      target: 2,
      rewardCoins: 14,
      icon: "🧁"
    },
    {
      id: "match_game",
      title: "Matching Whiz",
      ko: "짝 맞추기 박사",
      desc: "Win the word matching game 2 times.",
      progressKey: "match_won",
      target: 2,
      rewardCoins: 10,
      icon: "🎨"
    },
    {
      id: "collect_stickers",
      title: "Sticker Collector",
      ko: "스티커 수집가",
      desc: "Collect 8 stickers.",
      progressKey: "stickers_count",
      target: 8,
      rewardCoins: 16,
      icon: "🎀"
    },
    {
      id: "angler_5",
      title: "Master Angler",
      ko: "낚시 달인",
      desc: "Catch 5 fish or treasures at the Park pond or the Beach.",
      progressKey: "catch_fish",
      target: 5,
      rewardCoins: 14,
      icon: "🐠"
    },
    {
      id: "beach_treasure",
      title: "Seaside Explorer",
      ko: "바닷가 탐험가",
      desc: "Fish up 3 sea creatures at the Beach.",
      progressKey: "beach_catch",
      target: 3,
      rewardCoins: 14,
      icon: "🏖️"
    },
    {
      id: "ballet_class",
      title: "Little Ballerina",
      ko: "꼬마 발레리나",
      desc: "Finish 2 ballet routines in the Ballet Studio.",
      progressKey: "ballet_routines",
      target: 2,
      rewardCoins: 12,
      icon: "🩰"
    },
    {
      id: "collect_3_pets",
      title: "Pet Family",
      ko: "동물 가족",
      desc: "Adopt 2 new pets so you have 3 companions.",
      progressKey: "adopt_pet",
      target: 2,
      rewardCoins: 14,
      icon: "🦄"
    }
  ];

  var STICKERS = [
    { id: "sakura", ko: "벚꽃", en: "Cherry Blossom", rom: "beotkkot", desc: "A pretty pink spring blossom." },
    { id: "crown", ko: "왕관", en: "Crown", rom: "wanggwan", desc: "A shiny crown fit for royalty." },
    { id: "dragon", ko: "용", en: "Dragon", rom: "yong", desc: "Your friendly little dragon." },
    { id: "unicorn", ko: "유니콘", en: "Unicorn", rom: "yunikon", desc: "A sparkly unicorn friend." },
    { id: "cake", ko: "케이크", en: "Cake", rom: "keikeu", desc: "A sweet cake from the Bakery." },
    { id: "goldfish", ko: "금붕어", en: "Goldfish", rom: "geumbungeo", desc: "A little orange swimmer from the pond." },
    { id: "rainbowfish", ko: "무지개 물고기", en: "Rainbow Fish", rom: "mujigae mulgogi", desc: "A rare and colorful catch." },
    { id: "hanbok", ko: "한복", en: "Hanbok", rom: "hanbok", desc: "Beautiful traditional Korean clothes." },
    { id: "mermaid", ko: "인어", en: "Mermaid", rom: "ineo", desc: "A dreamy friend from under the sea." },
    { id: "fairy", ko: "요정", en: "Fairy", rom: "yojeong", desc: "A tiny fairy full of magic." },
    { id: "piano", ko: "피아노", en: "Piano", rom: "piano", desc: "Play a happy little song." },
    { id: "musicbox", ko: "오르골", en: "Music Box", rom: "oreugol", desc: "A gentle tune that twirls around." },
    { id: "butterfly", ko: "나비", en: "Butterfly", rom: "nabi", desc: "A fluttering garden friend." },
    { id: "duck", ko: "오리", en: "Duck", rom: "ori", desc: "A cheerful duck from the Park." },
    { id: "hangul", ko: "한글", en: "Hangul", rom: "hangeul", desc: "You are learning Korean letters!" },
    { id: "quizstar", ko: "퀴즈 별", en: "Quiz Star", rom: "kwijeu byeol", desc: "A star for super listening." },
    { id: "matchheart", ko: "짝꿍 하트", en: "Match Heart", rom: "jjakkkung hateu", desc: "A heart for finding matching pairs." },
    { id: "shopstar", ko: "가게 별", en: "Shop Star", rom: "gage byeol", desc: "A star for a kind shopkeeper." },
    { id: "bike", ko: "자전거", en: "Bicycle", rom: "jajeongeo", desc: "Ring ring! Ride around town." },
    { id: "car", ko: "자동차", en: "Car", rom: "jadongcha", desc: "Vroom! A cute car of your own." },
    { id: "bungeoppang", ko: "붕어빵", en: "Fish Pastry", rom: "bungeoppang", desc: "A warm and tasty winter snack." },
    { id: "teaparty", ko: "다과회", en: "Tea Party", rom: "dagwahoe", desc: "Tea and treats with friends." },
    { id: "words", ko: "단어", en: "Words", rom: "daneo", desc: "Your Word Book is growing." },
    { id: "ballet", ko: "발레", en: "Ballet", rom: "balle", desc: "Twirl and bow in the Ballet Studio." },
    { id: "superstar", ko: "슈퍼스타", en: "Superstar", rom: "syupeoseuta", desc: "You shine the brightest!" }
  ];

  /* Three queues of missions, easiest first. One mission per category is on
     offer at a time. */
  var CATEGORIES = [
    { id: "town", icon: "🏡", ko: "마을", en: "Town", ids: ["sell_3", "place_2_furniture", "buy_outfit", "bake_cake", "visit_6_places", "earn_50_coins", "bakery_orders", "sell_10"] },
    { id: "korean", icon: "📚", ko: "한국어", en: "Korean", ids: ["learn_5_letters", "build_3_syllables", "quiz_3", "match_game", "discover_15_words"] },
    { id: "fun", icon: "🌳", ko: "놀이", en: "Play", ids: ["feed_ducks", "play_playground", "catch_2_fish", "adopt_pet", "beach_treasure", "ballet_class", "angler_5", "collect_3_pets", "collect_stickers"] }
  ];
  var ordered = [];
  CATEGORIES.forEach(function (c) {
    c.ids.forEach(function (id) {
      QUESTS.forEach(function (q) {
        if (q.id !== id) return;
        q.category = c.id;
        ordered.push(q);
      });
    });
  });
  QUESTS.forEach(function (q) {
    /* counts different things, not repeats */
    if (["visit_places", "playground_rides", "learn_letters", "discover_words"].indexOf(q.progressKey) >= 0) q.distinct = true;
    /* a collection: what she already has counts */
    if (q.progressKey === "stickers_count") q.total = true;
  });

  TT.QUESTS = {
    CATEGORIES: CATEGORIES,
    QUESTS: ordered,
    STICKERS: STICKERS
  };
})();
