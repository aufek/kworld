(function () {
  var TT = (window.TT = window.TT || {});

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
  function D() {
    return TT.state.data;
  }

  var isOpen = false;
  var lastFocus = null;
  var resetArmed = false;
  var inited = false;

  var ROWS = [
    { key: "voiceOn", icon: "🔊", title: "Korean voice", ko: "한국어 목소리", desc: "Hear every Korean word read aloud." },
    { key: "sfxOn", icon: "🎵", title: "Sound effects", ko: "효과음", desc: "Little clicks, chimes and splashes." },
    { key: "romOn", icon: "Aa", title: "Romanization", ko: "로마자", desc: "Show how to say Korean in English letters." },
    { key: "labelsOn", icon: "🏷️", title: "Name labels", ko: "이름표", desc: "Show Korean name tags on things in the scene." },
    { key: "slowSpeech", icon: "🐢", title: "Slow voice", ko: "천천히", desc: "Say Korean words more slowly." }
  ];

  /* push settings into the page (body class, buttons) */
  function sync() {
    var d = D();
    document.body.classList.toggle("labels-off", !d.labelsOn);
    var sl = $("#slowSpeechToggle");
    if (sl) {
      sl.classList.toggle("on", !!d.slowSpeech);
      sl.setAttribute("aria-pressed", String(!!d.slowSpeech));
      sl.textContent = d.slowSpeech ? "🐢 Slow" : "🐇 Normal";
    }
    var rom = $("#dialogueRom");
    if (rom) {
      rom.hidden = !(d.romOn && d.lastRom);
      rom.textContent = d.romOn ? d.lastRom || "" : "";
    }
    if (isOpen) render();
  }

  function render() {
    var d = D();
    var body = $("#settingsBody");
    if (!body) return;
    var html = '<div class="set-player"><span class="set-face">' + (TT.faceSVG ? TT.faceSVG({ outfit: d.outfit, hair: d.hair, hairColor: d.hairColor, skinTone: d.skinTone, face: d.face, head: d.accessories && d.accessories.head }, 56) : "") + "</span>" +
      '<div class="set-who"><b>' + esc(d.playerName || "Player") + '</b><small>Playing now · 지금 놀고 있어요</small></div>' +
      '<button type="button" class="set-btn" data-set-act="switch">Switch player</button></div>';
    html += '<div class="set-list">';
    ROWS.forEach(function (r) {
      var on = !!d[r.key];
      html +=
        '<button type="button" class="set-row' + (on ? " on" : "") + '" role="switch" aria-checked="' + on + '" data-set-key="' + r.key + '">' +
        '<span class="set-ico">' + r.icon + "</span>" +
        '<span class="set-txt"><b>' + esc(r.title) + " <i>" + esc(r.ko) + "</i></b><small>" + esc(r.desc) + "</small></span>" +
        '<span class="set-switch" aria-hidden="true"><span></span></span>' +
        "</button>";
    });
    html += "</div>";
    var nm = esc(d.playerName || "this player");
    if (!resetArmed) {
      html += '<div class="set-danger"><button type="button" class="reset-btn" data-set-act="reset">Start over…</button></div>';
    } else {
      html += '<div class="set-confirm" role="alertdialog" aria-labelledby="setConfTitle" aria-describedby="setConfDesc">' +
        '<b id="setConfTitle">Are you sure? 정말요?</b>' +
        '<p id="setConfDesc">This erases ' + nm + '\'s whole game: coins, outfits, furniture, pets and quests. It cannot be undone.</p>' +
        '<div class="set-confirm-row">' +
        '<button type="button" class="set-btn" data-set-act="reset-cancel">No, keep playing</button>' +
        '<button type="button" class="set-btn set-btn-danger" data-set-act="reset-yes">Yes, erase it</button>' +
        '</div></div>';
    }
    html += '<p class="set-foot">Tiny Prototype · progress saves automatically on this device.</p>';
    body.innerHTML = html;
  }

  function open() {
    var bd = $("#settingsBackdrop");
    if (!bd) return;
    if (!isOpen) lastFocus = document.activeElement;
    resetArmed = false;
    isOpen = true;
    render();
    bd.classList.add("show");
    bd.setAttribute("aria-hidden", "false");
    var c = $("#settingsCloseBtn");
    if (c) {
      try {
        c.focus({ preventScroll: true });
      } catch (e) {}
    }
    if (TT.audio) TT.audio.playSFX("pop");
  }

  function close() {
    var bd = $("#settingsBackdrop");
    if (!bd || !isOpen) return;
    isOpen = false;
    resetArmed = false;
    bd.classList.remove("show");
    bd.setAttribute("aria-hidden", "true");
    if (lastFocus && lastFocus.focus) {
      try {
        lastFocus.focus({ preventScroll: true });
      } catch (e) {}
    }
    lastFocus = null;
  }

  function init() {
    if (inited) return;
    inited = true;
    var btn = $("#settingsBtn");
    if (btn) btn.addEventListener("click", open);
    var c = $("#settingsCloseBtn");
    if (c) c.addEventListener("click", close);
    var bd = $("#settingsBackdrop");
    if (bd) {
      bd.addEventListener("click", function (e) {
        if (e.target === bd) close();
      });
    }
    var body = $("#settingsBody");
    if (body) {
      body.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("button") : null;
        if (!t) return;
        var d = D();
        var key = t.getAttribute("data-set-key");
        var act = t.getAttribute("data-set-act");
        if (key) {
          d[key] = !d[key];
          if (key === "voiceOn" && !d.voiceOn) TT.audio.stopAll();
          TT.state.save();
          sync();
          if (key === "sfxOn" && d.sfxOn) TT.audio.playSFX("pop");
          if (key === "voiceOn" && d.voiceOn) TT.audio.speakKO(d.lastKo, d.lastGender, { priority: "tap" });
          if (key === "slowSpeech") TT.audio.speakKO(d.lastKo, d.lastGender, { priority: "tap" });
        } else if (act === "switch") {
          TT.state.save();
          location.reload();
        } else if (act === "reset") {
          resetArmed = true;
          render();
          var yes = $("[data-set-act=reset-cancel]", body);
          if (yes) yes.focus({ preventScroll: true });
        } else if (act === "reset-cancel") {
          resetArmed = false;
          render();
        } else if (act === "reset-yes") {
          resetArmed = false;
          TT.state.reset();
        }
      });
    }
  }

  TT.settings = { init: init, open: open, close: close, sync: sync };
})();
