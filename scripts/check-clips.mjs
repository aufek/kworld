import fs from "node:fs";

const clips = JSON.parse(fs.readFileSync("data/voice-clips.json", "utf8"));
const femaleKeys = new Set(
  Object.keys(clips).filter((k) => k.startsWith("female|")).map((k) => k.slice(7))
);
const maleKeys = new Set(
  Object.keys(clips).filter((k) => k.startsWith("male|")).map((k) => k.slice(5))
);

// Collect every quoted string used as a clip in all four data files
const files = [
  "src/js/data/catalog.js",
  "src/js/data/world.js",
  "src/js/data/school-data.js",
  "src/js/data/quests-data.js",
];
let missing = 0;
for (const f of files) {
  if (!fs.existsSync(f)) {
    console.log("skip (not yet created):", f);
    continue;
  }
  const src = fs.readFileSync(f, "utf8");
  const m = [...src.matchAll(/clip:\s*"([^"]+)"/g)].map((x) => x[1]);
  for (const c of new Set(m)) {
    if (!femaleKeys.has(c) && !maleKeys.has(c)) {
      console.log("MISSING in", f, ":", JSON.stringify(c));
      missing++;
    }
  }
}
console.log("total missing:", missing);