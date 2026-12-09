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

  var SHOW = 3;
  var openId = null;
  var inited = false;

  function progressOf(q) {
    var p = (TT.state.data.questProgress || {})[q.progressKey] || 0;
    return Math.min(p, q.target);
  }
  function isReady(q) {
    return !TT.state.data.questClaimed[q.id] && progressOf(q) >= q.target;
  }

  /* the 3 missions on offer: finished ones first, then a mix of different goals */
  function active() {
    var all = TT.QUESTS.QUESTS.filter(function (q) {
      return !TT.state.data.questClaimed[q.id];
    });
    var picked = [];
    all.forEach(function (q) {
      if (picked.length < SHOW && isReady(q)) picked.push(q);
    });
    var keys = {};
    picked.forEach(function (q) {
      keys[q.progressKey] = true;
    });
    all.forEach(function (q) {
      if (picked.length < SHOW && picked.indexOf(q) < 0 && !keys[q.progressKey]) {
        picked.push(q);
        keys[q.progressKey] = true;
      }
    });
    all.forEach(function (q) {
      if (picked.length < SHOW && picked.indexOf(q) < 0) picked.push(q);
    });
    return picked;
  }

  function render() {
    var host = $("#missionStrip");
    if (!host) return;
    var list = active();
    host.hidden = !list.length;
    host.innerHTML = list
      .map(function (q) {
        var pct = Math.round((progressOf(q) / q.target) * 100);
        return (
          '<button type="button" class="mission-dot' + (isReady(q) ? " ready" : "") + (openId === q.id ? " open" : "") + '" data-mission="' + esc(q.id) + '" style="--p:' + pct + '" aria-label="Mission: ' + esc(q.title) + '"><span>' + q.icon + "</span></button>"
        );
      })
      .join("");
    if (openId) {
      var still = list.filter(function (q) {
        return q.id === openId;
      })[0];
      if (!still) closeTip();
      else placeTip(still);
    }
  }

  function placeTip(q) {
    var tip = $("#missionTip");
    var dot = $('#missionStrip [data-mission="' + q.id + '"]');
    if (!tip || !dot) return;
    var d = TT.state.data;
    var prog = progressOf(q);
    var pct = Math.round((prog / q.target) * 100);
    var ready = isReady(q);
    tip.innerHTML =
      '<div class="mtip-head"><div class="mtip-icon">' + q.icon + '</div><div><div class="mtip-title">' + esc(q.title) + '</div><div class="mtip-ko">' + esc(q.ko) + "</div></div></div>" +
      '<p class="mtip-desc">' + esc(q.desc) + "</p>" +
      '<div class="mtip-bar" style="--p:' + pct + '"><i></i></div>' +
      '<div class="mtip-foot"><span>' + prog + " / " + q.target + " · +" + (q.rewardCoins || 5) + " coins</span>" +
      (ready ? '<button type="button" class="mtip-claim" data-claim="' + esc(q.id) + '">Claim! 🎉</button>' : '<button type="button" class="mtip-more" data-more="1">All missions</button>') +
      "</div>";
    tip.hidden = false;
    var r = dot.getBoundingClientRect();
    var w = Math.min(300, window.innerWidth - 20);
    var left = Math.max(10, Math.min(window.innerWidth - w - 10, r.left + r.width / 2 - w / 2));
    tip.style.left = left + "px";
    tip.style.top = r.bottom + 12 + "px";
    tip.style.setProperty("--tip-x", r.left + r.width / 2 - left + "px");
  }

  function closeTip() {
    openId = null;
    var tip = $("#missionTip");
    if (tip) tip.hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll("#missionStrip .open"), function (b) {
      b.classList.remove("open");
    });
  }

  function openTip(id) {
    var q = TT.QUESTS.QUESTS.filter(function (x) {
      return x.id === id;
    })[0];
    if (!q) return;
    if (openId === id) {
      closeTip();
      return;
    }
    openId = id;
    render();
    /* it "says" the mission out loud in Korean and shows it in the dialogue strip */
    TT.ui.say(q.ko, q.desc, "", "female", { priority: "tap" });
  }

  function claim(id) {
    var q = TT.QUESTS.QUESTS.filter(function (x) {
      return x.id === id;
    })[0];
    if (!q) return;
    var got = TT.state.claimQuest(id);
    if (!got) return;
    TT.audio.playSFX("fanfare");
    TT.ui.renderCoins();
    TT.ui.toast("Mission complete! +" + got + " coins!", "coin");
    closeTip();
    render();
  }

  function init() {
    if (inited) return;
    inited = true;
    var host = $("#missionStrip");
    if (host) {
      host.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-mission]") : null;
        if (b) openTip(b.getAttribute("data-mission"));
      });
    }
    var tip = $("#missionTip");
    if (tip) {
      tip.addEventListener("click", function (e) {
        var c = e.target.closest ? e.target.closest("button") : null;
        if (!c) return;
        if (c.hasAttribute("data-claim")) claim(c.getAttribute("data-claim"));
        else if (c.hasAttribute("data-more")) {
          closeTip();
          if (TT.modals && TT.modals.quests) TT.modals.quests.open();
        }
      });
    }
    document.addEventListener("pointerdown", function (e) {
      if (!openId) return;
      var t = e.target;
      if (t.closest && (t.closest("#missionTip") || t.closest("#missionStrip"))) return;
      closeTip();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeTip();
    });
    window.addEventListener("resize", function () {
      if (openId) closeTip();
    });
    TT.state.on("quests", render);
    TT.state.on("coins", render);
    render();
  }

  TT.missions = { init: init, render: render, active: active, closeTip: closeTip, SHOW: SHOW };
})();
