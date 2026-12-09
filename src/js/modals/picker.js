(function () {
  var TT = (window.TT = window.TT || {});
  TT.modals = TT.modals || {};

  /* A small window with a grid of big cards. Used instead of long sideways-scrolling
     button rows: the dock keeps one button, and that button opens this window.
     TT.modals.picker.open({ title, items: [{ html, ko, en, on, note, onPick }], keepOpen, cols }) */

  var backdrop = null;
  var lastFocus = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function build() {
    if (backdrop) return backdrop;
    backdrop = document.createElement("div");
    backdrop.id = "pickerBackdrop";
    backdrop.className = "modal-backdrop picker-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.innerHTML =
      '<div class="modal-card picker-card" role="dialog" aria-modal="true" aria-labelledby="pickerTitle">' +
      '<header class="modal-head"><h2 class="modal-title" id="pickerTitle"></h2>' +
      '<button type="button" class="modal-close close-btn" id="pickerCloseBtn" aria-label="Close">✕</button></header>' +
      '<div class="modal-body picker-body"><div class="picker-grid" id="pickerGrid"></div></div></div>';
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) close();
    });
    backdrop.querySelector("#pickerCloseBtn").addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) close();
    });
    return backdrop;
  }

  function isOpen() {
    return !!(backdrop && backdrop.classList.contains("show"));
  }

  /* sections: [{ title, items }]; with `build` (a function returning sections) the window
     redraws itself after each pick so highlights stay current (use with keepOpen) */
  function render(opts) {
    var grid = backdrop.querySelector("#pickerGrid");
    grid.style.setProperty("--pk-min", (opts.min || 124) + "px");
    grid.innerHTML = "";
    var sections = opts.build ? opts.build() : opts.sections || [{ items: opts.items || [] }];
    sections.forEach(function (sec) {
      if (sec.title) {
        var h = document.createElement("div");
        h.className = "picker-sec";
        h.innerHTML = sec.title;
        grid.appendChild(h);
      }
      (sec.items || []).forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "picker-item" + (it.on ? " on" : "") + (it.disabled ? " disabled" : "");
        if (it.en) b.title = it.en;
        b.innerHTML =
          '<span class="pk-art">' + (it.html || "") + "</span>" +
          '<b class="pk-ko">' + esc(it.ko) + "</b>" +
          (it.en ? '<small class="pk-en">' + esc(it.en) + "</small>" : "") +
          (it.note ? '<span class="pk-note">' + esc(it.note) + "</span>" : "");
        b.addEventListener("click", function () {
          if (!opts.keepOpen) close();
          if (it.onPick) it.onPick(it);
          if (opts.keepOpen && opts.build && isOpen()) render(opts);
        });
        grid.appendChild(b);
      });
    });
  }

  function open(opts) {
    opts = opts || {};
    build();
    if (!isOpen()) lastFocus = document.activeElement;
    backdrop.querySelector("#pickerTitle").innerHTML = opts.title || "";
    render(opts);
    backdrop.classList.add("show");
    backdrop.setAttribute("aria-hidden", "false");
    var first = backdrop.querySelector(".picker-item");
    try {
      (first || backdrop.querySelector("#pickerCloseBtn")).focus({ preventScroll: true });
    } catch (e) {}
    if (TT.audio) TT.audio.playSFX("pop");
  }
  function close() {
    if (!isOpen()) return;
    backdrop.classList.remove("show");
    backdrop.setAttribute("aria-hidden", "true");
    if (lastFocus && lastFocus.focus) {
      try {
        lastFocus.focus({ preventScroll: true });
      } catch (e) {}
    }
    lastFocus = null;
  }

  TT.modals.picker = { open: open, close: close, isOpen: isOpen };
})();
