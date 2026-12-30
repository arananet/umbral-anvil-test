const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const journey = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'tests', 'wo-gh-1.journey.json'), 'utf8'));

const errors = new WeakMap();
const external = new WeakMap();

async function state(page) {
  return page.evaluate(() => {
    const u = window.__umbral;
    return { started: u.started, playerX: u.playerX, playerY: u.playerY, layers: u.layers, goalTotal: u.goalTotal, goalCollected: u.goalCollected, consoleErrors: u.consoleErrors };
  });
}

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function begin(page) {
  await page.evaluate(() => window.__umbral.start());
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await settle(page);
}

async function hold(page, keys, ms) {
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

async function checkHud(page) {
  const s = await state(page);
  expect(Number.isInteger(s.goalTotal)).toBe(true);
  expect(Number.isInteger(s.goalCollected)).toBe(true);
  expect(s.goalCollected).toBeGreaterThanOrEqual(0);
  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  await expect(hud).toHaveText(new RegExp('^\\s*' + s.goalCollected + '\\s*/\\s*' + s.goalTotal + '\\s*$'));
  return s;
}

async function frameStats(page) {
  return page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const style = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    });
    if (!canvases.length) throw new Error('No visible rendered canvas');
    let samples = 0, colored = 0, worst = 0, dark = 0, light = 0, grey = 0;
    for (const c of canvases) {
      const copy = document.createElement('canvas');
      copy.width = c.width;
      copy.height = c.height;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, copy.width, copy.height);
      ctx.drawImage(c, 0, 0);
      const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
      const step = Math.max(1, Math.floor(Math.sqrt(c.width * c.height / 180000)));
      for (let y = 0; y < c.height; y += step) {
        for (let x = 0; x < c.width; x += step) {
          const i = 4 * (y * c.width + x);
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const spread = Math.max(r, g, b) - Math.min(r, g, b);
          worst = Math.max(worst, spread);
          if (spread > 4) colored++;
          const v = (r + g + b) / 3;
          if (v < 85) dark++;
          if (v > 215) light++;
          if (v >= 85 && v <= 215) grey++;
          samples++;
        }
      }
    }
    return { samples, colored, worst, dark, light, grey };
  });
}

async function checkInk(page) {
  await settle(page);
  const f = await frameStats(page);
  expect(f.samples).toBeGreaterThan(1000);
  expect(f.colored, 'Canvas contains chromatic pixels; maximum channel spread: ' + f.worst).toBe(0);
  expect(f.dark, 'Missing dark ink').toBeGreaterThan(0);
  expect(f.light, 'Missing pale paper').toBeGreaterThan(0);
  expect(f.grey, 'Missing intermediate ink washes').toBeGreaterThan(0);
}

async function replayPhase(page, phase) {
  const target = page.locator(phase.visible);
  await expect(target).toBeHidden();
  for (const action of phase.actions) {
    if (action.click) await page.locator(action.click).click();
    else if (action.tap) await page.locator(action.tap).tap();
    else if (action.press) await page.keyboard.press(action.press);
    else if (action.hold) await hold(page, action.hold.keys, action.hold.ms);
    else if (action.wait_ms) await page.waitForTimeout(action.wait_ms);
    else throw new Error('Unknown journey action');
  }
  await expect(target).toBeVisible({ timeout: 4000 });
  await expect(target).toHaveText(phase.text);
  return checkHud(page);
}

test.beforeEach(async ({ page, baseURL }) => {
  errors.set(page, []);
  external.set(page, []);
  page.on('pageerror', e => errors.get(page).push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.get(page).push(msg.text()); });
  const root = baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/';
  const url = new URL('/index.html', root);
  await page.route('**/*', async route => {
    const requestUrl = new URL(route.request().url());
    if (['http:', 'https:'].includes(requestUrl.protocol) && requestUrl.origin !== url.origin) {
      external.get(page).push(requestUrl.href);
      await route.abort();
    } else await route.continue();
  });
  const response = await page.goto(url.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => typeof window.__umbral === 'object' && window.__umbral !== null);
  await settle(page);
});

test.afterEach(async ({ page }) => {
  expect(external.get(page), 'External runtime resources').toEqual([]);
  expect(errors.get(page), 'Uncaught exceptions or console errors').toEqual([]);
  if (!page.isClosed()) expect((await state(page)).consoleErrors).toBe(0);
});

