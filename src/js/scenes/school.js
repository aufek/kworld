(function () {
  var TT = (window.TT = window.TT || {});
  TT.scenes = TT.scenes || {};

  /* ---------- small helpers (independent of load order) ---------- */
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
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function sfx(name) {
    if (TT.audio) TT.audio.playSFX(name);
  }
  function userActive() {
    try {
      return !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
    } catch (e) {
      return false;
    }
  }
  function sceneActive() {
    var s = $("#sceneSchool");
    return !!(s && s.classList.contains("on"));
  }

  var MODES = [
    { id: "letters", label: '<span class="lbl-full">🔤 Hangul Board</span><span class="lbl-short">🔤 Hangul</span>' },
    { id: "builder", label: '<span class="lbl-full">🧩 Syllable Builder</span><span class="lbl-short">🧩 Build</span>' },
    { id: "quiz", label: '<span class="lbl-full">🎧 Listen Quiz</span><span class="lbl-short">🎧 Quiz</span>' },
    { id: "cards", label: '<span class="lbl-full">🃏 Flashcards</span><span class="lbl-short">🃏 Cards</span>' },
    { id: "match", label: '<span class="lbl-full">🎨 Match</span><span class="lbl-short">🎨 Match</span>' }
  ];

  var mode = "letters";
  var selLetter = -1;
  var catIdx = 0;
  var build = { c: null, v: null, last: "" };
  var challengeIdx = 0;
  var quiz = { target: null, choices: [], locked: false, lastKo: "", solved: "" };
  var match = { cards: [], selected: -1, locked: false, streak: 0, won: false };
  var inited = false;

  /* ---------- progress helpers ---------- */
  function progress(key) {
    return (TT.state.data.questProgress && TT.state.data.questProgress[key]) || 0;
  }
  function markLetterLearned(L) {
    /* persisted flag (questProgress is saved); used by Word Book Hangul strip */
    TT.state.setQuestProgress("letter_" + L[0], 1);
  }
  function learnedCount() {
    return TT.SCHOOL.LETTERS.filter(function (L) {
      return progress("letter_" + L[0]) > 0;
    }).length;
  }
  function refreshQuestBadge() {
    if (TT.ui && TT.ui.updateQuestBadge) TT.ui.updateQuestBadge();
  }

  /* non-recording dialogue update (for syllables that are not real words) */
  function setDialogue(ko, en, rom) {
    var d = TT.state.data;
    d.lastKo = ko;
    d.lastEn = en || "";
    d.lastRom = rom || "";
    d.lastGender = "female";
    var dKo = $("#dialogueKo");
    var dRom = $("#dialogueRom");
    var dEn = $("#dialogueEn");
    if (dKo) dKo.textContent = ko || "";
    if (dRom) {
      var show = !!(rom && d.romOn);
      dRom.hidden = !show;
      dRom.textContent = show ? rom : "";
    }
    if (dEn) dEn.textContent = en || "";
    var box = $("#dialogueBox");
    if (box) {
      box.classList.remove("pop");
      void box.offsetWidth;
      box.classList.add("pop");
    }
  }

  /* =====================================================
     TABS + DOCK
     ===================================================== */
  function renderTabs() {
    var host = $("#schoolTabs");
    if (!host) return;
    host.innerHTML = MODES.map(function (m) {
      var on = m.id === mode;
      return (
        '<button type="button" role="tab" class="' + (on ? "on active" : "") + '" aria-selected="' + (on ? "true" : "false") +
        '" data-mode="' + m.id + '">' + m.label + "</button>"
      );
    }).join("");
  }

  function catPills(extraClass) {
    return TT.SCHOOL.FLASHCARD_CATEGORIES.map(function (c, i) {
      return (
        '<button type="button" class="choice ' + (i === catIdx ? "on " : "") + (extraClass || "") + '" data-cat="' + i + '">' +
        esc(c.title) + " · " + esc(c.ko) + "</button>"
      );
    }).join("");
  }

  function renderDock() {
    var dock = $("#actionDock");
    if (!dock) return;
    var d = TT.state.data;
    var html = '<div class="panel">';
    if (mode === "letters") {
      var sound = d.soundMode !== "name";
      html +=
        '<h3 class="panel-title">🔤 한글 보드 · Hangul Board <small>Letters heard: ' + learnedCount() + " / 24</small></h3>" +
        "<p>Tap a letter to hear it. Switch between the letter <b>sounds</b> and the letter <b>names</b>.</p>" +
        '<div class="btn-row">' +
        '<button type="button" class="choice ' + (sound ? "on" : "") + '" data-sm="sound" aria-pressed="' + sound + '">🔊 Sound mode · 그..흐 / 아..이</button>' +
        '<button type="button" class="choice ' + (!sound ? "on" : "") + '" data-sm="name" aria-pressed="' + !sound + '">🏷️ Name mode · 기역..히읗 / 아..이</button>' +
        "</div>";
    } else if (mode === "builder") {
      html +=
        '<h3 class="panel-title">🧩 글자 만들기 · Syllable Builder <small>Real words built: ' + progress("build_syllables") + "</small></h3>" +
        "<p>Pick a consonant + a vowel to build a syllable. Some of them are real Korean words — find them all!</p>";
    } else if (mode === "quiz") {
      html +=
        '<h3 class="panel-title">🎧 듣고 찾기 · Listen &amp; Find <small>🔥 Streak: ' + (d.quizStreak || 0) + "</small></h3>" +
        "<p>Listen carefully, then tap the matching card. Correct answers earn 3 coins!</p>" +
        '<div class="btn-row"><button type="button" class="btn sky" data-hear="1">🔊 Hear Question</button></div>';
    } else if (mode === "match") {
      var matchedPairs = match.cards.filter(function (c) {
        return c.matched;
      }).length / 2;
      html +=
        '<h3 class="panel-title">🎨 짝 맞추기 · Word Match <small>Matched: ' + matchedPairs + " / 4 · Won: " + (d.matchGamesWon || 0) + " · 🔥 Streak: " + (match.streak || 0) + "</small></h3>" +
        "<p>Match each Korean word with its picture! Clear all 4 pairs to earn 4 coins.</p>" +
        '<div class="btn-row"><button type="button" class="btn sky" data-match-new="1">🎲 New Board</button></div>';
    } else {
      var cat = TT.SCHOOL.FLASHCARD_CATEGORIES[catIdx];
      html +=
        '<h3 class="panel-title">🃏 단어 카드 · Flashcards <small>' + cat.cards.length + " cards</small></h3>" +
        '<div class="btn-row"><button type="button" class="btn sky" data-cat-pick="1">📚 ' + esc(cat.title) + ' · ' + esc(cat.ko) + ' — choose a topic</button></div>';
    }
    html += "</div>";
    dock.innerHTML = html;

    $$("[data-sm]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        TT.state.data.soundMode = b.getAttribute("data-sm") === "name" ? "name" : "sound";
        TT.state.save();
        sfx("click");
        renderContent();
        renderDock();
      });
    });
    $$("[data-cat-pick]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        TT.modals.picker.open({
          title: "📚 Choose a topic · 주제 고르기",
          min: 150,
          items: TT.SCHOOL.FLASHCARD_CATEGORIES.map(function (c, i) {
            return {
              html: '<span style="font-size:32px;line-height:48px">' + ({ animals: "🐶", food: "🍎", colors: "🎨", numbers: "🔢", family: "👨‍👩‍👧", nature: "🌳", places: "🏠", feelings: "😊", magic: "✨" }[c.id] || "🃏") + "</span>",
              ko: c.ko,
              en: c.title + " · " + c.cards.length + " cards",
              on: i === catIdx,
              onPick: function () { setCategory(i); }
            };
          })
        });
      });
    });
    $$("[data-cat]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        setCategory(parseInt(b.getAttribute("data-cat"), 10) || 0);
      });
    });
    $$("[data-hear]", dock).forEach(function (b) {
      b.addEventListener("click", hearQuestion);
    });
    $$("[data-match-new]", dock).forEach(function (b) {
      b.addEventListener("click", function () {
        sfx("click");
        newMatchBoard();
      });
    });
  }

  /* =====================================================
     MODE 1: HANGUL BOARD
     ===================================================== */
  function letterInfoHTML() {
    if (selLetter < 0) {
      return '<div id="letterInfo" style="margin-bottom:10px;font:700 15px var(--font-head);color:#fff8d8">👆 Tap any letter to hear it!</div>';
    }
    var L = TT.SCHOOL.LETTERS[selLetter];
    var sound = TT.state.data.soundMode !== "name";
    var line = sound
      ? "Sound: " + esc(L[4]) + " (" + esc(L[5]) + ")"
      : "Name: " + esc(L[1]) + " (" + esc(L[2]) + ")";
    return (
      '<div id="letterInfo" style="display:flex;align-items:center;gap:14px;margin-bottom:10px;padding:8px 12px;border-radius:16px;background:rgba(255,255,255,.12)">' +
      '<div class="big-char" style="font-size:54px;min-width:72px;color:#ffe9a8">' + esc(L[0]) + "</div>" +
      '<div style="flex:1;min-width:0"><div style="font:700 16px var(--font-head);margin-bottom:6px">' + line + "</div>" +
      '<button type="button" class="tile" data-act="example" style="min-height:40px;padding:4px 14px;font:700 18px var(--font-head);flex-direction:row;gap:8px;display:inline-flex">' +
      "💡 " + esc(L[6]) + " · " + esc(L[7]) + ' <small>' + esc(L[8]) + "</small></button></div></div>"
    );
  }

  function renderLetters() {
    var host = $("#schoolContent");
    var sound = TT.state.data.soundMode !== "name";
    var html =
      "<h3>🔤 한글 · Hangul Board</h3>" +
      '<div style="font:700 12px var(--font-body);color:#ffe9a8;margin-bottom:6px">Consonants 자음 · Vowels 모음 (golden edge) — ' +
      (sound ? "Sound mode" : "Name mode") + "</div>" +
      letterInfoHTML() +
      '<div class="letter-grid">';
    TT.SCHOOL.LETTERS.forEach(function (L, i) {
      var vow = L[3];
      html +=
        '<button type="button" class="letter' + (vow ? " vow" : "") + (i === selLetter ? " on" : "") + '" data-act="letter" data-i="' + i + '"' +
        (vow ? ' style="border-color:#ffd23f;background:rgba(255,210,63,.16)"' : "") + ">" +
        "<span>" + esc(L[0]) + "</span><small>" + esc(sound ? L[5] : L[1]) + "</small></button>";
    });
    html += "</div>";
    host.innerHTML = html;
  }

  function updateLetterInfo() {
    var info = $("#letterInfo");
    if (!info) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = letterInfoHTML();
    info.parentNode.replaceChild(tmp.firstChild, info);
  }

  function selectLetter(i) {
    var L = TT.SCHOOL.LETTERS[i];
    if (!L) return;
    var again = i === selLetter;
    selLetter = i;
    $$("#schoolContent .letter").forEach(function (b) {
      b.classList.toggle("on", parseInt(b.getAttribute("data-i"), 10) === i);
    });
    updateLetterInfo();
    sfx("pop");
    var bubble = $("#bubbleSchool");
    if (TT.state.data.soundMode !== "name") {
      var en = L[0] + ' says "' + L[5] + '"';
      TT.ui.displayBubble(bubble, L[4], en, L[5]);
      TT.ui.say(L[4], en, L[5], "female");
    } else {
      var en2 = "The letter " + L[0] + " is called " + L[1];
      TT.ui.displayBubble(bubble, L[1], en2, L[2]);
      TT.ui.sayName(L[1], "Letter name of " + L[0], L[2]);
    }
    markLetterLearned(L);
    if (!again) TT.state.bumpQuest("learn_letters", 1);
    TT.state.missionEvent("learn_letters", L[0]);
    refreshQuestBadge();
    renderDock();
  }

  /* =====================================================
     MODE 2: SYLLABLE BUILDER
     ===================================================== */
  function currentChallenge() {
    var list = TT.SCHOOL && TT.SCHOOL.BUILDER_CHALLENGES;
    if (!list || !list.length) return null;
    return list[challengeIdx % list.length];
  }

  function updateBuilderChallenge() {
    var ch = currentChallenge();
    var textEl = $("#bbChallengeText");
    if (!textEl || !ch) return;
    textEl.innerHTML =
      '🎯 Build: <b style="color:#ffd23f;font-size:15px">' + esc(ch.char) + "</b> (" + esc(ch.en) + ")";
  }

  function renderBuilder() {
    var host = $("#schoolContent");
    var ch = currentChallenge();
    var html = '<h3 style="margin-bottom:4px;font-size:17px">🧩 글자 만들기 · Syllable Builder</h3>';
    html +=
      '<div style="display:flex;flex-direction:column;gap:4px;margin:0 0 6px;padding:5px 10px;border-radius:14px;background:rgba(255,255,255,.12)">' +
      '<div style="display:flex;align-items:center;justify-content:center;gap:12px">' +
      '<div class="big-char" id="bbChar" style="font-size:36px;min-height:42px;min-width:86px;display:flex;align-items:center;justify-content:center;line-height:1"></div>' +
      '<div style="text-align:left;min-width:0;flex:1">' +
      '<div id="bbRom" style="font:700 14px var(--font-body);color:#ffe9a8;min-height:18px;line-height:1.2"></div>' +
      '<div id="bbNote" style="font:700 12.5px var(--font-body);min-height:16px;line-height:1.2"></div></div></div>';
    if (ch) {
      html +=
        '<div id="bbChallenge" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;padding:3px 8px;border-radius:10px;background:rgba(255,210,63,.16);border:1.5px solid rgba(255,210,63,.55);font:700 12px var(--font-head);color:#fff8d8">' +
        '<span id="bbChallengeText">🎯 Build: <b style="color:#ffd23f;font-size:15px">' + esc(ch.char) + "</b> (" + esc(ch.en) + ")</span>" +
        '<span style="display:inline-flex;gap:5px">' +
        '<button type="button" data-act="ch-hear" style="min-height:24px;padding:1px 8px;border:1.5px solid rgba(255,255,255,.8);border-radius:8px;background:var(--sky,#4db8ff);color:#fff;font:700 11.5px var(--font-head);cursor:pointer">🔊 Hear</button>' +
        '<button type="button" data-act="ch-skip" style="min-height:24px;padding:1px 8px;border:1.5px solid rgba(255,255,255,.8);border-radius:8px;background:rgba(255,255,255,.16);color:#fff;font:700 11.5px var(--font-head);cursor:pointer">🎲 Skip</button>' +
        "</span></div>";
    }
    html += "</div>";
    var rowStyle =
      'style="display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:4px;margin-bottom:5px"';
    var btnStyle = "min-height:36px;font-size:19px;padding:1px";
    html += '<div style="font:700 11.5px var(--font-body);color:#ffe9a8;margin-bottom:3px">Consonants 자음</div><div ' + rowStyle + ">";
    TT.SCHOOL.CONSONANTS.forEach(function (L) {
      html += '<button type="button" class="letter" data-act="cons" data-ch="' + esc(L[0]) + '" style="' + btnStyle + '">' + esc(L[0]) + "</button>";
    });
    html += '</div><div style="font:700 11.5px var(--font-body);color:#ffe9a8;margin-bottom:3px">Vowels 모음</div><div ' + rowStyle + ">";
    TT.SCHOOL.VOWELS.forEach(function (L) {
      html +=
        '<button type="button" class="letter vow" data-act="vow" data-ch="' + esc(L[0]) + '" style="' + btnStyle +
        ';border-color:#ffd23f;background:rgba(255,210,63,.16)">' + esc(L[0]) + "</button>";
    });
    html += "</div>";
    host.innerHTML = html;
    updateBuilderBoard();
  }

  function updateBuilderBoard() {
    $$("#schoolContent [data-act=cons]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-ch") === build.c);
    });
    $$("#schoolContent [data-act=vow]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-ch") === build.v);
    });
    var big = $("#bbChar");
    var rom = $("#bbRom");
    var note = $("#bbNote");
    if (!big) return;
    if (build.c && build.v) {
      var res = TT.SCHOOL.composeSyllable(build.c, build.v);
      if (res) {
        big.textContent = res.char;
        big.style.fontSize = "44px";
        rom.textContent = TT.state.data.romOn ? res.rom : "";
        note.textContent = res.wordMatch
          ? "⭐ Real Korean Word! " + res.wordMatch.ko + " — " + res.wordMatch.en
          : build.c + " + " + build.v + " = " + res.char;
        note.style.color = res.wordMatch ? "#ffd23f" : "#fff";
        return;
      }
    }
    big.textContent = (build.c || "?") + " + " + (build.v || "?");
    big.style.fontSize = "36px";
    rom.textContent = "";
    note.textContent = "Pick a consonant and a vowel!";
    note.style.color = "#fff";
  }

  function pickPart(kind, glyph) {
    var L = null;
    TT.SCHOOL.LETTERS.forEach(function (x) {
      if (x[0] === glyph) L = x;
    });
    if (kind === "c") build.c = glyph;
    else build.v = glyph;
    updateBuilderBoard();
    sfx("pop");

    if (!build.c || !build.v) {
      if (L && TT.audio) TT.audio.speakKO(L[4], "female");
      return;
    }
    var res = TT.SCHOOL.composeSyllable(build.c, build.v);
    if (!res) return;
    var bubble = $("#bubbleSchool");
    var wm = res.wordMatch;
    var ch = currentChallenge();
    var hitChallenge = !!(ch && res.char === ch.char);

    if (wm) {
      TT.ui.displayBubble(bubble, wm.ko, wm.en, wm.rom);
      TT.ui.say(wm.ko, wm.en, wm.rom, "female");
      TT.ui.confetti("sceneSchool");
      TT.ui.hearts("sceneSchool", 20);
      sfx("sparkle");
      if (!hitChallenge) {
        TT.ui.toast("Real Korean Word! " + wm.ko + " — " + wm.en, "coin");
      }
      TT.state.recordWord(wm.ko, wm.en, wm.rom);
      if (res.char !== build.last) {
        TT.state.bumpQuest("build_syllables", 1);
        refreshQuestBadge();
        renderDock();
      }
    } else {
      var en = "Syllable: " + build.c + " + " + build.v;
      TT.ui.displayBubble(bubble, res.char, en, res.rom);
      setDialogue(res.char, en, res.rom);
      if (TT.audio) TT.audio.speakKO(res.char, "female");
    }

    if (hitChallenge) {
      if (!wm) TT.ui.confetti("sceneSchool");
      TT.ui.coinsBurst("sceneSchool");
      TT.state.addCoins(3);
      TT.ui.renderCoins();
      TT.ui.toast("Challenge complete! +3 coins", "coin");
      var list = TT.SCHOOL.BUILDER_CHALLENGES || [];
      if (list.length) {
        challengeIdx = (challengeIdx + 1) % list.length;
        updateBuilderChallenge();
      }
      refreshQuestBadge();
    }

    build.last = res.char;
  }

  /* =====================================================
     MODE 3: LISTEN QUIZ
     ===================================================== */
  function isJamo(item) {
    return /^[ㄱ-ㆎ]$/.test(item.display);
  }

  function newQuestion(autoSpeak) {
    var bank = TT.SCHOOL.QUIZ_BANK;
    var pool = bank.filter(function (q) {
      return q.ko !== quiz.lastKo;
    });
    var target = pool[Math.floor(Math.random() * pool.length)];
    var group = bank.filter(function (q) {
      return isJamo(q) === isJamo(target) && q.display !== target.display;
    });
    var distractors = shuffle(group).slice(0, 3);
    quiz.target = target;
    quiz.choices = shuffle([target].concat(distractors));
    quiz.locked = false;
    quiz.solved = "";
    quiz.lastKo = target.ko;
    renderQuiz();
    if (autoSpeak) {
      TT.state.later(function () {
        if (mode === "quiz" && sceneActive()) hearQuestion();
      }, 350);
    }
  }

  function renderQuiz() {
    var host = $("#schoolContent");
    if (!quiz.target) {
      newQuestion(false);
      return;
    }
    var d = TT.state.data;
    var html =
      '<h3>🎧 듣고 찾기 · Listen &amp; Find</h3>' +
      '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
      '<button type="button" class="tile" data-act="hear" style="min-height:44px;padding:4px 16px;font:700 16px var(--font-head);flex-direction:row;gap:6px;display:inline-flex;background:var(--sky,#4db8ff)">🔊 Hear Question</button>' +
      '<span id="quizStreak" style="font:700 14px var(--font-head);color:#ffe9a8">🔥 Streak: ' + (d.quizStreak || 0) + "</span></div>" +
      '<div class="grid" style="grid-template-columns:repeat(2,1fr)">';
    quiz.choices.forEach(function (q, i) {
      var big = q.display.length > 1;
      html +=
        '<button type="button" class="choice" data-act="choice" data-k="' + i + '" style="min-height:70px;font-size:' + (big ? 24 : 34) + 'px">' + esc(q.display) + "</button>";
    });
    html += "</div>";
    html +=
      '<div id="quizNote" style="margin-top:10px;min-height:22px;font:700 14px var(--font-head);color:#ffe9a8">' +
      (quiz.solved ? esc(quiz.solved) : "Which one did you hear?") + "</div>";
    host.innerHTML = html;
  }

  function hearQuestion() {
    if (!quiz.target) return;
    if (TT.audio) TT.audio.speakKO(quiz.target.ko, "female");
  }

  function answerQuiz(k) {
    if (quiz.locked) return;
    var q = quiz.choices[k];
    var btn = $('#schoolContent [data-act="choice"][data-k="' + k + '"]');
    if (!q || !btn) return;
    var d = TT.state.data;
    var bubble = $("#bubbleSchool");
    if (q === quiz.target) {
      quiz.locked = true;
      btn.classList.add("correct");
      sfx("coin");
      TT.ui.coinsBurst("sceneSchool");
      TT.state.addCoins(3);
      TT.ui.renderCoins();
      TT.state.bumpQuest("quiz_correct", 1);
      d.quizStreak = (d.quizStreak || 0) + 1;
      TT.state.save();
      refreshQuestBadge();
      var t = quiz.target;
      TT.ui.displayBubble(bubble, t.ko, t.en, t.rom);
      TT.ui.say(t.ko, t.en, t.rom, "female");
      TT.ui.toast("Great ears! +3 coins", "coin");
      var note = $("#quizNote");
      quiz.solved = "✅ " + t.display + " — " + t.en;
      if (note) note.textContent = quiz.solved;
      renderDock();
      TT.state.later(function () {
        if (mode === "quiz" && sceneActive()) newQuestion(true);
      }, 1300);
    } else {
      btn.classList.add("wrong");
      btn.disabled = true;
      btn.style.opacity = "0.6";
      sfx("error");
      d.quizStreak = 0;
      TT.state.save();
      TT.ui.displayBubble(bubble, "다시 해 봐요!", "Try again!", "dasi hae bwayo!");
      var wrongNote = $("#quizNote");
      if (wrongNote) wrongNote.textContent = "Not quite — listen again and try another card!";
      var streakEl = $("#quizStreak");
      if (streakEl) streakEl.textContent = "🔥 Streak: 0";
      renderDock();
    }
  }

  /* =====================================================
     MODE 4: FLASHCARDS
     ===================================================== */
  function renderCards() {
    var host = $("#schoolContent");
    var cat = TT.SCHOOL.FLASHCARD_CATEGORIES[catIdx];
    var romOn = !!TT.state.data.romOn;
    var pillStyle =
      "min-height:36px;font:700 13px var(--font-head);flex-direction:row;padding:2px 12px;border-radius:999px";
    var html =
      "<h3>🃏 단어 카드 · Flashcards</h3>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">';
    TT.SCHOOL.FLASHCARD_CATEGORIES.forEach(function (c, i) {
      html +=
        '<button type="button" class="choice' + (i === catIdx ? " on" : "") + '" data-act="cat" data-cat="' + i + '" style="' + pillStyle + '">' +
        esc(c.title) + " · " + esc(c.ko) + "</button>";
    });
    html += '</div><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(112px,1fr))">';
    cat.cards.forEach(function (c, i) {
      html +=
        '<button type="button" class="tile" data-act="card" data-i="' + i + '" style="min-height:112px;padding:8px 6px;gap:2px;background:' +
        esc(c.color) + ';color:#3d2c29;border-color:#fff">' +
        '<span style="font-size:32px;line-height:1.1">' + c.icon + "</span>" +
        '<span style="font:700 17px/1.15 var(--font-head);word-break:keep-all">' + esc(c.ko) + "</span>" +
        (romOn ? '<small style="color:#d94b7f;font-style:italic">' + esc(c.rom) + "</small>" : "") +
        '<small style="color:#5b4a46">' + esc(c.en) + "</small></button>";
    });
    html += "</div>";
    host.innerHTML = html;
  }

  function setCategory(i) {
    catIdx = i;
    sfx("click");
    renderCards();
    renderDock();
  }

  function tapCard(i) {
    var c = TT.SCHOOL.FLASHCARD_CATEGORIES[catIdx].cards[i];
    if (!c) return;
    sfx("pop");
    TT.ui.displayBubble($("#bubbleSchool"), c.ko, c.en, c.rom);
    TT.ui.sayName(c.ko, c.en, c.rom);
  }

  /* =====================================================
     MODE 5: WORD MATCH
     ===================================================== */
  function newMatchBoard() {
    var bank = (TT.SCHOOL && TT.SCHOOL.MATCH_PAIRS) || [];
    var picked = shuffle(bank).slice(0, 4);
    var deck = [];
    picked.forEach(function (p, idx) {
      deck.push({ pairIdx: idx, kind: "pic", pair: p, matched: false });
      deck.push({ pairIdx: idx, kind: "ko", pair: p, matched: false });
    });
    match.cards = shuffle(deck);
    match.selected = -1;
    match.locked = false;
    match.won = false;
    if (mode === "match") {
      renderMatch();
      renderDock();
    }
  }

  function renderMatch() {
    var host = $("#schoolContent");
    if (!host) return;
    if (!match.cards.length) {
      newMatchBoard();
      return;
    }
    var romOn = !!TT.state.data.romOn;
    var matchedPairs = match.cards.filter(function (c) {
      return c.matched;
    }).length / 2;
    var html =
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px">' +
      '<h3 style="margin:0">🎨 짝 맞추기 · Word Match</h3>' +
      '<div style="display:flex;align-items:center;gap:8px">' +
      '<span style="font:700 13px var(--font-head);color:#ffe9a8">Pairs: ' + matchedPairs + ' / 4 · 🔥 ' + (match.streak || 0) + "</span>" +
      '<button type="button" data-act="match-new" style="min-height:32px;padding:3px 11px;border:2px solid rgba(255,255,255,.85);border-radius:10px;background:' +
      (match.won ? "var(--gold,#ffd23f);color:var(--ink,#3d2c29)" : "var(--sky,#4db8ff);color:#fff") +
      ';font:700 13px var(--font-head);cursor:pointer">' +
      (match.won ? "🎉 Play Again" : "🎲 New Board") +
      "</button></div></div>";

    if (match.won) {
      html +=
        '<div style="margin-bottom:8px;padding:6px 10px;border-radius:12px;background:rgba(255,210,63,.22);border:2px solid #ffd23f;font:700 14px var(--font-head);color:#fff8d8;text-align:center">' +
        '🎉 You matched all 4 pairs! +4 coins! Tap <b>Play Again</b> for a new board!</div>';
    }

    html += '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px">';
    match.cards.forEach(function (card, i) {
      var p = card.pair;
      var cls = "choice match-card" + (card.matched ? " correct" : "") + (i === match.selected ? " on" : "");
      html +=
        '<button type="button" class="' + cls + '" data-act="match-card" data-i="' + i + '"' +
        (card.matched ? " disabled" : "") +
        ' style="min-height:92px;padding:8px 6px;gap:4px">';
      if (card.kind === "pic") {
        html +=
          '<span style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:14px;background:' +
          esc(p.color) + ';font-size:28px;line-height:1">' + p.icon + "</span>" +
          '<span style="font:700 14px/1.15 var(--font-body)">' + esc(p.en) + "</span>";
      } else {
        html +=
          '<span style="font:700 22px/1.15 var(--font-head);word-break:keep-all">' + esc(p.ko) + "</span>" +
          (romOn ? '<small style="font:700 12px var(--font-body);opacity:.9">' + esc(p.rom) + "</small>" : "");
      }
      html += "</button>";
    });
    html += "</div>";
    host.innerHTML = html;
  }

  function tapMatchCard(i) {
    if (match.locked || match.won) return;
    var card = match.cards[i];
    if (!card || card.matched) return;
    var p = card.pair;
    var bubble = $("#bubbleSchool");
    TT.ui.displayBubble(bubble, p.ko, p.en, p.rom);
    TT.ui.sayName(p.ko, p.en, p.rom);

    if (match.selected === i) {
      match.selected = -1;
      sfx("click");
      renderMatch();
      return;
    }

    if (match.selected < 0) {
      match.selected = i;
      sfx("pop");
      renderMatch();
      return;
    }

    var prevIdx = match.selected;
    var prev = match.cards[prevIdx];
    if (prev && prev.pairIdx === card.pairIdx && prev.kind !== card.kind) {
      prev.matched = true;
      card.matched = true;
      match.selected = -1;
      match.streak = (match.streak || 0) + 1;
      sfx("sparkle");

      var allDone = match.cards.every(function (c) {
        return c.matched;
      });
      if (allDone) {
        match.won = true;
        TT.state.addCoins(4);
        TT.ui.renderCoins();
        TT.ui.confetti("sceneSchool");
        TT.ui.coinsBurst("sceneSchool");
        TT.state.data.matchGamesWon = (TT.state.data.matchGamesWon || 0) + 1;
        TT.state.bumpQuest("match_won", 1);
        TT.state.save();
        if (TT.state.checkStickers) TT.state.checkStickers();
        refreshQuestBadge();
        TT.ui.toast("All pairs matched! +4 coins 🎉", "coin");
      } else {
        TT.ui.hearts("sceneSchool", 20);
      }
      renderMatch();
      renderDock();
      return;
    }

    /* mismatch: briefly shake both cards, then reset selection */
    match.locked = true;
    match.streak = 0;
    sfx("error");
    var b1 = $('#schoolContent [data-act="match-card"][data-i="' + prevIdx + '"]');
    var b2 = $('#schoolContent [data-act="match-card"][data-i="' + i + '"]');
    if (b1) {
      b1.classList.remove("on");
      b1.classList.add("wrong");
    }
    if (b2) b2.classList.add("wrong");
    TT.ui.displayBubble(bubble, "다시 해 봐요!", "Try again!", "dasi hae bwayo!");
    renderDock();
    TT.state.later(function () {
      match.selected = -1;
      match.locked = false;
      if (mode === "match" && sceneActive()) {
        renderMatch();
        renderDock();
      }
    }, 520);
  }

  /* =====================================================
     ROUTING BETWEEN MODES
     ===================================================== */
  function renderContent() {
    var host = $("#schoolContent");
    if (!host) return;
    var keep = host.scrollTop;
    if (mode === "letters") renderLetters();
    else if (mode === "builder") renderBuilder();
    else if (mode === "quiz") renderQuiz();
    else if (mode === "match") renderMatch();
    else renderCards();
    host.scrollTop = keep;
  }

  function setMode(id) {
    if (id === mode) return;
    mode = id;
    sfx("click");
    renderTabs();
    if (mode === "quiz") {
      renderDock();
      newQuestion(true);
      return;
    }
    $("#schoolContent").scrollTop = 0;
    renderContent();
    renderDock();
  }

  function onContentClick(e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el || !$("#schoolContent").contains(el)) return;
    var act = el.getAttribute("data-act");
    if (act === "letter") {
      selectLetter(parseInt(el.getAttribute("data-i"), 10));
    } else if (act === "example") {
      var L = TT.SCHOOL.LETTERS[selLetter];
      if (L) {
        sfx("pop");
        TT.ui.displayBubble($("#bubbleSchool"), L[6], L[7], L[8]);
        TT.ui.sayName(L[6], L[7], L[8]);
      }
    } else if (act === "cons") {
      pickPart("c", el.getAttribute("data-ch"));
    } else if (act === "vow") {
      pickPart("v", el.getAttribute("data-ch"));
    } else if (act === "ch-hear") {
      var ch = currentChallenge();
      if (ch) {
        sfx("click");
        TT.ui.displayBubble($("#bubbleSchool"), ch.ko, "Build: " + ch.char + " (" + ch.en + ")", ch.rom);
        if (TT.audio) TT.audio.speakKO(ch.ko, "female");
      }
    } else if (act === "ch-skip") {
      var list = (TT.SCHOOL && TT.SCHOOL.BUILDER_CHALLENGES) || [];
      if (list.length) {
        challengeIdx = (challengeIdx + 1) % list.length;
        sfx("click");
        updateBuilderChallenge();
      }
    } else if (act === "hear") {
      sfx("click");
      hearQuestion();
    } else if (act === "choice") {
      answerQuiz(parseInt(el.getAttribute("data-k"), 10));
    } else if (act === "cat") {
      setCategory(parseInt(el.getAttribute("data-cat"), 10) || 0);
    } else if (act === "card") {
      tapCard(parseInt(el.getAttribute("data-i"), 10));
    } else if (act === "match-card") {
      tapMatchCard(parseInt(el.getAttribute("data-i"), 10));
    } else if (act === "match-new") {
      sfx("click");
      newMatchBoard();
    }
  }

  /* =====================================================
     SCENE LIFECYCLE
     ===================================================== */
  function init() {
    if (inited) return;
    inited = true;

    var teacherEl = $("#schoolTeacher");
    var T = TT.WORLD.TEACHER;
    if (teacherEl) {
      var npc = {};
      Object.keys(T).forEach(function (k) {
        npc[k] = T[k];
      });
      npc.height = T.h;
      var svg = TT.art && TT.art.renderNPC ? TT.art.renderNPC(npc) : "";
      teacherEl.innerHTML = svg + '<span class="tag drag-label">김 선생님 · Ms Kim</span>';
      teacherEl.addEventListener("click", function () {
        TT.ui.bubbleSay($("#bubbleTeacher"), T.greetKo, T.greetEn, T.greetRom, T.gender);
        sfx("click");
      });
    }

    var gate = $("#playgroundGate");
    if (gate) {
      gate.addEventListener("click", function () {
        sfx("click");
        TT.router.goPlace("playground");
      });
    }

    var tabs = $("#schoolTabs");
    if (tabs) {
      tabs.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-mode]") : null;
        if (b && tabs.contains(b)) setMode(b.getAttribute("data-mode"));
      });
    }

    var content = $("#schoolContent");
    if (content) content.addEventListener("click", onContentClick);
  }

  function onEnter() {
    init();
    var d = TT.state.data;
    if (d.soundMode !== "name" && d.soundMode !== "sound") d.soundMode = "sound";
    var T = TT.WORLD.TEACHER;

    /* an auto-advance timer may have been cleared on exit: start a fresh question */
    if (quiz.locked) quiz.target = null;
    if (match.locked) {
      match.locked = false;
      match.selected = -1;
    }

    renderTabs();
    renderContent();
    renderDock();

    TT.state.later(function () {
      if (!sceneActive()) return;
      TT.ui.bubbleSay($("#bubbleTeacher"), T.greetKo, T.greetEn, T.greetRom, T.gender, { priority: "queue" });
    }, 1100);
    TT.state.later(function () {
      if (!sceneActive()) return;
      TT.ui.bubbleSay($("#bubbleSchool"), T.girlKo, T.girlEn, T.girlRom, "female", { priority: "queue" });
    }, 3600);
  }

  function onLeave() {
    var a = $("#bubbleTeacher");
    var b = $("#bubbleSchool");
    if (a) a.classList.remove("show");
    if (b) b.classList.remove("show");
  }

  TT.scenes.school = { init: init, onEnter: onEnter, onLeave: onLeave };
})();
