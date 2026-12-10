/* Choosing eyes, eyebrows, nose, mouth and cheeks. Used when making a player
   and in the closet. */
(function () {
  var TT = (window.TT = window.TT || {});

  /* a close-up of the face only */
  function closeUp(look, face) {
    var svg = TT.art.renderCharacter({
      outfit: look.outfit,
      hair: look.hair,
      hairColor: look.hairColor,
      skinTone: look.skinTone,
      face: face,
      expression: "happy",
      accessories: { head: null, face: null, back: null },
      pose: "stand",
      width: 76,
      height: 60
    });
    return svg.replace('viewBox="0 0 200 260"', 'viewBox="52 58 96 76"').replace('class="char-svg', 'class="face-close char-svg').replace('overflow="visible"', 'overflow="hidden"');
  }

  /* opts: look() -> outfit/hair/colours, get() -> face, set(face), say(ko, en, rom), part */
  function render(host, opts) {
    var parts = TT.DATA.FACE_PARTS;
    var open = opts.part || parts[0].id;

    function draw() {
      var face = TT.DATA.cleanFace(opts.get());
      var look = opts.look();
      var part = parts.filter(function (p) {
        return p.id === open;
      })[0];
      host.innerHTML = "";

      var tabs = document.createElement("div");
      tabs.className = "face-parts";
      parts.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "face-part" + (p.id === open ? " on" : "");
        b.dataset.part = p.id;
        b.innerHTML = "<b>" + p.ko + "</b><small>" + p.en + "</small>";
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          open = p.id;
          if (opts.onPart) opts.onPart(open);
          opts.say(p.ko, p.en, p.rom);
          draw();
        });
        tabs.appendChild(b);
      });
      host.appendChild(tabs);

      var grid = document.createElement("div");
      grid.className = "face-options";
      part.options.forEach(function (o) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "face-option" + (face[part.id] === o.id ? " on" : "");
        b.dataset.face = o.id;
        b.setAttribute("aria-label", o.en + " " + o.ko);
        b.setAttribute("aria-pressed", face[part.id] === o.id ? "true" : "false");
        var tried = TT.DATA.cleanFace(face);
        tried[part.id] = o.id;
        b.innerHTML = closeUp(look, tried) + "<span>" + o.ko + "</span>";
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          var next = TT.DATA.cleanFace(opts.get());
          next[part.id] = o.id;
          opts.set(next);
          opts.say(o.ko, o.en, o.rom);
          draw();
        });
        grid.appendChild(b);
      });
      host.appendChild(grid);
    }
    draw();
  }

  TT.facePicker = { render: render };
})();
