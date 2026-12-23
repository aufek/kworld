import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TEMPLATE_PATH = path.join(ROOT, "src/template.html");
const CLIPS_PATH = path.join(ROOT, "data/voice-clips.json");

const CSS_FILES = [
  "src/styles/base.css",
  "src/styles/scenes.css",
  "src/styles/panels.css",
  "src/styles/shell.css",
  "src/styles/beach.css",
  "src/styles/ballet.css",
  "src/styles/world.css",
  "src/styles/overlays.css"
];

const JS_FILES = [
  "src/js/data/catalog.js",
  "src/js/data/world.js",
  "src/js/data/school-data.js",
  "src/js/data/quests-data.js",
  "src/js/data/travel-data.js",
  "src/js/art/svg-character.js",
  "src/js/art/svg-items.js",
  "src/js/art/svg-scenes.js",
  "src/js/art/svg-world.js",
  "src/js/engine/state.js",
  "src/js/engine/audio.js",
  "src/js/engine/ui.js",
  "src/js/engine/weather.js",
  "src/js/engine/walk.js",
  "src/js/engine/camera.js",
  "src/js/scenes/home.js",
  "src/js/scenes/closet.js",
  "src/js/scenes/my-shop.js",
  "src/js/scenes/map.js",
  "src/js/scenes/stores.js",
  "src/js/scenes/school.js",
  "src/js/scenes/playground.js",
  "src/js/scenes/bakery.js",
  "src/js/scenes/park.js",
  "src/js/scenes/beach.js",
  "src/js/scenes/ballet.js",
  "src/js/scenes/castle.js",
  "src/js/scenes/airport.js",
  "src/js/modals/bag.js",
  "src/js/modals/hangul-keyboard.js",
  "src/js/modals/face-picker.js",
  "src/js/modals/start-screen.js",
  "src/js/modals/settings.js",
  "src/js/modals/picker.js",
  "src/js/modals/missions.js",
  "src/js/modals/book-quests.js",
  "src/js/main.js"
];

function readRequired(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required source file: ${relPath}`);
  }
  return fs.readFileSync(full, "utf8").replace(/^﻿/, "");
}

const template = readRequired("src/template.html");
const voiceClipsJson = fs.readFileSync(CLIPS_PATH, "utf8").trim();

const styles = CSS_FILES.map((f) => `/* === ${f} === */\n${readRequired(f)}`).join("\n");
const scripts = JS_FILES.map((f) => `/* === ${f} === */\n${readRequired(f)}`).join("\n\n");

const bundledScript = `(function(){\n"use strict";\nvar VOICE_CLIPS = ${voiceClipsJson};\nwindow.VOICE_CLIPS = VOICE_CLIPS;\n\n${scripts}\n})();`;

let outHtml = template.replace("<!-- {{STYLES}} -->", () => `<style>\n${styles}\n</style>`);
outHtml = outHtml.replace("<!-- {{SCRIPT}} -->", () => `<script>\n${bundledScript}\n</script>`);

if (outHtml.includes("<!-- {{STYLES}} -->") || outHtml.includes("<!-- {{SCRIPT}} -->")) {
  throw new Error("Template placeholders were not replaced cleanly.");
}

const outMain = path.join(ROOT, "tiny-prototype.html");
const outIndex = path.join(ROOT, "index.html");
fs.writeFileSync(outMain, outHtml, "utf8");
fs.writeFileSync(outIndex, outHtml, "utf8");

const mb = (Buffer.byteLength(outHtml, "utf8") / (1024 * 1024)).toFixed(2);
console.log(`Built tiny-prototype.html and index.html (${mb} MB)`);


