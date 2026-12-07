(function () {
  var TT = (window.TT = window.TT || {});
  TT.modals = TT.modals || {};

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
  function sfx(name) {
    if (TT.audio) TT.audio.playSFX(name);
  }

  var TITLES = {
    book: "📖 단어장 · Word Book",
    quests: "⭐ 퀘스트 · Quests",
    stickers: "🎀 스티커 북 · Sticker Book"
  };

  var tab = "book";
  var filter = "all";
  var query = "";
  var claimMsg = "";
  var isOpen = false;
  var lastFocus = null;
  var inited = false;

  var hangulSet = null;
  function getHangulSet() {
    if (hangulSet) return hangulSet;
    hangulSet = {};
    if (TT.SCHOOL) {
      TT.SCHOOL.LETTERS.forEach(function (L) {
        hangulSet[L[0]] = true;
        hangulSet[L[1]] = true;
        hangulSet[L[4]] = true;
        hangulSet[L[6]] = true;
      });
      Object.keys(TT.SCHOOL.SYLLABLE_WORDS).forEach(function (k) {
        hangulSet[k] = true;
      });
    }
    return hangulSet;
  }

  function progressOf(key) {
    return (TT.state.data.questProgress && TT.state.data.questProgress[key]) || 0;
  }

  function claimableCount() {
    return TT.QUESTS.QUESTS.filter(function (q) {
      return !TT.state.data.questClaimed[q.id] && progressOf(q.progressKey) >= q.target;
    }).length;
  }

  /* =====================================================
     TABS
     ===================================================== */
  function renderTabs() {
    var host = $("#modalTabs");
    if (!host) return;
    var n = claimableCount();
    host.innerHTML =
      '<button type="button" role="tab" data-tab="book" class="' + (tab === "book" ? "on active" : "") + '" aria-selected="' + (tab === "book") + '">📖 Words</button>' +
      '<button type="button" role="tab" data-tab="quests" class="' + (tab === "quests" ? "on active" : "") + '" aria-selected="' + (tab === "quests") + '">⭐ Quests' +
      (n ? ' <span class="badge-dot">' + n + "</span>" : "") + "</button>" +
      '<button type="button" role="tab" data-tab="stickers" class="' + (tab === "stickers" ? "on active" : "") + '" aria-selected="' + (tab === "stickers") + '">🎀 Stickers</button>';
  }

  /* =====================================================
     WORD BOOK
     ===================================================== */
  function matchesFilter(w) {
    if (filter === "learned") return (w.count || 0) >= 3;
    if (filter === "hangul") return !!getHangulSet()[w.ko];
    return true;
  }

  function matchesQuery(w) {
    var q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      String(w.ko || "").toLowerCase().indexOf(q) >= 0 ||
      String(w.en || "").toLowerCase().indexOf(q) >= 0 ||
      String(w.rom || "").toLowerCase().indexOf(q) >= 0
    );
  }

  function renderWordGrid() {
    var grid = $("#wordGrid");
    if (!grid) return;
    var dw = TT.state.data.discoveredWords || {};
    var all = Object.keys(dw)
      .map(function (k) {
        return dw[k];
      })
      .reverse();
    var list = all.filter(function (w) {
      return matchesFilter(w) && matchesQuery(w);
    });
    var count = $("#wordCount");
    if (count) count.textContent = list.length + " / " + all.length + " words";

    if (!list.length) {
      grid.innerHTML =
        '<div class="modal-empty" style="grid-column:1/-1">' +
        (all.length
          ? "No words match — try another search or filter."
          : "No words yet! Tap things around town to hear Korean and collect words. 🌸") +
        "</div>";
      return;
    }
    var romOn = !!TT.state.data.romOn;
    grid.innerHTML = list
      .map(function (w) {
        return (
          '<button type="button" class="word-card' + ((w.count || 0) <= 1 ? " new" : "") + '" data-ko="' + esc(w.ko) + '" style="text-align:left">' +
          '<span class="ko">' + esc(w.ko) + "</span>" +
          (romOn && w.rom ? '<span class="rom">' + esc(w.rom) + "</span>" : "") +
          '<span class="en">' + esc(w.en) + "</span>" +
          '<span class="count" title="Times tapped">×' + (w.count || 1) + "</span></button>"
        );
      })
      .join("");
  }

  function renderBook() {
    var body = $("#modalBody");
    var L = TT.SCHOOL ? TT.SCHOOL.LETTERS : [];
    var learned = L.filter(function (x) {
      return progressOf("letter_" + x[0]) > 0;
    }).length;
    var pct = L.length ? Math.round((learned / L.length) * 100) : 0;

    var strip = L.map(function (x) {
      var has = progressOf("letter_" + x[0]) > 0;
      return (
        '<button type="button" data-letter="' + esc(x[1]) + '" title="' + esc(x[1] + " · " + x[2]) + '" style="min-width:34px;min-height:34px;padding:0 6px;border:2px solid ' +
        (has ? "var(--ink)" : "var(--line)") + ";border-radius:10px;background:" + (has ? (x[3] ? "var(--gold)" : "var(--mint)") : "#f3ece6") +
        ";color:" + (has ? (x[3] ? "var(--ink)" : "#fff") : "var(--ink-soft)") + ';font:700 16px var(--font-head)">' +
        esc(x[0]) + "</button>"
      );
    }).join("");

    body.innerHTML =
      '<div class="modal-summary" style="padding:0"><span>🔤 Hangul learned: <b>' + learned + " / " + L.length + "</b></span>" +
      '<div class="progress" data-label="' + pct + '%"><span style="--pct:' + pct + '%"></span></div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:5px">' + strip + "</div>" +
      '<div class="btn-row"><input type="text" class="search" id="wordSearch" placeholder="Search Korean, English or romanization…" aria-label="Search words" value="' + esc(query) + '" autocomplete="off">' +
      '<span id="wordCount" style="font:700 13px var(--font-body);color:var(--ink-soft)"></span></div>' +
      '<div class="filter-pills" style="padding:0">' +
      pill("all", "All") + pill("learned", "Learned") + pill("hangul", "Hangul") + "</div>" +
      '<div class="word-grid" id="wordGrid" style="display:grid;gap:10px"></div>';
    renderWordGrid();
  }

  function pill(id, label) {
    return '<button type="button" data-filter="' + id + '" class="' + (filter === id ? "on" : "") + '">' + label + "</button>";
  }

  /* =====================================================
     QUESTS
     ===================================================== */
  function renderQuests() {
    var body = $("#modalBody");
    var quests = TT.QUESTS.QUESTS;
    var d = TT.state.data;
    var claimed = quests.filter(function (q) {
      return d.questClaimed[q.id];
    }).length;
    var ready = claimableCount();

    function rank(q) {
      if (d.questClaimed[q.id]) return 2;
      return progressOf(q.progressKey) >= q.target ? 0 : 1;
    }
    var sorted = quests
      .map(function (q, i) {
        return { q: q, i: i };
      })
      .sort(function (a, b) {
        return rank(a.q) - rank(b.q) || a.i - b.i;
      });

    var html =
      '<div class="modal-summary" style="padding:0"><span>⭐ ' + claimed + " / " + quests.length + " claimed" +
      (ready ? " · <b>" + ready + " ready!</b>" : "") + "</span>" +
      '<div class="progress gold" data-label="' + Math.round((claimed / quests.length) * 100) + '%"><span style="--pct:' +
      Math.round((claimed / quests.length) * 100) + '%"></span></div></div>';
    if (claimMsg) {
      html += '<div class="modal-summary" style="padding:6px 12px;border-radius:14px;background:var(--gold-soft);color:var(--ink)">' + esc(claimMsg) + "</div>";
    }

    sorted.forEach(function (item) {
      var q = item.q;
      var prog = Math.min(progressOf(q.progressKey), q.target);
      var pct = Math.round((prog / q.target) * 100);
      var isClaimed = !!d.questClaimed[q.id];
      var isReady = !isClaimed && prog >= q.target;
      var right;
      if (isClaimed) {
        right = '<button type="button" class="claim-btn off" disabled>✓ Claimed</button>';
      } else if (isReady) {
        right = '<button type="button" class="claim-btn" data-claim="' + esc(q.id) + '">Claim +' + q.rewardCoins + " coins</button>";
      } else {
        right = '<span class="reward" style="font:700 14px var(--font-head);padding:4px 10px;border-radius:999px;background:var(--gold-soft);border:2px solid #e6a800;white-space:nowrap">+' + q.rewardCoins + " coins</span>";
      }
      html +=
        '<div class="quest-card' + (isReady ? " done" : "") + (isClaimed ? " claimed" : "") + '">' +
        '<div class="q-icon">' + q.icon + "</div>" +
        '<h4>' + esc(q.title) + ' <small style="font:700 12px var(--font-body);color:var(--ink-soft)">· ' + esc(q.ko) + "</small></h4>" +
        "<p>" + esc(q.desc) + "</p>" +
        '<div class="progress' + (isReady || isClaimed ? "" : " pink") + '" data-label="' + prog + " / " + q.target + '"><span style="--pct:' + pct + '%"></span></div>' +
        right + "</div>";
    });
    body.innerHTML = html;
  }

  /* =====================================================
     STICKER BOOK
     ===================================================== */
  function renderStickers() {
    var body = $("#modalBody");
    if (!body) return;
    if (TT.state && TT.state.checkStickers) TT.state.checkStickers();
    var stickers = (TT.QUESTS && TT.QUESTS.STICKERS) || [];
    var unlockedMap = TT.state.data.unlockedStickers || {};
    var unlockedCount = stickers.filter(function (s) {
      return !!unlockedMap[s.id];
    }).length;
    var pct = stickers.length ? Math.round((unlockedCount / stickers.length) * 100) : 0;

    var html =
      '<div class="modal-summary" style="padding:0"><span>🎀 <b>' + unlockedCount + " / " + stickers.length + '</b> stickers collected</span>' +
      '<div class="progress pink" data-label="' + pct + '%"><i style="--pct:' + pct + '%"></i></div></div>' +
      '<div id="stickerTip" class="modal-summary" style="display:none;padding:6px 12px;border-radius:14px;background:var(--gold-soft);color:var(--ink)"></div>' +
      '<div class="sticker-grid">';

    stickers.forEach(function (s) {
      var isUnlocked = !!unlockedMap[s.id];
      var art = TT.art && TT.art.stickerSVG ? TT.art.stickerSVG(s.id, 64) : "";
      html +=
        '<button type="button" class="sticker-card ' + (isUnlocked ? "unlocked" : "locked") + '" data-sticker="' + esc(s.id) + '" title="' +
        esc(isUnlocked ? s.en + " · " + s.ko : s.desc) + '">' +
        art +
        '<span class="sticker-ko">' + esc(isUnlocked ? s.ko : "???") + "</span>" +
        '<span class="sticker-en">' + esc(isUnlocked ? s.en : s.desc) + "</span>" +
        "</button>";
    });

    html += "</div>";
    body.innerHTML = html;
  }

  /* =====================================================
     MODAL SHELL
     ===================================================== */
  function render() {
    var title = $("#modalTitle");
    if (title) title.textContent = TITLES[tab] || TITLES.book;
    renderTabs();
    if (tab === "quests") renderQuests();
    else if (tab === "stickers") renderStickers();
    else renderBook();
    var body = $("#modalBody");
    if (body) body.scrollTop = 0;
    if (TT.ui) {
      TT.ui.updateQuestBadge();
      TT.ui.updateWordBadge();
    }
  }

  function openModal(which) {
    var bd = $("#modalBackdrop");
    if (!bd) return;
    init();
    tab = which === "quests" ? "quests" : which === "stickers" ? "stickers" : "book";
    claimMsg = "";
    if (!isOpen) lastFocus = document.activeElement;
    render();
    bd.classList.add("show");
    bd.setAttribute("aria-hidden", "false");
    isOpen = true;
    var closeBtn = $("#modalCloseBtn");
    if (closeBtn) {
      try {
        closeBtn.focus({ preventScroll: true });
      } catch (e) {}
    }
    sfx("pop");
  }

  function close() {
    var bd = $("#modalBackdrop");
    if (!bd) return;
    bd.classList.remove("show");
    bd.setAttribute("aria-hidden", "true");
    var was = isOpen;
    isOpen = false;
    if (was) {
      if (TT.ui) {
        TT.ui.updateQuestBadge();
        TT.ui.updateWordBadge();
      }
      if (lastFocus && lastFocus.focus) {
        try {
          lastFocus.focus({ preventScroll: true });
        } catch (e) {}
      }
      lastFocus = null;
    }
  }

  function claim(id) {
    var q = TT.QUESTS.QUESTS.filter(function (x) {
      return x.id === id;
    })[0];
    if (!q) return;
    var got = TT.state.claimQuest(id);
    if (!got) return;
    sfx("fanfare");
    TT.ui.renderCoins();
    TT.ui.updateQuestBadge();
    TT.ui.toast("Quest complete! +" + q.rewardCoins + " coins!", "coin");
    claimMsg = "🎉 " + q.title + " complete! +" + got + " coins";
    var keep = $("#modalBody") ? $("#modalBody").scrollTop : 0;
    renderTabs();
    renderQuests();
    if ($("#modalBody")) $("#modalBody").scrollTop = keep;
  }

  function init() {
    if (inited) return;
    inited = true;

    var bd = $("#modalBackdrop");
    var closeBtn = $("#modalCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (bd) {
      bd.addEventListener("click", function (e) {
        if (e.target === bd) close();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (isOpen && (e.key === "Escape" || e.key === "Esc")) close();
    });

    var tabs = $("#modalTabs");
    if (tabs) {
      tabs.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-tab]") : null;
        if (!b || !tabs.contains(b)) return;
        var next = b.getAttribute("data-tab");
        if (next === tab) return;
        tab = next;
        claimMsg = "";
        sfx("click");
        render();
      });
    }

    var body = $("#modalBody");
    if (body) {
      body.addEventListener("click", function (e) {
        var t = e.target;
        if (!t.closest) return;
        var claimBtn = t.closest("[data-claim]");
        if (claimBtn && body.contains(claimBtn)) {
          claim(claimBtn.getAttribute("data-claim"));
          return;
        }
        var pillBtn = t.closest("[data-filter]");
        if (pillBtn && body.contains(pillBtn)) {
          filter = pillBtn.getAttribute("data-filter");
          $$("[data-filter]", body).forEach(function (b) {
            b.classList.toggle("on", b === pillBtn);
          });
          sfx("click");
          renderWordGrid();
          return;
        }
        var letterBtn = t.closest("[data-letter]");
        if (letterBtn && body.contains(letterBtn)) {
          sfx("pop");
          if (TT.audio) TT.audio.speakKO(letterBtn.getAttribute("data-letter"), "female");
          return;
        }
        var stickerBtn = t.closest("[data-sticker]");
        if (stickerBtn && body.contains(stickerBtn)) {
          var sid = stickerBtn.getAttribute("data-sticker");
          var slist = (TT.QUESTS && TT.QUESTS.STICKERS) || [];
          var st = slist.filter(function (x) {
            return x.id === sid;
          })[0];
          if (st) {
            var has = !!(TT.state.data.unlockedStickers && TT.state.data.unlockedStickers[st.id]);
            var tip = $("#stickerTip");
            if (has) {
              sfx("sparkle");
              TT.ui.sayName(st.ko, st.en, st.rom);
              TT.ui.bounce(stickerBtn, "bounce");
              if (tip) {
                tip.style.display = "flex";
                tip.textContent = "✨ " + st.ko + " · " + st.en + (st.desc ? " — " + st.desc : "");
              }
            } else {
              sfx("click");
              if (TT.audio) TT.audio.speakKO(st.ko, "female");
              TT.ui.toast("How to unlock: " + st.desc, "good");
              TT.ui.bounce(stickerBtn, "wiggle");
              if (tip) {
                tip.style.display = "flex";
                tip.textContent = "🔒 How to unlock: " + st.desc;
              }
            }
          }
          return;
        }
        var card = t.closest(".word-card");
        if (card && body.contains(card)) {
          var w = (TT.state.data.discoveredWords || {})[card.getAttribute("data-ko")];
          if (w) {
            sfx("pop");
            TT.audio.speakKO(w.ko, "female");
            TT.ui.bounce(card, "bounce");
          }
        }
      });
      body.addEventListener("input", function (e) {
        if (e.target && e.target.id === "wordSearch") {
          query = e.target.value || "";
          renderWordGrid();
        }
      });
    }
  }

  TT.modals.book = {
    init: init,
    open: function () {
      openModal("book");
    },
    close: close
  };
  TT.modals.quests = {
    init: init,
    open: function () {
      openModal("quests");
    },
    close: close
  };
  TT.modals.stickers = {
    init: init,
    open: function () {
      openModal("stickers");
    },
    close: close
  };
})();
