import fs from "node:fs";
import path from "node:path";

const SOURCE_BIN =
  process.argv[2] ||
  "C:\\Users\\aufek\\.t3\\userdata\\attachments\\30e2aa4a-ce7b-4523-a03e-220092fd4db6-75690cd0-da5a-46c0-9288-415c47f849fa-bin.bin";
const OUT_FILE = path.resolve("data/voice-clips.json");

const html = fs.readFileSync(SOURCE_BIN, "utf8");
const lines = html.split(/\r?\n/);

let rawLine = null;
for (const line of lines) {
  if (line.startsWith("var VOICE_CLIPS=")) {
    rawLine = line;
    break;
  }
}

if (!rawLine) {
  console.error("Could not find var VOICE_CLIPS= in source HTML.");
  process.exit(1);
}

const jsonStr = rawLine.replace(/^var VOICE_CLIPS=/, "").replace(/;$/, "");
const clips = JSON.parse(jsonStr);
const out = {};
let validCount = 0;

for (const [key, uri] of Object.entries(clips)) {
  const commaIdx = uri.indexOf(",");
  if (commaIdx < 0) {
    throw new Error(`Invalid data URI for key: ${key}`);
  }
  const b64 = uri.slice(commaIdx + 1);
  const buf = Buffer.from(b64, "base64");
  const isID3 = buf.slice(0, 3).toString("ascii") === "ID3";
  const isMP3Sync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  if (!isID3 && !isMP3Sync) {
    throw new Error(`Clip is not valid MP3/ID3 data: ${key}`);
  }
  out[key] = `data:audio/mpeg;base64,${b64}`;
  validCount++;
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(out), "utf8");
console.log(`${validCount} valid MP3 clips written with audio/mpeg MIME to ${OUT_FILE}`);
