(function () {
  var TT = (window.TT = window.TT || {});
  TT.DATA = TT.DATA || {};

  /* places the airplane flies to. Each country has a landmark, an animal and a
     food to tap, and a local way to say hello. */
  var COUNTRIES = {
    japan: {
      key: "japan",
      name: "Japan",
      ko: "일본",
      rom: "ilbon",
      helloLocal: "こんにちは",
      helloSay: "Konnichiwa",
      landmark: { ko: "후지산", en: "Mount Fuji", rom: "hujisan" },
      animal: { key: "deer", ko: "사슴", en: "Deer", rom: "saseum", sound: "Bow, bow!" },
      food: { key: "sushi", ko: "초밥", en: "Sushi", rom: "chobap" },
      sky: ["#ffd9ec", "#fff4f8"],
      ground: "#a8e08a"
    },
    china: {
      key: "china",
      name: "China",
      ko: "중국",
      rom: "jungguk",
      helloLocal: "你好",
      helloSay: "Nǐ hǎo",
      landmark: { ko: "만리장성", en: "The Great Wall", rom: "mallijangseong" },
      animal: { key: "panda", ko: "판다", en: "Panda", rom: "panda", sound: "Munch munch bamboo!" },
      food: { key: "mandu", ko: "만두", en: "Dumplings", rom: "mandu" },
      sky: ["#bfe6ff", "#eaf7ff"],
      ground: "#8fd17a"
    },
    france: {
      key: "france",
      name: "France",
      ko: "프랑스",
      rom: "peurangseu",
      helloLocal: "Bonjour",
      helloSay: "Bonjour",
      landmark: { ko: "에펠탑", en: "The Eiffel Tower", rom: "epeltap" },
      animal: { key: "poodle", ko: "푸들", en: "Poodle", rom: "pudeul", sound: "Woof woof!" },
      food: { key: "croissant", ko: "크루아상", en: "Croissant", rom: "keuruasang" },
      sky: ["#c9dcff", "#f1f5ff"],
      ground: "#9bd48c"
    },
    usa: {
      key: "usa",
      name: "USA",
      ko: "미국",
      rom: "miguk",
      helloLocal: "Hello!",
      helloSay: "Hello",
      landmark: { ko: "자유의 여신상", en: "The Statue of Liberty", rom: "jayuui yeosinsang" },
      animal: { key: "eagle", ko: "독수리", en: "Eagle", rom: "doksuri", sound: "Screech!" },
      food: { key: "burger", ko: "햄버거", en: "Hamburger", rom: "haembeogeo" },
      sky: ["#a8dcff", "#e6f6ff"],
      ground: "#8fd17a",
      sea: true
    },
    egypt: {
      key: "egypt",
      name: "Egypt",
      ko: "이집트",
      rom: "ijipteu",
      helloLocal: "مرحبا",
      helloSay: "Marhaba",
      landmark: { ko: "피라미드", en: "The Pyramids", rom: "piramideu" },
      animal: { key: "camel", ko: "낙타", en: "Camel", rom: "nakta", sound: "Hrrumph!" },
      food: { key: "dates", ko: "대추야자", en: "Sweet Dates", rom: "daechuyaja" },
      sky: ["#ffe1a8", "#fff6e0"],
      ground: "#f2d08a"
    },
    australia: {
      key: "australia",
      name: "Australia",
      ko: "호주",
      rom: "hoju",
      helloLocal: "G'day!",
      helloSay: "G'day",
      landmark: { ko: "오페라 하우스", en: "The Opera House", rom: "opera hauseu" },
      animal: { key: "kangaroo", ko: "캥거루", en: "Kangaroo", rom: "kaenggeoru", sound: "Boing, boing!" },
      food: { key: "meatpie", ko: "미트 파이", en: "Meat Pie", rom: "miteu pai" },
      sky: ["#9fe0ff", "#e8fbff"],
      ground: "#e9c27a",
      sea: true
    }
  };
  var COUNTRY_ORDER = ["japan", "china", "france", "usa", "egypt", "australia"];

  TT.DATA.COUNTRIES = COUNTRIES;
  TT.DATA.COUNTRY_ORDER = COUNTRY_ORDER;
})();
