/* The camera: snap a photo of wherever she is (with whoever came along),
   keep it in the photo album, and save it as a picture file.
   A photo is stored as a small recipe and redrawn when it is shown. */
(function () {
  var TT = (window.TT = window.TT || {});

  var MAX_PHOTOS = 30;
  var FRAME_W = 880;
  var FRAME_H = 600;
  var inited = false;

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function D() {
    return TT.state.data;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* put one finished <svg> inside another at (x, y, w, h) */
  function nest(svg, x, y, w, h, par) {
    return String(svg || "").replace(/^<svg\b[^>]*>/, function (tag) {
      var vb = /viewBox="([^"]*)"/.exec(tag);
      var pa = /preserveAspectRatio="([^"]*)"/.exec(tag);
      var cls = /class="([^"]*)"/.exec(tag);
      return (
        '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (vb ? ' viewBox="' + vb[1] + '"' : "") +
        ' preserveAspectRatio="' + (par || (pa ? pa[1] : "xMidYMid meet")) + '"' + (cls ? ' class="' + cls[1] + '"' : "") + ' overflow="visible">'
      );
    });
  }

  /* ---------- the recipe ---------- */
  function activeSlot() {
    var scene = $(".scene.on");
    return scene ? scene.querySelector("[data-char-slot]") : null;
  }

  function snapshot() {
    var d = D();
    var slot = activeSlot();
    var place = d.place;
    var people;
    if (place === "home") {
      people = (d.housemates || []).map(function (h) {
        return { key: h.key, outfit: h.outfit, hair: h.hair, hairC: h.hairC, pose: h.pose || "stand" };
      });
    } else {
      people = (TT.ui.followers ? TT.ui.followers() : []).map(function (h) {
        return { key: h.key, outfit: h.outfit, hair: h.hair, hairC: h.hairC, pose: null };
      });
    }
    var now = new Date();
    return {
      id: now.getTime(),
      date: now.getFullYear() + "." + (now.getMonth() + 1) + "." + now.getDate(),
      place: place,
      room: d.homeRoom,
      wp: d.roomWallpapers && d.roomWallpapers[d.homeRoom],
      time: d.timeOfDay,
      country: place === "trip" && TT.scenes.trip ? TT.scenes.trip.country() : null,
      look: {
        outfit: d.outfit,
        hair: d.hair,
        hairColor: d.hairColor,
        skinTone: d.skinTone,
        face: d.face,
        accessories: Object.assign({}, TT.ui.wornAccessories ? TT.ui.wornAccessories() : d.accessories),
        expression: d.expression === "eating" ? "happy" : d.expression
      },
      pose: (slot && slot.getAttribute("data-pose-mode")) || d.pose || "stand",
      people: people.slice(0, 5),
      pets: place === "home" ? (d.activePets || []).slice(0, 2) : []
    };
  }

  /* ---------- drawing a photo ---------- */
  function placeName(ph) {
    var W = TT.WORLD;
    if (ph.place === "trip" && ph.country && TT.DATA.COUNTRIES[ph.country]) {
      var c = TT.DATA.COUNTRIES[ph.country];
      return { ko: c.ko, en: c.name };
    }
    return { ko: W.PLACE_KO ? W.PLACE_KO[ph.place] || W.PLACES[ph.place].ko : W.PLACES[ph.place].ko, en: W.PLACES[ph.place].en };
  }

  function backdrop(ph) {
    var A = TT.art;
    var p = ph.place;
    try {
      if (p === "home") return A.roomBackdropSVG(ph.room || "living", ph.wp, ph.time);
      if (p === "park") return A.parkBackdropSVG(ph.time);
      if (p === "beach") return A.beachBackdropSVG(ph.time);
      if (p === "bakery") return A.bakeryBackdropSVG();
      if (p === "ballet") return A.balletBackdropSVG();
      if (p === "shop") return A.shopBackdropSVG();
      if (p === "map") return A.mapBackdropSVG();
      if (p === "castle") return A.castleBackdropSVG();
      if (p === "airport") return A.airportBackdropSVG();
      if (p === "trip" && ph.country) {
        return A.tripBackdropSVG(ph.country).replace(/<\/svg>$/, nest(A.landmarkSVG(ph.country, 240), 470, 70, 280, 280) + "</svg>");
      }
      if (TT.WORLD.isStore(p)) {
        var st = TT.WORLD.STORES[p] || {};
        return (
          '<svg viewBox="0 0 840 480" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"><rect width="840" height="352" fill="' + (st.wall || "#ffe9d6") + '"/>' +
          '<rect y="352" width="840" height="128" fill="' + (st.floor || "#f0dcb4") + '"/>' + nest(A.storeFixturesSVG(p), 0, 0, 840, 480) + "</svg>"
        );
      }
    } catch (e) {}
    return '<svg viewBox="0 0 840 480" xmlns="http://www.w3.org/2000/svg"><rect width="840" height="340" fill="#ffe3ee"/><rect y="340" width="840" height="140" fill="#f6d8b8"/><circle cx="700" cy="90" r="40" fill="#fff6b0"/></svg>';
  }

  var PHOTO_POSES = /^(stand|wave|dance|sit|spin|jump|sleep|cheer|tiptoe|bow)$/;

  function people(ph) {
    var out = "";
    var A = TT.art;
    var base = 210;
    var list = ph.people || [];
    list.forEach(function (hm, i) {
      var p = TT.DATA.PEOPLE[hm.key];
      if (!p) return;
      var pose = hm.pose || ph.pose;
      var h = Math.round((p.h * base) / 112);
      var w = Math.round((h * 200) / 260);
      var cx = i % 2 === 0 ? 420 - 150 - Math.floor(i / 2) * 120 : 420 + 150 + Math.floor(i / 2) * 120;
      out += nest(A.renderNPC({ gender: p.gender, skin: p.skin, hairC: hm.hairC, hair: hm.hair, outfit: hm.outfit, glasses: p.glasses, beard: p.beard, pose: PHOTO_POSES.test(pose || "") ? pose : "stand", height: h }), cx - w / 2, 466 - h, w, h);
    });
    (ph.pets || []).forEach(function (k, i) {
      if (!A.petIconSVG) return;
      out += nest(A.petIconSVG(k, 90), i ? 120 : 690, 370, 90, 90);
    });
    var me = ph.look || {};
    var mh = base;
    var mw = Math.round((mh * 200) / 260);
    out += nest(
      A.renderCharacter({
        outfit: me.outfit,
        hair: me.hair,
        hairColor: me.hairColor,
        skinTone: me.skinTone,
        face: me.face,
        accessories: me.accessories,
        expression: me.expression || "happy",
        pose: PHOTO_POSES.test(ph.pose || "") ? ph.pose : "stand",
        width: mw,
        height: mh
      }),
      420 - mw / 2,
      470 - mh,
      mw,
      mh
    );
    return out;
  }

  /* the whole polaroid: white frame, the picture, and a caption */
  function photoSVG(ph, width) {
    var name = placeName(ph);
    var w = width || FRAME_W;
    var h = Math.round((w * FRAME_H) / FRAME_W);
    var clipId = "phclip" + ph.id + Math.floor(Math.random() * 1e6);
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + FRAME_W + " " + FRAME_H + '" width="' + w + '" height="' + h + '" class="photo-svg">' +
      '<defs><clipPath id="' + clipId + '"><rect x="20" y="20" width="840" height="480" rx="6"/></clipPath></defs>' +
      '<rect x="2" y="2" width="876" height="596" rx="18" fill="#fffdf8" stroke="#3d2c29" stroke-width="4"/>' +
      '<g clip-path="url(#' + clipId + ')">' + nest(backdrop(ph), 20, 20, 840, 480, "xMidYMid slice") + '<g transform="translate(20 20)">' + people(ph) + "</g></g>" +
      '<rect x="20" y="20" width="840" height="480" rx="6" fill="none" stroke="#3d2c29" stroke-width="3"/>' +
      '<text x="40" y="560" font-family="Fredoka, Nunito, sans-serif" font-size="34" font-weight="700" fill="#3d2c29">📷 ' + esc(name.ko) + " · " + esc(name.en) + "</text>" +
      '<text x="840" y="560" font-family="Fredoka, Nunito, sans-serif" font-size="26" fill="#9a8a84" text-anchor="end">' + esc(ph.date || "") + "</text>" +
      "</svg>"
    );
  }

  /* ---------- saving as a picture file ---------- */
  function toPNG(ph, done) {
    var svg = photoSVG(ph, FRAME_W * 2);
    var img = new Image();
    img.onload = function () {
      var cv = document.createElement("canvas");
      cv.width = FRAME_W * 2;
      cv.height = FRAME_H * 2;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#fffdf8";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      done(cv);
    };
    img.onerror = function () {
      done(null);
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function savePhoto(ph) {
    toPNG(ph, function (cv) {
      if (!cv) {
        TT.ui.toast("Sorry, that photo could not be saved.", "warn");
        return;
      }
      var name = "tiny-photo-" + ph.id + ".png";
      var finish = function (url, revoke) {
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (revoke) setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 4000);
        TT.ui.toast("Photo saved! 💾 " + name, "good");
      };
      if (cv.toBlob) {
        cv.toBlob(function (blob) {
          if (blob) finish(URL.createObjectURL(blob), true);
          else finish(cv.toDataURL("image/png"), false);
        }, "image/png");
      } else {
        finish(cv.toDataURL("image/png"), false);
      }
    });
  }

  /* ---------- snap! ---------- */
  function flash() {
    var f = $("#cameraFlash");
    if (!f) return;
    f.classList.remove("go");
    void f.offsetWidth;
    f.classList.add("go");
  }

  function snap() {
    var d = D();
    if (d.place === "map" && d.riding) return;
    var ph = snapshot();
    flash();
    if (TT.audio) TT.audio.playSFX("shutter");
    TT.ui.say("김치!", "Say kimchi! (Koreans say 'kimchi' instead of 'cheese')", "gimchi!", d.gender === "boy" ? "male" : "female", { priority: "tap" });
    d.photos = (d.photos || []).concat([ph]).slice(-MAX_PHOTOS);
    d.photosTaken = (d.photosTaken || 0) + 1;
    TT.state.save();
    if (TT.state.checkStickers) TT.state.checkStickers();
    setTimeout(function () {
      openPhoto(ph, true);
    }, 420);
  }

  function findPhoto(id) {
    var list = D().photos || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function openPhoto(ph, fresh) {
    TT.modals.picker.open({
      title: fresh ? "📷 찰칵! · Snap!" : "🖼️ 사진 · Photo",
      min: 110,
      sections: [
        { title: '<div class="photo-big">' + photoSVG(ph, 560) + "</div>", items: [] },
        {
          items: [
            { html: '<span class="pk-emoji">💾</span>', ko: "저장", en: "Save picture", onPick: function () { savePhoto(ph); } },
            { html: '<span class="pk-emoji">🖼️</span>', ko: "앨범", en: "Photo album (" + (D().photos || []).length + ")", onPick: openAlbum },
            {
              html: '<span class="pk-emoji">🗑️</span>',
              ko: "지우기",
              en: "Delete",
              onPick: function () {
                D().photos = (D().photos || []).filter(function (p) {
                  return p.id !== ph.id;
                });
                TT.state.save();
                TT.ui.toast("Photo deleted.", "good");
                if (D().photos.length) openAlbum();
              }
            }
          ]
        }
      ]
    });
  }

  function openAlbum() {
    var list = (D().photos || []).slice().reverse();
    TT.modals.picker.open({
      title: "🖼️ 사진 앨범 · Photo Album (" + list.length + ")",
      min: 150,
      items: list.length
        ? list.map(function (ph) {
            var n = placeName(ph);
            return {
              html: photoSVG(ph, 140),
              ko: n.ko,
              en: n.en + " · " + ph.date,
              onPick: function () {
                var p = findPhoto(ph.id);
                if (p) openPhoto(p, false);
              }
            };
          })
        : [{ html: '<span class="pk-emoji">📷</span>', ko: "사진이 없어요", en: "No photos yet — tap the camera to take one!" }]
    });
  }

  function init() {
    if (inited) return;
    inited = true;
    var btn = $("#cameraBtn");
    if (btn) btn.addEventListener("click", snap);
  }

  TT.camera = {
    init: init,
    snap: snap,
    openAlbum: openAlbum,
    photoSVG: photoSVG,
    toPNG: toPNG
  };
})();
