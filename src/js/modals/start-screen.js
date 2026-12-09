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

  var onPick = null;
  var view = "pick"; /* pick | form */
  var form = null; /* { id|null, name, gender, hair, hairColor, skinTone, confirmDelete } */
  var armTimer = null;

  /* a face-only crop of the character (used on cards & in the header chip) */
  function faceSVG(look, size) {
    if (!TT.art || !TT.art.renderCharacter) return "";
    var svg = TT.art.renderCharacter({
      outfit: look.outfit,
      hair: look.hair,
      hairColor: look.hairColor,
      skinTone: look.skinTone,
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
      head: l.head || null
    };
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
      skinTone: form.skinTone
    };
  }

  function previewHTML() {
    var l = formLook();
    return TT.art.renderCharacter({
      outfit: l.outfit,
      hair: l.hair,
      hairColor: l.hairColor,
      skinTone: l.skinTone,
      accessories: { head: null, face: null, back: null },
      expression: "happy",
      pose: "stand",
      width: 150,
      height: 195
    });
  }

  function renderForm(keepFocus) {
    var root = $("#startScreen");
    var editing = !!form.id;
    var tones = TT.DATA.SKIN_TONES;
    var hairs = HAIR_CHOICES[form.gender];
    var html =
      '<div class="start-card start-form">' +
      (TT.state.listPlayers().length ? '<button type="button" class="start-back" data-back="1">← Back</button>' : "") +
      '<h1 id="startTitle">' + (editing ? "Edit player · 수정" : "New player · 새 친구") + "</h1>" +
      '<div class="form-grid">' +
      '<div class="form-preview" id="startPreview">' + previewHTML() + "</div>" +
      '<div class="form-fields">' +
      '<label class="f-label" for="startName">Name · 이름</label>' +
      '<input id="startName" class="f-input" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Type your name" value="' + esc(form.name) + '">' +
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
    if (!editing) {
      html += '<div class="f-label">Hair · 머리</div><div class="f-row">';
      hairs.forEach(function (k) {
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
    html +=
      "</div>" +
      '<div class="f-actions">' +
      '<button type="button" class="start-go" id="startGo" data-go="1"' + (form.name.trim() ? "" : " disabled") + ">" +
      (editing ? "Save · 저장" : "Let's go! · 시작") + "</button>" +
      (editing ? '<button type="button" class="start-del" data-del="1">' + (form.confirmDelete ? "Really delete? Tap again" : "Delete player") + "</button>" : "") +
      "</div>" +
      "</div></div></div>";
    root.innerHTML = html;
    if (keepFocus) {
      var inp = $("#startName");
      if (inp) {
        inp.focus();
        try {
          inp.setSelectionRange(inp.value.length, inp.value.length);
        } catch (e) {}
      }
    }
  }

  function openForm(id) {
    var base = TT.state.GENDER_DEFAULTS.girl;
    if (id) {
      var p = TT.state.findPlayer(id);
      if (!p) return;
      var l = lookOf(p);
      form = { id: id, name: p.name, gender: p.gender, hair: l.hair, hairColor: l.hairColor, skinTone: l.skinTone, outfit: l.outfit, confirmDelete: false };
    } else {
      form = { id: null, name: "", gender: "girl", hair: base.hair, hairColor: "#6b3f2a", skinTone: "peach", outfit: null, confirmDelete: false };
    }
    view = "form";
    renderForm(true);
  }

  function refreshPreview() {
    var pv = $("#startPreview");
    if (pv) pv.innerHTML = previewHTML();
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

  function saveForm() {
    var name = form.name.trim();
    if (!name) return;
    if (form.id) {
      TT.state.updatePlayer(form.id, { name: name, gender: form.gender, skinTone: form.skinTone, hairColor: form.hairColor });
      view = "pick";
      renderPick();
    } else {
      var look = { gender: form.gender, hair: form.hair, hairColor: form.hairColor, skinTone: form.skinTone };
      var p = TT.state.createPlayer(Object.assign({ name: name }, look));
      if (TT.audio) TT.audio.playSFX("sparkle");
      finish(p.id);
    }
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (!t) return;
    if (TT.audio) TT.audio.playSFX("click");
    if (t.hasAttribute("data-pick")) {
      finish(t.getAttribute("data-pick"));
    } else if (t.hasAttribute("data-new")) {
      openForm(null);
    } else if (t.hasAttribute("data-edit")) {
      openForm(t.getAttribute("data-edit"));
    } else if (t.hasAttribute("data-back")) {
      view = "pick";
      if (!TT.state.listPlayers().length) return;
      renderPick();
    } else if (t.hasAttribute("data-gender")) {
      var g = t.getAttribute("data-gender");
      if (g !== form.gender) {
        form.gender = g;
        if (!form.id) {
          form.hair = TT.state.GENDER_DEFAULTS[g].hair;
          form.outfit = null;
        }
        renderForm(false);
      }
    } else if (t.hasAttribute("data-skin")) {
      form.skinTone = t.getAttribute("data-skin");
      Array.prototype.forEach.call(document.querySelectorAll("[data-skin]"), function (b) {
        b.classList.toggle("on", b === t);
      });
      refreshPreview();
    } else if (t.hasAttribute("data-hair")) {
      form.hair = t.getAttribute("data-hair");
      Array.prototype.forEach.call(document.querySelectorAll("[data-hair]"), function (b) {
        b.classList.toggle("on", b === t);
      });
      refreshPreview();
    } else if (t.hasAttribute("data-hcolor")) {
      form.hairColor = t.getAttribute("data-hcolor");
      renderForm(false);
    } else if (t.hasAttribute("data-go")) {
      saveForm();
    } else if (t.hasAttribute("data-del")) {
      if (!form.confirmDelete) {
        form.confirmDelete = true;
        renderForm(false);
        clearTimeout(armTimer);
        armTimer = setTimeout(function () {
          if (form && view === "form") {
            form.confirmDelete = false;
            renderForm(false);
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
      root.addEventListener("input", function (e) {
        if (e.target && e.target.id === "startName" && form) {
          form.name = e.target.value;
          var go = $("#startGo");
          if (go) go.disabled = !form.name.trim();
        }
      });
      root.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && e.target && e.target.id === "startName") {
          e.preventDefault();
          saveForm();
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
