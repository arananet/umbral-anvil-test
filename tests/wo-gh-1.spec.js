const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const journey = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));

const diagnostics = new WeakMap();

async function readState(page) {
  return page.evaluate(() => {
    const u = window.__umbral;
    return { started: u.started, playerX: u.playerX, playerY: u.playerY, layers: u.layers, goalTotal: u.goalTotal, goalCollected: u.goalCollected, consoleErrors: u.consoleErrors };
  });
}

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function start(page) {
  await page.evaluate(() => { window.__umbral.start(); });
  await expect.poll(async () => (await readState(page)).started).toBe(true);
  await settle(page);
}

async function holdKeys(page, keys, ms) {
  const down = [];
  try {
    for (const key of keys) {
      await page.keyboard.down(key);
      down.push(key);
    }
    await page.waitForTimeout(ms);
  } finally {
    for (const key of down.reverse()) await page.keyboard.up(key);
  }
}

async function frameStats(page) {
  return page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
    });
    if (!canvases.length) throw new Error('No visible rendered canvas');
    const canvas = canvases.sort((a, b) => {
      const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
      return br.width * br.height - ar.width * ar.height;
    })[0];
    const w = canvas.width, h = canvas.height;
    const copy = document.createElement('canvas');
    copy.width = w;
    copy.height = h;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(canvas, 0, 0);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const step = Math.max(1, Math.floor(Math.sqrt(w * h / 180000)));
    let count = 0, colored = 0, maxSpread = 0, dark = 0, light = 0;
    let left = 0, right = 0, leftN = 0, rightN = 0;
    const tones = new Set();
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const i = 4 * (y * w + x);
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const spread = Math.max(r, g, b) - Math.min(r, g, b);
        maxSpread = Math.max(maxSpread, spread);
        if (spread > 3) colored++;
        const v = (r + g + b) / 3;
        tones.add(Math.round(v));
        if (v < 100) dark++;
        if (v > 215) light++;
        if (x < w * 0.45) { left += v; leftN++; }
        if (x > w * 0.65) { right += v; rightN++; }
        count++;
      }
    }
    return { count, colored, maxSpread, tones: tones.size, dark: dark / count, light: light / count, left: left / leftN, right: right / rightN };
  });
}

async function expectInk(page) {
  const stats = await frameStats(page);
  expect(stats.count).toBeGreaterThan(1000);
  expect(stats.colored, `Maximum RGB channel spread: ${stats.maxSpread}`).toBe(0);
  expect(stats.tones).toBeGreaterThan(8);
  expect(stats.dark).toBeGreaterThan(0.001);
  expect(stats.light).toBeGreaterThan(0.01);
  return stats;
}

async function expectProgress(page, expected) {
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  await expect.poll(async () => (await readState(page)).goalCollected).toBe(expected);
  const state = await readState(page);
  expect(state.goalTotal).toBe(5);
  await expect(hud).toHaveText(new RegExp('^\\s*' + expected + '\\s*/\\s*' + state.goalTotal + '\\s*$'));
}

async function replayAction(page, action, touch, session) {
  if ('wait_ms' in action) return page.waitForTimeout(action.wait_ms);
  if ('press' in action) return page.keyboard.press(action.press);
  if ('click' in action || 'tap' in action) {
    const target = page.locator(action.click || action.tap);
    await expect(target).toBeVisible();
    if (touch || 'tap' in action) return target.tap();
    return target.click();
  }
  const hold = action.hold;
  if (!touch) return holdKeys(page, hold.keys, hold.ms);
  const points = [];
  for (const selector of hold.touch) {
    const target = page.locator(selector);
    await expect(target).toBeVisible();
    const box = await target.boundingBox();
    expect(box).not.toBeNull();
    points.push({ x: box.x + box.width / 2, y: box.y + box.height / 2, id: points.length + 1 });
  }
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points });
    await page.waitForTimeout(hold.ms);
  } finally {
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
}

async function replayJourney(page, touch) {
  const phases = ['changed', 'failure', 'recovery', 'complete'];
  await expect(page.locator(journey.entry)).toBeVisible();
  for (const name of phases) await expect(page.locator(journey[name].visible)).toBeHidden();
  const session = touch ? await page.context().newCDPSession(page) : null;
  let previous = 0;
  try {
    for (let i = 0; i < phases.length; i++) {
      const name = phases[i];
      const phase = journey[name];
      await test.step(name, async () => {
        await expect(page.locator(phase.visible)).toBeHidden();
        for (const action of phase.actions) {
          await replayAction(page, action, touch, session);
          const state = await readState(page);
          expect(state.started).toBe(true);
          expect(state.goalTotal).toBe(5);
          expect(Number.isInteger(state.goalCollected)).toBe(true);
          expect(state.goalCollected).toBeGreaterThanOrEqual(previous);
          expect(state.goalCollected).toBeLessThanOrEqual(5);
          expect(state.goalCollected - previous).toBeLessThanOrEqual(1);
          previous = state.goalCollected;
          await expectProgress(page, previous);
        }
        const status = page.locator(phase.visible);
        await expect(status).toBeVisible();
        await expect(status).toHaveText(phase.text);
        for (const future of phases.slice(i + 1)) await expect(page.locator(journey[future].visible)).toBeHidden();
        const expected = { changed: 1, failure: 1, recovery: 2, complete: 5 }[name];
        await expectProgress(page, expected);
        previous = expected;
        if (name === 'failure') await expect(page.locator('#return-to-path')).toBeVisible();
        if (name === 'recovery' || name === 'complete') await expect(page.locator(journey.failure.visible)).toBeHidden();
      });
    }
    await page.waitForTimeout(350);
    await expectProgress(page, 5);
    await expect(page.locator(journey.complete.visible)).toHaveText(journey.complete.text);
  } finally {
    if (session) await session.detach();
  }
}

