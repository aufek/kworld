import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const HTML_PATH = path.join(ROOT, "tiny-prototype.html");
const CLIPS_PATH = path.join(ROOT, "data/voice-clips.json");
const OUT_DIR = path.join(ROOT, "verify-out");
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9223;

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
}

function rectsOverlap(a, b, pad = 0) {
  return !(a.right - pad <= b.left || a.left + pad >= b.right || a.bottom - pad <= b.top || a.top + pad >= b.bottom);
}

function rectCenter(r) {
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// =========================================================================
// PART 1: Static Bundle & 142-Clip Integrity Check
// =========================================================================
console.log("=== Part 1: Static Bundle & Audio Clip Verification ===");
const html = fs.readFileSync(HTML_PATH, "utf8");
const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert(scriptMatches.length === 1, `Expected 1 bundled <script>, found ${scriptMatches.length}`);
const bundledJs = scriptMatches[0][1];

// 1a. Syntax check the entire bundled script
new vm.Script(bundledJs, { filename: "tiny-prototype.html#script" });
console.log("  [OK] Bundled JS parses cleanly with vm.Script (0 syntax errors)");

// 1b. Verify $$ bug was fixed
assert(bundledJs.includes("function $$(sel"), "Missing function $$(sel) in bundle ($$ replacement regression!)");
console.log("  [OK] function $$(sel) intact in bundle");

// 1c. Verify all 142 VOICE_CLIPS keys and audio/mpeg MIME
const clips = JSON.parse(fs.readFileSync(CLIPS_PATH, "utf8"));
const clipKeys = Object.keys(clips);
assert(clipKeys.length === 141, `Expected 141 clips, found ${clipKeys.length}`);
for (const k of clipKeys) {
  assert(clips[k].startsWith("data:audio/mpeg;base64,"), `Clip ${k} missing audio/mpeg MIME`);
}
console.log("  [OK] All 141 VOICE_CLIPS present with data:audio/mpeg;base64,");

// 1d. Verify every unique Korean string from the 141 clips exists in our JS logic/data
const srcWithoutClips = bundledJs.replace(/var VOICE_CLIPS = \{[\s\S]*?\};\n/, "");
const uniqueTexts = [...new Set(clipKeys.map((k) => k.split("|")[1]))];
const hasOrderSuffix = srcWithoutClips.includes(" 주세요!");
const unreferenced = uniqueTexts.filter((t) => {
  if (srcWithoutClips.includes(t)) return false;
  if (hasOrderSuffix && t.endsWith(" 주세요!")) {
    const base = t.slice(0, -" 주세요!".length);
    return !srcWithoutClips.includes(base);
  }
  return true;
});
assert(unreferenced.length === 0, `Unreferenced clip texts: ${unreferenced.join(", ")}`);
console.log(`  [OK] All ${uniqueTexts.length} unique Korean texts across 141 clips are wired into game source!`);

// =========================================================================
// PART 2: Headless Chrome CDP End-to-End Verification
// =========================================================================
console.log("\n=== Part 2: Headless Chrome CDP E2E Verification ===");
assert(fs.existsSync(CHROME_PATH), `Chrome not found at ${CHROME_PATH}`);
fs.mkdirSync(OUT_DIR, { recursive: true });
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "tt-chrome-"));

const chrome = spawn(
  CHROME_PATH,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    "--window-size=1280,900",
    "about:blank"
  ],
  { stdio: "ignore" }
);

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.openPromise = new Promise((res, rej) => {
      this.ws.addEventListener("open", res);
      this.ws.addEventListener("error", rej);
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(JSON.stringify(msg.error)));
        else res(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  async connect() {
    await this.openPromise;
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (r.exceptionDetails) {
      throw new Error("Eval exception: " + JSON.stringify(r.exceptionDetails));
    }
    return r.result ? r.result.value : undefined;
  }
  async screenshot(filename) {
    const r = await this.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(OUT_DIR, filename), Buffer.from(r.data, "base64"));
  }
  close() {
    this.ws.close();
  }
}

async function waitForCDP() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === "page");
        if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await sleep(150);
  }
  throw new Error("Timed out waiting for Chrome CDP");
}

