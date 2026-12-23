(function () {
  var TT = (window.TT = window.TT || {});

  var SKIN_TONES = [
    { id: "peach", name: "Peach", ko: "복숭아빛", rom: "boksungabit", hex: "#ffd9bf", blush: "#ff9aa8" },
    { id: "cream", name: "Cream", ko: "크림빛", rom: "keurimbit", hex: "#ffe9d2", blush: "#ffa9b0" },
    { id: "warm", name: "Warm Honey", ko: "꿀빛", rom: "kkulbit", hex: "#f4c79f", blush: "#f58a8a" },
    { id: "caramel", name: "Caramel", ko: "카라멜빛", rom: "karamelbit", hex: "#d9a06f", blush: "#e8736f" },
    { id: "cocoa", name: "Cocoa", ko: "코코아빛", rom: "kokoabit", hex: "#a56b45", blush: "#d9625c" }
  ];

  var EXPRESSIONS = [
    { id: "happy", name: "Happy", ko: "행복해요", rom: "haengbokhaeyo" },
    { id: "sparkle", name: "Sparkle", ko: "반짝반짝", rom: "banjjak-banjjak" },
    { id: "wink", name: "Wink", ko: "윙크", rom: "wingkeu" },
    { id: "sleepy", name: "Sleepy", ko: "졸려요", rom: "jollyeoyo" },
    { id: "excited", name: "Excited", ko: "신나요", rom: "sinnayo" }
  ];

  var OUTFITS = {
    dress: { key: "dress", name: "Pink Dress", ko: "분홍색 드레스", rom: "bunhongsaek deureseu", price: 10, body: "#ff6b9d", accent: "#ffffff", category: "dresses" },
    overalls: { key: "overalls", name: "Blue Overalls", ko: "파란 멜빵바지", rom: "paran melppangbaji", price: 12, body: "#4db8ff", accent: "#ffd166", category: "casual" },
    sweater: { key: "sweater", name: "Sunny Sweater", ko: "노란 스웨터", rom: "noran seuweteo", price: 14, body: "#ffc93c", accent: "#ffffff", category: "casual" },
    party: { key: "party", name: "Mint Party Dress", ko: "민트 파티 드레스", rom: "minteu pati deureseu", price: 18, body: "#3ecf8e", accent: "#ffe066", category: "dresses" },
    rainbow: { key: "rainbow", name: "Rainbow Dress", ko: "무지개 드레스", rom: "mujigae deureseu", price: 16, body: "#b388ff", accent: "#ff5b5b", category: "dresses" },
    red: { key: "red", name: "Red Dress", ko: "빨간 드레스", rom: "ppalgan deureseu", price: 11, body: "#ff5b5b", accent: "#ffffff", category: "dresses" },
    hoodie: { key: "hoodie", name: "Orange Hoodie", ko: "주황색 후드티", rom: "juhwangsaek hudeuti", price: 13, body: "#ff8a5b", accent: "#e07856", category: "casual" },
    star: { key: "star", name: "Star Pajamas", ko: "별 잠옷", rom: "byeol jamot", price: 15, body: "#5b6ee1", accent: "#ffe066", category: "casual" },
    cat: { key: "cat", name: "Cat Dress", ko: "고양이 드레스", rom: "goyangi deureseu", price: 17, body: "#ff9ec6", accent: "#ffffff", category: "dresses" },
    lemon: { key: "lemon", name: "Lemon Dress", ko: "레몬 드레스", rom: "remon deureseu", price: 12, body: "#ffe066", accent: "#22a96b", category: "dresses" },
    hanbok: { key: "hanbok", name: "Hanbok", ko: "한복", rom: "hanbok", price: 24, body: "#ff729f", accent: "#74c0fc", category: "special" },
    bear: { key: "bear", name: "Bear Onesie", ko: "곰돌이 잠옷", rom: "gomdori jamot", price: 16, body: "#c98a5b", accent: "#ffe6c7", category: "special" },
    astro: { key: "astro", name: "Space Suit", ko: "우주복", rom: "ujubok", price: 25, body: "#f4f7fb", accent: "#4db8ff", category: "special" },
    sailor: { key: "sailor", name: "Sailor Outfit", ko: "세일러복", rom: "seilleobok", price: 15, body: "#3a5a8c", accent: "#ff5b5b", category: "casual" },
    berry: { key: "berry", name: "Berry Dress", ko: "딸기 드레스", rom: "ttalgi deureseu", price: 14, body: "#ff5d7a", accent: "#74d680", category: "dresses" },
    baker: { key: "baker", name: "Baker Apron", ko: "제빵사 앞치마", rom: "jeppangsa apchima", price: 14, body: "#ffe6a7", accent: "#ff85a1", category: "special" },
    raincoat: { key: "raincoat", name: "Sunny Raincoat", ko: "우비", rom: "ubi", price: 13, body: "#ffd23f", accent: "#4db8ff", category: "casual" },
    princess: { key: "princess", name: "Princess Gown", ko: "공주 드레스", rom: "gongju deureseu", price: 28, body: "#d79eff", accent: "#ffd23f", category: "special" },
    mermaid: { key: "mermaid", name: "Mermaid Dress", ko: "인어 드레스", rom: "ineo deureseu", price: 24, body: "#5ce1e6", accent: "#ffb3df", category: "special" },
    fairy: { key: "fairy", name: "Fairy Dress", ko: "요정 드레스", rom: "yojeong deureseu", price: 24, body: "#a8f0c6", accent: "#ffd6ec", category: "special" },
    unicorn: { key: "unicorn", name: "Unicorn Hoodie", ko: "유니콘 후드티", rom: "yunikon hudeuti", price: 18, body: "#e8c4ff", accent: "#ffd23f", category: "casual" },
    ballet: { key: "ballet", name: "Ballet Tutu", ko: "발레 드레스", rom: "balle deureseu", price: 20, body: "#ffb6d9", accent: "#fff", category: "dresses" },
    picnic: { key: "picnic", name: "Picnic Dress", ko: "소풍 원피스", rom: "sopung wonpiseu", price: 15, body: "#ff9aa2", accent: "#fff3b0", category: "dresses" },
    bunnypj: { key: "bunnypj", name: "Bunny Pajamas", ko: "토끼 잠옷", rom: "tokki jamot", price: 16, body: "#ffd9e8", accent: "#fff", category: "casual" },
    swimsuit: { key: "swimsuit", name: "Swimsuit", ko: "수영복", rom: "suyeongbok", price: 16, body: "#3fc1d9", accent: "#ffffff", category: "special", for: "girl" },
    swimtrunks: { key: "swimtrunks", name: "Swim Shorts", ko: "수영 반바지", rom: "suyeong banbaji", price: 16, body: "#4db8ff", accent: "#ff8a5b", category: "special", for: "boy" },
    santa: { key: "santa", name: "Santa Suit", ko: "산타 옷", rom: "santa ot", price: 22, body: "#e8454f", accent: "#fffdf8", category: "special" },
    santadress: { key: "santadress", name: "Santa Dress", ko: "산타 드레스", rom: "santa deureseu", price: 22, body: "#e8454f", accent: "#fffdf8", category: "special", for: "girl" }
  };

  /* boys' outfits: trousers or shorts, no skirts */
  [
    { key: "suit", name: "Little Suit", ko: "정장", rom: "jeongjang", price: 20, body: "#33415f", accent: "#e8454f", category: "boys" },
    { key: "soccer", name: "Soccer Kit", ko: "축구복", rom: "chukgubok", price: 14, body: "#e8454f", accent: "#ffffff", category: "boys" },
    { key: "navy", name: "Navy Uniform", ko: "해군복", rom: "haegunbok", price: 15, body: "#2d4a8a", accent: "#ffd23f", category: "boys" },
    { key: "dino", name: "Dino Hoodie", ko: "공룡 후드티", rom: "gongnyong hudeuti", price: 17, body: "#6fc46a", accent: "#ffb347", category: "casual" },
    { key: "moonpj", name: "Moon Pajamas", ko: "달 잠옷", rom: "dal jamot", price: 15, body: "#3b3f86", accent: "#ffe066", category: "casual" },
    { key: "hero", name: "Hero Cape", ko: "영웅 망토", rom: "yeongung mangto", price: 22, body: "#2f6fd6", accent: "#e8454f", category: "special" },
    { key: "pirate", name: "Pirate Outfit", ko: "해적복", rom: "haejeokbok", price: 22, body: "#fffaf0", accent: "#e8454f", category: "special" },
    { key: "cook", name: "Chef Whites", ko: "요리사복", rom: "yorisabok", price: 18, body: "#fffdf8", accent: "#e8454f", category: "special" },
    { key: "boyhanbok", name: "Boy's Hanbok", ko: "남자 한복", rom: "namja hanbok", price: 24, body: "#8fc4ff", accent: "#2d4a8a", category: "special" }
  ].forEach(function (o) {
    o.for = "boy";
    OUTFITS[o.key] = o;
  });
  /* the dresses and skirts stay in the girls' shop */
  ["dress", "party", "rainbow", "red", "cat", "lemon", "berry", "ballet", "picnic", "princess", "mermaid", "fairy", "hanbok", "star", "sailor", "baker", "unicorn", "bunnypj"].forEach(function (k) {
    if (OUTFITS[k]) OUTFITS[k].for = "girl";
  });
  /* can this player wear it? (no "for" means anyone) */
  function outfitFits(key, gender) {
    var o = OUTFITS[key];
    if (!o) return false;
    return !o.for || o.for === (gender === "boy" ? "boy" : "girl");
  }

  var HAIR = {
    long: { key: "long", name: "Long Hair", ko: "긴 머리", rom: "gin meori", price: 0 },
    short: { key: "short", name: "Short Hair", ko: "짧은 머리", rom: "jjalbeun meori", price: 0 },
    pigtails: { key: "pigtails", name: "Pigtails", ko: "양갈래 머리", rom: "yanggallae meori", price: 5 },
    bob: { key: "bob", name: "Bob", ko: "단발 머리", rom: "danbal meori", price: 5 },
    bun: { key: "bun", name: "Top Bun", ko: "올린 머리", rom: "ollin meori", price: 6 },
    bangs: { key: "bangs", name: "Bangs", ko: "앞머리 머리", rom: "ammeori meori", price: 7 },
    curly: { key: "curly", name: "Curly Hair", ko: "곱슬 머리", rom: "gopseul meori", price: 8 },
    ponytail: { key: "ponytail", name: "Ponytail", ko: "포니테일 머리", rom: "poniteil meori", price: 9 },
    braids: { key: "braids", name: "Twin Braids", ko: "땋은 머리", rom: "ttaeun meori", price: 8 },
    spacebuns: { key: "spacebuns", name: "Space Buns", ko: "만두 머리", rom: "mandu meori", price: 9 },
    pixie: { key: "pixie", name: "Pixie Cut", ko: "숏컷", rom: "syotkeot", price: 6 },
    wavy: { key: "wavy", name: "Wavy Hair", ko: "웨이브 머리", rom: "weibeu meori", price: 10 },
    crownbraid: { key: "crownbraid", name: "Crown Braid", ko: "왕관 머리", rom: "wanggwan meori", price: 12 }
  };

  var HAIR_COLORS = [
    { hex: "#6b3f2a", name: "Brown Hair", ko: "갈색 머리", rom: "galsaek meori", price: 0 },
    { hex: "#2e2a26", name: "Black Hair", ko: "검은색 머리", rom: "geomeunsaek meori", price: 0 },
    { hex: "#f2b134", name: "Blonde Hair", ko: "금발 머리", rom: "geumbal meori", price: 0 },
    { hex: "#ff7eb6", name: "Pink Hair", ko: "분홍색 머리", rom: "bunhongsaek meori", price: 0 },
    { hex: "#b84a27", name: "Auburn Hair", ko: "적갈색 머리", rom: "jeokgalsaek meori", price: 0 },
    { hex: "#3ecf8e", name: "Mint Hair", ko: "민트색 머리", rom: "minteusaek meori", price: 0 },
    { hex: "#9b72f2", name: "Lavender Hair", ko: "보라색 머리", rom: "borasaek meori", price: 0 },
    { hex: "#4db8ff", name: "Sky Hair", ko: "하늘색 머리", rom: "haneulsaek meori", price: 0 },
    { hex: "#cfd6e0", name: "Silver Hair", ko: "은색 머리", rom: "eunsaek meori", price: 0 },
    { hex: "#ff8a5b", name: "Sunset Hair", ko: "노을색 머리", rom: "noeulsaek meori", price: 0 }
  ];

  var ACCESSORIES = {
    crown: { key: "crown", name: "Crown", ko: "왕관", rom: "wanggwan", price: 12, slot: "head" },
    bow: { key: "bow", name: "Pink Bow", ko: "리본", rom: "ribon", price: 6, slot: "head" },
    glasses: { key: "glasses", name: "Star Glasses", ko: "별 안경", rom: "byeol angyeong", price: 8, slot: "face" },
    catears: { key: "catears", name: "Cat Ears", ko: "고양이 귀", rom: "goyangi gwi", price: 10, slot: "head" },
    flowercrown: { key: "flowercrown", name: "Flower Crown", ko: "꽃 화관", rom: "kkot hwagwan", price: 11, slot: "head" },
    wizardhat: { key: "wizardhat", name: "Wizard Hat", ko: "마법사 모자", rom: "mabeopsa moja", price: 14, slot: "head" },
    beret: { key: "beret", name: "Cozy Beret", ko: "베레모", rom: "beremo", price: 9, slot: "head" },
    backpack: { key: "backpack", name: "School Backpack", ko: "가방", rom: "gabang", price: 10, slot: "back" },
    fairywings: { key: "fairywings", name: "Fairy Wings", ko: "요정 날개", rom: "yojeong nalgae", price: 16, slot: "back" },
    butterflyclip: { key: "butterflyclip", name: "Butterfly Clip", ko: "나비 핀", rom: "nabi pin", price: 8, slot: "head" },
    starhalo: { key: "starhalo", name: "Star Headband", ko: "별 머리띠", rom: "byeol meoritti", price: 12, slot: "head" },
    heartglasses: { key: "heartglasses", name: "Heart Shades", ko: "하트 선글라스", rom: "hateu seongeullaseu", price: 9, slot: "face" }
  };

  var FURNITURE = {
    bed: { key: "bed", name: "Comfy Bed", ko: "침대", rom: "chimdae", price: 10, category: "furniture", defaultRoom: "bedroom", interactive: "bed", w: 165, h: 96 },
    table: { key: "table", name: "Table & Chair", ko: "책상", rom: "chaeksang", price: 8, category: "furniture", defaultRoom: "living", interactive: null, w: 94, h: 70 },
    shelf: { key: "shelf", name: "Bookshelf", ko: "책장", rom: "chaekjang", price: 12, category: "interactive", defaultRoom: "living", interactive: "shelf", w: 72, h: 80 },
    tv: { key: "tv", name: "TV", ko: "텔레비전", rom: "tellebijeon", price: 15, category: "interactive", defaultRoom: "living", interactive: "tv", w: 88, h: 72 },
    sofa: { key: "sofa", name: "Comfy Sofa", ko: "소파", rom: "sopa", price: 14, category: "furniture", defaultRoom: "living", interactive: "sofa", w: 126, h: 78 },
    flowers: { key: "flowers", name: "Flower Pot", ko: "꽃", rom: "kkot", price: 6, category: "decor", defaultRoom: "living", interactive: null, w: 50, h: 60 },
    toy: { key: "toy", name: "Dragon Toy", ko: "장난감", rom: "jangnangam", price: 8, category: "decor", defaultRoom: "living", interactive: "toy", w: 54, h: 48 },
    lamp: { key: "lamp", name: "Cozy Lamp", ko: "스탠드", rom: "seutaendeu", price: 9, category: "interactive", defaultRoom: "bedroom", interactive: "lamp", w: 56, h: 96 },
    piano: { key: "piano", name: "Mini Piano", ko: "피아노", rom: "piano", price: 22, category: "interactive", defaultRoom: "living", interactive: "piano", w: 160, h: 124 },
    aquarium: { key: "aquarium", name: "Fish Tank", ko: "어항", rom: "eohang", price: 18, category: "interactive", defaultRoom: "living", interactive: "aquarium", w: 92, h: 68 },
    rug: { key: "rug", name: "Star Rug", ko: "별 카펫", rom: "byeol kapet", price: 9, category: "decor", defaultRoom: "living", interactive: null, w: 132, h: 52 },
    stove: { key: "stove", name: "Kitchen Stove", ko: "가스레인지", rom: "gaseureinji", price: 16, category: "interactive", defaultRoom: "kitchen", interactive: "stove", w: 84, h: 84 },
    fridge: { key: "fridge", name: "Mini Fridge", ko: "냉장고", rom: "naengjanggo", price: 16, category: "interactive", defaultRoom: "kitchen", interactive: "fridge", w: 72, h: 108 },
    plant: { key: "plant", name: "Monstera Plant", ko: "화분", rom: "hwabun", price: 7, category: "decor", defaultRoom: "garden", interactive: null, w: 54, h: 74 },
    plush: { key: "plush", name: "Teddy Plush", ko: "곰 인형", rom: "gom inhyeong", price: 10, category: "decor", defaultRoom: "bedroom", interactive: null, w: 56, h: 64 },
    clock: { key: "clock", name: "Wall Clock", ko: "시계", rom: "sigye", price: 8, category: "interactive", defaultRoom: "living", interactive: "clock", w: 54, h: 54 },
    painting: { key: "painting", name: "Sky Painting", ko: "그림", rom: "geurim", price: 9, category: "decor", defaultRoom: "living", interactive: null, w: 74, h: 60 },
    cushion: { key: "cushion", name: "Cat Cushion", ko: "고양이 쿠션", rom: "goyangi kusyeon", price: 7, category: "decor", defaultRoom: "bedroom", interactive: "sofa", w: 58, h: 48 },
    teatable: { key: "teatable", name: "Tea Table", ko: "찻상", rom: "chatsang", price: 11, category: "furniture", defaultRoom: "garden", interactive: "teatable", w: 86, h: 56 },
    musicbox: { key: "musicbox", name: "Music Box", ko: "오르골", rom: "oreugol", price: 14, category: "interactive", defaultRoom: "bedroom", interactive: "musicbox", w: 68, h: 68 },
    vanity: { key: "vanity", name: "Vanity Table", ko: "화장대", rom: "hwajangdae", price: 18, category: "interactive", defaultRoom: "bedroom", interactive: "vanity", w: 94, h: 98 },
    fairylights: { key: "fairylights", name: "Fairy Lights", ko: "요정 조명", rom: "yojeong jomyeong", price: 10, category: "decor", defaultRoom: "bedroom", interactive: "lamp", w: 120, h: 58 },
    plushunicorn: { key: "plushunicorn", name: "Unicorn Plush", ko: "유니콘 인형", rom: "yunikon inhyeong", price: 12, category: "decor", defaultRoom: "living", interactive: "toy", w: 74, h: 78 },
    plushbunny: { key: "plushbunny", name: "Bunny Plush", ko: "토끼 인형", rom: "tokki inhyeong", price: 10, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 56, h: 70 },
    plushcat: { key: "plushcat", name: "Kitty Plush", ko: "고양이 인형", rom: "goyangi inhyeong", price: 10, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 56, h: 64 },
    plushpanda: { key: "plushpanda", name: "Panda Plush", ko: "판다 인형", rom: "panda inhyeong", price: 12, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 56, h: 64 },
    plushpuppy: { key: "plushpuppy", name: "Puppy Plush", ko: "강아지 인형", rom: "gangaji inhyeong", price: 10, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 56, h: 64 },
    plushsheep: { key: "plushsheep", name: "Lamb Plush", ko: "양 인형", rom: "yang inhyeong", price: 11, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 56, h: 64 },
    plushpenguin: { key: "plushpenguin", name: "Penguin Plush", ko: "펭귄 인형", rom: "pengwin inhyeong", price: 12, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 56, h: 64 },
    plushfrog: { key: "plushfrog", name: "Frog Plush", ko: "개구리 인형", rom: "gaeguri inhyeong", price: 9, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 56, h: 64 },
    plushdino: { key: "plushdino", name: "Dino Plush", ko: "공룡 인형", rom: "gongnyong inhyeong", price: 12, category: "decor", defaultRoom: "bedroom", interactive: "plush", w: 60, h: 64 },
    armchair: { key: "armchair", name: "Cozy Armchair", ko: "안락의자", rom: "anrak-uija", price: 13, category: "furniture", defaultRoom: "living", interactive: "sofa", w: 92, h: 92 },
    beanbag: { key: "beanbag", name: "Bean Bag", ko: "빈백", rom: "binbaeg", price: 9, category: "furniture", defaultRoom: "upstairs", interactive: "sofa", w: 84, h: 70 },
    wardrobe: { key: "wardrobe", name: "Wardrobe", ko: "옷장", rom: "otjang", price: 16, category: "furniture", defaultRoom: "bedroom", interactive: "wardrobe", w: 84, h: 120 },
    nightstand: { key: "nightstand", name: "Night Stand", ko: "협탁", rom: "hyeoptak", price: 8, category: "furniture", defaultRoom: "bedroom", interactive: null, w: 56, h: 64 },
    diningtable: { key: "diningtable", name: "Dining Table", ko: "식탁", rom: "siktak", price: 15, category: "furniture", defaultRoom: "kitchen", interactive: null, w: 128, h: 90 },
    playtent: { key: "playtent", name: "Play Tent", ko: "놀이 텐트", rom: "nori tenteu", price: 14, category: "furniture", defaultRoom: "upstairs", interactive: null, w: 100, h: 100 },
    dollhouse: { key: "dollhouse", name: "Dollhouse", ko: "인형의 집", rom: "inhyeongui jip", price: 18, category: "decor", defaultRoom: "upstairs", interactive: "toy", w: 96, h: 100 },
    easel: { key: "easel", name: "Painting Easel", ko: "이젤", rom: "ijel", price: 12, category: "interactive", defaultRoom: "upstairs", interactive: "easel", w: 84, h: 108 },
    globe: { key: "globe", name: "World Globe", ko: "지구본", rom: "jigubon", price: 11, category: "interactive", defaultRoom: "living", interactive: "globe", w: 64, h: 76 },
    treasurechest: { key: "treasurechest", name: "Treasure Chest", ko: "보물 상자", rom: "bomul sangja", price: 14, category: "decor", defaultRoom: "basement", interactive: "chest", w: 80, h: 64 },
    /* handmade in Mr Namu's woodshop (shop: "wood"), not sold in the furniture store */
    rockinghorse: { key: "rockinghorse", name: "Rocking Horse", ko: "흔들 목마", rom: "heundeul mongma", price: 16, category: "toys", defaultRoom: "upstairs", interactive: "rock", w: 100, h: 88, shop: "wood" },
    rockingchair: { key: "rockingchair", name: "Rocking Chair", ko: "흔들의자", rom: "heundeul-uija", price: 14, category: "furniture", defaultRoom: "living", interactive: "sofa", w: 86, h: 104, shop: "wood" },
    woodtrain: { key: "woodtrain", name: "Wooden Train", ko: "나무 기차", rom: "namu gicha", price: 12, category: "toys", defaultRoom: "upstairs", interactive: "train", w: 116, h: 58, shop: "wood" },
    blocks: { key: "blocks", name: "Wooden Blocks", ko: "나무 블록", rom: "namu beullok", price: 8, category: "toys", defaultRoom: "upstairs", interactive: "toy", w: 72, h: 64, shop: "wood" },
    birdhouse: { key: "birdhouse", name: "Birdhouse", ko: "새집", rom: "saejip", price: 9, category: "decor", defaultRoom: "garden", interactive: "birdhouse", w: 58, h: 84, shop: "wood" },
    bench: { key: "bench", name: "Wooden Bench", ko: "나무 벤치", rom: "namu benchi", price: 12, category: "furniture", defaultRoom: "garden", interactive: "sofa", w: 124, h: 70, shop: "wood" },
    cuckoo: { key: "cuckoo", name: "Cuckoo Clock", ko: "뻐꾸기시계", rom: "ppeokkugi sigye", price: 15, category: "decor", defaultRoom: "living", interactive: "cuckoo", w: 60, h: 88, shop: "wood" },
    toybox: { key: "toybox", name: "Toy Box", ko: "장난감 상자", rom: "jangnangam sangja", price: 11, category: "furniture", defaultRoom: "upstairs", interactive: "chest", w: 86, h: 64, shop: "wood" }
  };

  /* people who can move into the house; she can dress them up from the home screen */
  var PEOPLE = {
    mom: { key: "mom", name: "Mom", ko: "엄마", rom: "eomma", gender: "female", skin: "#ffe9d2", hairC: "#3a2a22", hair: "wavy", outfit: "sweater", h: 126, glasses: false },
    dad: { key: "dad", name: "Dad", ko: "아빠", rom: "appa", gender: "male", skin: "#f4c79f", hairC: "#2e2a26", hair: "short", outfit: "hoodie", h: 134, glasses: false, beard: true },
    grandma: { key: "grandma", name: "Grandma", ko: "할머니", rom: "halmeoni", gender: "female", skin: "#ffd9bf", hairC: "#cfcfcf", hair: "bun", outfit: "rainbow", h: 120, glasses: true },
    grandpa: { key: "grandpa", name: "Grandpa", ko: "할아버지", rom: "harabeoji", gender: "male", skin: "#f4c79f", hairC: "#e8e8e8", hair: "bald", outfit: "sweater", h: 126, glasses: true },
    brother: { key: "brother", name: "Little Brother", ko: "남동생", rom: "namdongsaeng", gender: "male", skin: "#f4c79f", hairC: "#2e2a26", hair: "short", outfit: "soccer", h: 100, glasses: false },
    sister: { key: "sister", name: "Little Sister", ko: "여동생", rom: "yeodongsaeng", gender: "female", skin: "#ffe9d2", hairC: "#b84a27", hair: "pigtails", outfit: "lemon", h: 100, glasses: false },
    baby: { key: "baby", name: "Baby", ko: "아기", rom: "agi", gender: "female", skin: "#ffe9d2", hairC: "#6b3f2a", hair: "pixie", outfit: "bear", h: 76, glasses: false },
    friend: { key: "friend", name: "Friend", ko: "친구", rom: "chingu", gender: "male", skin: "#d9a06f", hairC: "#2e2a26", hair: "curly", outfit: "dino", h: 112, glasses: false }
  };
  var PEOPLE_ORDER = ["mom", "dad", "grandma", "grandpa", "brother", "sister", "baby", "friend"];
  var MAX_HOUSEMATES = 5;

  /* every stuffed animal; the ones she owns climb into bed with her */
  var PLUSH_KEYS = ["plush", "plushunicorn", "plushbunny", "plushcat", "plushpanda", "plushpuppy", "plushsheep", "plushpenguin", "plushfrog", "plushdino"];

  var WALLPAPERS = {
    blossom: { key: "blossom", name: "Blossom Pink", ko: "벚꽃 벽지", rom: "beotkkot byeokji", price: 0 },
    mint: { key: "mint", name: "Mint Stripes", ko: "민트 벽지", rom: "minteu byeokji", price: 8 },
    starry: { key: "starry", name: "Starry Night", ko: "별밤 벽지", rom: "byeolbam byeokji", price: 10 },
    wood: { key: "wood", name: "Warm Cabin", ko: "나무 벽지", rom: "namu byeokji", price: 9 },
    sky: { key: "sky", name: "Cloud Nursery", ko: "구름 벽지", rom: "gureum byeokji", price: 0 },
    hanok: { key: "hanok", name: "Hanok Lattice", ko: "한옥 벽지", rom: "hanok byeokji", price: 14 },
    galaxy: { key: "galaxy", name: "Starlight Sky", ko: "별빛 하늘", rom: "byeolbit haneul", price: 12 },
    rainbowpastel: { key: "rainbowpastel", name: "Pastel Rainbow", ko: "무지개 파스텔", rom: "mujigae paseutel", price: 12 }
  };

  var VEHICLES = {
    "bike-pink": { key: "bike-pink", type: "bike", shop: "bike", name: "Pink Flower Bike", ko: "분홍색 자전거", rom: "bunhongsaek jajeongeo", price: 8, color: "#ff6b9d", accent: "#fff", speed: 430 },
    "bike-sky": { key: "bike-sky", type: "bike", shop: "bike", name: "Blue Star Bike", ko: "파란색 자전거", rom: "paransaek jajeongeo", price: 10, color: "#4db8ff", accent: "#ffe066", speed: 440 },
    "bike-leaf": { key: "bike-leaf", type: "bike", shop: "bike", name: "Green Leaf Bike", ko: "초록색 자전거", rom: "choroksaek jajeongeo", price: 12, color: "#3ecf8e", accent: "#fff", speed: 450 },
    "bike-rainbow": { key: "bike-rainbow", type: "bike", shop: "bike", name: "Rainbow Bike", ko: "무지개 자전거", rom: "mujigae jajeongeo", price: 20, color: "#ffc93c", accent: "#ff6b9d", speed: 480 },
    scooter: { key: "scooter", type: "bike", shop: "bike", name: "Mint Scooter", ko: "킥보드", rom: "kikbodeu", price: 15, color: "#74e2b8", accent: "#ff8a5b", speed: 460 },
    "bike-unicorn": { key: "bike-unicorn", type: "bike", shop: "bike", name: "Unicorn Bike", ko: "유니콘 자전거", rom: "yunikon jajeongeo", price: 24, color: "#d79eff", accent: "#ffd23f", speed: 500 },
    "car-red": { key: "car-red", type: "car", shop: "car", name: "Cherry Car", ko: "빨간색 자동차", rom: "ppalgansaek jadongcha", price: 25, color: "#ff5b5b", accent: "#fff", speed: 420 },
    "car-sky": { key: "car-sky", type: "car", shop: "car", name: "Sky Car", ko: "하늘색 자동차", rom: "haneulsaek jadongcha", price: 30, color: "#4db8ff", accent: "#fff", speed: 440 },
    "car-sun": { key: "car-sun", type: "car", shop: "car", name: "Sunny Car", ko: "노란색 자동차", rom: "noransaek jadongcha", price: 30, color: "#ffc93c", accent: "#fff", speed: 440 },
    "car-pink": { key: "car-pink", type: "car", shop: "car", name: "Bubble Car", ko: "분홍색 자동차", rom: "bunhongsaek jadongcha", price: 40, color: "#ff7eb6", accent: "#fff", speed: 460 },
    "car-icecream": { key: "car-icecream", type: "car", shop: "car", name: "Ice Cream Van", ko: "아이스크림 트럭", rom: "aiseukeurim teureok", price: 36, color: "#ffe3ee", accent: "#74c0fc", speed: 450 },
    "car-camper": { key: "car-camper", type: "car", shop: "car", name: "Cozy Camper", ko: "캠핑카", rom: "kaempingka", price: 45, color: "#9ee3b5", accent: "#ff9a5b", speed: 470 }
  };

  var FOODS = [
    { key: "cake", name: "Cake", ko: "케이크", rom: "keikeu" },
    { key: "noodles", name: "Noodles", ko: "국수", rom: "guksu" },
    { key: "strawberry", name: "Strawberry", ko: "딸기", rom: "ttalgi" },
    { key: "rice", name: "Rice Ball", ko: "주먹밥", rom: "jumeokbap" },
    { key: "pizza", name: "Pizza", ko: "피자", rom: "pija" },
    { key: "gimbap", name: "Gimbap", ko: "김밥", rom: "gimbap" },
    { key: "tteok", name: "Tteokbokki", ko: "떡볶이", rom: "tteokbokki" },
    { key: "bungeo", name: "Fish Pastry", ko: "붕어빵", rom: "bungeoppang" },
    { key: "icecream", name: "Ice Cream", ko: "아이스크림", rom: "aiseukeurim" },
    { key: "watermelon", name: "Watermelon", ko: "수박", rom: "subak" },
    { key: "milk", name: "Milk", ko: "우유", rom: "uyu" },
    { key: "mandu", name: "Dumpling", ko: "만두", rom: "mandu" }
  ];

  /* sold at the grocery store; once bought they join the foods to eat at home */
  var GROCERIES = {
    apple: { key: "apple", name: "Apple", ko: "사과", rom: "sagwa", price: 3, aisle: "produce" },
    banana: { key: "banana", name: "Banana", ko: "바나나", rom: "banana", price: 3, aisle: "produce" },
    grapes: { key: "grapes", name: "Grapes", ko: "포도", rom: "podo", price: 4, aisle: "produce" },
    carrot: { key: "carrot", name: "Carrot", ko: "당근", rom: "danggeun", price: 3, aisle: "produce" },
    tomato: { key: "tomato", name: "Tomato", ko: "토마토", rom: "tomato", price: 3, aisle: "produce" },
    corn: { key: "corn", name: "Corn", ko: "옥수수", rom: "oksusu", price: 4, aisle: "produce" },
    bread: { key: "bread", name: "Bread", ko: "빵", rom: "ppang", price: 4, aisle: "fresh" },
    egg: { key: "egg", name: "Eggs", ko: "달걀", rom: "dalgyal", price: 3, aisle: "fresh" },
    cheese: { key: "cheese", name: "Cheese", ko: "치즈", rom: "chijeu", price: 4, aisle: "fresh" },
    tofu: { key: "tofu", name: "Tofu", ko: "두부", rom: "dubu", price: 3, aisle: "fresh" },
    kimchi: { key: "kimchi", name: "Kimchi", ko: "김치", rom: "gimchi", price: 5, aisle: "pantry" },
    ramyeon: { key: "ramyeon", name: "Ramyeon", ko: "라면", rom: "ramyeon", price: 5, aisle: "pantry" }
  };

  var SELL_GOODS = {
    cake: { key: "cake", name: "Cake", ko: "케이크", rom: "keikeu", price: 10, tier: 1 },
    flower: { key: "flower", name: "Flowers", ko: "꽃", rom: "kkot", price: 6, tier: 1 },
    toy: { key: "toy", name: "Teddy", ko: "곰 인형", rom: "gom inhyeong", price: 12, tier: 1 },
    hat: { key: "hat", name: "Hat", ko: "모자", rom: "moja", price: 8, tier: 1 },
    icecream: { key: "icecream", name: "Ice Cream", ko: "아이스크림", rom: "aiseukeurim", price: 9, tier: 2 },
    cookie: { key: "cookie", name: "Cookie", ko: "쿠키", rom: "kuki", price: 7, tier: 2 },
    balloon: { key: "balloon", name: "Balloon", ko: "풍선", rom: "pungseon", price: 6, tier: 2 },
    donut: { key: "donut", name: "Donut", ko: "도넛", rom: "doneot", price: 8, tier: 2 },
    book: { key: "book", name: "Storybook", ko: "책", rom: "chaek", price: 11, tier: 3 },
    candy: { key: "candy", name: "Candy", ko: "사탕", rom: "satang", price: 5, tier: 3 },
    ribbon: { key: "ribbon", name: "Ribbon", ko: "리본", rom: "ribon", price: 9, tier: 3 },
    juice: { key: "juice", name: "Juice", ko: "주스", rom: "juseu", price: 8, tier: 3 }
  };

  var PETS = {
    dragon: { key: "dragon", name: "Dragon", ko: "용", rom: "yong", price: 0, soundKo: "크르릉!", soundRom: "keureureung!", soundEn: "Happy dragon purr!", favoriteFood: "strawberry" },
    puppy: { key: "puppy", name: "Puppy", ko: "강아지", rom: "gangaji", price: 14, soundKo: "멍멍!", soundRom: "meongmeong!", soundEn: "Woof woof!", favoriteFood: "rice" },
    kitten: { key: "kitten", name: "Kitten", ko: "고양이", rom: "goyangi", price: 14, soundKo: "야옹!", soundRom: "yaong!", soundEn: "Meow!", favoriteFood: "milk" },
    bunny: { key: "bunny", name: "Bunny", ko: "토끼", rom: "tokki", price: 12, soundKo: "깡총!", soundRom: "kkangchong!", soundEn: "Hop hop!", favoriteFood: "watermelon" },
    chick: { key: "chick", name: "Chick", ko: "병아리", rom: "byeongari", price: 10, soundKo: "삐약삐약!", soundRom: "ppiyak-ppiyak!", soundEn: "Peep peep!", favoriteFood: "cake" },
    unicorn: { key: "unicorn", name: "Unicorn", ko: "유니콘", rom: "yunikon", price: 22, soundKo: "히잉!", soundRom: "hiing!", soundEn: "Sparkly unicorn neigh!", favoriteFood: "cake" },
    hamster: { key: "hamster", name: "Hamster", ko: "햄스터", rom: "haemseuteo", price: 13, soundKo: "찍찍!", soundRom: "jjikjjik!", soundEn: "Tiny squeak squeak!", favoriteFood: "strawberry" },
    fox: { key: "fox", name: "Baby Fox", ko: "아기 여우", rom: "agi yeou", price: 18, soundKo: "콩콩!", soundRom: "kongkong!", soundEn: "Playful fox yip!", favoriteFood: "gimbap" }
  };

  var ROOMS = [
    { id: "living", name: "Living Room", ko: "거실", rom: "geosil" },
    { id: "bedroom", name: "Bedroom", ko: "침실", rom: "chimsil" },
    { id: "kitchen", name: "Kitchen", ko: "부엌", rom: "bueok" },
    { id: "garden", name: "Garden", ko: "정원", rom: "jeongwon" },
    { id: "upstairs", name: "Upstairs", ko: "위층", rom: "wicheung" },
    { id: "basement", name: "Basement", ko: "지하실", rom: "jihasil" }
  ];

  var POSES = [
    { key: "wave", name: "Wave", ko: "손 흔들기", rom: "son heundeulgi", voiceKo: "손 흔들어요" },
    { key: "dance", name: "Dance", ko: "춤추기", rom: "chumchugi", voiceKo: "춤춰요" },
    { key: "sit", name: "Sit", ko: "앉기", rom: "angi", voiceKo: "앉아요" },
    { key: "spin", name: "Spin", ko: "돌기", rom: "dolgi", voiceKo: "돌아요" },
    { key: "jump", name: "Jump", ko: "점프", rom: "jeompeu", voiceKo: "점프해요" },
    { key: "sleep", name: "Nap", ko: "눕기", rom: "nupgi", voiceKo: "누워요" },
    { key: "cheer", name: "Cheer", ko: "만세", rom: "manse", voiceKo: "만세!" }
  ];

  var BAKERY = {
    bases: [
      { id: "vanilla", name: "Vanilla", ko: "바닐라", rom: "banilla", color: "#ffe2a8" },
      { id: "chocolate", name: "Chocolate", ko: "초콜릿", rom: "chokollit", color: "#8a5a3c" },
      { id: "strawberry", name: "Strawberry", ko: "딸기", rom: "ttalgi", color: "#ffb3c6" },
      { id: "matcha", name: "Green Tea", ko: "녹차", rom: "nokcha", color: "#a8d98a" }
    ],
    frostings: [
      { id: "pink", name: "Berry Pink", ko: "분홍 크림", rom: "bunhong keurim", color: "#ffc0d6" },
      { id: "cream", name: "Whipped Cream", ko: "생크림", rom: "saengkeurim", color: "#fffaf0" },
      { id: "mint", name: "Mint", ko: "민트 크림", rom: "minteu keurim", color: "#b8f0d8" },
      { id: "lemon", name: "Lemon", ko: "레몬 크림", rom: "remon keurim", color: "#fff2a8" },
      { id: "lavender", name: "Lavender", ko: "보라 크림", rom: "bora keurim", color: "#d8c4ff" }
    ],
    toppings: [
      { id: "strawberry", name: "Strawberries", ko: "딸기 토핑", rom: "ttalgi toping" },
      { id: "stars", name: "Star Sprinkles", ko: "별 스프링클", rom: "byeol sepeuringkeul" },
      { id: "choco", name: "Choco Curls", ko: "초코칩", rom: "chokochip" },
      { id: "rainbow", name: "Rainbow", ko: "무지개", rom: "mujigae" },
      { id: "cherry", name: "Cherries", ko: "체리", rom: "cheri" },
      { id: "bear", name: "Teddy Cookie", ko: "곰 쿠키", rom: "gom kuki" }
    ],
    snacks: [
      { key: "bungeo", name: "Fish Pastry", ko: "붕어빵", rom: "bungeoppang", price: 4 },
      { key: "hotteok", name: "Sweet Pancake", ko: "호떡", rom: "hotteok", price: 5 },
      { key: "cake", name: "Cupcake", ko: "케이크", rom: "keikeu", price: 6 },
      { key: "milk", name: "Banana Milk", ko: "바나나 우유", rom: "banana uyu", price: 4 }
    ]
  };

  /* the park pond: fresh water only */
  var PARK_FISH = [
    { key: "goldfish", name: "Goldfish", ko: "금붕어", rom: "geumbungeo", coins: 4, rarity: "Common", color: "#ff9a3c" },
    { key: "koi", name: "Koi Fish", ko: "잉어", rom: "ingeo", coins: 5, rarity: "Common", color: "#ff5d5d" },
    { key: "turtle", name: "Little Turtle", ko: "거북이", rom: "geobugi", coins: 6, rarity: "Uncommon", color: "#3ecf8e" },
    { key: "frog", name: "Happy Frog", ko: "개구리", rom: "gaeguri", coins: 5, rarity: "Common", color: "#6bd46b" },
    { key: "rainbowfish", name: "Rainbow Fish", ko: "무지개 물고기", rom: "mujigae mulgogi", coins: 10, rarity: "Rare", color: "#ff6b9d" },
    { key: "paperboat", name: "Paper Boat", ko: "종이배", rom: "jongibae", coins: 3, rarity: "Cute", color: "#8fd2ff" },
    { key: "lotusduck", name: "Lotus Duck", ko: "연꽃 오리", rom: "yeonkkot ori", coins: 11, rarity: "Rare", color: "#ffe066" }
  ];

  /* the beach: salt-water animals and things the sea washes up */
  var BEACH_FISH = [
    { key: "starfish", name: "Starfish", ko: "불가사리", rom: "bulgasari", coins: 7, rarity: "Common", color: "#ff8f66" },
    { key: "seashell", name: "Seashell", ko: "조개", rom: "jogae", coins: 4, rarity: "Common", color: "#ffd9e8" },
    { key: "crab", name: "Little Crab", ko: "게", rom: "ge", coins: 6, rarity: "Common", color: "#ff6b5d" },
    { key: "pufferfish", name: "Pufferfish", ko: "복어", rom: "bogeo", coins: 8, rarity: "Uncommon", color: "#ffd86b" },
    { key: "jellyfish", name: "Jellyfish", ko: "해파리", rom: "haepari", coins: 9, rarity: "Uncommon", color: "#d8b4ff" },
    { key: "seahorse", name: "Seahorse", ko: "해마", rom: "haema", coins: 8, rarity: "Uncommon", color: "#ffb3cf" },
    { key: "crystalstar", name: "Crystal Starfish", ko: "수정 불가사리", rom: "sujeong bulgasari", coins: 11, rarity: "Rare", color: "#b388ff" },
    { key: "pearl", name: "Shiny Pearl", ko: "진주", rom: "jinju", coins: 12, rarity: "Rare", color: "#f8f9fa" },
    { key: "luckybottle", name: "Wish Bottle", ko: "행운 병", rom: "haengun byeong", coins: 14, rarity: "Rare", color: "#8fd9c4" },
    { key: "clownfish", name: "Clownfish", ko: "흰동가리", rom: "huindonggari", coins: 8, rarity: "Uncommon", color: "#ff8a2a" },
    { key: "bluetang", name: "Blue Tang", ko: "블루탱", rom: "beulutaeng", coins: 8, rarity: "Uncommon", color: "#3d8bff" },
    { key: "moonjelly", name: "Moon Jellyfish", ko: "달 해파리", rom: "dal haepari", coins: 9, rarity: "Uncommon", color: "#e8f4ff" },
    { key: "bluejelly", name: "Blue Jellyfish", ko: "파란 해파리", rom: "paran haepari", coins: 9, rarity: "Uncommon", color: "#7fd0ff" },
    { key: "octopus", name: "Octopus", ko: "문어", rom: "muneo", coins: 9, rarity: "Uncommon", color: "#ff8fb0" },
    { key: "seaturtle", name: "Sea Turtle", ko: "바다거북", rom: "badageobuk", coins: 10, rarity: "Uncommon", color: "#4fbf6b" },
    { key: "stingray", name: "Stingray", ko: "가오리", rom: "gaori", coins: 10, rarity: "Uncommon", color: "#8fa8e8" },
    { key: "dolphin", name: "Dolphin", ko: "돌고래", rom: "dolgorae", coins: 12, rarity: "Rare", color: "#6ab7f0" },
    { key: "swordfish", name: "Swordfish", ko: "황새치", rom: "hwangsaechi", coins: 12, rarity: "Rare", color: "#5aa0e6" },
    { key: "shark", name: "Baby Shark", ko: "아기 상어", rom: "agi sangeo", coins: 12, rarity: "Rare", color: "#8fb2cf" },
    { key: "glowjelly", name: "Glow Jellyfish", ko: "빛나는 해파리", rom: "binnaneun haepari", coins: 13, rarity: "Rare", color: "#6ff7ff" },
    { key: "anglerfish", name: "Anglerfish", ko: "아귀", rom: "agwi", coins: 14, rarity: "Rare", color: "#6a5aa8" },
    { key: "whale", name: "Little Whale", ko: "고래", rom: "gorae", coins: 15, rarity: "Rare", color: "#5aa8e8" }
  ];

  /* The parts of her face the player can choose. The part name is the Korean
     word for that bit of the face, so picking also teaches it. */
  var FACE_PARTS = [
    { id: "eyes", ko: "눈", en: "Eyes", rom: "nun", options: [
      { id: "round", ko: "동그란 눈", en: "Round eyes", rom: "donggeuran nun" },
      { id: "big", ko: "큰 눈", en: "Big eyes", rom: "keun nun" },
      { id: "lashes", ko: "긴 속눈썹", en: "Long lashes", rom: "gin songnunsseop" },
      { id: "gentle", ko: "순한 눈", en: "Gentle eyes", rom: "sunhan nun" },
      { id: "smile", ko: "웃는 눈", en: "Smiling eyes", rom: "unneun nun" },
      { id: "sparkle", ko: "반짝이는 눈", en: "Sparkly eyes", rom: "banjjagineun nun" }
    ] },
    { id: "eyeColor", ko: "눈 색깔", en: "Eye color", rom: "nun saekkkal", options: [
      { id: "dark", ko: "검은색", en: "Black", rom: "geomeunsaek", hex: "#3d2c29" },
      { id: "brown", ko: "갈색", en: "Brown", rom: "galsaek", hex: "#9a5f2c" },
      { id: "blue", ko: "파란색", en: "Blue", rom: "paransaek", hex: "#2f86d6" },
      { id: "green", ko: "초록색", en: "Green", rom: "choroksaek", hex: "#2f9d63" },
      { id: "purple", ko: "보라색", en: "Purple", rom: "borasaek", hex: "#8257cf" }
    ] },
    { id: "brows", ko: "눈썹", en: "Eyebrows", rom: "nunsseop", options: [
      { id: "soft", ko: "둥근 눈썹", en: "Round brows", rom: "dunggeun nunsseop" },
      { id: "straight", ko: "일자 눈썹", en: "Straight brows", rom: "ilja nunsseop" },
      { id: "high", ko: "올라간 눈썹", en: "Raised brows", rom: "ollagan nunsseop" },
      { id: "thick", ko: "진한 눈썹", en: "Bold brows", rom: "jinhan nunsseop" }
    ] },
    { id: "nose", ko: "코", en: "Nose", rom: "ko", options: [
      { id: "tiny", ko: "작은 코", en: "Tiny nose", rom: "jageun ko" },
      { id: "button", ko: "동그란 코", en: "Button nose", rom: "donggeuran ko" },
      { id: "line", ko: "오뚝한 코", en: "Pointy nose", rom: "ottukan ko" }
    ] },
    { id: "mouth", ko: "입", en: "Mouth", rom: "ip", options: [
      { id: "smile", ko: "미소", en: "Smile", rom: "miso" },
      { id: "grin", ko: "활짝 웃는 입", en: "Big grin", rom: "hwaljjak unneun ip" },
      { id: "cat", ko: "고양이 입", en: "Kitty mouth", rom: "goyangi ip" },
      { id: "small", ko: "작은 입", en: "Little O", rom: "jageun ip" },
      { id: "tongue", ko: "메롱", en: "Tongue out", rom: "merong" }
    ] },
    { id: "cheeks", ko: "볼", en: "Cheeks", rom: "bol", options: [
      { id: "rosy", ko: "분홍 볼", en: "Rosy", rom: "bunhong bol" },
      { id: "freckles", ko: "주근깨", en: "Freckles", rom: "jugeunkkae" },
      { id: "hearts", ko: "하트 볼", en: "Hearts", rom: "hateu bol" },
      { id: "plain", ko: "맨 볼", en: "Plain", rom: "maen bol" }
    ] }
  ];
  var FACE_DEFAULT = { eyes: "round", eyeColor: "dark", brows: "soft", nose: "tiny", mouth: "smile", cheeks: "rosy" };
  /* a complete, valid face whatever was saved */
  function cleanFace(face) {
    var out = {};
    FACE_PARTS.forEach(function (p) {
      var v = face && face[p.id];
      out[p.id] = p.options.some(function (o) { return o.id === v; }) ? v : FACE_DEFAULT[p.id];
    });
    return out;
  }

  TT.DATA = {
    FACE_PARTS: FACE_PARTS,
    cleanFace: cleanFace,
    SKIN_TONES: SKIN_TONES,
    EXPRESSIONS: EXPRESSIONS,
    OUTFITS: OUTFITS,
    outfitFits: outfitFits,
    HAIR: HAIR,
    HAIR_COLORS: HAIR_COLORS,
    ACCESSORIES: ACCESSORIES,
    FURNITURE: FURNITURE,
    WALLPAPERS: WALLPAPERS,
    VEHICLES: VEHICLES,
    FOODS: FOODS,
    GROCERIES: GROCERIES,
    SELL_GOODS: SELL_GOODS,
    PETS: PETS,
    ROOMS: ROOMS,
    PLUSH_KEYS: PLUSH_KEYS,
    PEOPLE: PEOPLE,
    PEOPLE_ORDER: PEOPLE_ORDER,
    MAX_HOUSEMATES: MAX_HOUSEMATES,
    POSES: POSES,
    BAKERY: BAKERY,
    PARK_FISH: PARK_FISH,
    BEACH_FISH: BEACH_FISH
  };
})();
