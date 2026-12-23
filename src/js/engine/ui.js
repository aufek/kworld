(function () {
  var TT = (window.TT = window.TT || {});

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function updateDialogueUI(ko, en, rom) {
    var dKo = $("#dialogueKo");
    var dRom = $("#dialogueRom");
    var dEn = $("#dialogueEn");
    if (dKo) dKo.textContent = ko || "";
    if (dRom) {
      var showRom = !!(rom && TT.state && TT.state.data.romOn);
      dRom.hidden = !showRom;
      dRom.textContent = showRom ? rom : "";
    }
    if (dEn) dEn.textContent = en || "";
    var box = $("#dialogueBox");
    if (box) {
      box.classList.remove("pop");
      void box.offsetWidth;
      box.classList.add("pop");
    }
  }

  function say(ko, en, rom, gender, opts) {
    if (gender && typeof gender === "object") {
      opts = gender;
      gender = "female";
    }
    gender = gender || "female";
    opts = opts || { priority: "tap" };
    if (TT.state) {
      TT.state.data.lastKo = ko;
      TT.state.data.lastEn = en || "";
      TT.state.data.lastRom = rom || "";
      TT.state.data.lastGender = gender;
      TT.state.recordWord(ko, en, rom);
    }
    updateDialogueUI(ko, en, rom);
    if (TT.audio) TT.audio.speakKO(ko, gender, opts);
  }

  function sayName(ko, en, rom, opts) {
    opts = opts || { priority: "tap" };
    if (TT.state) {
      TT.state.data.lastKo = ko;
      TT.state.data.lastEn = en || "";
      TT.state.data.lastRom = rom || "";
      TT.state.data.lastGender = "female";
      TT.state.recordWord(ko, en, rom);
    }
    updateDialogueUI(ko, ko + (en ? " — " + en : ""), rom);
    if (TT.audio) TT.audio.speakKO(ko, "female", opts);
    if (TT.WORLD && TT.WORLD.isStore && TT.WORLD.isStore(TT.state.data.place)) {
      /* #bubbleStore is a side-right floor-corridor bubble: safe on every width */
      displayBubble($("#bubbleStore"), ko, en, rom);
    }
  }

  function resolveAnchor(el) {
    if (!el) return null;
    var anchorSel = el.getAttribute("data-anchor");
    if (anchorSel) return $(anchorSel);
    var map = {
      bubbleStore: "#storeChar",
      bubbleKeeper: "#storeKeeper",
      bubbleCloset: "#closetChar",
      bubblePlayer: "#shopChar",
      bubbleCustomer: "#customer",
      bubbleTeacher: "#schoolTeacher",
      bubbleSchool: "#schoolChar",
      bubblePlay: "#playChar",
      bubbleBakery: "#bakeryChar",
      bubbleBaker: "#bakeryChef",
      bubblePark: "#parkChar",
      bubbleHome: "#homeChar"
    };
    return map[el.id] ? $(map[el.id]) : null;
  }

  function anchorBubble(el) {
    if (!el) return;
    /* horizontal floor-corridor bubbles are positioned purely by CSS */
    if (el.classList.contains("sky") || el.classList.contains("side-left") || el.classList.contains("side-right")) {
      if (el.style.left || el.style.bottom || el.style.top) {
        el.style.left = "";
        el.style.top = "";
        el.style.bottom = "";
        el.style.removeProperty("--tail-x");
      }
      return;
    }
    var stage = $("#stageInner");
    var anchor = resolveAnchor(el);
    if (!stage || !anchor) return;
    /* the stage is scaled as a whole: measure on screen, lay out in stage px */
    var k = TT.stageScale || 1;
    var sr = stage.getBoundingClientRect();
    var ar = anchor.getBoundingClientRect();
    if (!sr.width || !sr.height) return;
    var stageW = sr.width / k;
    var stageH = sr.height / k;
    var cx = (ar.left + ar.width / 2 - sr.left) / k;
    var topY = (ar.top - sr.top) / k;

    var maxBubbleW = Math.min(220, stageW * 0.56);
    var halfW = maxBubbleW / 2;
    var clampedX = Math.max(halfW + 10, Math.min(stageW - halfW - 10, cx));
    var bottomPx = stageH - topY + 10;
    bottomPx = Math.max(40, Math.min(stageH - 76, bottomPx));
    el.style.left = clampedX + "px";
    el.style.top = "auto";
    el.style.bottom = bottomPx + "px";
    var tailOffset = Math.max(-halfW + 18, Math.min(halfW - 18, cx - clampedX));
    el.style.setProperty("--tail-x", tailOffset + "px");
  }

  function displayBubble(el, ko, en, rom) {
    if (!el) return;
    var bKo = el.querySelector(".b-ko");
    var bRom = el.querySelector(".b-rom");
    var bEn = el.querySelector(".b-en");
    if (bKo) bKo.textContent = ko || "";
    if (bRom) {
      var showRom = !!(rom && TT.state && TT.state.data.romOn);
      bRom.hidden = !showRom;
      bRom.textContent = showRom ? rom : "";
    }
    if (bEn) bEn.textContent = en || "";

    anchorBubble(el);
    if (el.classList.contains("side-left") || el.classList.contains("side-right")) {
      var st = $("#stageInner");
      if (st && st.clientWidth && st.clientWidth < 560) {
        var peerId = el.id === "bubbleKeeper" ? "bubbleStore" : el.id === "bubbleStore" ? "bubbleKeeper" : "";
        var peer = peerId ? document.getElementById(peerId) : null;
        if (peer) peer.classList.remove("show");
      }
    }
    el.classList.add("show");
    anchorBubble(el);

    if (el.__hideTimer) clearTimeout(el.__hideTimer);
    el.__hideTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2800);
  }

  function bubbleSay(el, ko, en, rom, gender, opts) {
    displayBubble(el, ko, en, rom);
    say(ko, en, rom, gender, opts);
  }

  function hideBubbles() {
    $$(".bubble").forEach(function (b) {
      b.classList.remove("show");
    });
  }

  var HEART_SVG =
    '<svg width="22" height="20" viewBox="0 0 24 22"><path d="M12 20 C4 14 2 9 4.5 5.5 C6.5 2.8 10.5 3 12 6 C13.5 3 17.5 2.8 19.5 5.5 C22 9 20 14 12 20Z" fill="#ff6b9d"/></svg>';
  var COIN_SVG =
    '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc93c" stroke="#d9a40f" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#d9a40f" stroke-width="2"/></svg>';
  var STAR_SVG =
    '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2 l2.8 6.2 6.7.6 -5 4.4 1.5 6.6 L12 16.4 6 19.8 7.5 13.2 2.5 8.8 9.2 8.2Z" fill="#ffc93c" stroke="#d9a40f" stroke-width="1.4"/></svg>';

  function floaty(sceneId, svg, xPct, yPct) {
    var scene = document.getElementById(sceneId);
    if (!scene) return;
    var el = document.createElement("div");
    el.className = "floaty";
    el.innerHTML = svg;
    el.style.left = (xPct != null ? xPct : 50) + "%";
    el.style.bottom = (yPct != null ? yPct : 44) + "%";
    scene.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 1150);
  }

  function hearts(sceneId, xPct) {
    var base = xPct != null ? xPct : 46;
    floaty(sceneId, HEART_SVG, base - 10, 44);
    setTimeout(function () {
      floaty(sceneId, HEART_SVG, base + 10, 48);
    }, 140);
    setTimeout(function () {
      floaty(sceneId, HEART_SVG, base, 52);
    }, 280);
  }

  function coinsBurst(sceneId, xPct) {
    var base = xPct != null ? xPct : 52;
    [0, 110, 220].forEach(function (delay, i) {
      setTimeout(function () {
        floaty(sceneId, COIN_SVG, base + (i - 1) * 7, 46 + i * 3);
      }, delay);
    });
  }

  function confetti(sceneId) {
    var scene = document.getElementById(sceneId);
    if (!scene) return;
    var colors = ["#ff6b9d", "#ffc93c", "#3ecf8e", "#4db8ff", "#b388ff", "#ff8a5b"];
    for (var i = 0; i < 16; i++) {
      (function (idx) {
        var dot = document.createElement("div");
        dot.className = "confetti-piece";
        dot.style.left = 10 + Math.random() * 80 + "%";
        dot.style.top = 12 + Math.random() * 35 + "%";
        dot.style.background = colors[idx % colors.length];
        dot.style.setProperty("--dx", (Math.random() - 0.5) * 90 + "px");
        dot.style.setProperty("--dy", 60 + Math.random() * 90 + "px");
        dot.style.setProperty("--rot", (Math.random() - 0.5) * 360 + "deg");
        scene.appendChild(dot);
        setTimeout(function () {
          dot.remove();
        }, 1200);
      })(i);
    }
  }

  var toastTimer = null;
  function hideToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    var el = $("#stageToast");
    if (el) el.classList.remove("show");
  }
  function toast(msg, kind) {
    var el = $("#stageToast");
    if (!el) return;
    el.textContent = msg;
    el.className = "stage-toast show" + (kind ? " " + kind : "");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2400);
  }

  function bounce(el, cls) {
    if (!el) return;
    var c = cls || "bounce";
    el.classList.remove(c);
    void el.offsetWidth;
    el.classList.add(c);
    setTimeout(function () {
      el.classList.remove(c);
    }, 620);
  }

  function refreshCharacters() {
    if (!TT.art || !TT.art.renderCharacter || !TT.state) return;
    var d = TT.state.data;
    var scale = d.charSize || 1;
    $$("[data-char-slot]").forEach(function (slot) {
      var bw = parseFloat(slot.getAttribute("data-bw")) || 88;
      var bh = parseFloat(slot.getAttribute("data-bh")) || 116;
      var allowSize = slot.getAttribute("data-scalable") !== "false";
      var w = Math.round(bw * (allowSize ? scale : 1));
      var h = Math.round(bh * (allowSize ? scale : 1));
      var mode = slot.getAttribute("data-pose-mode") || "";
      slot.innerHTML = TT.art.renderCharacter({
        outfit: d.outfit,
        hair: d.hair,
        hairColor: d.hairColor,
        skinTone: d.skinTone,
        face: d.face,
        expression: d.expression,
        accessories: wornAccessories(),
        pose: mode || d.pose,
        width: w,
        height: h
      });
      appendFollowers(slot);
    });
    /* asleep in a real bed, she is drawn into the bed instead */
    if (TT.scenes && TT.scenes.home && TT.scenes.home.syncBed) TT.scenes.home.syncBed();
    renderPlayerChip();
  }

  /* what she wears right now, including anything only borrowed for a
     moment (the castle's crown), which is never saved */
  function wornAccessories() {
    var d = TT.state.data;
    var o = TT.ui.wearOverride;
    return o ? Object.assign({}, d.accessories, o) : d.accessories;
  }

  /* ---------- family members who come along ---------- */
  /* At home they live in the house, and in the closet / her own shop she is
     on her own; everywhere else they stand right behind her. */
  var NO_FOLLOW = { homeChar: 1, closetChar: 1, shopChar: 1 };
  /* poses they can copy; fishing, riding and driving are hers alone */
  var COPY_POSES = /^(stand|wave|dance|sit|spin|jump|sleep|cheer|tiptoe|bow|walk)$/;

  function followers() {
    var d = TT.state && TT.state.data;
    if (!d || !TT.DATA.PEOPLE) return [];
    return (d.housemates || []).filter(function (h) {
      return h.follow && TT.DATA.PEOPLE[h.key];
    });
  }

  function followerSvg(hm, height, pose, expr) {
    var p = TT.DATA.PEOPLE[hm.key];
    return TT.art.renderNPC({
      gender: p.gender,
      skin: p.skin,
      hairC: hm.hairC,
      hair: hm.hair,
      outfit: hm.outfit,
      glasses: p.glasses, beard: p.beard,
      pose: COPY_POSES.test(pose || "") ? pose : "stand",
      expression: expr || "happy",
      height: height
    });
  }

  /* opts: base (her height in px), pose, side ("left" | "right"), cls */
  function followersHTML(opts) {
    opts = opts || {};
    var list = followers();
    if (!list.length || !TT.art || !TT.art.renderNPC) return "";
    var d = TT.state.data;
    var base = opts.base || 110;
    var expr = d.expression === "eating" ? "eating" : "happy";
    var html = '<div class="followers side-' + (opts.side || "left") + (opts.cls ? " " + opts.cls : "") + '" aria-hidden="true">';
    list.forEach(function (hm) {
      var p = TT.DATA.PEOPLE[hm.key];
      html += '<span class="follower" data-person="' + hm.key + '" title="' + p.name + " · " + p.ko + '">' + followerSvg(hm, Math.round((p.h * base) / 112), opts.pose, expr) + "</span>";
    });
    return html + "</div>";
  }

  function appendFollowers(slot) {
    if (!slot || NO_FOLLOW[slot.id]) return;
    var old = slot.querySelector(".followers");
    if (old) old.remove();
    var d = TT.state.data;
    var bh = parseFloat(slot.getAttribute("data-bh")) || 110;
    var scale = slot.getAttribute("data-scalable") !== "false" ? d.charSize || 1 : 1;
    var html = followersHTML({
      base: bh * scale,
      pose: slot.getAttribute("data-pose-mode") || d.pose,
      side: slot.getAttribute("data-follow-side") || "left"
    });
    if (!html) return;
    slot.insertAdjacentHTML("beforeend", html);
    var box = slot.querySelector(".followers");
    box.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest(".follower");
      if (!el) return;
      e.stopPropagation();
      var p = TT.DATA.PEOPLE[el.getAttribute("data-person")];
      if (!p) return;
      sayName(p.ko, p.name, p.rom);
      bounce(el);
    });
  }

  function renderPlayerChip() {
    var d = TT.state && TT.state.data;
    var btn = $("#playerChip");
    if (!btn || !d || !TT.faceSVG) return;
    btn.innerHTML =
      '<span class="chip-face">' +
      TT.faceSVG({ outfit: d.outfit, hair: d.hair, hairColor: d.hairColor, skinTone: d.skinTone, face: d.face, head: d.accessories && d.accessories.head }, 32) +
      '</span><span class="chip-name"></span>';
    btn.querySelector(".chip-name").textContent = d.playerName || "Player";
    btn.setAttribute("aria-label", "Playing as " + (d.playerName || "Player") + ". Open settings.");
  }

  function renderCoins() {
    if (!TT.state) return;
    var c = $("#coinCount");
    if (c) c.textContent = TT.state.data.coins;
    var box = $("#coinBox");
    if (box) {
      box.classList.remove("bump");
      void box.offsetWidth;
      box.classList.add("bump");
    }
  }

  function updateBagBadge() {
    if (!TT.state || !TT.DATA) return;
    var d = TT.state.data;
    var unplacedFurn = Object.keys(d.ownedFurniture || {}).filter(function (k) {
      return d.ownedFurniture[k] && !TT.state.isFurniturePlaced(k);
    }).length;
    var badge = $("#bagCount");
    if (badge) {
      badge.hidden = !unplacedFurn;
      badge.textContent = unplacedFurn;
    }
  }

  function updateQuestBadge() {
    if (!TT.state || !TT.QUESTS) return;
    var claimable = TT.state.activeQuests().filter(TT.state.questReady).length;
    var badge = $("#questBadge");
    if (badge) {
      badge.hidden = !claimable;
      badge.textContent = claimable;
    }
  }

  function updateWordBadge() {
    if (!TT.state) return;
    var count = Object.keys(TT.state.data.discoveredWords || {}).length;
    var badge = $("#bookBadge");
    if (badge) {
      badge.hidden = !count;
      badge.textContent = count;
    }
  }

  TT.ui = {
    $: $,
    $$: $$,
    HEART_SVG: HEART_SVG,
    COIN_SVG: COIN_SVG,
    STAR_SVG: STAR_SVG,
    say: say,
    sayName: sayName,
    displayBubble: displayBubble,
    bubbleSay: bubbleSay,
    hideBubbles: hideBubbles,
    floaty: floaty,
    hearts: hearts,
    coinsBurst: coinsBurst,
    confetti: confetti,
    toast: toast,
    hideToast: hideToast,
    bounce: bounce,
    refreshCharacters: refreshCharacters,
    wearOverride: null,
    wornAccessories: wornAccessories,
    followers: followers,
    followersHTML: followersHTML,
    appendFollowers: appendFollowers,
    renderCoins: renderCoins,
    renderPlayerChip: renderPlayerChip,
    updateBagBadge: updateBagBadge,
    updateQuestBadge: updateQuestBadge,
    updateWordBadge: updateWordBadge
  };
})();