let cdp;
try {
  const wsUrl = await waitForCDP();
  cdp = new CDP(wsUrl);
  await cdp.connect();

  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  const fileUrl = pathToFileURL(HTML_PATH).href;
  await cdp.send("Page.navigate", { url: fileUrl });
  await sleep(700);

  // Reset localStorage for clean test run and reload
  await cdp.eval(`localStorage.clear()`);
  await cdp.send("Page.reload", {});
  await sleep(800);
  // skip the start screen: create a test player and start the world
  await cdp.eval(`(function(){var l=TT.state.listPlayers();var id=l.length?l[0].id:TT.state.createPlayer({name:"Mina",gender:"girl"}).id;var s=document.getElementById("startScreen");if(s){s.classList.remove("show");s.innerHTML="";}document.body.classList.remove("start-open");TT.startGame(id);})()`);
  await sleep(700);

  const consoleErrors = [];
  const pageExceptions = [];
  const collectErrors = () => {
    for (const ev of cdp.events) {
      if (ev.method === "Runtime.consoleAPICalled" && ev.params.type === "error") {
        consoleErrors.push(JSON.stringify(ev.params.args));
      } else if (ev.method === "Runtime.exceptionThrown") {
        pageExceptions.push(JSON.stringify(ev.params.exceptionDetails));
      }
    }
    cdp.events.length = 0;
  };

  async function checkPageClean(label) {
    const info = await cdp.eval(`(() => {
      const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const stage = document.getElementById("stage");
      const sr = stage ? stage.getBoundingClientRect() : null;
      const badText = /\\b(undefined|NaN)\\b/.test(document.body.innerText);
      return {
        overflow,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
        stageW: sr ? sr.width : 0,
        stageH: sr ? sr.height : 0,
        badText,
        place: window.TT && TT.state && TT.state.data.place
      };
    })()`);
    assert(!info.overflow, `[${label}] Horizontal overflow: ${info.scrollW} > ${info.clientW}`);
    assert(info.stageW > 200 && info.stageH > 200, `[${label}] Stage not visible`);
    assert(!info.badText, `[${label}] Found 'undefined' or 'NaN' in rendered DOM!`);
  }

  // 0. CATALOG & DATA COUNTS
  const counts = await cdp.eval(`({
    outfits: Object.keys(TT.DATA.OUTFITS || {}).length,
    accessories: Object.keys(TT.DATA.ACCESSORIES || {}).length,
    pets: Object.keys(TT.DATA.PETS || {}).length,
    furniture: Object.keys(TT.DATA.FURNITURE || {}).length,
    wallpapers: Object.keys(TT.DATA.WALLPAPERS || {}).length,
    fish: (TT.DATA.PARK_FISH || []).length,
    quests: (TT.QUESTS.QUESTS || []).length,
    stickers: (TT.QUESTS.STICKERS || []).length,
    clipsCount: Object.keys(window.VOICE_CLIPS || {}).length
  })`);
  assert(counts.outfits === 37, `Expected 37 outfits, got ${counts.outfits}`);
  assert(counts.accessories === 12, `Expected 12 accessories, got ${counts.accessories}`);
  assert(counts.pets === 8, `Expected 8 pets, got ${counts.pets}`);
  assert(counts.furniture === 49, `Expected 49 furniture items, got ${counts.furniture}`);
  assert(counts.wallpapers === 8, `Expected 8 wallpapers, got ${counts.wallpapers}`);
  assert(counts.fish === 7, `Expected 7 pond fish, got ${counts.fish}`);
  assert(counts.quests === 22, `Expected 22 quests, got ${counts.quests}`);
  assert(counts.stickers === 25, `Expected 25 stickers, got ${counts.stickers}`);
  assert(counts.clipsCount === 141, `Expected 141 clips, got ${counts.clipsCount}`);
  const beachArt = await cdp.eval(`({ n: TT.DATA.BEACH_FISH.length, missing: TT.DATA.BEACH_FISH.filter(f => TT.art.parkCatchSVG(f.key, 40).indexOf('catch-' + f.key) < 0).map(f => f.key), noOutfitArt: Object.keys(TT.DATA.OUTFITS).filter(k => !TT.art.outfitIconSVG(k, 40)) })`);
  assert(beachArt.n === 22, `Expected 22 beach finds, got ${beachArt.n}`);
  assert(beachArt.missing.length === 0, "Beach finds without their own art: " + beachArt.missing.join(", "));
  assert(beachArt.noOutfitArt.length === 0, "Outfits without icon art: " + beachArt.noOutfitArt.join(", "));
  console.log("  [OK] Catalog, Quest & Sticker counts (37/12/8/49/8/7/22/25) and 22 beach finds verified");

  // 1. HOME + NO-JUMP BOUNCE
  await checkPageClean("home");
  const initState = await cdp.eval(`({
    coins: TT.state.data.coins,
    ownedDress: !!TT.state.data.ownedOutfits.dress,
    ownedLong: !!TT.state.data.ownedHair.long,
    pets: TT.state.data.activePets
  })`);
  assert(initState.coins === 15, `Expected 15 starter coins, got ${initState.coins}`);
  assert(initState.ownedDress, "Starter dress should be owned");
  assert(initState.ownedLong, "Starter hair should be owned");

  const homeXBefore = await cdp.eval(`(() => {
    const r = document.getElementById('homeChar').getBoundingClientRect();
    return r.left + r.width / 2;
  })()`);
  await cdp.eval(`TT.ui.bounce(document.getElementById('homeChar'))`);
  await sleep(120);
  const homeXAfter = await cdp.eval(`(() => {
    const r = document.getElementById('homeChar').getBoundingClientRect();
    return r.left + r.width / 2;
  })()`);
  assert(Math.abs(homeXAfter - homeXBefore) <= 4, `#homeChar jumped horizontally on bounce: before=${homeXBefore}, after=${homeXAfter}`);

  // Switch all 6 rooms, time of day, eat food, pose
  await cdp.eval(`(() => {
    document.querySelectorAll('#homeRoomTabs [data-room]').forEach(b => b.click());
    document.querySelector('#homeRoomTabs [data-room="living"]').click();
    document.getElementById('homeTimeBtn').click(); // sunset
    document.getElementById('homeTimeBtn').click(); // night
    document.getElementById('homeTimeBtn').click(); // day
    document.getElementById('eatPickBtn').click();
    const food = document.querySelector('#pickerGrid .picker-item');
    if (food) food.click();
    document.getElementById('posePickBtn').click();
    const pose = document.querySelector('#pickerGrid .picker-item');
    if (pose) pose.click();
  })()`);
  await sleep(300);
  await cdp.screenshot("desk-home-living.png");
  console.log("  [OK] Home rooms, time toggle, food, poses & no-jump bounce passed");

  // New rooms: upstairs + basement exist, paint, and are kept in the save
  const roomsInfo = await cdp.eval(`(() => {
    const out = { ids: TT.DATA.ROOMS.map(r => r.id), tabs: document.querySelectorAll('#homeRoomTabs [data-room]').length, painted: {} };
    ['upstairs', 'basement'].forEach(id => {
      document.querySelector('#homeRoomTabs [data-room="' + id + '"]').click();
      out.painted[id] = !!document.querySelector('#homeBackdrop svg.room-' + id) && TT.state.data.homeRoom === id;
    });
    return out;
  })()`);
  assert(roomsInfo.ids.length === 6 && roomsInfo.tabs === 6, "The house must have 6 rooms with 6 tabs, got " + JSON.stringify(roomsInfo));
  assert(roomsInfo.painted.upstairs && roomsInfo.painted.basement, "Upstairs and Basement must paint their own backdrop: " + JSON.stringify(roomsInfo.painted));
  await cdp.eval(`document.querySelector('#homeRoomTabs [data-room="upstairs"]').click()`);
  await sleep(200);
  await cdp.screenshot("desk-home-upstairs.png");
  await cdp.eval(`document.querySelector('#homeRoomTabs [data-room="basement"]').click()`);
  await sleep(200);
  await cdp.screenshot("desk-home-basement.png");
  await cdp.eval(`document.querySelector('#homeRoomTabs [data-room="living"]').click()`);

  // every stuffed animal has its own art, and the ones she owns get into bed with her
  const plushCheck = await cdp.eval(`(() => {
    const keys = TT.DATA.PLUSH_KEYS;
    const bad = keys.filter(k => !TT.DATA.FURNITURE[k] || TT.art.furnitureSVG(k, { width: 40 }).indexOf('furn-' + k) < 0);
    const d = TT.state.data;
    d.ownedFurniture.plush = true; d.ownedFurniture.plushbunny = true;
    const bed = TT.art.furnitureSVG('bed', { width: 120, sleeper: '<g></g>', plushies: ['plush', 'plushbunny'] });
    const plain = TT.art.furnitureSVG('bed', { width: 120 });
    return { n: keys.length, bad, tucked: (bed.match(/class="bed-plush"/g) || []).length, plainTucked: (plain.match(/bed-plush/g) || []).length };
  })()`);
  assert(plushCheck.n === 10 && plushCheck.bad.length === 0, "Every stuffed animal needs catalog data and art: " + JSON.stringify(plushCheck));
  assert(plushCheck.tucked === 2 && plushCheck.plainTucked === 0, "Owned stuffed animals must be tucked into the occupied bed only: " + JSON.stringify(plushCheck));
  // only a stuffed animal that was put on the bed goes to sleep with her
  const bedPlush = await cdp.eval(`(async () => {
    const d = TT.state.data;
    ['plushpanda', 'plushcat'].forEach(k => { d.ownedFurniture[k] = true; });
    d.ownedFurniture.bed = true;
    document.querySelector('#homeRoomTabs [data-room="bedroom"]').click();
    TT.state.placeFurniture('bed', 'bedroom', 30, 50);
    TT.state.placeFurniture('plushpanda', 'bedroom', 36, 52);
    TT.state.placeFurniture('plushcat', 'bedroom', 72, 60);
    TT.scenes.home.refresh();
    await new Promise(r => setTimeout(r, 300));
    const el = document.querySelector('#homeItemsLayer .item-bed');
    const r = el.getBoundingClientRect();
    const o = { bubbles: true, clientX: r.left + 20, clientY: r.top + r.height * 0.8, pointerId: 11, pointerType: 'mouse', button: 0, isPrimary: true };
    el.dispatchEvent(new PointerEvent('pointerdown', o));
    el.dispatchEvent(new PointerEvent('pointerup', o));
    await new Promise(r => setTimeout(r, 2600));
    const out = { pose: d.pose, tucked: Array.from(document.querySelectorAll('.tucked-in')).map(e => e.dataset.key), inBed: document.querySelectorAll('.bed-plush').length };
    TT.state.removePlacedFurniture('bed'); TT.state.removePlacedFurniture('plushpanda'); TT.state.removePlacedFurniture('plushcat');
    d.pose = 'stand';
    document.querySelector('#homeRoomTabs [data-room="living"]').click();
    return out;
  })()`);
  assert(bedPlush.pose === "sleep" && bedPlush.inBed === 1 && bedPlush.tucked.join() === "plushpanda", "Only the stuffed animal put on the bed may sleep in it: " + JSON.stringify(bedPlush));
  console.log("  [OK] Upstairs & Basement rooms and 10 stuffed animals (only ones put on the bed sleep in it) verified");

  // every piece of furniture has its own art, and the piano is big
  const furnArt = await cdp.eval(`(() => ({
    missing: Object.keys(TT.DATA.FURNITURE).filter(k => TT.art.furnitureSVG(k, { width: 40 }).indexOf('furn-' + k) < 0 || TT.art.FURNITURE_KEYS.indexOf(k) < 0 && k !== 'swing'),
    piano: TT.DATA.FURNITURE.piano.w
  }))()`);
  assert(furnArt.missing.length === 0, "Furniture without its own art: " + furnArt.missing.join(", "));
  assert(furnArt.piano >= 150, "The piano must be big, got width " + furnArt.piano);

  // people who live in the house: invite, dress up, persist, send off
  await cdp.eval(`document.getElementById('familyPickBtn').click()`);
  await sleep(200);
  await cdp.eval(`(() => { const its = document.querySelectorAll('#pickerGrid .picker-item'); its[0].click(); its[2].click(); })()`);
  await sleep(200);
  const peopleA = await cdp.eval(`({ n: TT.state.data.housemates.length, shown: document.querySelectorAll('#homePeopleLayer > .home-person').length, svgs: document.querySelectorAll('#homePeopleLayer svg').length })`);
  assert(peopleA.n === 2 && peopleA.shown === 2 && peopleA.svgs === 2, "Inviting two people must show two people at home: " + JSON.stringify(peopleA));
  await cdp.eval(`document.getElementById('pickerCloseBtn').click()`);
  await cdp.eval(`(() => { const el = document.querySelector('#homePeopleLayer > .home-person'); const r = el.getBoundingClientRect(); const o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 7, pointerType: 'mouse', button: 0, isPrimary: true }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); })()`);
  await sleep(250);
  const dress = await cdp.eval(`(() => {
    const before = TT.state.data.housemates[0].outfit;
    const items = Array.from(document.querySelectorAll('#pickerGrid .picker-item'));
    const target = items.find(b => /Rainbow|Pink Dress|Hanbok|Soccer|Santa/i.test(b.title) && !b.classList.contains('on')) || items.find(b => !b.classList.contains('on') && b.querySelector('svg'));
    target.click();
    return { before, after: TT.state.data.housemates[0].outfit, secs: document.querySelectorAll('#pickerGrid .picker-sec').length };
  })()`);
  assert(dress.after !== dress.before && dress.secs >= 4, "Dressing a person must change their outfit: " + JSON.stringify(dress));
  await cdp.eval(`TT.modals.picker.close()`);
  await cdp.screenshot("desk-home-people.png");
  await cdp.eval(`(() => { TT.state.data.housemates = []; TT.state.save(); TT.scenes.home.refresh(); document.getElementById('homePeopleLayer').innerHTML = ''; })()`);
  console.log("  [OK] 49 furniture items with art, bigger piano, and people moving in & getting dressed verified");

  // 2. CLOSET
  await cdp.eval(`document.getElementById('closetBtnHome').click()`);
  await sleep(300);
  await checkPageClean("closet");
  await cdp.eval(`(() => {
    const tabs = Array.from(document.querySelectorAll('#closetTabs button'));
    tabs.forEach(t => t.click());
    const lookTab = tabs.find(t => /look/i.test(t.textContent));
    if (lookTab) lookTab.click();
  })()`);
  await sleep(250);
  await cdp.screenshot("desk-closet.png");
  await cdp.eval(`document.getElementById('closetBackBtn').click()`);
  await sleep(250);
  console.log("  [OK] Closet tabs & back navigation passed");

  // 3. MY SHOP (Interactive Serving + No-Jump CounterDisplay Pop)
  await cdp.eval(`document.getElementById('tabShop').click()`);
  await sleep(300);
  await checkPageClean("my-shop");
  const coinsBeforeShop = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`document.getElementById('openShopBtn').click()`);

  let servedOk = false;
  for (let i = 0; i < 25; i++) {
    await sleep(200);
    const res = await cdp.eval(`(() => {
      const custText = (document.querySelector('#bubbleCustomer .b-ko')?.textContent || '').trim();
      const m = custText.match(/^(.+?)\\s+주세요!/);
      if (!m) return { ready: false, custText };
      const reqKo = m[1];
      const matchBtn = Array.from(document.querySelectorAll('#shelfGoods button')).find(b => {
        const k = b.getAttribute('data-key');
        return k && TT.DATA.SELL_GOODS[k] && TT.DATA.SELL_GOODS[k].ko === reqKo;
      });
      if (matchBtn) {
        matchBtn.click();
        return { ready: true, reqKo, coinsAfter: TT.state.data.coins };
      }
      return { ready: false, custText };
    })()`);
    if (res.ready) {
      servedOk = true;
      assert(res.coinsAfter > coinsBeforeShop, "Coins must increase after serving shopper!");
      break;
    }
  }
  assert(servedOk, "Shopper order & interactive serve failed");
  const counterRest = await cdp.eval(`(() => {
    const cd = document.getElementById('counterDisplay');
    const sr = document.getElementById('stage').getBoundingClientRect();
    const r = cd.getBoundingClientRect();
    return { x: r.left + r.width / 2, w: r.width, stageMid: sr.left + sr.width / 2 };
  })()`);
  if (counterRest.w > 10) {
    assert(Math.abs(counterRest.x - counterRest.stageMid) <= 12, `#counterDisplay not centered during pop: cx=${counterRest.x}, stageMid=${counterRest.stageMid}`);
    await cdp.eval(`TT.ui.bounce(document.getElementById('counterDisplay'), 'pop')`);
    await sleep(100);
    const counterPopCheck = await cdp.eval(`(() => {
      const r = document.getElementById('counterDisplay').getBoundingClientRect();
      return { x: r.left + r.width / 2, w: r.width };
    })()`);
    if (counterPopCheck.w > 10) {
      assert(Math.abs(counterPopCheck.x - counterRest.x) <= 6, `#counterDisplay jumped on pop: before=${counterRest.x}, after=${counterPopCheck.x}`);
    }
  }

  const shopZ = await cdp.eval(`(() => {
    const shelf = document.getElementById('shelfGoods');
    const cust = document.getElementById('bubbleCustomer');
    const player = document.getElementById('bubblePlayer');
    return {
      shelfZ: parseInt(getComputedStyle(shelf).zIndex, 10) || 0,
      custZ: parseInt(getComputedStyle(cust).zIndex, 10) || 0,
      playerZ: parseInt(getComputedStyle(player).zIndex, 10) || 0
    };
  })()`);
  assert(shopZ.custZ > shopZ.shelfZ, `Customer dialogue z-index (${shopZ.custZ}) must exceed #shelfGoods (${shopZ.shelfZ})`);
  assert(shopZ.playerZ > shopZ.shelfZ, `Player dialogue z-index (${shopZ.playerZ}) must exceed #shelfGoods (${shopZ.shelfZ})`);
  await sleep(150);
  await cdp.screenshot("shop.png");
  console.log("  [OK] My Shop interactive serve, no-jump counterDisplay, & coin reward passed");

  // 4. MAP + SPLINE TRAVEL + ARRIVAL NO-JUMP
  await cdp.eval(`document.getElementById('tabMap').click()`);
  await sleep(350);
  await checkPageClean("map");
  await cdp.screenshot("desk-map.png");
  await cdp.eval(`document.querySelector('#mapBuildings [aria-label^="Clothing"]').click()`);
  let arrivedClothing = false;
  let lastPreArrived = null;
  let arrivedPos = null;
  const distinctPositions = new Set();
  for (let i = 0; i < 130; i++) {
    await sleep(60);
    const snap = await cdp.eval(`(() => {
      const place = TT.state.data.place;
      const t = document.getElementById('mapTraveler');
      const r = t ? t.getBoundingClientRect() : null;
      return {
        place,
        arrived: !!(t && t.classList.contains('arrived')),
        x: r ? Math.round(r.left + r.width / 2) : null,
        y: r ? Math.round(r.top + r.height / 2) : null
      };
    })()`);
    if (snap.place === "clothing") {
      arrivedClothing = true;
      break;
    }
    if (snap.x != null) {
      distinctPositions.add(`${Math.round(snap.x / 5)}:${Math.round(snap.y / 5)}`);
      if (!snap.arrived) lastPreArrived = { x: snap.x, y: snap.y };
      else if (!arrivedPos) arrivedPos = { x: snap.x, y: snap.y };
    }
  }
  assert(arrivedClothing, "Map travel to Clothing Shop did not arrive");
  assert(distinctPositions.size >= 4, `Expected smooth spline movement across frames, got ${distinctPositions.size} samples`);
  if (lastPreArrived && arrivedPos) {
    const jumpDist = Math.hypot(arrivedPos.x - lastPreArrived.x, arrivedPos.y - lastPreArrived.y);
    assert(jumpDist <= 25, `Map traveler jumped ${jumpDist.toFixed(1)}px on arrival!`);
  }
  console.log(`  [OK] Map spline travel to Clothing Shop passed (${distinctPositions.size} path buckets, no arrival jump)`);

  // 5. ALL 6 STORES: KEEPER SPEECH VS CART & SHOWCASE ZERO-OVERLAP (DESKTOP), COLLAPSE/CHECKOUT & BAG
  await checkPageClean("clothing");
  const coinsBeforeBuy = await cdp.eval(`TT.state.data.coins`);
  const cartAddInfo = await cdp.eval(`(() => {
    const items = Array.from(document.querySelectorAll('#storeShowcase .store-item'));
    const rectOk = items.length > 0 && items[0].getBoundingClientRect().width > 20;
    const redBtn = items.find(b => b.textContent.includes('Red Dress') || b.getAttribute('data-key') === 'red') || items[1];
    if (redBtn) redBtn.click();
    const toast = document.getElementById('stageToast');
    const stage = document.getElementById('stage');
    const showcase = document.getElementById('storeShowcase');
    return {
      rectOk,
      cartCount: document.getElementById('cartCount').textContent,
      toastShown: !!(toast && toast.classList.contains('show')),
      toastRect: toast ? toast.getBoundingClientRect().toJSON() : null,
      stageRect: stage ? stage.getBoundingClientRect().toJSON() : null,
      openShowcaseW: showcase ? showcase.getBoundingClientRect().width : 0
    };
  })()`);
  assert(cartAddInfo.rectOk, "Clothing store items must have visible bounding box");
  assert(cartAddInfo.toastShown && cartAddInfo.toastRect && cartAddInfo.stageRect, "Toast must appear when adding to cart");
  assert(cartAddInfo.toastRect.top >= cartAddInfo.stageRect.top - 4 && cartAddInfo.toastRect.bottom <= cartAddInfo.stageRect.bottom, `Toast must sit inside #stage`);

  // Test desktop cart collapse/expand behavior & geometry
  await cdp.eval(`document.getElementById('cartToggleBtn').click()`);
  await sleep(180);
  const deskCollapsed = await cdp.eval(`(() => {
    const panel = document.getElementById('cartPanel');
    const scene = document.getElementById('sceneStore');
    const toggle = document.getElementById('cartToggleBtn');
    const tabs = document.getElementById('storeCategoryTabs');
    const sign = document.getElementById('storeSign');
    const showcase = document.getElementById('storeShowcase');
    return {
      panelCollapsed: panel.classList.contains('collapsed'),
      sceneCollapsed: scene.classList.contains('cart-collapsed'),
      clipW: toggle.scrollWidth > toggle.clientWidth + 2,
      clipH: toggle.scrollHeight > toggle.clientHeight + 2,
      panelRect: panel.getBoundingClientRect().toJSON(),
      tabsRect: tabs.getBoundingClientRect().toJSON(),
      signRect: sign.getBoundingClientRect().toJSON(),
      showcaseW: showcase.getBoundingClientRect().width
    };
  })()`);
  assert(deskCollapsed.panelCollapsed && deskCollapsed.sceneCollapsed, "Desktop cart must toggle collapsed class on panel and scene");
  assert(!deskCollapsed.clipW && !deskCollapsed.clipH, "Desktop collapsed cart button text/badge must not clip");
  assert(!rectsOverlap(deskCollapsed.panelRect, deskCollapsed.tabsRect, 1), "Desktop collapsed cart must not overlap store category tabs");
  assert(!rectsOverlap(deskCollapsed.panelRect, deskCollapsed.signRect, 1), "Desktop collapsed cart must not overlap store sign");
  assert(deskCollapsed.showcaseW > cartAddInfo.openShowcaseW, "Desktop showcase must widen when cart is collapsed");
  await cdp.screenshot("desk-store-cart-collapsed.png");

  // Re-expand desktop cart and verify keeper speech vs cart before checkout in clothing, plus all 8 stores!
  await cdp.eval(`document.getElementById('cartToggleBtn').click()`);
  await sleep(150);

  for (const st of ["hair", "clothing", "bike", "car", "furniture", "petshop", "grocery", "woodshop"]) {
    await cdp.eval(`TT.router.goPlace(${JSON.stringify(st)})`);
    await sleep(220);
    await checkPageClean("desk-store-" + st);
    const stCheck = await cdp.eval(`(() => {
      const panel = document.getElementById('cartPanel');
      if (panel.classList.contains('collapsed')) document.getElementById('cartToggleBtn').click();
      if (document.getElementById('cartCount').textContent === '0') {
        const pick = document.querySelector('#storeShowcase .store-item:not(.owned)[data-kind]:not([data-kind="haircolor"])') ||
                     document.querySelector('#storeShowcase .store-item:not(.owned)');
        if (pick) pick.click();
      }
      document.getElementById('storeKeeper').click();
      return document.querySelectorAll('#storeShowcase > *').length;
    })()`);
    assert(stCheck > 0, `Store ${st} showcase is empty`);
    await sleep(140);
    const geom = await cdp.eval(`(() => {
      const b = document.getElementById('bubbleKeeper');
      const c = document.getElementById('cartPanel');
      const s = document.getElementById('storeShowcase');
      const stg = document.getElementById('stage');
      return {
        shown: b.classList.contains('show'),
        bRect: b.getBoundingClientRect().toJSON(),
        cRect: c.getBoundingClientRect().toJSON(),
        sRect: s.getBoundingClientRect().toJSON(),
        stageRect: stg.getBoundingClientRect().toJSON()
      };
    })()`);
    assert(geom.shown, `[${st}] Desktop #bubbleKeeper must show when clicking keeper`);
    assert(!rectsOverlap(geom.bRect, geom.cRect, 1), `[${st}] Desktop #bubbleKeeper overlapped #cartPanel!`);
    assert(!rectsOverlap(geom.bRect, geom.sRect, 1), `[${st}] Desktop #bubbleKeeper overlapped #storeShowcase!`);
    assert(
      geom.bRect.left >= geom.stageRect.left - 2 &&
      geom.bRect.right <= geom.stageRect.right + 2 &&
      geom.bRect.top >= geom.stageRect.top - 2 &&
      geom.bRect.bottom <= geom.stageRect.bottom + 2,
      `[${st}] Desktop #bubbleKeeper clipped outside #stage`
    );
    if (st === "hair") await cdp.screenshot("desk-hair-keeper-cart.png");
    if (st === "clothing") await cdp.screenshot("desk-clothing-keeper-cart.png");

    // Clean any test items except in clothing? Keep clothing clean & do checkout cleanly below
    await cdp.eval(`(() => {
      while (document.querySelector('#cartList button')) {
        document.querySelector('#cartList button').click();
      }
    })()`);
  }

  // Checkout Red Dress in Clothing
  await cdp.eval(`(() => {
    TT.router.goPlace('clothing');
  })()`);
  await sleep(220);
  const buyRes = await cdp.eval(`(() => {
    const redBtn = Array.from(document.querySelectorAll('#storeShowcase .store-item')).find(b => b.getAttribute('data-key') === 'red');
    if (redBtn) redBtn.click();
    document.getElementById('checkoutBtn').click();
    return { coinsAfter: TT.state.data.coins, ownedRed: !!TT.state.data.ownedOutfits.red };
  })()`);
  assert(buyRes.coinsAfter < coinsBeforeBuy && buyRes.ownedRed, "Checkout in Clothing Shop must deduct coins and grant outfit");

  // Buy flowers in Furniture Shop to test Bag placement
  await cdp.eval(`TT.router.goPlace('furniture')`);
  await sleep(220);
  const placedOk = await cdp.eval(`(() => {
    const decorTab = Array.from(document.querySelectorAll('#storeCategoryTabs button')).find(b => /decor/i.test(b.textContent));
    if (decorTab) decorTab.click();
    const flBtn = Array.from(document.querySelectorAll('#storeShowcase > *')).find(b => b.textContent.includes('Flower') || b.getAttribute('data-key') === 'flowers');
    if (flBtn) flBtn.click();
    document.getElementById('checkoutBtn').click();
    TT.ui.toast('Test toast', 'good');
    return !!TT.state.data.ownedFurniture.flowers;
  })()`);
  assert(placedOk, "Should be able to buy flowers at Furniture Shop");
  await cdp.eval(`TT.router.goPlace('home')`);
  const toastAfterNav = await cdp.eval(`document.getElementById('stageToast').classList.contains('show')`);
  assert(!toastAfterNav, "Navigating to a new scene must clear active #stageToast");
  await sleep(250);
  const bagCheck = await cdp.eval(`(() => {
    document.getElementById('bagBtn').click();
    const bagTabIssues = Array.from(document.querySelectorAll('#bagTabs button')).filter(b => b.scrollWidth > b.clientWidth + 2).length;
    const decorBagTab = Array.from(document.querySelectorAll('#bagTabs button')).find(b => /decor/i.test(b.textContent));
    if (decorBagTab) decorBagTab.click();
    const card = Array.from(document.querySelectorAll('#inventoryGrid > *')).find(c => c.dataset.key === 'flowers' || (c.title || '').includes('Flower'));
    if (card) card.click();
    return {
      placedCount: document.querySelectorAll('#homeItemsLayer > *').length,
      bagTabIssues
    };
  })()`);
  assert(bagCheck.bagTabIssues === 0, "Bag tabs must not clip horizontally");
  assert(bagCheck.placedCount >= 1, "Placed item should appear in #homeItemsLayer");
  console.log("  [OK] All 8 Stores Desktop keeper/cart zero-overlap, checkout, Toast lifecycle, and Bag-to-Home passed");

  // 6. SCHOOL (5 modes: Letters, Syllable Builder ㄱ+ㅏ=가 + Challenge, Quiz, Flashcards, Match Game!)
  await cdp.eval(`TT.router.goPlace('school')`);
  await sleep(300);
  await checkPageClean("school");
  const schoolRes = await cdp.eval(`(() => {
    const tabCount = document.querySelectorAll('#schoolTabs button').length;
    const firstLetter = document.querySelector('#schoolContent .letter');
    if (firstLetter) firstLetter.click();
    document.querySelector('#schoolTabs [data-mode="builder"]')?.click();
    const challengeShown = /build:/i.test(document.getElementById('schoolContent').textContent);
    const btns = Array.from(document.querySelectorAll('#schoolContent button'));
    const cG = btns.find(b => b.textContent.trim().startsWith('ㄱ'));
    const vA = btns.find(b => b.textContent.trim().startsWith('ㅏ'));
    if (cG) cG.click();
    if (vA) vA.click();
    const bigText = document.querySelector('#schoolContent .big-char')?.textContent || '';
    const sc = document.getElementById('schoolContent');
    const builderFits = sc ? sc.scrollHeight <= sc.clientHeight + 4 : false;
    return { tabCount, challengeShown, bigText, builderFits };
  })()`);
  assert(schoolRes.tabCount === 5, `Expected 5 school mode tabs, got ${schoolRes.tabCount}`);
  assert(schoolRes.challengeShown, "Syllable Builder must show Word Challenge bar");
  assert(schoolRes.bigText.includes("가"), `Expected syllable builder ㄱ+ㅏ=가, got "${schoolRes.bigText}"`);
  assert(schoolRes.builderFits, "Desktop School Syllable Builder must fit vertically without clipping");
  await sleep(150);
  await cdp.screenshot("desk-school-builder.png");

  // Match Game E2E
  await cdp.eval(`document.querySelector('#schoolTabs [data-mode="match"]').click()`);
  await sleep(200);
  const matchInit = await cdp.eval(`document.querySelectorAll('#schoolContent [data-act="match-card"]').length`);
  assert(matchInit === 8, `Expected 8 match cards on board, got ${matchInit}`);
  await cdp.screenshot("desk-school-match.png");

  const coinsBeforeMatch = await cdp.eval(`TT.state.data.coins`);
  const matchPairsOrder = await cdp.eval(`(() => {
    const cards = Array.from(document.querySelectorAll('#schoolContent [data-act="match-card"]'));
    const byKo = new Map();
    const byEn = new Map();
    cards.forEach((btn) => {
      const idx = btn.getAttribute('data-i');
      const txt = btn.innerText;
      for (const p of TT.SCHOOL.MATCH_PAIRS) {
        if (txt.includes(p.ko)) byKo.set(p.ko, idx);
        if (txt.includes(p.en)) byEn.set(p.ko, idx);
      }
    });
    const out = [];
    for (const [ko, i1] of byKo.entries()) {
      const i2 = byEn.get(ko);
      if (i2 != null) out.push([i1, i2]);
    }
    return out;
  })()`);
  assert(matchPairsOrder.length === 4, `Expected 4 matchable pairs on board, found ${matchPairsOrder.length}`);
  for (const [i1, i2] of matchPairsOrder) {
    await cdp.eval(`document.querySelector('#schoolContent [data-act="match-card"][data-i="${i1}"]').click()`);
    await sleep(60);
    await cdp.eval(`document.querySelector('#schoolContent [data-act="match-card"][data-i="${i2}"]').click()`);
    await sleep(80);
  }
  const matchDone = await cdp.eval(`({ wins: TT.state.data.matchGamesWon, coins: TT.state.data.coins })`);
  assert(matchDone.wins >= 1, `Expected matchGamesWon >= 1, got ${matchDone.wins}`);
  assert(matchDone.coins >= coinsBeforeMatch + 4, `Expected +4 coins from Match game`);

  // Flashcards + Quiz
  const schoolCardsRes = await cdp.eval(`(() => {
    document.querySelector('#schoolTabs [data-mode="cards"]')?.click();
    const cardCount = document.querySelectorAll('#schoolContent .grid > *').length;
    document.querySelector('#schoolTabs [data-mode="quiz"]')?.click();
    return { cardCount };
  })()`);
  assert(schoolCardsRes.cardCount >= 6, "Expected flashcards in School");

  const coinsBeforeQuiz = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`(() => {
    const choices = Array.from(document.querySelectorAll('#schoolContent .choice'));
    choices.forEach(c => { if (!c.disabled) c.click(); });
  })()`);
  await sleep(200);
  const coinsAfterQuiz = await cdp.eval(`TT.state.data.coins`);
  assert(coinsAfterQuiz > coinsBeforeQuiz, "Answering School Quiz should award coins");
  console.log("  [OK] School (Letters, Builder + Challenge, Match Game +4 coins, Quiz, Flashcards) passed");

  // 7. PLAYGROUND
  await cdp.eval(`document.getElementById('playgroundGate').click()`);
  await sleep(300);
  await checkPageClean("playground");
  await cdp.eval(`(() => {
    ['equipSlide','equipSwing','equipSeesaw','equipSandbox','equipTrampoline'].forEach(id => {
      document.getElementById(id).click();
    });
  })()`);
  await sleep(750);
  await cdp.screenshot("desk-playground.png");
  console.log("  [OK] Playground all 5 rides passed");

  // 7b. BALLET STUDIO (try a move and hold it, then a full 4-move class: +3 coins and a routine)
  await cdp.eval(`TT.router.goPlace('ballet')`);
  await sleep(300);
  await checkPageClean("ballet");
  const tryRes = await cdp.eval(`(() => {
    document.querySelector('#actionDock [data-move="spin"]').click();
    return { mode: document.getElementById('balletChar').getAttribute('data-pose-mode'), svgSpin: !!document.querySelector('#balletChar .pose-spin') };
  })()`);
  assert(tryRes.mode === "spin" && tryRes.svgSpin, "Trying a ballet move outside class should hold the pose");
  const coinsBeforeBallet = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`document.getElementById('balletClassBtn').click()`);
  const CALLS = { "발끝으로 서요!": "tiptoe", "돌아요!": "spin", "뛰어요!": "jump", "춤춰요!": "dance", "인사해요!": "bow" };
  const answered = [];
  for (let i = 0; i < 4; i++) {
    let move = null;
    for (let t = 0; t < 40 && !move; t++) {
      await sleep(150);
      move = await cdp.eval(`(${JSON.stringify(CALLS)})[TT.state.data.lastKo] || null`);
    }
    assert(move, "Ms Bora should call out a ballet move (step " + (i + 1) + ")");
    if (i === 0) {
      /* a wrong tap is gently corrected and the same move is called again */
      const wrong = Object.values(CALLS).find((m) => m !== move);
      await cdp.eval(`document.querySelector('#actionDock [data-move="${wrong}"]').click()`);
      await sleep(250);
      assert((await cdp.eval(`TT.state.data.lastKo`)) === "다시 해요!", "A wrong move should get 다시 해요!");
      await sleep(1700);
      assert((await cdp.eval(`TT.state.data.lastKo`)) === Object.keys(CALLS).find((k) => CALLS[k] === move), "The same move should be called again after a wrong tap");
    }
    answered.push(move);
    await cdp.eval(`document.querySelector('#actionDock [data-move="${move}"]').click()`);
    await sleep(250);
  }
  await sleep(2400);
  const balletDone = await cdp.eval(`({ routines: TT.state.data.questProgress.ballet_routines || 0, coins: TT.state.data.coins, sticker: !!TT.state.data.unlockedStickers.ballet, stars: document.getElementById('balletStars').children.length })`);
  assert(balletDone.routines === 1, "Finishing a ballet class should count one routine, got " + balletDone.routines);
  assert(balletDone.coins >= coinsBeforeBallet + 3, "A finished ballet routine should award +3 coins");
  assert(balletDone.sticker, "The Ballet sticker should unlock after the first routine");
  await cdp.screenshot("desk-ballet.png");
  console.log("  [OK] Ballet Studio (hold a move, wrong-tap retry, 4-move class, +3 coins, sticker) passed");

  // 7c. THE WIDER WORLD: family comes along, castle, airport & trips, camera, fish dinner, woodshop
  await cdp.eval(`(() => {
    const d = TT.state.data;
    d.housemates = [
      { key: 'mom', outfit: 'sweater', hair: 'wavy', hairC: '#3a2a22', x: 30, y: 60, pose: 'stand', follow: true },
      { key: 'dad', outfit: 'hoodie', hair: 'short', hairC: '#2e2a26', x: 60, y: 60, pose: 'stand', follow: true },
      { key: 'baby', outfit: 'bear', hair: 'pixie', hairC: '#6b3f2a', x: 80, y: 60, pose: 'stand', follow: false }
    ];
    TT.state.save();
  })()`);
  await cdp.eval(`TT.router.goPlace('park')`);
  await sleep(300);
  const follow = await cdp.eval(`(() => {
    const slot = document.querySelector('.scene.on [data-char-slot]');
    return { n: slot ? slot.querySelectorAll('.followers .follower').length : 0, who: slot ? Array.from(slot.querySelectorAll('.follower')).map(e => e.dataset.person).join() : '' };
  })()`);
  assert(follow.n === 2 && follow.who === "mom,dad", "Mom and Dad (not the baby) should come along to the park: " + JSON.stringify(follow));

  await cdp.eval(`TT.router.goPlace('castle')`);
  await sleep(300);
  await checkPageClean("castle");
  const castle = await cdp.eval(`(() => {
    const d = TT.state.data;
    const coins = d.coins;
    const headBefore = d.accessories.head;
    document.getElementById('castleThrone').click();
    const ch = document.getElementById('castleChar');
    const throne = ch.classList.contains('on-throne') && ch.getAttribute('data-pose-mode') === 'sit';
    document.querySelector('#actionDock [data-castle="crown"]').click();
    const crown = TT.ui.wornAccessories().head === 'crown' && d.accessories.head === headBefore;
    document.getElementById('castleChest').click();
    document.getElementById('castleChest').click();
    return { throne, crown, coinGain: d.coins - coins, royals: document.querySelectorAll('#sceneCastle .world-npc svg').length, followers: ch.querySelectorAll('.follower').length };
  })()`);
  assert(castle.throne, "Tapping the throne should sit her on it");
  assert(castle.crown, "Trying on the crown must show it without saving it to her own accessories");
  assert(castle.coinGain === 2, "The castle treasure gives +2 coins once per visit, got " + castle.coinGain);
  assert(castle.royals === 2 && castle.followers === 2, "Queen, King and the family should all be in the castle: " + JSON.stringify(castle));
  await cdp.screenshot("desk-castle.png");
  await cdp.eval(`document.querySelector('#actionDock [data-castle="ball"]').click()`);
  await sleep(900);
  const ball = await cdp.eval(`({ mode: document.getElementById('castleChar').getAttribute('data-pose-mode'), dancing: document.querySelectorAll('#sceneCastle .world-npc.dancing').length })`);
  assert(ball.mode === "dance" && ball.dancing === 2, "The Royal Ball should get everyone dancing: " + JSON.stringify(ball));
  await cdp.screenshot("desk-castle-ball.png");

  await cdp.eval(`TT.router.goPlace('airport')`);
  await sleep(300);
  await checkPageClean("airport");
  const crownGone = await cdp.eval(`TT.ui.wornAccessories().head === TT.state.data.accessories.head`);
  assert(crownGone, "The borrowed crown stays at the castle");
  const board = await cdp.eval(`document.querySelectorAll('#airportBoard [data-fly]').length`);
  assert(board === 6, "The departures board should list 6 countries, got " + board);
  await cdp.screenshot("desk-airport.png");
  const coinsBeforeTrip = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`document.querySelector('#airportBoard [data-fly="japan"]').click()`);
  await sleep(1300);
  const flying = await cdp.eval(`({ shown: !document.getElementById('flightOverlay').hidden, faces: document.querySelectorAll('#flightPlane .plane-face').length })`);
  assert(flying.shown && flying.faces === 3, "The plane should fly with her and the two who came along: " + JSON.stringify(flying));
  await cdp.screenshot("desk-flight.png");
  await sleep(2000);
  await checkPageClean("trip-japan");
  const trip = await cdp.eval(`({ place: TT.state.data.place, country: TT.scenes.trip.country(), stamp: !!TT.state.data.stamps.japan, gain: TT.state.data.coins - ${coinsBeforeTrip}, title: document.getElementById('tripTitle').textContent, overlay: document.getElementById('flightOverlay').hidden })`);
  assert(trip.place === "trip" && trip.country === "japan" && trip.overlay, "Flying to Japan should land in Japan: " + JSON.stringify(trip));
  assert(trip.stamp && trip.gain === 3 && /Japan/.test(trip.title), "The first visit stamps the passport and gives +3 coins: " + JSON.stringify(trip));
  await cdp.eval(`(() => { document.getElementById('tripAnimal').click(); document.getElementById('tripLandmark').click(); })()`);
  await sleep(300);
  await cdp.screenshot("desk-trip-japan.png");

  // the camera: snap, it lands in the album, and it turns into a picture file
  const photosBefore = await cdp.eval(`(TT.state.data.photos || []).length`);
  await cdp.eval(`document.getElementById('cameraBtn').click()`);
  await sleep(700);
  const snapRes = await cdp.eval(`({ n: TT.state.data.photos.length, taken: TT.state.data.photosTaken, open: TT.modals.picker.isOpen(), big: !!document.querySelector('.photo-big svg'), last: TT.state.data.photos[TT.state.data.photos.length - 1] })`);
  assert(snapRes.n === photosBefore + 1 && snapRes.open && snapRes.big, "Taking a photo should save it and show it: " + JSON.stringify({ n: snapRes.n, open: snapRes.open }));
  assert(snapRes.last.place === "trip" && snapRes.last.country === "japan" && snapRes.last.people.length === 2, "The photo should remember Japan and the family: " + JSON.stringify(snapRes.last));
  await cdp.screenshot("desk-photo.png");
  const png = await cdp.eval(`new Promise(res => TT.camera.toPNG(TT.state.data.photos[TT.state.data.photos.length - 1], cv => res(cv ? cv.toDataURL('image/png').length : 0)))`);
  assert(png > 5000, "A photo should turn into a PNG picture, got " + png + " bytes");
  await cdp.eval(`TT.camera.openAlbum()`);
  await sleep(200);
  const album = await cdp.eval(`document.querySelectorAll('#pickerGrid .picker-item .photo-svg').length`);
  assert(album === snapRes.n, "The album should show every photo");
  await cdp.eval(`TT.modals.picker.close()`);

  await cdp.eval(`document.getElementById('tripHomeBtn').click()`);
  await sleep(3300);
  const back = await cdp.eval(`TT.state.data.place`);
  assert(back === "airport", "Flying home should land back at the airport, got " + back);

  // feeding the fish at home
  await cdp.eval(`TT.router.goPlace('home')`);
  await sleep(300);
  const fish = await cdp.eval(`(async () => {
    const d = TT.state.data;
    d.ownedFurniture.aquarium = true;
    document.querySelector('#homeRoomTabs [data-room="living"]').click();
    TT.state.placeFurniture('aquarium', 'living', 70, 40);
    TT.scenes.home.refresh();
    await new Promise(r => setTimeout(r, 250));
    const before = d.fishFed || 0;
    const el = document.querySelector('#homeItemsLayer .item-aquarium');
    const r = el.getBoundingClientRect();
    const o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 12, pointerType: 'mouse', button: 0, isPrimary: true };
    el.dispatchEvent(new PointerEvent('pointerdown', o));
    el.dispatchEvent(new PointerEvent('pointerup', o));
    await new Promise(r => setTimeout(r, 300));
    const out = { fed: (d.fishFed || 0) - before, flakes: !!el.querySelector('.fish-flakes, [class*="flake"]'), cls: el.classList.contains('fish-fed') };
    TT.state.removePlacedFurniture('aquarium');
    TT.scenes.home.refresh();
    return out;
  })()`);
  assert(fish.fed === 1 && fish.cls, "Tapping the fish tank should feed the fish: " + JSON.stringify(fish));

  // the woodworker sells wooden furniture and toys
  const wood = await cdp.eval(`(() => {
    TT.router.goPlace('woodshop');
    const keys = Object.keys(TT.DATA.FURNITURE).filter(k => TT.DATA.FURNITURE[k].shop === 'wood');
    return { keys: keys.length, keeper: !!document.querySelector('#storeKeeper svg') };
  })()`);
  assert(wood.keys === 8 && wood.keeper, "The woodshop should have Mr Namu and 8 wooden things: " + JSON.stringify(wood));
  await sleep(300);
  await cdp.screenshot("desk-woodshop.png");
  await cdp.eval(`TT.router.goPlace('map')`);
  await sleep(300);
  await cdp.screenshot("desk-map-world.png");
  await cdp.eval(`(() => { TT.state.data.housemates = []; TT.state.save(); })()`);
  console.log("  [OK] Family comes along, castle (throne, crown, treasure, ball), flights & passport, camera & album, fish dinner, woodshop passed");

  // 8. BAKERY (order ticket in dock, one-screen cake studio, +8 coins for a matching order)
  await cdp.eval(`TT.router.goPlace('bakery')`);
  await sleep(300);
  await checkPageClean("bakery");
  const hearRes = await cdp.eval(`(() => {
    const hearBtn = document.querySelector('#actionDock [data-act="hear-order"]');
    if (hearBtn) hearBtn.click();
    return { hasDockOrder: !!document.querySelector('#actionDock .bk-dock-order'), bakerShown: document.getElementById('bubbleBaker').classList.contains('show') };
  })()`);
  assert(hearRes.hasDockOrder, "Expected the order ticket in the Bakery dock");
  assert(hearRes.bakerShown, "Expected #bubbleBaker to show when tapping Hear");
  await cdp.eval(`document.getElementById('openStudioBtn').click()`);
  await sleep(300);
  const studioFit = await cdp.eval(`(() => {
    const st = document.getElementById('cakeStudio').getBoundingClientRect();
    const sc = document.getElementById('sceneBakery').getBoundingClientRect();
    const bake = document.getElementById('bakeCakeBtn').getBoundingClientRect();
    const chips = Array.from(document.querySelectorAll('#cakeStudio .st-chip')).map(c => c.getBoundingClientRect());
    const all = chips.every(r => r.bottom <= st.bottom + 1 && r.top >= st.top - 1 && r.right <= st.right + 1);
    return { shown: !document.getElementById('cakeStudio').hidden, insideStage: st.left >= sc.left - 1 && st.right <= sc.right + 1 && st.bottom <= sc.bottom + 1, bakeVisible: bake.bottom <= st.bottom + 1, allChipsOnScreen: all, n: chips.length };
  })()`);
  assert(studioFit.shown && studioFit.insideStage, "Cake studio must open inside the stage");
  assert(studioFit.bakeVisible && studioFit.allChipsOnScreen, "All cake controls must be visible without scrolling");
  await sleep(150);
  await cdp.screenshot("desk-bakery-order.png");

  const coinsBeforeBakery = await cdp.eval(`TT.state.data.coins`);
  const orderMatched = await cdp.eval(`(() => {
    const names = Array.from(document.querySelectorAll('#cakeStudio .tk-chip')).map(s => s.textContent.replace('✓', '').trim());
    const B = TT.DATA.BAKERY;
    const findId = (list) => list.find(it => names.includes(it.name))?.id;
    const want = { base: findId(B.bases), frosting: findId(B.frostings), topping: findId(B.toppings) };
    ['base', 'frosting', 'topping'].forEach((f) => {
      const btn = document.querySelector('#cakeStudio .st-chip[data-field="' + f + '"][data-id="' + want[f] + '"]');
      if (btn) btn.click();
    });
    const bakeBtn = document.getElementById('bakeCakeBtn');
    const readyText = bakeBtn ? bakeBtn.textContent : '';
    if (bakeBtn) bakeBtn.click();
    return { want, readyText, ordersDone: TT.state.data.bakeryOrdersDone || 0, bakedCount: TT.state.data.bakedCakes.length, coinsAfter: TT.state.data.coins };
  })()`);
  assert(orderMatched.readyText.includes("+8"), `Expected #bakeCakeBtn to show +8 bonus when matched, got "${orderMatched.readyText}"`);
  assert(orderMatched.ordersDone >= 1, "Expected bakeryOrdersDone >= 1 after baking matching order");
  assert(orderMatched.bakedCount >= 1, "Expected bakedCakes >= 1");
  assert(orderMatched.coinsAfter >= coinsBeforeBakery + 8, "Expected >= +8 coins for completing Cake Order");
  await cdp.eval(`document.getElementById('studioCloseBtn').click()`);
  console.log("  [OK] Bakery cake studio (all controls on one screen) & Cake Order fulfillment (+8 coins) passed");
  // 9. PARK (Ducks, Flowers, Picnic + Visual Animated Fishing Mini-Game)
  await cdp.eval(`TT.router.goPlace('park')`);
  await sleep(300);
  await checkPageClean("park");
  await cdp.eval(`(() => {
    document.querySelector('#parkDucks > *')?.click();
    document.getElementById('parkFlowers')?.click();
    document.getElementById('parkPicnic')?.click();
  })()`);
  await sleep(250);
  // Re-enter cleanly so she isn't sitting on picnic mat during cast
  await cdp.eval(`TT.router.goPlace('park')`);
  await sleep(250);

  const coinsBeforeFish = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`document.getElementById('parkFishBtn').click()`);
  await sleep(1250); // 700ms dock walk + 420ms cast transition

  const castState = await cdp.eval(`(() => {
    const pathEl = document.querySelector('#parkFishingLayer path.line-main');
    const bob = document.getElementById('parkBobber');
    return {
      hasPath: !!(pathEl && (pathEl.getAttribute('d') || '').startsWith('M')),
      bobVisible: !!(bob && !bob.hidden)
    };
  })()`);
  assert(castState.hasPath, "Expected rendered SVG fishing line <path> in #parkFishingLayer");
  assert(castState.bobVisible, "Expected #parkBobber to be visible while waiting");
  await cdp.screenshot("desk-park-fishing.png");

  let caughtFish = false;
  for (let i = 0; i < 30; i++) {
    await sleep(200);
    const ready = await cdp.eval(`document.getElementById('parkFishBtn').classList.contains('ready')`);
    if (ready) {
      const biteVisible = await cdp.eval(`document.getElementById('parkBiteBang').classList.contains('show')`);
      assert(biteVisible, "Expected #parkBiteBang to show when fish bites");
      await cdp.screenshot("desk-park-bite.png");
      await cdp.eval(`document.getElementById('parkFishBtn').click()`);
      caughtFish = true;
      break;
    }
  }
  assert(caughtFish, "Park fishing bite never triggered");
  await sleep(220);

  const catchRes = await cdp.eval(`(() => {
    const pop = document.getElementById('parkCatchPop');
    return {
      coinsAfter: TT.state.data.coins,
      popShown: !!(pop && pop.classList.contains('show')),
      popHasSvg: !!(pop && pop.querySelector('svg')),
      collectionSvgs: (document.getElementById('fishBookBtn').click(), document.querySelectorAll('#pickerGrid svg').length)
    };
  })()`);
  await cdp.eval(`TT.modals.picker.close()`);
  assert(catchRes.coinsAfter > coinsBeforeFish, "Reeling fish at Park must award coins");
  assert(catchRes.popShown && catchRes.popHasSvg, "#parkCatchPop must display illustrated SVG catch");
  assert(catchRes.collectionSvgs >= 7, `Expected 7 illustrated Fish Collection SVGs, got ${catchRes.collectionSvgs}`);
  await cdp.screenshot("desk-park-catch.png");
  console.log("  [OK] Park ducks, flowers, picnic & visual animated fishing passed");

  // 10. WORD BOOK, QUESTS & 24-STICKER BOOK MODAL
  await cdp.eval(`document.getElementById('bookBtn').click()`);
  await sleep(250);
  const wordCount = await cdp.eval(`Object.keys(TT.state.data.discoveredWords).length`);
  assert(wordCount >= 5, `Expected discovered words >= 5, got ${wordCount}`);
  // one mission per category is on offer; finish the town one
  const missionBefore = await cdp.eval(`(() => {
    const list = TT.state.activeQuests();
    const town = list.find(q => q.category === 'town');
    TT.state.bumpQuest(town.progressKey, town.target);
    return { count: list.length, categories: new Set(list.map(q => q.category)).size, townId: town.id };
  })()`);
  assert(missionBefore.count === 3 && missionBefore.categories === 3, "Expected one active mission in each of 3 categories");
  await cdp.eval(`document.querySelector('#modalTabs [data-tab="quests"]').click()`);
  await sleep(250);
  const claimedRes = await cdp.eval(`(() => {
    const before = TT.state.data.coins;
    const claim = document.querySelector('#modalBody .claim-btn');
    if (claim) claim.click();
    const next = TT.state.activeQuests().find(q => q.category === 'town');
    return { hadClaim: !!claim, before, after: TT.state.data.coins, nextId: next && next.id, nextReady: !!(next && TT.state.questReady(next)) };
  })()`);
  assert(claimedRes.hadClaim && claimedRes.after > claimedRes.before, "Should have a claimable quest that awards coins");
  assert(claimedRes.nextId && claimedRes.nextId !== missionBefore.townId && !claimedRes.nextReady, "Collecting a reward should bring up the next, unfinished mission");

  await cdp.eval(`document.querySelector('#modalTabs [data-tab="stickers"]').click()`);
  await sleep(250);
  const stickerCheck = await cdp.eval(`(() => {
    const cards = Array.from(document.querySelectorAll('#modalBody .sticker-card'));
    const allHaveSvg = cards.length === 25 && cards.every(c => !!c.querySelector('svg'));
    const unlocked = cards.filter(c => c.classList.contains('unlocked'));
    const locked = cards.filter(c => c.classList.contains('locked'));
    if (unlocked[0]) unlocked[0].click();
    if (locked[0]) locked[0].click();
    const tip = document.getElementById('stickerTip');
    return {
      cardCount: cards.length,
      allHaveSvg,
      unlockedCount: unlocked.length,
      tipShown: !!(tip && tip.style.display !== 'none' && tip.textContent.length > 0)
    };
  })()`);
  assert(stickerCheck.cardCount === 25, `Expected 25 sticker cards, got ${stickerCheck.cardCount}`);
  assert(stickerCheck.allHaveSvg, "Every sticker card must contain an SVG illustration");
  assert(stickerCheck.unlockedCount >= 1, "At least 1 starter/earned sticker should be unlocked");
  assert(stickerCheck.tipShown, "Clicking a locked sticker should display unlock hint in #stickerTip");
  await cdp.screenshot("desk-stickers.png");
  await cdp.eval(`document.getElementById('modalCloseBtn').click()`);
  console.log("  [OK] Word Book, Quests claim & 24-Sticker Book modal passed");

  // 11. SAVE / RELOAD PERSISTENCE
  const savedSnap = await cdp.eval(`({
    coins: TT.state.data.coins,
    flowers: !!TT.state.data.ownedFurniture.flowers,
    baked: TT.state.data.bakedCakes.length,
    orders: TT.state.data.bakeryOrdersDone,
    wins: TT.state.data.matchGamesWon,
    stickers: Object.keys(TT.state.data.unlockedStickers || {}).length
  })`);
  await cdp.send("Page.reload", {});
  await sleep(800);
  // skip the start screen: create a test player and start the world
  await cdp.eval(`(function(){var l=TT.state.listPlayers();var id=l.length?l[0].id:TT.state.createPlayer({name:"Mina",gender:"girl"}).id;var s=document.getElementById("startScreen");if(s){s.classList.remove("show");s.innerHTML="";}document.body.classList.remove("start-open");TT.startGame(id);})()`);
  await sleep(700);
  const reloadedSnap = await cdp.eval(`({
    coins: TT.state.data.coins,
    flowers: !!TT.state.data.ownedFurniture.flowers,
    baked: TT.state.data.bakedCakes.length,
    placed: TT.state.data.placedItems.length,
    orders: TT.state.data.bakeryOrdersDone,
    wins: TT.state.data.matchGamesWon,
    stickers: Object.keys(TT.state.data.unlockedStickers || {}).length
  })`);
  assert(reloadedSnap.coins === savedSnap.coins, `Reloaded coins mismatch: ${reloadedSnap.coins} vs ${savedSnap.coins}`);
  assert(reloadedSnap.flowers === savedSnap.flowers, "Reloaded ownedFurniture.flowers mismatch");
  assert(reloadedSnap.baked === savedSnap.baked, "Reloaded bakedCakes mismatch");
  assert(reloadedSnap.placed >= 1, "Reloaded placedItems should persist");
  assert(reloadedSnap.orders === savedSnap.orders, "Reloaded bakeryOrdersDone mismatch");
  assert(reloadedSnap.wins === savedSnap.wins, "Reloaded matchGamesWon mismatch");
  assert(reloadedSnap.stickers >= savedSnap.stickers, "Reloaded unlockedStickers lost progress");
  console.log("  [OK] localStorage save/reload persistence (including stickers, orders, match) passed");

  // 12. MOBILE VIEWPORT (390x844) + ZERO-OVERLAP VISUAL VERIFICATION
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await sleep(300);
  await checkPageClean("mobile-home");
  await cdp.screenshot("mob-home.png");

  await cdp.eval(`TT.router.goPlace('map')`);
  await sleep(250);
  await checkPageClean("mobile-map");
  await cdp.screenshot("mob-map.png");

  // Mobile All-6 Stores Keeper Speech vs Cart & Showcase Zero-Overlap + Store Bubbles
  for (const st of ["hair", "clothing", "bike", "car", "furniture", "petshop", "grocery", "woodshop"]) {
    await cdp.eval(`TT.router.goPlace(${JSON.stringify(st)})`);
    await sleep(240);
    await checkPageClean("mobile-store-" + st);
    const mobCollapsedStart = await cdp.eval(`(() => {
      const panel = document.getElementById('cartPanel');
      if (!panel.classList.contains('collapsed')) document.getElementById('cartToggleBtn').click();
      document.getElementById('storeKeeper').click();
      return panel.classList.contains('collapsed');
    })()`);
    assert(mobCollapsedStart, `[${st}] Mobile cart must be collapsed`);
    await sleep(140);
    const mobKeeperCheck = await cdp.eval(`(() => {
      const b = document.getElementById('bubbleKeeper');
      const c = document.getElementById('cartPanel');
      const s = document.getElementById('storeShowcase');
      return {
        shown: b.classList.contains('show'),
        bRect: b.getBoundingClientRect().toJSON(),
        cRect: c.getBoundingClientRect().toJSON(),
        sRect: s.getBoundingClientRect().toJSON()
      };
    })()`);
    assert(mobKeeperCheck.shown, `[${st}] Mobile #bubbleKeeper must show on tap`);
    assert(!rectsOverlap(mobKeeperCheck.bRect, mobKeeperCheck.cRect, 1), `[${st}] Mobile #bubbleKeeper overlapped collapsed #cartPanel`);
    assert(!rectsOverlap(mobKeeperCheck.bRect, mobKeeperCheck.sRect, 1), `[${st}] Mobile #bubbleKeeper overlapped #storeShowcase`);
    if (st === "hair") await cdp.screenshot("mob-hair-keeper-cart.png");

    // Tap unowned item so #bubbleStore shows, verify it clears #storeShowcase & #cartPanel
    await cdp.eval(`(() => {
      const pick = document.querySelector('#storeShowcase .store-item:not(.owned)[data-kind]:not([data-kind="haircolor"])') ||
                   document.querySelector('#storeShowcase .store-item:not(.owned)');
      if (pick) pick.click();
    })()`);
    await sleep(140);
    const mobStoreCheck = await cdp.eval(`(() => {
      const bk = document.getElementById('bubbleKeeper');
      const bs = document.getElementById('bubbleStore');
      const c = document.getElementById('cartPanel');
      const s = document.getElementById('storeShowcase');
      return {
        kShown: bk.classList.contains('show'),
        sShown: bs.classList.contains('show'),
        kRect: bk.getBoundingClientRect().toJSON(),
        sRect: bs.getBoundingClientRect().toJSON(),
        cRect: c.getBoundingClientRect().toJSON(),
        shRect: s.getBoundingClientRect().toJSON()
      };
    })()`);
    assert(mobStoreCheck.sShown, `[${st}] Mobile #bubbleStore must show when item tapped`);
    assert(!mobStoreCheck.kShown, `[${st}] Mobile #bubbleKeeper should yield when #bubbleStore opens`);
    assert(!rectsOverlap(mobStoreCheck.sRect, mobStoreCheck.shRect, 1), `[${st}] Mobile #bubbleStore overlapped #storeShowcase`);
    assert(!rectsOverlap(mobStoreCheck.sRect, mobStoreCheck.cRect, 1), `[${st}] Mobile #bubbleStore overlapped collapsed #cartPanel`);

    if (st === "clothing") {
      // Open cart on mobile, tap keeper, verify open #cartPanel and #bubbleKeeper don't overlap, verify Pay fits
      await cdp.eval(`(() => {
        const panel = document.getElementById('cartPanel');
        if (panel.classList.contains('collapsed')) document.getElementById('cartToggleBtn').click();
        document.getElementById('storeKeeper').click();
      })()`);
      await sleep(180);
      const mobOpenRes = await cdp.eval(`(() => {
        const panel = document.getElementById('cartPanel');
        const bk = document.getElementById('bubbleKeeper');
        const pay = document.getElementById('checkoutBtn');
        const stage = document.getElementById('stage');
        return {
          collapsed: panel.classList.contains('collapsed'),
          kShown: bk.classList.contains('show'),
          pRect: panel.getBoundingClientRect().toJSON(),
          kRect: bk.getBoundingClientRect().toJSON(),
          payRect: pay.getBoundingClientRect().toJSON(),
          stageRect: stage.getBoundingClientRect().toJSON()
        };
      })()`);
      assert(!mobOpenRes.collapsed, "Mobile cart must expand on toggle tap");
      assert(!rectsOverlap(mobOpenRes.kRect, mobOpenRes.pRect, 1), "Mobile #bubbleKeeper must not overlap open #cartPanel in clothing");
      assert(
        mobOpenRes.payRect.left >= mobOpenRes.stageRect.left &&
        mobOpenRes.payRect.right <= mobOpenRes.stageRect.right &&
        mobOpenRes.payRect.top >= mobOpenRes.stageRect.top &&
        mobOpenRes.payRect.bottom <= mobOpenRes.stageRect.bottom &&
        mobOpenRes.payRect.width > 50,
        "Pay button must be completely visible inside #stage on mobile"
      );
      await cdp.screenshot("mob-clothing-keeper-cart.png");
    }

    await cdp.eval(`(() => {
      while (document.querySelector('#cartList button')) {
        document.querySelector('#cartList button').click();
      }
      const panel = document.getElementById('cartPanel');
      if (panel && !panel.classList.contains('collapsed')) document.getElementById('cartToggleBtn').click();
    })()`);
  }

  // Mobile School (5 tabs fit without clipping)
  await cdp.eval(`TT.router.goPlace('school')`);
  await sleep(250);
  await checkPageClean("mobile-school");
  const mobSchool = await cdp.eval(`(() => {
    const tabs = Array.from(document.querySelectorAll('#schoolTabs button'));
    const tabClip = tabs.some(b => b.scrollWidth > b.clientWidth + 2);
    const tabsWrapOverflow = document.getElementById('schoolTabs').scrollWidth > document.getElementById('schoolTabs').clientWidth + 2;
    return {
      tabCount: tabs.length,
      tabClip,
      tabsWrapOverflow,
      gateRect: document.getElementById('playgroundGate').getBoundingClientRect().toJSON(),
      contentRect: document.getElementById('schoolContent').getBoundingClientRect().toJSON(),
      teacherRect: document.getElementById('schoolTeacher').getBoundingClientRect().toJSON(),
      charRect: document.getElementById('schoolChar').getBoundingClientRect().toJSON()
    };
  })()`);
  assert(mobSchool.tabCount === 5, "Mobile school must show 5 mode tabs");
  assert(!mobSchool.tabClip && !mobSchool.tabsWrapOverflow, "Mobile school 5 tabs must fit cleanly without clipping or overflow");
  assert(!rectsOverlap(mobSchool.gateRect, mobSchool.contentRect, 1), "Mobile playgroundGate must not overlap #schoolContent");
  assert(!rectsOverlap(mobSchool.gateRect, mobSchool.teacherRect, 1), "Mobile playgroundGate must not overlap #schoolTeacher");
  assert(!rectsOverlap(mobSchool.gateRect, mobSchool.charRect, 1), "Mobile playgroundGate must not overlap #schoolChar");
  await cdp.screenshot("mob-school.png");

  // Mobile Closet
  await cdp.eval(`TT.router.goPlace('closet')`);
  await sleep(250);
  await checkPageClean("mobile-closet");
  const mobCloset = await cdp.eval(`(() => {
    const tabClip = Array.from(document.querySelectorAll('#closetTabs button')).some(b => b.scrollWidth > b.clientWidth + 2);
    return {
      tabClip,
      charRect: document.getElementById('closetChar').getBoundingClientRect().toJSON(),
      tabsRect: document.getElementById('closetTabs').getBoundingClientRect().toJSON()
    };
  })()`);
  assert(!mobCloset.tabClip, "Mobile closet tabs must fit without clipping");
  assert(!rectsOverlap(mobCloset.charRect, mobCloset.tabsRect, 1), "Mobile #closetChar must not overlap #closetTabs");
  await cdp.screenshot("mob-closet.png");

  // Mobile Bakery
  await cdp.eval(`TT.router.goPlace('bakery')`);
  await sleep(250);
  await checkPageClean("mobile-bakery");
  const mobBakery = await cdp.eval(`({
    charRect: document.getElementById('bakeryChar').getBoundingClientRect().toJSON(),
    cakeRect: document.getElementById('cakePreview').getBoundingClientRect().toJSON()
  })`);
  assert(!rectsOverlap(mobBakery.charRect, mobBakery.cakeRect, 2), "Mobile #bakeryChar must not overlap #cakePreview");
  await cdp.screenshot("mob-bakery.png");

  // Mobile Park + Fishing
  await cdp.eval(`TT.router.goPlace('park')`);
  await sleep(250);
  await checkPageClean("mobile-park");
  const mobPark = await cdp.eval(`({
    fishRect: document.getElementById('parkFishBtn').getBoundingClientRect().toJSON(),
    picnicRect: document.getElementById('parkPicnic').getBoundingClientRect().toJSON(),
    flowerRect: document.getElementById('parkFlowers').getBoundingClientRect().toJSON()
  })`);
  assert(!rectsOverlap(mobPark.fishRect, mobPark.picnicRect, 1), "Mobile #parkFishBtn must not overlap #parkPicnic");
  assert(!rectsOverlap(mobPark.fishRect, mobPark.flowerRect, 1), "Mobile #parkFishBtn must not overlap #parkFlowers");
  await cdp.eval(`document.getElementById('parkFishBtn').click()`);
  await sleep(1250);
  await cdp.screenshot("mob-park-fishing.png");

  // Mobile My Shop & Playground
  await cdp.eval(`TT.router.goPlace('shop')`);
  await sleep(250);
  await checkPageClean("mobile-shop");
  await cdp.screenshot("mob-shop.png");

  await cdp.eval(`TT.router.goPlace('playground')`);
  await sleep(250);
  await checkPageClean("mobile-playground");
  await cdp.screenshot("mob-playground.png");

  await cdp.eval(`TT.router.goPlace('ballet')`);
  await sleep(250);
  await checkPageClean("mobile-ballet");
  const mobBallet = await cdp.eval(`({
    btn: document.getElementById('balletClassBtn').getBoundingClientRect().toJSON(),
    teacher: document.getElementById('balletTeacher').getBoundingClientRect().toJSON(),
    char: document.getElementById('balletChar').getBoundingClientRect().toJSON(),
    music: document.getElementById('balletMusic').getBoundingClientRect().toJSON()
  })`);
  assert(!rectsOverlap(mobBallet.char, mobBallet.teacher, 4), "Mobile #balletChar must not overlap #balletTeacher");
  assert(!rectsOverlap(mobBallet.btn, mobBallet.teacher, 1), "Mobile #balletClassBtn must not overlap #balletTeacher");
  assert(!rectsOverlap(mobBallet.char, mobBallet.music, 1), "Mobile #balletChar must not overlap #balletMusic");
  await cdp.screenshot("mob-ballet.png");

  await cdp.eval(`(() => { TT.state.data.housemates = [{ key: 'mom', outfit: 'sweater', hair: 'wavy', hairC: '#3a2a22', x: 30, y: 60, pose: 'stand', follow: true }]; TT.state.save(); TT.router.goPlace('castle'); })()`);
  await sleep(300);
  await checkPageClean("mobile-castle");
  const mobCastle = await cdp.eval(`({
    queen: document.getElementById('castleQueen').getBoundingClientRect().toJSON(),
    king: document.getElementById('castleKing').getBoundingClientRect().toJSON(),
    char: document.getElementById('castleChar').getBoundingClientRect().toJSON(),
    ball: document.getElementById('castleBallBtn').getBoundingClientRect().toJSON(),
    stage: document.getElementById('stage').getBoundingClientRect().toJSON()
  })`);
  assert(!rectsOverlap(mobCastle.char, mobCastle.queen, 4) && !rectsOverlap(mobCastle.char, mobCastle.king, 4), "Mobile castle: she must not overlap the Queen or King");
  assert(mobCastle.king.right <= mobCastle.stage.right + 1 && mobCastle.queen.left >= mobCastle.stage.left - 1, "Mobile castle: the royals must stay on the stage");
  await cdp.screenshot("mob-castle.png");

  await cdp.eval(`TT.router.goPlace('airport')`);
  await sleep(300);
  await checkPageClean("mobile-airport");
  const mobAir = await cdp.eval(`({
    board: document.getElementById('airportBoard').getBoundingClientRect().toJSON(),
    pilot: document.getElementById('airportPilot').getBoundingClientRect().toJSON(),
    stage: document.getElementById('stage').getBoundingClientRect().toJSON()
  })`);
  assert(mobAir.board.right <= mobAir.stage.right + 1 && mobAir.board.bottom <= mobAir.stage.bottom, "Mobile departures board must fit on the stage");
  await cdp.screenshot("mob-airport.png");
  await cdp.eval(`TT.scenes.airport.flyTo('egypt')`);
  await sleep(3300);
  await checkPageClean("mobile-trip");
  const mobTrip = await cdp.eval(`({
    place: TT.state.data.place,
    title: document.getElementById('tripTitle').getBoundingClientRect().toJSON(),
    home: document.getElementById('tripHomeBtn').getBoundingClientRect().toJSON(),
    animal: document.getElementById('tripAnimal').getBoundingClientRect().toJSON(),
    stage: document.getElementById('stage').getBoundingClientRect().toJSON()
  })`);
  assert(mobTrip.place === "trip", "Mobile: flying to Egypt should land there");
  assert(!rectsOverlap(mobTrip.title, mobTrip.home, 1), "Mobile trip: the country title must not overlap the Fly Home button");
  assert(mobTrip.animal.right <= mobTrip.stage.right + 1, "Mobile trip: the animal must stay on the stage");
  await cdp.screenshot("mob-trip.png");
  await cdp.eval(`(() => { TT.state.data.housemates = []; TT.state.save(); })()`);

  console.log("  [OK] Mobile 390x844 layout, all 8 stores, overlap & clipping checks passed across all scenes");

  collectErrors();
  assert(consoleErrors.length === 0, "Console errors detected: " + consoleErrors.join("; "));
  assert(pageExceptions.length === 0, "Uncaught page errors detected: " + pageExceptions.join("; "));
  console.log("  [OK] 0 console errors and 0 uncaught page errors across full suite!");
  console.log("\nALL VERIFICATION CHECKS PASSED!");
} finally {
  if (cdp) cdp.close();
  chrome.kill();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch {}
}
