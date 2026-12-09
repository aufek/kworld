// Usage: node scripts/tour.mjs <prefix> <width> <height> <place,place,...|all> [mobile]
// Opens the built game once, visits each place and saves verify-out/<prefix>-<place>.png.
// Also reports console errors and whether the page needs scrolling.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const [prefix = "tour", w = "1024", h = "768", placesArg = "all", mobile] = process.argv.slice(2);
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "verify-out");
fs.mkdirSync(OUT_DIR, { recursive: true });
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9300 + Math.floor(Math.random() * 500);
const ud = fs.mkdtempSync(path.join(os.tmpdir(), "tt-tour-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", `--remote-debugging-port=${PORT}`, `--user-data-dir=${ud}`, `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0;
const pending = new Map();
const logs = [];
function send(method, params = {}) { return new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }); }
async function ev(expression) { const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 800)); return r.result.value; }
async function shot(name) { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(OUT_DIR, `${prefix}-${name}.png`), Buffer.from(r.data, "base64")); }
try {
  let url;
  for (let i = 0; i < 40; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find((t) => t.type === "page"); if (p) { url = p.webSocketDebuggerUrl; break; } } catch {} await sleep(150); }
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } else if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + JSON.stringify(m.params.exceptionDetails).slice(0, 500)); else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") logs.push("ERR " + JSON.stringify(m.params.args).slice(0, 400)); });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: mobile === "mobile" });
  await send("Page.navigate", { url: pathToFileURL(path.join(ROOT, "tiny-prototype.html")).href });
  await sleep(900);
  if (process.env.START) { await shot("start"); }
  await ev(`(function(){var l=TT.state.listPlayers();var id=l.length?l[0].id:TT.state.createPlayer({name:"Mina",gender:"${process.env.GENDER === "boy" ? "boy" : "girl"}"}).id;var s=document.getElementById("startScreen");if(s){s.classList.remove("show");s.innerHTML="";}document.body.classList.remove("start-open");TT.startGame(id);})()`);
  await sleep(600);
  let places = placesArg === "all" ? await ev("Object.keys(TT.WORLD.PLACES).join(',')") : placesArg;
  places = places.split(",");
  for (const p of places) {
    await ev(`TT.router.goPlace(${JSON.stringify(p)},{silent:true,noScroll:true})`);
    await sleep(1100);
    const m = await ev(`(function(){var s=document.querySelector('#stage').getBoundingClientRect();return {k:TT.stageScale,stage:[Math.round(s.width),Math.round(s.height)],docH:document.documentElement.scrollHeight,winH:innerHeight,docW:document.documentElement.scrollWidth,winW:innerWidth,sceneOn:(document.querySelector('.scene.on')||{}).id}})()`);
    console.log(p.padEnd(11), JSON.stringify(m));
    await shot(p);
  }
  if (logs.length) console.log(logs.join("\n"));
} catch (e) { console.error("FAIL", e.message); process.exitCode = 1; }
finally { try { ws && ws.close(); } catch {} chrome.kill(); }
