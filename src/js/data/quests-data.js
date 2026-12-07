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
      desc: "Catch 2 fish or treasures in the Park pond.",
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
      desc: "Discover 15 Korean words in your Word Book.",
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
    }
  ];

  TT.QUESTS = {
    QUESTS: QUESTS
  };
})();
