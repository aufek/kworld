// Usage: node scripts/shot.mjs <out.png> <width> <height> [setupJsFile] [mobile]
// Opens tiny-prototype.html in headless Chrome, runs optional JS (async IIFE body) and saves a screenshot to verify-out/.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const [out = "shot.png", w = "1280", h = "900", setup, mobile] = process.argv.slice(2);
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "verify-out");
fs.mkdirSync(OUT_DIR, { recursive: true });
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9300 + Math.floor(Math.random() * 500);
const ud = fs.mkdtempSync(path.join(os.tmpdir(), "tt-shot-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", `--remote-debugging-port=${PORT}`, `--user-data-dir=${ud}`, `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const logs = [];
function send(method, params = {}) { return new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }); }
async function ev(expression) { const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 800)); return r.result.value; }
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
  if (!process.env.NOSTART) {
    /* skip the "who is playing" screen: use (or create) a test player, then start the world */
    const gender = process.env.GENDER === "boy" ? "boy" : "girl";
    await ev(`(function(){var l=TT.state.listPlayers();var id=l.length?l[0].id:TT.state.createPlayer({name:"Tester",gender:"${gender}"}).id;var s=document.getElementById("startScreen");if(s){s.classList.remove("show");s.innerHTML="";}document.body.classList.remove("start-open");TT.startGame(id);})()`);
    await sleep(500);
  }
  if (setup) {
    const code = fs.readFileSync(setup, "utf8");
    const r = await ev(`(async()=>{${code}\n})()`);
    if (r !== undefined) console.log("RESULT:", typeof r === "string" ? r : JSON.stringify(r, null, 1));
  }
  await sleep(1600);
  let shotOpts = { format: "png" };
  if (process.env.FULL) {
    const dim = await ev("({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})");
    console.log("page size", JSON.stringify(dim));
    shotOpts = { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: dim.w, height: dim.h, scale: 1 } };
  }
  const r = await send("Page.captureScreenshot", shotOpts);
  fs.writeFileSync(path.join(OUT_DIR, out), Buffer.from(r.data, "base64"));
  console.log("saved", path.join(OUT_DIR, out));
  if (logs.length) console.log(logs.join("\n"));
} catch (e) { console.error("FAIL", e.message); process.exitCode = 1; }
finally { try { ws && ws.close(); } catch {} chrome.kill(); }

