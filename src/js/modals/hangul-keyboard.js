/* Typing a name with Korean letters. The tapped letters are kept as a list and
   turned into syllable blocks the way a Korean keyboard does it, so taking one
   back is just dropping the last letter. */
(function () {
  var TT = (window.TT = window.TT || {});

  var CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  var JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  var JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  var TENSE = { "ㄱ": "ㄲ", "ㄷ": "ㄸ", "ㅂ": "ㅃ", "ㅅ": "ㅆ", "ㅈ": "ㅉ" };
  var PAIR_VOWEL = { "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ", "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ", "ㅡㅣ": "ㅢ" };

  var ROM_CHO = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
  var ROM_JUNG = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
  var ROM_JONG = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];

  /* the letters on the keys, with the sound each one makes when tapped */
  var CONSONANT_KEYS = "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ".split("");
  var VOWEL_KEYS = "ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅒㅔㅖ".split("");

  function block(c) {
    if (c.cho && c.jung) {
      return String.fromCharCode(0xac00 + (CHO.indexOf(c.cho) * 21 + JUNG.indexOf(c.jung)) * 28 + JONG.indexOf(c.jong || ""));
    }
    return c.cho || c.jung || "";
  }

  /* letters -> text */
  function compose(keys) {
    var out = "";
    var cur = null;
    function push() {
      if (cur) out += block(cur);
      cur = null;
    }
    keys.forEach(function (k) {
      if (JUNG.indexOf(k) < 0) {
        /* a consonant */
        if (cur && cur.cho && !cur.jung && TENSE[k] && cur.cho === k) {
          cur.cho = TENSE[k];
        } else if (cur && cur.cho && cur.jung && !cur.jong && JONG.indexOf(k) > 0) {
          cur.jong = k;
        } else {
          push();
          cur = { cho: k };
        }
        return;
      }
      /* a vowel */
      if (cur && cur.jong) {
        var moved = cur.jong;
        cur.jong = "";
        push();
        cur = { cho: moved, jung: k };
      } else if (cur && cur.cho && !cur.jung) {
        cur.jung = k;
      } else if (cur && cur.jung && PAIR_VOWEL[cur.jung + k]) {
        cur.jung = PAIR_VOWEL[cur.jung + k];
      } else {
        push();
        cur = { cho: "ㅇ", jung: k }; /* a vowel on its own is written with ㅇ */
      }
    });
    push();
    return out;
  }

  /* every block has a consonant and a vowel */
  function isComplete(text) {
    return /^[가-힣]+$/.test(text);
  }

  function romanize(text) {
    var out = "";
    for (var i = 0; i < text.length; i++) {
      var n = text.charCodeAt(i) - 0xac00;
      if (n < 0 || n > 11171) continue;
      out += ROM_CHO[Math.floor(n / 588)] + ROM_JUNG[Math.floor((n % 588) / 28)] + ROM_JONG[n % 28];
    }
    return out ? out.charAt(0).toUpperCase() + out.slice(1) : "";
  }

  /* what a letter sounds like: ㄱ says 그, ㅏ says 아 */
  function soundOf(k) {
    var i = JUNG.indexOf(k);
    if (i >= 0) return String.fromCharCode(0xac00 + (11 * 21 + i) * 28);
    return String.fromCharCode(0xac00 + (CHO.indexOf(k) * 21 + 18) * 28);
  }

  TT.hangul = {
    compose: compose,
    isComplete: isComplete,
    romanize: romanize,
    soundOf: soundOf,
    CONSONANT_KEYS: CONSONANT_KEYS,
    VOWEL_KEYS: VOWEL_KEYS,
    MAX_SYLLABLES: 6
  };
})();