test('S1: clean HTTP load, visible opening and live telemetry', async ({ page }) => {
  await page.waitForTimeout(400);
  const s = await state(page);
  expect(s.consoleErrors).toBe(0);
  expect(s.started).toBe(false);
  expect(Number.isFinite(s.playerX)).toBe(true);
  expect(Number.isFinite(s.playerY)).toBe(true);
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
  await expect(page.locator(journey.entry)).toBeVisible();
  await expect(page.locator('#begin-walk')).toBeVisible();
  for (const name of ['changed', 'failure', 'recovery', 'complete']) await expect(page.locator(journey[name].visible)).toBeHidden();
});

test('S2: opening and moving gameplay canvases contain only monochrome ink', async ({ page }) => {
  await checkInk(page);
  await begin(page);
  await hold(page, ['ArrowRight'], 1400);
  await checkInk(page);
});

test('S3: ArrowRight advances more than 40 units in 2.5 seconds', async ({ page }) => {
  await begin(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('Keyboard traversal also permits walking back to the left', async ({ page }) => {
  await begin(page);
  await hold(page, ['ArrowRight'], 1100);
  const right = await state(page);
  await hold(page, ['ArrowLeft'], 700);
  expect((await state(page)).playerX).toBeLessThan(right.playerX);
});

test('S4: Space produces a genuine jump and returns to standing height', async ({ page }) => {
  await begin(page);
  await page.waitForTimeout(300);
  const standing = (await state(page)).playerY;
  await page.keyboard.press('Space');
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 2500, intervals: [16, 20, 25, 30] }).toBeGreaterThan(10);
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000, intervals: [30, 50, 80] }).toBeLessThanOrEqual(2);
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);
});

test('S5: telemetry reports at least three parallax depth layers', async ({ page }) => {
  await begin(page);
  const s = await state(page);
  expect(Number.isInteger(s.layers)).toBe(true);
  expect(s.layers).toBeGreaterThanOrEqual(3);
  await hold(page, ['ArrowRight'], 900);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: the five-leaf objective begins at zero and is communicated visibly', async ({ page }) => {
  const initial = await checkHud(page);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalTotal).toBe(5);
  expect(initial.goalCollected).toBe(0);
  await expect(page.getByText('Gather five fallen leaves', { exact: true })).toBeVisible();
  await begin(page);
  const started = await checkHud(page);
  expect(started.goalCollected).toBe(0);
  expect(started.goalTotal).toBe(initial.goalTotal);
});

test('A normal keyboard gesture starts play without the programmatic start method', async ({ page }) => {
  await page.keyboard.press('Space');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await expect(page.locator(journey.entry)).toBeHidden();
});

test('Visible-input journey: enter, fall, recover with progress, gather every leaf', async ({ page }) => {
  test.setTimeout(60000);
  await expect(page.locator(journey.entry)).toBeVisible();
  const initial = await checkHud(page);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  const changed = await replayPhase(page, journey.changed);
  expect(changed.started).toBe(true);
  expect(changed.playerX).toBeGreaterThan(initial.playerX);
  expect(changed.goalCollected).toBeLessThan(initial.goalTotal);
  await expect(page.locator(journey.entry)).toBeHidden();
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await expect(page.locator(journey.recovery.visible)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const failed = await replayPhase(page, journey.failure);
  expect(failed.goalTotal).toBe(initial.goalTotal);
  expect(failed.goalCollected).toBeGreaterThanOrEqual(changed.goalCollected);
  expect(failed.goalCollected).toBeLessThan(initial.goalTotal);
  await expect(page.locator('#return-to-ledge')).toBeVisible();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const recovered = await replayPhase(page, journey.recovery);
  expect(recovered.goalCollected).toBeGreaterThan(0);
  expect(recovered.goalCollected).toBeGreaterThanOrEqual(failed.goalCollected);
  expect(recovered.goalCollected).toBeLessThan(initial.goalTotal);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const finished = await replayPhase(page, journey.complete);
  expect(finished.goalTotal).toBe(initial.goalTotal);
  expect(finished.goalCollected).toBe(finished.goalTotal);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await checkInk(page);
});

test.describe('Portrait touch controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });
  test('Tap starts play and the illustrated touch controls are usable', async ({ page }) => {
    await expect(page.locator(journey.entry)).toBeVisible();
    await page.locator('#begin-walk').tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await expect(page.locator(journey.entry)).toBeHidden();
    for (const selector of ['#walk-left', '#walk-right', '#leap']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
      const box = await control.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(32);
      expect(box.height).toBeGreaterThanOrEqual(32);
    }
    await checkHud(page);
    await page.waitForTimeout(300);
    const standing = (await state(page)).playerY;
    await page.locator('#leap').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 2500, intervals: [16, 25, 40] }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000, intervals: [40, 60] }).toBeLessThanOrEqual(2);
    await checkInk(page);
  });
});
