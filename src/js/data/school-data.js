(function () {
  var TT = (window.TT = window.TT || {});

  var LETTERS = [
    ["ㄱ", "기역", "giyeok", false, "그", "g", "가방", "Bag", "gabang"],
    ["ㄴ", "니은", "nieun", false, "느", "n", "나무", "Tree", "namu"],
    ["ㄷ", "디귿", "digeut", false, "드", "d", "달", "Moon", "dal"],
    ["ㄹ", "리을", "rieul", false, "르", "r/l", "레몬", "Lemon", "remon"],
    ["ㅁ", "미음", "mieum", false, "므", "m", "모자", "Hat", "moja"],
    ["ㅂ", "비읍", "bieup", false, "브", "b", "별", "Star", "byeol"],
    ["ㅅ", "시옷", "siot", false, "스", "s", "사과", "Apple", "sagwa"],
    ["ㅇ", "이응", "ieung", false, "으", "ng/silent", "우유", "Milk", "uyu"],
    ["ㅈ", "지읒", "jieut", false, "즈", "j", "집", "House", "jip"],
    ["ㅊ", "치읓", "chieut", false, "츠", "ch", "차", "Tea", "cha"],
    ["ㅋ", "키읔", "kieuk", false, "크", "k", "코", "Nose", "ko"],
    ["ㅌ", "티읕", "tieut", false, "트", "t", "토끼", "Bunny", "tokki"],
    ["ㅍ", "피읖", "pieup", false, "프", "p", "피자", "Pizza", "pija"],
    ["ㅎ", "히읗", "hieut", false, "흐", "h", "하늘", "Sky", "haneul"],
    ["ㅏ", "아", "a", true, "아", "a", "아이", "Child", "ai"],
    ["ㅑ", "야", "ya", true, "야", "ya", "야구", "Baseball", "yagu"],
    ["ㅓ", "어", "eo", true, "어", "eo", "어머니", "Mother", "eomeoni"],
    ["ㅕ", "여", "yeo", true, "여", "yeo", "여우", "Fox", "yeou"],
    ["ㅗ", "오", "o", true, "오", "o", "오리", "Duck", "ori"],
    ["ㅛ", "요", "yo", true, "요", "yo", "요리", "Cooking", "yori"],
    ["ㅜ", "우", "u", true, "우", "u", "우유", "Milk", "uyu"],
    ["ㅠ", "유", "yu", true, "유", "yu", "유리", "Glass", "yuri"],
    ["ㅡ", "으", "eu", true, "으", "eu", "으뜸", "Best", "eutteum"],
    ["ㅣ", "이", "i", true, "이", "i", "이름", "Name", "ireum"]
  ];

  var CONSONANT_INDEX = {
    "ㄱ": { ini: 0, rom: "g" },
    "ㄴ": { ini: 2, rom: "n" },
    "ㄷ": { ini: 3, rom: "d" },
    "ㄹ": { ini: 5, rom: "r" },
    "ㅁ": { ini: 6, rom: "m" },
    "ㅂ": { ini: 7, rom: "b" },
    "ㅅ": { ini: 9, rom: "s" },
    "ㅇ": { ini: 11, rom: "" },
    "ㅈ": { ini: 12, rom: "j" },
    "ㅊ": { ini: 14, rom: "ch" },
    "ㅋ": { ini: 15, rom: "k" },
    "ㅌ": { ini: 16, rom: "t" },
    "ㅍ": { ini: 17, rom: "p" },
    "ㅎ": { ini: 18, rom: "h" }
  };

  var VOWEL_INDEX = {
    "ㅏ": { med: 0, rom: "a" },
    "ㅑ": { med: 2, rom: "ya" },
    "ㅓ": { med: 4, rom: "eo" },
    "ㅕ": { med: 6, rom: "yeo" },
    "ㅗ": { med: 8, rom: "o" },
    "ㅛ": { med: 12, rom: "yo" },
    "ㅜ": { med: 13, rom: "u" },
    "ㅠ": { med: 17, rom: "yu" },
    "ㅡ": { med: 18, rom: "eu" },
    "ㅣ": { med: 20, rom: "i" }
  };

  var SYLLABLE_WORDS = {
    "가": { ko: "가", en: "Go!", rom: "ga" },
    "나": { ko: "나", en: "Me / I", rom: "na" },
    "너": { ko: "너", en: "You", rom: "neo" },
    "다": { ko: "다", en: "All / Everything", rom: "da" },
    "차": { ko: "차", en: "Tea / Car", rom: "cha" },
    "코": { ko: "코", en: "Nose", rom: "ko" },
    "소": { ko: "소", en: "Cow", rom: "so" },
    "비": { ko: "비", en: "Rain", rom: "bi" },
    "해": { ko: "해", en: "Sun", rom: "hae" },
    "이": { ko: "이", en: "Tooth / Two", rom: "i" },
    "오": { ko: "오", en: "Five", rom: "o" },
    "우유": { ko: "우유", en: "Milk", rom: "uyu" },
    "아이": { ko: "아이", en: "Child", rom: "ai" },
    "오리": { ko: "오리", en: "Duck", rom: "ori" },
    "모자": { ko: "모자", en: "Hat", rom: "moja" },
    "바다": { ko: "바다", en: "Ocean", rom: "bada" },
    "나무": { ko: "나무", en: "Tree", rom: "namu" },
    "여우": { ko: "여우", en: "Fox", rom: "yeou" },
    "포도": { ko: "포도", en: "Grapes", rom: "podo" },
    "사자": { ko: "사자", en: "Lion", rom: "saja" },
    "하마": { ko: "하마", en: "Hippo", rom: "hama" },
    "피자": { ko: "피자", en: "Pizza", rom: "pija" },
    "구두": { ko: "구두", en: "Dress Shoes", rom: "gudu" },
    "지도": { ko: "지도", en: "Map", rom: "jido" },
    "가구": { ko: "가구", en: "Furniture", rom: "gagu" },
    "아기": { ko: "아기", en: "Baby", rom: "agi" },
    "누나": { ko: "누나", en: "Older Sister", rom: "nuna" },
    "야구": { ko: "야구", en: "Baseball", rom: "yagu" },
    "고기": { ko: "고기", en: "Meat", rom: "gogi" },
    "머리": { ko: "머리", en: "Head / Hair", rom: "meori" },
    "구": { ko: "구", en: "Nine", rom: "gu" },
    "무": { ko: "무", en: "Radish", rom: "mu" }
  };

  var BUILDER_CHALLENGES = [
    { c: "ㄱ", v: "ㅏ", char: "가", ko: "가", en: "Go!", rom: "ga" },
    { c: "ㄴ", v: "ㅏ", char: "나", ko: "나", en: "Me / I", rom: "na" },
    { c: "ㄴ", v: "ㅓ", char: "너", ko: "너", en: "You", rom: "neo" },
    { c: "ㄷ", v: "ㅏ", char: "다", ko: "다", en: "Everything", rom: "da" },
    { c: "ㅊ", v: "ㅏ", char: "차", ko: "차", en: "Tea / Car", rom: "cha" },
    { c: "ㅋ", v: "ㅗ", char: "코", ko: "코", en: "Nose", rom: "ko" },
    { c: "ㅅ", v: "ㅗ", char: "소", ko: "소", en: "Cow", rom: "so" },
    { c: "ㅂ", v: "ㅣ", char: "비", ko: "비", en: "Rain", rom: "bi" },
    { c: "ㅇ", v: "ㅣ", char: "이", ko: "이", en: "Tooth / Two", rom: "i" },
    { c: "ㅇ", v: "ㅗ", char: "오", ko: "오", en: "Five", rom: "o" },
    { c: "ㄱ", v: "ㅜ", char: "구", ko: "구", en: "Nine", rom: "gu" },
    { c: "ㅁ", v: "ㅜ", char: "무", ko: "무", en: "Radish", rom: "mu" }
  ];

  function composeSyllable(consonant, vowel) {
    var c = CONSONANT_INDEX[consonant];
    var v = VOWEL_INDEX[vowel];
    if (!c || !v) return null;
    var code = 0xac00 + (c.ini * 21 + v.med) * 28;
    var ch = String.fromCharCode(code);
    var rom = c.rom + v.rom;
    return {
      char: ch,
      rom: rom,
      wordMatch: SYLLABLE_WORDS[ch] || null
    };
  }

  var FLASHCARD_CATEGORIES = [
    {
      id: "animals",
      title: "Animals",
      ko: "동물",
      cards: [
        { ko: "강아지", en: "Puppy", rom: "gangaji", color: "#ffe3ee", icon: "🐶" },
        { ko: "고양이", en: "Kitten", rom: "goyangi", color: "#fff0b8", icon: "🐱" },
        { ko: "토끼", en: "Bunny", rom: "tokki", color: "#e9f7ff", icon: "🐰" },
        { ko: "용", en: "Dragon", rom: "yong", color: "#d6f5e6", icon: "🐲" },
        { ko: "오리", en: "Duck", rom: "ori", color: "#fff3c4", icon: "🦆" },
        { ko: "병아리", en: "Chick", rom: "byeongari", color: "#ffe9a8", icon: "🐤" },
        { ko: "금붕어", en: "Goldfish", rom: "geumbungeo", color: "#ffd8b8", icon: "🐠" },
        { ko: "나비", en: "Butterfly", rom: "nabi", color: "#efe3ff", icon: "🦋" }
      ]
    },
    {
      id: "food",
      title: "Yummy Food",
      ko: "음식",
      cards: [
        { ko: "케이크", en: "Cake", rom: "keikeu", color: "#ffe3ee", icon: "🍰" },
        { ko: "국수", en: "Noodles", rom: "guksu", color: "#dff1ff", icon: "🍜" },
        { ko: "딸기", en: "Strawberry", rom: "ttalgi", color: "#ffd3e2", icon: "🍓" },
        { ko: "주먹밥", en: "Rice Ball", rom: "jumeokbap", color: "#f3f5f8", icon: "🍙" },
        { ko: "피자", en: "Pizza", rom: "pija", color: "#fff0b8", icon: "🍕" },
        { ko: "김밥", en: "Gimbap", rom: "gimbap", color: "#d6f5e6", icon: "🥢" },
        { ko: "붕어빵", en: "Fish Pastry", rom: "bungeoppang", color: "#ffe2b8", icon: "🥐" },
        { ko: "우유", en: "Milk", rom: "uyu", color: "#eef7ff", icon: "🥛" }
      ]
    },
    {
      id: "colors",
      title: "Colors",
      ko: "색깔",
      cards: [
        { ko: "빨간색", en: "Red", rom: "ppalgansaek", color: "#ffd6d6", icon: "🔴" },
        { ko: "파란색", en: "Blue", rom: "paransaek", color: "#d6ecff", icon: "🔵" },
        { ko: "노란색", en: "Yellow", rom: "noransaek", color: "#fff3b8", icon: "🟡" },
        { ko: "초록색", en: "Green", rom: "choroksaek", color: "#d6f5e6", icon: "🟢" },
        { ko: "분홍색", en: "Pink", rom: "bunhongsaek", color: "#ffe0ec", icon: "🌸" },
        { ko: "보라색", en: "Purple", rom: "borasaek", color: "#efe3ff", icon: "🟣" },
        { ko: "주황색", en: "Orange", rom: "juhwangsaek", color: "#ffe2c8", icon: "🟠" },
        { ko: "하얀색", en: "White", rom: "hayansaek", color: "#ffffff", icon: "⚪" }
      ]
    },
    {
      id: "numbers",
      title: "Numbers 1-10",
      ko: "숫자",
      cards: [
        { ko: "하나", en: "One (1)", rom: "hana", color: "#ffe3ee", icon: "1️⃣" },
        { ko: "둘", en: "Two (2)", rom: "dul", color: "#dff1ff", icon: "2️⃣" },
        { ko: "셋", en: "Three (3)", rom: "set", color: "#fff0b8", icon: "3️⃣" },
        { ko: "넷", en: "Four (4)", rom: "net", color: "#d6f5e6", icon: "4️⃣" },
        { ko: "다섯", en: "Five (5)", rom: "daseot", color: "#efe3ff", icon: "5️⃣" },
        { ko: "여섯", en: "Six (6)", rom: "yeoseot", color: "#ffe2c8", icon: "6️⃣" },
        { ko: "일곱", en: "Seven (7)", rom: "ilgop", color: "#ffd6d6", icon: "7️⃣" },
        { ko: "여덟", en: "Eight (8)", rom: "yeodeol", color: "#d6ecff", icon: "8️⃣" },
        { ko: "아홉", en: "Nine (9)", rom: "ahop", color: "#fff3b8", icon: "9️⃣" },
        { ko: "열", en: "Ten (10)", rom: "yeol", color: "#d6f5e6", icon: "🔟" }
      ]
    },
    {
      id: "family",
      title: "Greetings & Family",
      ko: "인사·가족",
      cards: [
        { ko: "안녕하세요!", en: "Hello!", rom: "annyeonghaseyo!", color: "#ffe3ee", icon: "👋" },
        { ko: "고마워요!", en: "Thank you!", rom: "gomawoyo!", color: "#d6f5e6", icon: "💖" },
        { ko: "안녕히 가세요!", en: "Goodbye!", rom: "annyeonghi gaseyo!", color: "#dff1ff", icon: "🌟" },
        { ko: "엄마", en: "Mom", rom: "eomma", color: "#ffe0ec", icon: "👩" },
        { ko: "아빠", en: "Dad", rom: "appa", color: "#d6ecff", icon: "👨" },
        { ko: "할머니", en: "Grandma", rom: "halmeoni", color: "#efe3ff", icon: "👵" },
        { ko: "할아버지", en: "Grandpa", rom: "harabeoji", color: "#fff0b8", icon: "👴" },
        { ko: "친구", en: "Friend", rom: "chingu", color: "#d6f5e6", icon: "🤝" }
      ]
    },
    {
      id: "nature",
      title: "Nature",
      ko: "자연",
      cards: [
        { ko: "꽃", en: "Flower", rom: "kkot", color: "#ffe3ee", icon: "🌸" },
        { ko: "나무", en: "Tree", rom: "namu", color: "#d6f5e6", icon: "🌳" },
        { ko: "하늘", en: "Sky", rom: "haneul", color: "#dff1ff", icon: "☁️" },
        { ko: "해", en: "Sun", rom: "hae", color: "#fff0b8", icon: "☀️" },
        { ko: "달", en: "Moon", rom: "dal", color: "#efe3ff", icon: "🌙" },
        { ko: "별", en: "Star", rom: "byeol", color: "#fff3b8", icon: "⭐" },
        { ko: "비", en: "Rain", rom: "bi", color: "#d6ecff", icon: "🌧️" },
        { ko: "무지개", en: "Rainbow", rom: "mujigae", color: "#ffe9f2", icon: "🌈" }
      ]
    },
    {
      id: "places",
      title: "Town Places",
      ko: "장소",
      cards: [
        { ko: "우리 집", en: "Our Home", rom: "uri jip", color: "#ffe3ee", icon: "🏠" },
        { ko: "학교", en: "School", rom: "hakgyo", color: "#fff0b8", icon: "🏫" },
        { ko: "놀이터", en: "Playground", rom: "noriteo", color: "#d6f5e6", icon: "🎠" },
        { ko: "내 가게", en: "My Shop", rom: "nae gage", color: "#ffe2c8", icon: "🛍️" },
        { ko: "미용실", en: "Hairdresser", rom: "miyongsil", color: "#efe3ff", icon: "💇" },
        { ko: "빵집", en: "Bakery", rom: "ppangjip", color: "#fff3c4", icon: "🥐" },
        { ko: "공원", en: "Park", rom: "gongwon", color: "#d6f5e6", icon: "🦆" },
        { ko: "지도", en: "World Map", rom: "jido", color: "#dff1ff", icon: "🗺️" }
      ]
    },
    {
      id: "feelings",
      title: "Feelings & Body",
      ko: "기분·몸",
      cards: [
        { ko: "행복해요", en: "I'm happy", rom: "haengbokhaeyo", color: "#fff0b8", icon: "😊" },
        { ko: "신나요", en: "I'm excited", rom: "sinnayo", color: "#ffe2c8", icon: "🤩" },
        { ko: "사랑해요", en: "I love you", rom: "saranghaeyo", color: "#ffe3ee", icon: "🥰" },
        { ko: "졸려요", en: "I'm sleepy", rom: "jollyeoyo", color: "#efe3ff", icon: "😴" },
        { ko: "눈", en: "Eye", rom: "nun", color: "#dff1ff", icon: "👀" },
        { ko: "코", en: "Nose", rom: "ko", color: "#d6f5e6", icon: "👃" },
        { ko: "입", en: "Mouth", rom: "ip", color: "#ffd6d6", icon: "👄" },
        { ko: "손", en: "Hand", rom: "son", color: "#fff3c4", icon: "✋" }
      ]
    },
    {
      id: "magic",
      title: "Magic & Dress Up",
      ko: "옷·마법",
      cards: [
        { ko: "드레스", en: "Dress", rom: "deureseu", color: "#ffe3ee", icon: "👗" },
        { ko: "왕관", en: "Crown", rom: "wanggwan", color: "#fff0b8", icon: "👑" },
        { ko: "날개", en: "Wings", rom: "nalgae", color: "#dff1ff", icon: "🪽" },
        { ko: "리본", en: "Ribbon", rom: "ribon", color: "#ffe0ec", icon: "🎀" },
        { ko: "유니콘", en: "Unicorn", rom: "yunikon", color: "#efe3ff", icon: "🦄" },
        { ko: "요정", en: "Fairy", rom: "yojeong", color: "#d6f5e6", icon: "🧚" },
        { ko: "인어", en: "Mermaid", rom: "ineo", color: "#d6ecff", icon: "🧜" },
        { ko: "반짝반짝", en: "Sparkle sparkle", rom: "banjjak-banjjak", color: "#fff3b8", icon: "✨" }
      ]
    }
  ];

  var MATCH_PAIRS = [
    { ko: "강아지", en: "Puppy", rom: "gangaji", icon: "🐶", color: "#ffe3ee" },
    { ko: "고양이", en: "Kitten", rom: "goyangi", icon: "🐱", color: "#fff0b8" },
    { ko: "토끼", en: "Bunny", rom: "tokki", icon: "🐰", color: "#e9f7ff" },
    { ko: "오리", en: "Duck", rom: "ori", icon: "🦆", color: "#fff3c4" },
    { ko: "나비", en: "Butterfly", rom: "nabi", icon: "🦋", color: "#efe3ff" },
    { ko: "용", en: "Dragon", rom: "yong", icon: "🐲", color: "#d6f5e6" },
    { ko: "케이크", en: "Cake", rom: "keikeu", icon: "🍰", color: "#ffe3ee" },
    { ko: "딸기", en: "Strawberry", rom: "ttalgi", icon: "🍓", color: "#ffd3e2" },
    { ko: "우유", en: "Milk", rom: "uyu", icon: "🥛", color: "#eef7ff" },
    { ko: "수박", en: "Watermelon", rom: "subak", icon: "🍉", color: "#d6f5e6" },
    { ko: "꽃", en: "Flower", rom: "kkot", icon: "🌸", color: "#ffe0ec" },
    { ko: "나무", en: "Tree", rom: "namu", icon: "🌳", color: "#d6f5e6" },
    { ko: "별", en: "Star", rom: "byeol", icon: "⭐", color: "#fff3b8" },
    { ko: "달", en: "Moon", rom: "dal", icon: "🌙", color: "#efe3ff" },
    { ko: "무지개", en: "Rainbow", rom: "mujigae", icon: "🌈", color: "#ffe9f2" },
    { ko: "모자", en: "Hat", rom: "moja", icon: "🧢", color: "#dff1ff" },
    { ko: "드레스", en: "Dress", rom: "deureseu", icon: "👗", color: "#ffe3ee" },
    { ko: "리본", en: "Ribbon", rom: "ribon", icon: "🎀", color: "#ffe0ec" },
    { ko: "가방", en: "Bag", rom: "gabang", icon: "🎒", color: "#ffe2c8" },
    { ko: "왕관", en: "Crown", rom: "wanggwan", icon: "👑", color: "#fff0b8" },
    { ko: "유니콘", en: "Unicorn", rom: "yunikon", icon: "🦄", color: "#efe3ff" },
    { ko: "요정", en: "Fairy", rom: "yojeong", icon: "🧚", color: "#d6f5e6" },
    { ko: "인어", en: "Mermaid", rom: "ineo", icon: "🧜", color: "#d6ecff" },
    { ko: "날개", en: "Wings", rom: "nalgae", icon: "🪽", color: "#dff1ff" }
  ];

  var QUIZ_BANK = [
    { ko: "그", display: "ㄱ", en: "g sound (ㄱ)", rom: "g" },
    { ko: "느", display: "ㄴ", en: "n sound (ㄴ)", rom: "n" },
    { ko: "드", display: "ㄷ", en: "d sound (ㄷ)", rom: "d" },
    { ko: "므", display: "ㅁ", en: "m sound (ㅁ)", rom: "m" },
    { ko: "브", display: "ㅂ", en: "b sound (ㅂ)", rom: "b" },
    { ko: "스", display: "ㅅ", en: "s sound (ㅅ)", rom: "s" },
    { ko: "즈", display: "ㅈ", en: "j sound (ㅈ)", rom: "j" },
    { ko: "흐", display: "ㅎ", en: "h sound (ㅎ)", rom: "h" },
    { ko: "아", display: "ㅏ", en: "a vowel (ㅏ)", rom: "a" },
    { ko: "오", display: "ㅗ", en: "o vowel (ㅗ)", rom: "o" },
    { ko: "우", display: "ㅜ", en: "u vowel (ㅜ)", rom: "u" },
    { ko: "이", display: "ㅣ", en: "i vowel (ㅣ)", rom: "i" },
    { ko: "케이크", display: "케이크", en: "Cake", rom: "keikeu" },
    { ko: "딸기", display: "딸기", en: "Strawberry", rom: "ttalgi" },
    { ko: "꽃", display: "꽃", en: "Flowers", rom: "kkot" },
    { ko: "왕관", display: "왕관", en: "Crown", rom: "wanggwan" },
    { ko: "용", display: "용", en: "Dragon", rom: "yong" },
    { ko: "학교", display: "학교", en: "School", rom: "hakgyo" },
    { ko: "침대", display: "침대", en: "Bed", rom: "chimdae" },
    { ko: "소파", display: "소파", en: "Sofa", rom: "sopa" }
  ];

  TT.SCHOOL = {
    LETTERS: LETTERS,
    CONSONANTS: LETTERS.filter(function (l) { return !l[3]; }),
    VOWELS: LETTERS.filter(function (l) { return l[3]; }),
    CONSONANT_INDEX: CONSONANT_INDEX,
    VOWEL_INDEX: VOWEL_INDEX,
    SYLLABLE_WORDS: SYLLABLE_WORDS,
    composeSyllable: composeSyllable,
    FLASHCARD_CATEGORIES: FLASHCARD_CATEGORIES,
    QUIZ_BANK: QUIZ_BANK,
    BUILDER_CHALLENGES: BUILDER_CHALLENGES,
    MATCH_PAIRS: MATCH_PAIRS
  };
})();
