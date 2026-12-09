// Usage: node scripts/play.mjs <scenario.mjs> [width] [height] [mobile]
// Starts the built game (skipping the start screen unless NOSTART=1) and runs a scenario:
//   export default async ({ ev, shot, sleep, mouse, drag, click, rect, log }) => { ... }
// ev(js)          run JS in the page (expression or async body via return)
// shot(name)      save verify-out/<name>.png
// mouse(type,x,y) CDP mouse event (mousePressed / mouseMoved / mouseReleased)
// drag(x1,y1,x2,y2,steps) press, move and release with the real mouse
// click(x,y)      real mouse click
// rect(sel)       bounding rect {x,y,w,h,cx,cy} of the first match
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const [scenario, w = "1024", h = "768", mobile] = process.argv.slice(2);
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "verify-out");
fs.mkdirSync(OUT_DIR, { recursive: true });
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9300 + Math.floor(Math.random() * 500);
const ud = fs.mkdtempSync(path.join(os.tmpdir(), "tt-play-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", `--remote-debugging-port=${PORT}`, `--user-data-dir=${ud}`, `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0;
const pending = new Map();
const logs = [];
function send(method, params = {}) { return new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }); }
async function ev(code) {
  /* try as an expression first, then as a statement body (use `return`) */
  let r = await send("Runtime.evaluate", { expression: `(async()=>(${code}\n))()`, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails && /SyntaxError/.test(JSON.stringify(r.exceptionDetails))) {
    r = await send("Runtime.evaluate", { expression: `(async()=>{${code}\n})()`, returnByValue: true, awaitPromise: true });
  }
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 800));
  return r.result.value;
}
async function shot(name) { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(OUT_DIR, `${name}.png`), Buffer.from(r.data, "base64")); }
async function mouse(type, x, y) { await send("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 }); }
async function drag(x1, y1, x2, y2, steps = 12) {
  await mouse("mouseMoved", x1, y1); await mouse("mousePressed", x1, y1);
  for (let i = 1; i <= steps; i++) { await mouse("mouseMoved", x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps); await sleep(16); }
  await mouse("mouseReleased", x2, y2);
}
async function click(x, y) { await mouse("mouseMoved", x, y); await mouse("mousePressed", x, y); await mouse("mouseReleased", x, y); }
async function rect(sel) { return ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;var b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,cx:b.x+b.width/2,cy:b.y+b.height/2,r:b.right,b:b.bottom}})()`); }
const log = (...a) => console.log(...a);
try {
  let url;
  for (let i = 0; i < 40; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find((t) => t.type === "page"); if (p) { url = p.webSocketDebuggerUrl; break; } } catch {} await sleep(150); }
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } else if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + JSON.stringify(m.params.exceptionDetails).slice(0, 500)); else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") logs.push("ERR " + JSON.stringify(m.params.args).slice(0, 400)); });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: mobile === "mobile" });
  if (mobile === "mobile") await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await send("Page.navigate", { url: pathToFileURL(path.join(ROOT, "tiny-prototype.html")).href });
  await sleep(900);
  if (!process.env.NOSTART) {
    const gender = process.env.GENDER === "boy" ? "boy" : "girl";
    await ev(`(function(){var l=TT.state.listPlayers();var id=l.length?l[0].id:TT.state.createPlayer({name:"Mina",gender:"${gender}"}).id;var s=document.getElementById("startScreen");if(s){s.classList.remove("show");s.innerHTML="";}document.body.classList.remove("start-open");TT.startGame(id);})()`);
    await sleep(600);
  }
  const mod = await import(pathToFileURL(path.resolve(scenario)).href);
  await mod.default({ ev, shot, sleep, mouse, drag, click, rect, log });
  await sleep(200);
  if (logs.length) console.log(logs.join("\n"));
} catch (e) { console.error("FAIL", e.message); process.exitCode = 1; }
finally { try { ws && ws.close(); } catch {} chrome.kill(); }
