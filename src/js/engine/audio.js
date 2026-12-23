(function () {
  var TT = (window.TT = window.TT || {});

  window.__spokenLog = window.__spokenLog || [];
  window.__spokenLogDetailed = window.__spokenLogDetailed || [];
  window.__audioLog = window.__audioLog || [];
  window.__lastSpokenKO = "";

  var blobUrls = {};
  var clipEls = {};
  var clipQueue = [];
  var activeReq = null;
  var pendingClip = null;
  var clipSeq = 0;
  var heardGesture = false;

  var audioCtx = null;
  var narrator = null;
  var liveUtterance = null;
  var liveUtteranceSince = 0;
  var pendingSpeakTimer = null;

  function noteAudio(kind, info) {
    var entry = { t: Date.now(), kind: kind };
    if (info) {
      Object.keys(info).forEach(function (k) {
        entry[k] = info[k];
      });
    }
    window.__audioLog.push(entry);
    if (window.__audioLog.length > 300) window.__audioLog.shift();
  }

  function dataUriToBlobUrl(dataUri) {
    if (blobUrls[dataUri]) return blobUrls[dataUri];
    try {
      var comma = dataUri.indexOf(",");
      if (comma < 0) return dataUri;
      var header = dataUri.slice(0, comma);
      var b64 = dataUri.slice(comma + 1);
      var mimeMatch = header.match(/data:([^;]+)/i);
      var mime = mimeMatch ? mimeMatch[1] : "audio/mpeg";
      if (mime === "application/octet-stream") mime = "audio/mpeg";
      var binary = atob(b64);
      var len = binary.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      var blob = new Blob([bytes], { type: mime });
      var url = URL.createObjectURL(blob);
      blobUrls[dataUri] = url;
      return url;
    } catch (e) {
      return dataUri;
    }
  }

  function getClipElement(clipKey, dataUri) {
    if (clipEls[clipKey]) return clipEls[clipKey];
    var srcUrl = dataUriToBlobUrl(dataUri);
    var a = new Audio();
    a.preload = "auto";
    a.src = srcUrl;
    clipEls[clipKey] = a;

    a.addEventListener("ended", function () {
      if (!activeReq || activeReq.el !== a) return;
      var finished = activeReq;
      activeReq = null;
      noteAudio("ended", { key: finished.clipKey });
      playNextQueued();
    });

    a.addEventListener("error", function () {
      if (!activeReq || activeReq.el !== a) return;
      var failed = activeReq;
      activeReq = null;
      noteAudio("error", { key: failed.clipKey, code: a.error ? a.error.code : 0 });
      fallbackSpeak(failed.text, failed.gender);
      playNextQueued();
    });

    return a;
  }

  function playNextQueued() {
    if (activeReq || !clipQueue.length) return;
    var req = clipQueue.shift();
    noteAudio("dequeue", { text: req.text });
    startClip(req);
  }

  function startClip(req) {
    var a = getClipElement(req.clipKey, req.dataUri);
    req.el = a;
    activeReq = req;
    try {
      a.pause();
      a.currentTime = 0;
      a.playbackRate = TT.state && TT.state.data.slowSpeech ? 0.8 : 1.0;
    } catch (e) {}

    var p = null;
    try {
      p = a.play();
    } catch (e) {
      if (activeReq === req) {
        activeReq = null;
        fallbackSpeak(req.text, req.gender);
        playNextQueued();
      }
      return;
    }

    if (p && p.then) {
      p.then(
        function () {
          if (activeReq === req) noteAudio("playing", { key: req.clipKey });
        },
        function (err) {
          if (activeReq !== req) return;
          var name = (err && err.name) || "";
          noteAudio("rejected", { key: req.clipKey, name: name });

          if (name === "NotAllowedError") {
            activeReq = null;
            pendingClip = req;
            return;
          }
          if (name === "AbortError" && !req.retried) {
            req.retried = true;
            activeReq = null;
            noteAudio("abort-retry", { key: req.clipKey });
            var tok = req.token;
            setTimeout(function () {
              if (clipSeq === tok && !activeReq && TT.state.data.voiceOn) {
                startClip(req);
              }
            }, 140);
            return;
          }
          activeReq = null;
          fallbackSpeak(req.text, req.gender);
          playNextQueued();
        }
      );
    }
  }

  function pickVoices() {
    if (!("speechSynthesis" in window)) return;
    var voices = [];
    try {
      voices = window.speechSynthesis.getVoices() || [];
    } catch (e) {
      return;
    }
    var kos = voices.filter(function (v) {
      return (v.lang || "").toLowerCase().replace("_", "-").indexOf("ko") === 0;
    });
    /* ONE narrator for the whole game: the recorded clips are a single
       (female) voice, so the device fallback is also a single warm, female
       Korean voice - never a different voice per character. */
    function score(v) {
      var n = (v.name || "").toLowerCase();
      var s = 0;
      if (/female|woman|\uc5ec\uc131|yuna|\uc720\ub098|sun-?hi|heami|\uc120\ud788|\uc11c\uc5f0|\uc9c0\ubbfc|google/.test(n)) s += 4;
      if (/(^|[^fe])male\b|\ub0a8\uc131|injoon|minjun|\ubbfc\uc900|\uc900\ud638|hyunsu/.test(n) && !/female/.test(n)) s -= 6;
      if (/natural|neural|enhanced|premium/.test(n)) s += 2;
      if (v.localService) s += 1;
      return s;
    }
    var best = null;
    kos.forEach(function (v) {
      if (!best || score(v) > score(best)) best = v;
    });
    narrator = best;
  }

  if ("speechSynthesis" in window) {
    pickVoices();
    if (window.speechSynthesis.addEventListener) {
      window.speechSynthesis.addEventListener("voiceschanged", pickVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = pickVoices;
    }
    setInterval(function () {
      try {
        var s = window.speechSynthesis;
        if (!s) return;
        if (s.paused) s.resume();
        if (liveUtterance && Date.now() - liveUtteranceSince > 9000 && !s.speaking) {
          liveUtterance = null;
        } else if (liveUtterance && Date.now() - liveUtteranceSince > 15000) {
          try {
            s.cancel();
          } catch (e) {}
          liveUtterance = null;
        }
      } catch (e) {}
    }, 2000);
  }

  function synthResume() {
    try {
      if ("speechSynthesis" in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {}
  }

  function doSpeak(text, gender) {
    var synth = window.speechSynthesis;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR";
    if (!narrator) pickVoices();
    if (narrator) u.voice = narrator;
    var slow = TT.state && TT.state.data.slowSpeech;
    u.pitch = 1.05;
    u.rate = slow ? 0.72 : 0.92;
    liveUtterance = u;
    liveUtteranceSince = Date.now();
    u.onend = function () {
      if (liveUtterance === u) liveUtterance = null;
    };
    u.onerror = function () {
      if (liveUtterance === u) liveUtterance = null;
    };
    synthResume();
    synth.speak(u);
  }

  function deviceSpeak(text, gender, priority) {
    if (!("speechSynthesis" in window)) return;
    try {
      var synth = window.speechSynthesis;
      if (pendingSpeakTimer) {
        clearTimeout(pendingSpeakTimer);
        pendingSpeakTimer = null;
      }
      synthResume();
      if (priority !== "queue" && (synth.speaking || synth.pending)) {
        try {
          synth.cancel();
        } catch (e) {}
        liveUtterance = null;
        pendingSpeakTimer = setTimeout(function () {
          pendingSpeakTimer = null;
          if (!TT.state.data.voiceOn) return;
          try {
            doSpeak(text, gender);
          } catch (e) {}
        }, 70);
      } else {
        doSpeak(text, gender);
      }
    } catch (e) {}
  }

  function fallbackSpeak(text, gender, priority) {
    var activated =
      heardGesture ||
      (window.navigator && navigator.userActivation && navigator.userActivation.hasBeenActive);
    if (!activated) {
      noteAudio("tts-skipped-no-gesture", { text: text });
      return;
    }
    deviceSpeak(text, gender, priority);
  }

  function speakKO(text, gender, opts) {
    if (!text) return;
    /* one consistent narrator: the character's "gender" only matters for
       how they look, never for which voice reads the Korean */
    gender = "female";
    opts = opts || {};
    var priority = opts.priority === "queue" ? "queue" : "tap";

    window.__spokenLog.push(text);
    window.__spokenLogDetailed.push({ text: text, gender: gender, priority: priority, clip: !!(window.VOICE_CLIPS && window.VOICE_CLIPS["female|" + text]) });
    window.__lastSpokenKO = text;

    if (TT.state && !TT.state.data.voiceOn) return;

    var clips = window.VOICE_CLIPS || {};
    var clipKey = "female|" + text;
    var dataUri = clips[clipKey];

    /* ONE voice for the whole game. Only some phrases were ever recorded, so
       mixing recordings with the device voice sounds like two different
       people. When the device has a Korean voice we use it for everything;
       the recordings are the backup for devices that have none. */
    if (!narrator) pickVoices();
    if (dataUri && narrator && "speechSynthesis" in window) dataUri = null;

    if (dataUri) {
      var req = {
        clipKey: clipKey,
        dataUri: dataUri,
        text: text,
        gender: gender,
        token: ++clipSeq,
        retried: false,
        el: null
      };
      if (priority === "tap") {
        if (activeReq) {
          try {
            if (activeReq.el) activeReq.el.pause();
          } catch (e) {}
          noteAudio("interrupted", { key: activeReq.clipKey, by: clipKey });
          activeReq = null;
        }
        if (clipQueue.length) {
          noteAudio("queue-cleared", { n: clipQueue.length });
          clipQueue.length = 0;
        }
        pendingClip = null;
        startClip(req);
      } else {
        if (activeReq || clipQueue.length) {
          if (clipQueue.length >= 4) {
            var dropped = clipQueue.shift();
            noteAudio("queue-drop", { key: dropped.clipKey });
          }
          clipQueue.push(req);
          noteAudio("queued", { key: clipKey, depth: clipQueue.length });
        } else {
          startClip(req);
        }
      }
      return;
    }

    if (priority === "tap") {
      if (activeReq) {
        try {
          if (activeReq.el) activeReq.el.pause();
        } catch (e) {}
        activeReq = null;
      }
      clipQueue.length = 0;
    }
    fallbackSpeak(text, gender, priority);
  }

  function clearQueue() {
    if (clipQueue.length) noteAudio("queue-cleared", { n: clipQueue.length });
    clipQueue.length = 0;
  }

  function stopAll() {
    clipSeq++;
    clipQueue.length = 0;
    if (activeReq) {
      try {
        if (activeReq.el) activeReq.el.pause();
      } catch (e) {}
      activeReq = null;
    }
    pendingClip = null;
    if (pendingSpeakTimer) {
      clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    liveUtterance = null;
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function ensureAudioCtx() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    }
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function tone(ctx, freq, startOffset, dur, type, gainVal, slideTo) {
    var now = ctx.currentTime + (startOffset || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.12, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  var PIANO_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

  function playSFX(name, opt) {
    if (TT.state && !TT.state.data.sfxOn) return;
    if (!heardGesture) return;
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      if (name === "click") {
        tone(ctx, 560, 0, 0.05, "sine", 0.06, 680);
      } else if (name === "pop") {
        tone(ctx, 320, 0, 0.09, "sine", 0.11, 740);
      } else if (name === "coin") {
        tone(ctx, 987.77, 0, 0.08, "triangle", 0.12);
        tone(ctx, 1318.51, 0.07, 0.18, "triangle", 0.13);
      } else if (name === "cash") {
        tone(ctx, 880, 0, 0.07, "triangle", 0.11);
        tone(ctx, 1174.66, 0.06, 0.08, "triangle", 0.11);
        tone(ctx, 1567.98, 0.12, 0.22, "sine", 0.13);
      } else if (name === "sparkle") {
        [784, 988, 1175, 1568].forEach(function (f, i) {
          tone(ctx, f, i * 0.055, 0.18, "sine", 0.08);
        });
      } else if (name === "bell") {
        tone(ctx, 1046.5, 0, 0.28, "sine", 0.12);
        tone(ctx, 1567.98, 0.02, 0.24, "sine", 0.07);
      } else if (name === "eat") {
        tone(ctx, 260, 0, 0.06, "triangle", 0.1, 180);
        tone(ctx, 340, 0.08, 0.06, "triangle", 0.1, 220);
      } else if (name === "splash") {
        tone(ctx, 520, 0, 0.12, "sine", 0.1, 240);
        tone(ctx, 740, 0.05, 0.14, "triangle", 0.07, 360);
      } else if (name === "whoosh") {
        tone(ctx, 220, 0, 0.16, "sine", 0.08, 520);
      } else if (name === "shutter") {
        tone(ctx, 1800, 0, 0.03, "square", 0.05, 900);
        tone(ctx, 1200, 0.06, 0.04, "square", 0.05, 600);
      } else if (name === "plane") {
        tone(ctx, 140, 0, 1.2, "sawtooth", 0.035, 320);
        tone(ctx, 210, 0.1, 1.1, "triangle", 0.05, 460);
      } else if (name === "hammer") {
        tone(ctx, 300, 0, 0.05, "square", 0.07, 140);
        tone(ctx, 300, 0.16, 0.05, "square", 0.07, 140);
      } else if (name === "fanfare") {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          tone(ctx, f, i * 0.09, 0.26, "triangle", 0.11);
        });
      } else if (name === "error") {
        tone(ctx, 310, 0, 0.12, "sawtooth", 0.06, 220);
        tone(ctx, 220, 0.11, 0.16, "sawtooth", 0.05, 170);
      } else if (name === "quack") {
        tone(ctx, 420, 0, 0.08, "sawtooth", 0.07, 310);
        tone(ctx, 440, 0.11, 0.08, "sawtooth", 0.07, 300);
      } else if (name === "horn") {
        tone(ctx, 370, 0, 0.09, "square", 0.06);
        tone(ctx, 466, 0.11, 0.14, "square", 0.06);
      } else if (name === "note") {
        var freq =
          typeof opt === "number"
            ? opt < 20
              ? PIANO_NOTES[opt % PIANO_NOTES.length]
              : opt
            : 523.25;
        tone(ctx, freq, 0, 0.36, "triangle", 0.14);
        tone(ctx, freq * 2, 0, 0.22, "sine", 0.05);
      } else if (name === "musicbox") {
        /* sweet twinkling lullaby: E5 G#5 B5 E6 B5, each with a soft
           music-box overtone */
        [659.25, 830.61, 987.77, 1318.51, 987.77].forEach(function (f, i) {
          var at = i * 0.24;
          tone(ctx, f, at, 0.55, "sine", 0.09);
          tone(ctx, f * 2, at, 0.3, "sine", 0.025);
          tone(ctx, f * 3, at + 0.005, 0.14, "triangle", 0.012);
        });
      } else if (name === "bite") {
        /* exciting double chime: a fish is on the line! */
        tone(ctx, 1174.66, 0, 0.12, "triangle", 0.13);
        tone(ctx, 1567.98, 0.04, 0.12, "sine", 0.07);
        tone(ctx, 1174.66, 0.16, 0.12, "triangle", 0.13);
        tone(ctx, 1760, 0.2, 0.2, "sine", 0.08);
      } else if (name === "reel") {
        /* ascending sparkle arpeggio */
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach(function (f, i) {
          tone(ctx, f, i * 0.06, 0.16, "triangle", 0.08);
          tone(ctx, f * 2, i * 0.06 + 0.02, 0.1, "sine", 0.03);
        });
      }
    } catch (e) {}
  }

  function unlockGesture() {
    heardGesture = true;
    synthResume();
    ensureAudioCtx();
    if (pendingClip && TT.state && TT.state.data.voiceOn) {
      var req = pendingClip;
      pendingClip = null;
      noteAudio("retry-on-tap", { key: req.clipKey });
      startClip(req);
    }
  }

  document.addEventListener("pointerdown", unlockGesture, true);
  document.addEventListener("keydown", unlockGesture, true);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) synthResume();
  });

  window.speakKO = speakKO;

  TT.audio = {
    speakKO: speakKO,
    playSFX: playSFX,
    stopAll: stopAll,
    clearQueue: clearQueue,
    PIANO_NOTES: PIANO_NOTES
  };
})();
