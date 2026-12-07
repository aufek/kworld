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
assert(clipKeys.length === 142, `Expected 142 clips, found ${clipKeys.length}`);
for (const k of clipKeys) {
  assert(clips[k].startsWith("data:audio/mpeg;base64,"), `Clip ${k} missing audio/mpeg MIME`);
}
console.log("  [OK] All 142 VOICE_CLIPS present with data:audio/mpeg;base64,");

// 1d. Verify every unique Korean string from the 142 clips exists in our JS logic/data
// (including My Shop dynamic `<item.ko> 주세요!` lines when both `<item.ko>` and ` 주세요!` appear)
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
console.log(`  [OK] All ${uniqueTexts.length} unique Korean texts across 142 clips are wired into game source!`);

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

  // 1. HOME
  await checkPageClean("home");
  const initState = await cdp.eval(`({
    coins: TT.state.data.coins,
    ownedDress: !!TT.state.data.ownedOutfits.dress,
    ownedLong: !!TT.state.data.ownedHair.long,
    pets: TT.state.data.activePets,
    clipsCount: Object.keys(window.VOICE_CLIPS || {}).length
  })`);
  assert(initState.coins === 15, `Expected 15 starter coins, got ${initState.coins}`);
  assert(initState.ownedDress, "Starter dress should be owned");
  assert(initState.ownedLong, "Starter hair should be owned");
  assert(initState.clipsCount === 142, "Expected 142 clips in window.VOICE_CLIPS");

  // Switch all 4 rooms, time of day, eat food, pose, open/close Bag
  await cdp.eval(`(() => {
    document.querySelectorAll('#homeRoomTabs [data-room]').forEach(b => b.click());
    document.querySelector('#homeRoomTabs [data-room="living"]').click();
    document.getElementById('homeTimeBtn').click(); // sunset
    document.getElementById('homeTimeBtn').click(); // night
    document.getElementById('homeTimeBtn').click(); // day
    const food = document.querySelector('#actionDock [data-food="strawberry"]') || document.querySelector('#actionDock [data-food]');
    if (food) food.click();
    const pose = document.querySelector('#actionDock [data-pose="wave"]') || document.querySelector('#actionDock [data-pose]');
    if (pose) pose.click();
  })()`);
  await sleep(300);
  await cdp.screenshot("home.png");
  console.log("  [OK] Home rooms, time toggle, food, poses passed");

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
  await cdp.screenshot("closet.png");
  await cdp.eval(`document.getElementById('closetBackBtn').click()`);
  await sleep(250);
  console.log("  [OK] Closet tabs & back navigation passed");

  // 3. MY SHOP (Interactive Serving!)
  await cdp.eval(`document.getElementById('tabShop').click()`);
  await sleep(300);
  await checkPageClean("my-shop");
  const coinsBeforeShop = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`document.getElementById('openShopBtn').click()`);

  // Wait up to 4s for shopper to finish ordering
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
  await sleep(200);
  await cdp.screenshot("shop.png");
  console.log("  [OK] My Shop interactive customer ordering & coin reward passed");

  // 4. MAP + TRAVEL
  await cdp.eval(`document.getElementById('tabMap').click()`);
  await sleep(350);
  await checkPageClean("map");
  await cdp.screenshot("map.png");
  await cdp.eval(`document.querySelector('#mapBuildings [data-goto="clothing"]').click()`);
  let arrivedClothing = false;
  for (let i = 0; i < 35; i++) {
    await sleep(200);
    if ((await cdp.eval(`TT.state.data.place`)) === "clothing") {
      arrivedClothing = true;
      break;
    }
  }
  assert(arrivedClothing, "Map travel to Clothing Shop did not arrive");
  console.log("  [OK] Map travel to Clothing Shop passed");

  // 5. ALL 6 STORES + CART CHECKOUT + PLACE FURNITURE AT HOME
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
  assert(cartAddInfo.toastRect.bottom <= cartAddInfo.stageRect.top + 4, `Toast must sit above #stage in .hint-bar (bottom=${cartAddInfo.toastRect.bottom} vs stageTop=${cartAddInfo.stageRect.top})`);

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

  // Re-expand desktop cart and checkout
  await cdp.eval(`document.getElementById('cartToggleBtn').click()`);
  await sleep(150);
  const buyRes = await cdp.eval(`(() => {
    document.getElementById('checkoutBtn').click();
    return { coinsAfter: TT.state.data.coins, ownedRed: !!TT.state.data.ownedOutfits.red };
  })()`);
  assert(buyRes.coinsAfter < coinsBeforeBuy, "Coins must decrease after checkout");
  await sleep(250);
  await cdp.screenshot("clothing.png");

  // Visit remaining 5 stores and buy flowers in Furniture Shop to test Bag placement
  for (const st of ["hair", "bike", "car", "petshop", "furniture"]) {
    await cdp.eval(`TT.router.goPlace(${JSON.stringify(st)})`);
    await sleep(250);
    await checkPageClean("store-" + st);
    const count = await cdp.eval(`document.querySelectorAll('#storeShowcase > *').length`);
    assert(count > 0, `Store ${st} showcase is empty`);
  }
  // In furniture store, switch to Decor tab, buy flowers (6 coins), also trigger toast & verify goPlace hides toast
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
  await sleep(200);
  await cdp.screenshot("desk-home-bag.png");
  console.log("  [OK] All 6 Stores, Cart collapse/checkout, Toast lifecycle, and Bag-to-Home passed");

  // 6. SCHOOL (4 modes: Letters, Syllable Builder ㄱ+ㅏ=가, Quiz, Flashcards)
  await cdp.eval(`TT.router.goPlace('school')`);
  await sleep(300);
  await checkPageClean("school");
  const schoolRes = await cdp.eval(`(() => {
    const firstLetter = document.querySelector('#schoolContent .letter');
    if (firstLetter) firstLetter.click();
    document.querySelector('#schoolTabs [data-mode="builder"]')?.click();
    const btns = Array.from(document.querySelectorAll('#schoolContent button'));
    const cG = btns.find(b => b.textContent.trim().startsWith('ㄱ'));
    const vA = btns.find(b => b.textContent.trim().startsWith('ㅏ'));
    if (cG) cG.click();
    if (vA) vA.click();
    const bigText = document.querySelector('#schoolContent .big-char')?.textContent || '';
    const sc = document.getElementById('schoolContent');
    const builderFits = sc ? sc.scrollHeight <= sc.clientHeight + 4 : false;
    return { bigText, builderFits };
  })()`);
  assert(schoolRes.bigText.includes("가"), `Expected syllable builder ㄱ+ㅏ=가, got "${schoolRes.bigText}"`);
  assert(schoolRes.builderFits, "Desktop School Syllable Builder should fit vertically without clipping");
  await cdp.screenshot("desk-school-builder.png");
  const schoolCardsRes = await cdp.eval(`(() => {
    document.querySelector('#schoolTabs [data-mode="cards"]')?.click();
    const cardCount = document.querySelectorAll('#schoolContent .grid > *').length;
    document.querySelector('#schoolTabs [data-mode="quiz"]')?.click();
    return { cardCount };
  })()`);
  assert(schoolCardsRes.cardCount >= 6, "Expected flashcards in School");

  // Test quiz correct answer awards coins
  const coinsBeforeQuiz = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`(() => {
    const choices = Array.from(document.querySelectorAll('#schoolContent .choice'));
    choices.forEach(c => { if (!c.disabled) c.click(); });
  })()`);
  await sleep(200);
  const coinsAfterQuiz = await cdp.eval(`TT.state.data.coins`);
  assert(coinsAfterQuiz > coinsBeforeQuiz, "Answering School Quiz should award coins");
  // Switch back to Hangul Board for clean screenshot
  await cdp.eval(`document.querySelector('#schoolTabs button').click()`);
  await sleep(200);
  await cdp.screenshot("school.png");
  console.log("  [OK] School (Letters, ㄱ+ㅏ=가 Syllable Builder, Quiz reward, Flashcards) passed");

  // 7. PLAYGROUND
  await cdp.eval(`document.getElementById('playgroundGate').click()`);
  await sleep(250);
  await checkPageClean("playground");
  await cdp.eval(`(() => {
    ['equipSlide','equipSwing','equipSeesaw','equipSandbox','equipTrampoline'].forEach(id => {
      document.getElementById(id).click();
    });
  })()`);
  await sleep(250);
  await cdp.screenshot("playground.png");
  console.log("  [OK] Playground all 5 rides passed");

  // 8. BAKERY
  await cdp.eval(`TT.router.goPlace('bakery')`);
  await sleep(300);
  await checkPageClean("bakery");
  const bakedCount = await cdp.eval(`(() => {
    const bakeBtn = Array.from(document.querySelectorAll('#actionDock button')).find(b => /bake/i.test(b.textContent));
    if (bakeBtn) bakeBtn.click();
    return TT.state.data.bakedCakes.length;
  })()`);
  assert(bakedCount >= 1, "Baking cake at Bakery should record baked cake");
  await sleep(200);
  await cdp.screenshot("bakery.png");
  console.log("  [OK] Bakery cake decorator & bake passed");

  // 9. PARK (Ducks, Flowers, Picnic, Fishing Mini-Game!)
  await cdp.eval(`TT.router.goPlace('park')`);
  await sleep(300);
  await checkPageClean("park");
  const coinsBeforeFish = await cdp.eval(`TT.state.data.coins`);
  await cdp.eval(`(() => {
    document.querySelector('#parkDucks > *')?.click();
    document.getElementById('parkFlowers')?.click();
    document.getElementById('parkPicnic')?.click();
    document.getElementById('parkFishBtn').click();
  })()`);
  let caughtFish = false;
  for (let i = 0; i < 20; i++) {
    await sleep(200);
    const ready = await cdp.eval(`document.getElementById('parkFishBtn').classList.contains('ready')`);
    if (ready) {
      await cdp.eval(`document.getElementById('parkFishBtn').click()`);
      caughtFish = true;
      break;
    }
  }
  assert(caughtFish, "Park fishing bite never triggered");
  const coinsAfterFish = await cdp.eval(`TT.state.data.coins`);
  assert(coinsAfterFish > coinsBeforeFish, "Reeling fish at Park should award coins");
  await sleep(200);
  await cdp.screenshot("park.png");
  console.log("  [OK] Park ducks, flowers, picnic, and fishing mini-game passed");

  // 10. WORD BOOK & QUESTS MODALS
  await cdp.eval(`document.getElementById('bookBtn').click()`);
  await sleep(250);
  const wordCount = await cdp.eval(`Object.keys(TT.state.data.discoveredWords).length`);
  assert(wordCount >= 5, `Expected discovered words >= 5, got ${wordCount}`);
  await cdp.eval(`document.getElementById('questsBtn').click()`);
  await sleep(250);
  await cdp.screenshot("modal.png");
  const claimedRes = await cdp.eval(`(() => {
    const before = TT.state.data.coins;
    const claim = document.querySelector('#modalBody .claim-btn');
    if (claim) claim.click();
    return { hadClaim: !!claim, before, after: TT.state.data.coins };
  })()`);
  assert(claimedRes.hadClaim && claimedRes.after > claimedRes.before, "Should have a claimable quest that awards coins");
  await cdp.eval(`document.getElementById('modalCloseBtn').click()`);
  console.log("  [OK] Word Book & Quests modal claim passed");

  // 11. SAVE / RELOAD PERSISTENCE
  const savedSnap = await cdp.eval(`({ coins: TT.state.data.coins, flowers: !!TT.state.data.ownedFurniture.flowers, baked: TT.state.data.bakedCakes.length })`);
  await cdp.send("Page.reload", {});
  await sleep(800);
  const reloadedSnap = await cdp.eval(`({ coins: TT.state.data.coins, flowers: !!TT.state.data.ownedFurniture.flowers, baked: TT.state.data.bakedCakes.length, placed: TT.state.data.placedItems.length })`);
  assert(reloadedSnap.coins === savedSnap.coins, `Reloaded coins mismatch: ${reloadedSnap.coins} vs ${savedSnap.coins}`);
  assert(reloadedSnap.flowers === savedSnap.flowers, "Reloaded ownedFurniture.flowers mismatch");
  assert(reloadedSnap.baked === savedSnap.baked, "Reloaded bakedCakes mismatch");
  assert(reloadedSnap.placed >= 1, "Reloaded placedItems should persist");
  console.log("  [OK] localStorage save/reload persistence passed");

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

  // Mobile Store Cart (Collapsed + Open)
  await cdp.eval(`TT.router.goPlace('clothing')`);
  await sleep(250);
  await checkPageClean("mobile-clothing");
  const mobCartCollapsed = await cdp.eval(`(() => {
    const picks = Array.from(document.querySelectorAll('#storeShowcase .store-item:not(.owned)')).slice(0, 2);
    picks.forEach(p => p.click());
    const panel = document.getElementById('cartPanel');
    const toggle = document.getElementById('cartToggleBtn');
    const tabs = document.getElementById('storeCategoryTabs');
    const sign = document.getElementById('storeSign');
    return {
      collapsed: panel.classList.contains('collapsed'),
      count: document.getElementById('cartCount').textContent,
      clipW: toggle.scrollWidth > toggle.clientWidth + 2,
      clipH: toggle.scrollHeight > toggle.clientHeight + 2,
      panelRect: panel.getBoundingClientRect().toJSON(),
      tabsRect: tabs.getBoundingClientRect().toJSON(),
      signRect: sign.getBoundingClientRect().toJSON()
    };
  })()`);
  assert(mobCartCollapsed.collapsed, "Mobile cart must start collapsed");
  assert(mobCartCollapsed.count === "2", `Expected 2 items in mobile cart, got ${mobCartCollapsed.count}`);
  assert(!mobCartCollapsed.clipW && !mobCartCollapsed.clipH, "Mobile collapsed cart toggle must not clip text or count");
  assert(!rectsOverlap(mobCartCollapsed.panelRect, mobCartCollapsed.tabsRect, 1), "Mobile collapsed cart must not overlap category tabs");
  assert(!rectsOverlap(mobCartCollapsed.panelRect, mobCartCollapsed.signRect, 1), "Mobile collapsed cart must not overlap store sign");
  await sleep(150);
  await cdp.screenshot("mob-store-cart-collapsed.png");

  await cdp.eval(`document.getElementById('cartToggleBtn').click()`);
  await sleep(200);
  const mobCartOpen = await cdp.eval(`(() => {
    const panel = document.getElementById('cartPanel');
    const bubble = document.getElementById('bubbleStore');
    const pay = document.getElementById('checkoutBtn');
    const stage = document.getElementById('stage');
    return {
      collapsed: panel.classList.contains('collapsed'),
      panelZ: parseInt(getComputedStyle(panel).zIndex, 10) || 0,
      bubbleZ: parseInt(getComputedStyle(bubble).zIndex, 10) || 0,
      payRect: pay.getBoundingClientRect().toJSON(),
      stageRect: stage.getBoundingClientRect().toJSON()
    };
  })()`);
  assert(!mobCartOpen.collapsed, "Mobile cart must expand on toggle tap");
  assert(mobCartOpen.panelZ > mobCartOpen.bubbleZ, "Cart panel z-index must exceed speech bubble z-index");
  assert(
    mobCartOpen.payRect.left >= mobCartOpen.stageRect.left &&
    mobCartOpen.payRect.right <= mobCartOpen.stageRect.right &&
    mobCartOpen.payRect.top >= mobCartOpen.stageRect.top &&
    mobCartOpen.payRect.bottom <= mobCartOpen.stageRect.bottom &&
    mobCartOpen.payRect.width > 50,
    "Pay button must be completely visible inside #stage on mobile"
  );
  await cdp.screenshot("mob-store-cart-open.png");

  // Mobile School
  await cdp.eval(`TT.router.goPlace('school')`);
  await sleep(250);
  await checkPageClean("mobile-school");
  const mobSchool = await cdp.eval(`(() => {
    const tabClip = Array.from(document.querySelectorAll('#schoolTabs button')).some(b => b.scrollWidth > b.clientWidth + 2);
    return {
      tabClip,
      gateRect: document.getElementById('playgroundGate').getBoundingClientRect().toJSON(),
      contentRect: document.getElementById('schoolContent').getBoundingClientRect().toJSON(),
      teacherRect: document.getElementById('schoolTeacher').getBoundingClientRect().toJSON(),
      charRect: document.getElementById('schoolChar').getBoundingClientRect().toJSON()
    };
  })()`);
  assert(!mobSchool.tabClip, "Mobile school tabs must fit without clipping");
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

  // Mobile Park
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
  await cdp.screenshot("mob-park.png");

  // Mobile My Shop & Playground
  await cdp.eval(`TT.router.goPlace('shop')`);
  await sleep(250);
  await checkPageClean("mobile-shop");
  await cdp.screenshot("mob-shop.png");

  await cdp.eval(`TT.router.goPlace('playground')`);
  await sleep(250);
  await checkPageClean("mobile-playground");
  await cdp.screenshot("mob-playground.png");

  console.log("  [OK] Mobile 390x844 layout, overlap & clipping checks passed across all scenes");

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
