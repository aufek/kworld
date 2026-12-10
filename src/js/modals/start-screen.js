(function () {
  var TT = (window.TT = window.TT || {});
  TT.modals = TT.modals || {};

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var HAIR_CHOICES = {
    girl: ["long", "pigtails", "bob", "bun", "braids", "ponytail"],
    boy: ["short", "pixie", "curly", "bangs", "bob"]
  };
  var HAIR_COLOR_PICK = ["#6b3f2a", "#2e2a26", "#f2b134", "#b84a27", "#ff7eb6", "#9b72f2", "#4db8ff", "#3ecf8e"];
  var STEPS = [
    { id: "name", ko: "이름", en: "Name" },
    { id: "look", ko: "모습", en: "Look" },
    { id: "face", ko: "얼굴", en: "Face" }
  ];

  var onPick = null;
  var view = "pick"; /* pick | form */
  /* { id|null, name, keys, step, confirm, gender, hair, hairColor, skinTone, face, outfit, confirmDelete } */
  var form = null;
  var armTimer = null;

  /* a face-only crop of the character (used on cards & in the header chip) */
  function faceSVG(look, size) {
    if (!TT.art || !TT.art.renderCharacter) return "";
    var svg = TT.art.renderCharacter({
      outfit: look.outfit,
      hair: look.hair,
      hairColor: look.hairColor,
      skinTone: look.skinTone,
      face: look.face,
      accessories: { head: look.head || null, face: null, back: null },
      expression: "happy",
      pose: "stand",
      width: size,
      height: size
    });
    return svg.replace(/width="\d+" height="\d+" viewBox="0 0 200 260"/, 'width="' + size + '" height="' + size + '" viewBox="34 22 132 132"');
  }
  TT.faceSVG = faceSVG;

  function lookOf(p) {
    var g = TT.state.GENDER_DEFAULTS[p.gender === "boy" ? "boy" : "girl"];
    var l = p.look || {};
    return {
      outfit: l.outfit || g.outfit,
      hair: l.hair || g.hair,
      hairColor: l.hairColor || "#6b3f2a",
      skinTone: l.skinTone || "peach",
      face: TT.DATA.cleanFace(l.face),
      head: l.head || null
    };
  }

  function say(text) {
    if (TT.audio && text) TT.audio.speakKO(text);
  }
  function sfx(name) {
    if (TT.audio) TT.audio.playSFX(name);
  }

  /* ---------- pick who is playing ---------- */
  function renderPick() {
    var root = $("#startScreen");
    var players = TT.state.listPlayers();
    var html =
      '<div class="start-card start-pick">' +
      '<div class="start-logo">🌸</div>' +
      '<h1 id="startTitle">Tiny Prototype</h1>' +
      '<p class="start-sub">Cozy Korean World · 누구예요? <b>Who is playing?</b></p>' +
      '<div class="player-grid">';
    players.forEach(function (p) {
      html +=
        '<div class="player-card-wrap">' +
        '<button type="button" class="player-card" data-pick="' + esc(p.id) + '">' +
        '<span class="pc-face">' + faceSVG(lookOf(p), 92) + "</span>" +
        '<span class="pc-name">' + esc(p.name) + "</span>" +
        '<span class="pc-sub">' + (p.gender === "boy" ? "남자아이" : "여자아이") + "</span>" +
        "</button>" +
        '<button type="button" class="pc-edit" data-edit="' + esc(p.id) + '" aria-label="Edit ' + esc(p.name) + '">✎</button>' +
        "</div>";
    });
    if (players.length < 6) {
      html +=
        '<button type="button" class="player-card player-new" data-new="1">' +
        '<span class="pc-plus">＋</span>' +
        '<span class="pc-name">New player</span>' +
        '<span class="pc-sub">새 친구</span>' +
        "</button>";
    }
    html += "</div></div>";
    root.innerHTML = html;
  }

  /* ---------- create / edit a player ---------- */
  function formLook() {
    return {
      outfit: form.outfit || TT.state.GENDER_DEFAULTS[form.gender].outfit,
      hair: form.hair,
      hairColor: form.hairColor,
      skinTone: form.skinTone,
      face: form.face
    };
  }

  function currentName() {
    return form.keys ? TT.hangul.compose(form.keys) : form.name;
  }
  /* typed names need whole syllables; a name from before is fine as it is */
  function nameReady() {
    var n = currentName();
    if (!n) return false;
    return form.keys ? TT.hangul.isComplete(n) : true;
  }

  function previewHTML() {
    var l = formLook();
    return TT.art.renderCharacter({
      outfit: l.outfit,
      hair: l.hair,
      hairColor: l.hairColor,
      skinTone: l.skinTone,
      face: l.face,
      accessories: { head: null, face: null, back: null },
      expression: "happy",
      pose: "stand",
      width: 150,
      height: 195
    });
  }

  function stepsHTML() {
    var at = STEPS.map(function (s) { return s.id; }).indexOf(form.step);
    return (
      '<div class="start-steps">' +
      STEPS.map(function (s, i) {
        var open = !!form.id || i <= at;
        return (
          '<button type="button" class="start-step' + (s.id === form.step ? " on" : "") + '" data-step="' + s.id + '"' + (open ? "" : " disabled") + ">" +
          "<i>" + (i + 1) + "</i> " + s.ko + " · " + s.en + "</button>"
        );
      }).join("") +
      "</div>"
    );
  }

  function nameBoxHTML() {
    var n = currentName();
    var rom = n ? TT.hangul.romanize(n) : "";
    var letters = n
      ? n.split("").map(function (ch) {
          return '<button type="button" class="name-block" data-block="' + esc(ch) + '">' + esc(ch) + "</button>";
        }).join("")
      : '<span class="name-empty">글자를 눌러요 · Tap the letters below</span>';
    return (
      '<div class="name-box"><div class="name-text" aria-live="polite">' + letters + "</div>" +
      '<div class="name-rom">' + esc(rom) + "</div></div>"
    );
  }

  function keyHTML(k, kind) {
    var rom = TT.hangul.romanize(TT.hangul.soundOf(k)).toLowerCase();
    rom = kind === "con" ? rom.replace(/eu$/, "") || "ng" : rom;
    return '<button type="button" class="kb-key ' + kind + '" data-jamo="' + k + '" aria-label="' + k + '"><b>' + k + "</b><small>" + rom + "</small></button>";
  }

  function nameStepHTML() {
    var ready = nameReady();
    if (form.confirm) {
      return (
        '<div class="name-confirm">' +
        '<p class="name-ask">이 이름이 맞아요?<small>Is this your name? Listen and check.</small></p>' +
        nameBoxHTML() +
        '<button type="button" class="name-hear big" data-hear="1">🔊 들어보기 · Hear it again</button>' +
        '<div class="f-actions">' +
        '<button type="button" class="start-alt" data-nope="1">✎ 다시 · Change it</button>' +
        '<button type="button" class="start-go" data-yes="1">✔ 맞아요 · Yes, that’s me!</button>' +
        "</div></div>"
      );
    }
    return (
      nameBoxHTML() +
      '<div class="name-tools">' +
      '<button type="button" class="name-hear" data-hear="1"' + (ready ? "" : " disabled") + ">🔊 Hear my name · 들어보기</button>" +
      '<button type="button" class="start-alt" data-erase="1"' + (currentName() ? "" : " disabled") + ">⌫ 지우기</button>" +
      '<button type="button" class="start-alt" data-clear="1"' + (currentName() ? "" : " disabled") + ">Start again</button>" +
      "</div>" +
      '<div class="kb"><div class="kb-row consonants">' +
      TT.hangul.CONSONANT_KEYS.map(function (k) { return keyHTML(k, "con"); }).join("") +
      '</div><div class="kb-row vowels">' +
      TT.hangul.VOWEL_KEYS.map(function (k) { return keyHTML(k, "vow"); }).join("") +
      "</div></div>"
    );
  }

  function lookStepHTML() {
    var tones = TT.DATA.SKIN_TONES;
    var html =
      '<div class="form-grid"><div class="form-preview" id="startPreview">' + previewHTML() + '</div><div class="form-fields">' +
      '<div class="f-label">I am a… · 나는</div>' +
      '<div class="f-row gender-row" role="radiogroup" aria-label="Gender">' +
      '<button type="button" class="gender-btn' + (form.gender === "girl" ? " on" : "") + '" role="radio" aria-checked="' + (form.gender === "girl") + '" data-gender="girl"><span>👧</span><b>Girl</b><small>여자아이</small></button>' +
      '<button type="button" class="gender-btn' + (form.gender === "boy" ? " on" : "") + '" role="radio" aria-checked="' + (form.gender === "boy") + '" data-gender="boy"><span>👦</span><b>Boy</b><small>남자아이</small></button>' +
      "</div>" +
      '<div class="f-label">Skin · 피부색</div><div class="f-row">';
    tones.forEach(function (t) {
      html += '<button type="button" class="swatch' + (form.skinTone === t.id ? " on" : "") + '" data-skin="' + t.id + '" aria-label="' + esc(t.name) + '" style="background:' + t.hex + '"></button>';
    });
    html += "</div>";
    if (!form.id) {
      html += '<div class="f-label">Hair · 머리</div><div class="f-row">';
      HAIR_CHOICES[form.gender].forEach(function (k) {
        var h = TT.DATA.HAIR[k];
        html +=
          '<button type="button" class="hair-pick' + (form.hair === k ? " on" : "") + '" data-hair="' + k + '" aria-label="' + esc(h.name) + '">' +
          (TT.art.hairIconSVG ? TT.art.hairIconSVG(k, form.hairColor, 46) : "") + "</button>";
      });
      html += "</div>";
    }
    html += '<div class="f-label">Hair color · 머리색</div><div class="f-row">';
    HAIR_COLOR_PICK.forEach(function (c) {
      html += '<button type="button" class="swatch' + (form.hairColor === c ? " on" : "") + '" data-hcolor="' + c + '" aria-label="Hair color" style="background:' + c + '"></button>';
    });
    return html + "</div></div></div>";
  }

  function faceStepHTML() {
    return '<div class="form-grid"><div class="form-preview" id="startPreview">' + previewHTML() + '</div><div class="form-fields" id="startFace"></div></div>';
  }

  function actionsHTML() {
    if (form.step === "name" && form.confirm) return "";
    var editing = !!form.id;
    var html = '<div class="f-actions">';
    if (editing) {
      html +=
        '<button type="button" class="start-del" data-del="1">' + (form.confirmDelete ? "Really delete? Tap again" : "Delete player") + "</button>" +
        '<button type="button" class="start-go" id="startGo" data-save="1"' + (nameReady() ? "" : " disabled") + ">Save · 저장</button>";
    } else {
      if (form.step !== "name") html += '<button type="button" class="start-alt" data-prev="1">← Back</button>';
      html +=
        '<button type="button" class="start-go" id="startGo" data-next="1"' + (nameReady() ? "" : " disabled") + ">" +
        (form.step === "face" ? "Let’s go! · 시작" : "Next · 다음 →") + "</button>";
    }
    return html + "</div>";
  }

  /* the card is built once; steps only swap what is inside it, so it never
     pops or jumps while she is typing */
  function renderForm() {
    var root = $("#startScreen");
    var body = $("#startBody");
    if (!body) {
      root.innerHTML =
        '<div class="start-card start-form">' +
        (TT.state.listPlayers().length ? '<button type="button" class="start-back" data-back="1">✕ Close</button>' : "") +
        '<h1 id="startTitle"></h1><div id="startBody"></div></div>';
      body = $("#startBody");
    }
    var title = form.id ? "Edit player · 수정" : form.step === "name" ? "이름이 뭐예요? What’s your name?" : form.step === "look" ? "내 모습 · My look" : "내 얼굴 · My face";
    $("#startTitle").textContent = title;
    body.innerHTML =
      stepsHTML() +
      '<div class="start-stage">' +
      (form.step === "name" ? nameStepHTML() : form.step === "look" ? lookStepHTML() : faceStepHTML()) +
      "</div>" +
      actionsHTML();
    if (form.step === "face") {
      TT.facePicker.render($("#startFace"), {
        part: form.facePart,
        look: formLook,
        get: function () {
          return form.face;
        },
        set: function (face) {
          form.face = face;
          refreshPreview();
        },
        onPart: function (p) {
          form.facePart = p;
        },
        say: function (ko) {
          sfx("click");
          say(ko);
        }
      });
    }
  }

  function openForm(id) {
    var base = TT.state.GENDER_DEFAULTS.girl;
    if (id) {
      var p = TT.state.findPlayer(id);
      if (!p) return;
      var l = lookOf(p);
      form = { id: id, name: p.name, gender: p.gender, hair: l.hair, hairColor: l.hairColor, skinTone: l.skinTone, face: l.face, outfit: l.outfit };
    } else {
      form = { id: null, name: "", gender: "girl", hair: base.hair, hairColor: "#6b3f2a", skinTone: "peach", face: TT.DATA.cleanFace(null), outfit: null };
    }
    form.keys = null; /* null until she starts typing a new name */
    form.step = "name";
    form.confirm = false;
    form.confirmDelete = false;
    view = "form";
    var root = $("#startScreen");
    root.innerHTML = "";
    renderForm();
  }

  function refreshPreview() {
    var pv = $("#startPreview");
    if (pv) pv.innerHTML = previewHTML();
  }

  function typeLetter(k) {
    var keys = (form.keys || []).concat(k);
    var text = TT.hangul.compose(keys);
    if (text.length > TT.hangul.MAX_SYLLABLES) {
      sfx("error");
      return;
    }
    form.keys = keys;
    sfx("click");
    var last = text.slice(-1);
    say(TT.hangul.isComplete(last) ? last : TT.hangul.soundOf(k));
    renderForm();
  }

  function erase() {
    if (form.keys && form.keys.length) form.keys = form.keys.slice(0, -1);
    else {
      form.keys = [];
      form.name = "";
    }
    sfx("pop");
    renderForm();
  }

  function finish(id) {
    var root = $("#startScreen");
    root.classList.remove("show");
    document.body.classList.remove("start-open");
    setTimeout(function () {
      root.innerHTML = "";
    }, 300);
    if (onPick) {
      var cb = onPick;
      onPick = null;
      cb(id);
    }
  }

  function askName() {
    form.confirm = true;
    form.step = "name";
    renderForm();
    say(currentName());
  }

  function saveForm() {
    var name = currentName();
    if (!nameReady()) return;
    if (form.id) {
      TT.state.updatePlayer(form.id, { name: name, gender: form.gender, skinTone: form.skinTone, hairColor: form.hairColor, face: form.face });
      view = "pick";
      renderPick();
    } else {
      var p = TT.state.createPlayer({ name: name, gender: form.gender, hair: form.hair, hairColor: form.hairColor, skinTone: form.skinTone, face: form.face });
      sfx("sparkle");
      finish(p.id);
    }
  }

  function goStep(step) {
    form.step = step;
    form.confirm = false;
    renderForm();
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (!t || t.disabled) return;
    var has = function (a) {
      return t.hasAttribute(a);
    };
    if (has("data-jamo")) {
      typeLetter(t.getAttribute("data-jamo"));
      return;
    }
    if (has("data-block")) {
      say(t.getAttribute("data-block"));
      return;
    }
    if (has("data-hear")) {
      say(currentName());
      return;
    }
    sfx("click");
    if (has("data-pick")) {
      finish(t.getAttribute("data-pick"));
    } else if (has("data-new")) {
      openForm(null);
    } else if (has("data-edit")) {
      openForm(t.getAttribute("data-edit"));
    } else if (has("data-back")) {
      view = "pick";
      if (!TT.state.listPlayers().length) return;
      renderPick();
    } else if (has("data-erase")) {
      erase();
    } else if (has("data-clear")) {
      form.keys = [];
      form.name = "";
      renderForm();
    } else if (has("data-step")) {
      goStep(t.getAttribute("data-step"));
    } else if (has("data-prev")) {
      goStep(form.step === "face" ? "look" : "name");
    } else if (has("data-next")) {
      if (form.step === "name") askName();
      else if (form.step === "look") goStep("face");
      else saveForm();
    } else if (has("data-yes")) {
      form.confirm = false;
      if (form.id) saveForm();
      else goStep("look");
    } else if (has("data-nope")) {
      goStep("name");
    } else if (has("data-save")) {
      /* a changed name gets listened to once before it is saved */
      if (form.keys && currentName() !== form.name) askName();
      else saveForm();
    } else if (has("data-gender")) {
      var g = t.getAttribute("data-gender");
      if (g !== form.gender) {
        form.gender = g;
        if (!form.id) {
          form.hair = TT.state.GENDER_DEFAULTS[g].hair;
          form.outfit = null;
        }
        renderForm();
      }
    } else if (has("data-skin")) {
      form.skinTone = t.getAttribute("data-skin");
      renderForm();
    } else if (has("data-hair")) {
      form.hair = t.getAttribute("data-hair");
      renderForm();
    } else if (has("data-hcolor")) {
      form.hairColor = t.getAttribute("data-hcolor");
      renderForm();
    } else if (has("data-del")) {
      if (!form.confirmDelete) {
        form.confirmDelete = true;
        renderForm();
        clearTimeout(armTimer);
        armTimer = setTimeout(function () {
          if (form && view === "form") {
            form.confirmDelete = false;
            renderForm();
          }
        }, 4000);
      } else {
        TT.state.deletePlayer(form.id);
        view = "pick";
        if (TT.state.listPlayers().length) renderPick();
        else openForm(null);
      }
    }
  }

  function show(cb) {
    onPick = cb;
    var root = $("#startScreen");
    if (!root) {
      cb(TT.state.listPlayers()[0].id);
      return;
    }
    if (!root.__wired) {
      root.__wired = true;
      root.addEventListener("click", onClick);
      document.addEventListener("keydown", function (e) {
        if (view !== "form" || !form || form.step !== "name" || !root.classList.contains("show")) return;
        if (e.key === "Backspace" && !form.confirm) {
          e.preventDefault();
          erase();
        }
      });
    }
    document.body.classList.add("start-open");
    root.classList.add("show");
    if (TT.state.listPlayers().length) {
      view = "pick";
      renderPick();
    } else {
      openForm(null);
    }
  }

  TT.modals.start = { show: show };
})();