test.beforeEach(async ({ page, baseURL }) => {
  const errors = [], external = [];
  diagnostics.set(page, { errors, external });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const entry = new URL('index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/');
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== entry.origin) {
      external.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => !!window.__umbral, undefined, { timeout: 10000 });
  await settle(page);
  await page.waitForTimeout(250);
});

test.afterEach(async ({ page }) => {
  const record = diagnostics.get(page);
  expect.soft(record.external, 'No external runtime resources').toEqual([]);
  expect.soft(record.errors, 'No browser errors').toEqual([]);
  if (!page.isClosed()) {
    const count = await page.evaluate(() => window.__umbral && window.__umbral.consoleErrors);
    expect.soft(count).toBe(0);
  }
});

test('S1 / C1: clean HTTP load exposes the live public telemetry and a start state', async ({ page }) => {
  const state = await readState(page);
  expect(state.started).toBe(false);
  expect(state.consoleErrors).toBe(0);
  expect(Number.isFinite(state.playerX)).toBe(true);
  expect(Number.isFinite(state.playerY)).toBe(true);
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
  await expect(page.locator(journey.entry)).toBeVisible();
  await expect(page.locator('#begin-walk')).toBeVisible();
  await expect(page.locator('canvas:visible').first()).toBeVisible();
});

test('S2 / C2: opening canvas contains grayscale ink and white paper, with the forest weighted right', async ({ page }) => {
  const stats = await expectInk(page);
  const viewport = page.viewportSize();
  if (viewport && viewport.width >= viewport.height) expect(stats.left).toBeGreaterThan(stats.right);
});

test('S2 / C2: the playing frame remains monochrome after movement', async ({ page }) => {
  await start(page);
  await holdKeys(page, ['ArrowRight'], 1100);
  await settle(page);
  await expectInk(page);
});

test('S3 / C3: holding ArrowRight for 2.5 seconds advances the figure more than 40 units', async ({ page }) => {
  await start(page);
  const before = await readState(page);
  await holdKeys(page, ['ArrowRight'], 2500);
  const after = await readState(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('The figure can reverse direction using ArrowLeft', async ({ page }) => {
  await start(page);
  await holdKeys(page, ['ArrowRight'], 950);
  const right = await readState(page);
  await holdKeys(page, ['ArrowLeft'], 650);
  const left = await readState(page);
  expect(left.playerX).toBeLessThan(right.playerX - 10);
});

test('S4 / C4: Space produces a vertical excursion and a return to standing', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(300);
  const standing = (await readState(page)).playerY;
  await page.keyboard.press('Space');
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 1800 });
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 4000 });
  await page.waitForTimeout(180);
  expect(Math.abs((await readState(page)).playerY - standing)).toBeLessThanOrEqual(2);
});

test('S5 / C5: at least three depth layers are reported before and during play', async ({ page }) => {
  const opening = await readState(page);
  expect(Number.isInteger(opening.layers)).toBe(true);
  expect(opening.layers).toBeGreaterThanOrEqual(3);
  await start(page);
  await holdKeys(page, ['ArrowRight'], 800);
  expect((await readState(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: the five-crane objective begins at zero and is visible during play', async ({ page }) => {
  const initial = await readState(page);
  expect(Number.isInteger(initial.goalTotal)).toBe(true);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  await start(page);
  await expectProgress(page, 0);
});

test('A normal keyboard action starts play without the programmatic start method', async ({ page }) => {
  await page.keyboard.press('Space');
  await expect.poll(async () => (await readState(page)).started).toBe(true);
  await expectProgress(page, 0);
});

test('Keyboard journey: gather, miss a landing, recover without losing progress, and finish', async ({ page }) => {
  test.setTimeout(60000);
  await replayJourney(page, false);
});

test.describe('Narrow touch layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('Tap begins play and exposes usable movement and jump controls', async ({ page }) => {
    await page.locator('#begin-walk').tap();
    await expect.poll(async () => (await readState(page)).started).toBe(true);
    await expectProgress(page, 0);
    for (const selector of ['#walk-left', '#walk-right', '#leap']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
    }
    const y = (await readState(page)).playerY;
    await page.locator('#leap').tap();
    await page.waitForFunction(base => Math.abs(window.__umbral.playerY - base) > 10, y, { polling: 'raf', timeout: 1800 });
    await page.waitForFunction(base => Math.abs(window.__umbral.playerY - base) <= 2, y, { polling: 'raf', timeout: 4000 });
  });

  test('Touch journey: sustained simultaneous walking and jumping reaches the same completion', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Native simultaneous touch injection requires Chromium input support.');
    test.setTimeout(60000);
    await replayJourney(page, true);
  });
});
