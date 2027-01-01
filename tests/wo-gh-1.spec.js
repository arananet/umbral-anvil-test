const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const journey = JSON.parse(fs.readFileSync(path.join(__dirname, 'wo-gh-1.journey.json'), 'utf8'));

const diagnostics = new WeakMap();
const read = page => page.evaluate(() => {
  const u = window.__umbral;
  return { started: u.started, playerX: u.playerX, playerY: u.playerY, layers: u.layers, goalTotal: u.goalTotal, goalCollected: u.goalCollected, consoleErrors: u.consoleErrors };
});

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function start(page) {
  await page.evaluate(() => { window.__umbral.start(); });
  await expect.poll(async () => (await read(page)).started).toBe(true);
  await settle(page);
}

async function holdKeys(page, keys, ms) {
  const pressed = [];
  try {
    for (const key of keys) { await page.keyboard.down(key); pressed.push(key); }
    await page.waitForTimeout(ms);
  } finally {
    for (const key of pressed.reverse()) await page.keyboard.up(key);
  }
}

async function checkInk(page) {
  const result = await page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
    });
    let samples = 0, maxChroma = 0, darkest = 255, lightest = 0;
    for (const canvas of canvases) {
      const copy = document.createElement('canvas');
      copy.width = canvas.width; copy.height = canvas.height;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(canvas, 0, 0);
      const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
      const dx = Math.max(1, Math.floor(copy.width / 320));
      const dy = Math.max(1, Math.floor(copy.height / 200));
      for (let y = 0; y < copy.height; y += dy) {
        for (let x = 0; x < copy.width; x += dx) {
          const i = (y * copy.width + x) * 4;
          const alpha = pixels[i + 3] / 255;
          if (!alpha) continue;
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) * alpha;
          maxChroma = Math.max(maxChroma, chroma);
          const value = 255 + ((r + g + b) / 3 - 255) * alpha;
          darkest = Math.min(darkest, value); lightest = Math.max(lightest, value);
          samples++;
        }
      }
    }
    return { canvases: canvases.length, samples, maxChroma, darkest, lightest };
  });
  expect(result.canvases).toBeGreaterThan(0);
  expect(result.samples).toBeGreaterThan(1000);
  expect(result.maxChroma, 'Visible canvas pixels must be neutral ink').toBeLessThanOrEqual(3);
  expect(result.lightest - result.darkest, 'The frame must contain ink and paper, not a blank canvas').toBeGreaterThan(100);
}

async function checkProgress(page) {
  const state = await read(page);
  expect(Number.isInteger(state.goalTotal)).toBe(true);
  expect(Number.isInteger(state.goalCollected)).toBe(true);
  expect(state.goalTotal).toBe(5);
  expect(state.goalCollected).toBeGreaterThanOrEqual(0);
  expect(state.goalCollected).toBeLessThanOrEqual(state.goalTotal);
  const counter = page.locator(journey.progress.visible);
  await expect(counter).toBeVisible();
  await expect(counter).toHaveText(new RegExp('^\\s*' + state.goalCollected + '\\s*/\\s*' + state.goalTotal + '\\s*$'));
  return state.goalCollected;
}

async function replayPhase(page, phase) {
  for (const action of phase.actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await holdKeys(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action');
  }
  const status = page.locator(phase.visible);
  await expect(status).toBeVisible();
  await expect(status).toHaveText(phase.text);
}

test.beforeEach(async ({ page, baseURL }) => {
  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');
  const errors = [], external = [];
  diagnostics.set(page, { errors, external });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {
      external.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  page.on('websocket', socket => external.push(socket.url()));
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => !!window.__umbral, undefined, { timeout: 10000 });
  await settle(page);
});

test.afterEach(async ({ page }) => {
  const report = diagnostics.get(page);
  if (!report) return;
  expect.soft(report.external, 'No external runtime resources or socket dependencies').toEqual([]);
  expect.soft(report.errors, 'No uncaught exceptions or console errors').toEqual([]);
  if (!page.isClosed()) expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);
});

test('S1: clean HTTP load exposes the live telemetry and a real title state', async ({ page }) => {
  await page.waitForTimeout(300);
  const state = await read(page);
  expect(state.consoleErrors).toBe(0);
  expect(state.started).toBe(false);
  expect(Number.isFinite(state.playerX)).toBe(true);
  expect(Number.isFinite(state.playerY)).toBe(true);
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
  await expect(page.locator(journey.entry)).toBeVisible();
  await expect(page.locator('#enter-forest')).toBeVisible();
  for (const name of ['changed', 'failure', 'recovery', 'complete']) await expect(page.locator(journey[name].visible)).toBeHidden();
});

test('S2: opening and moving play frames are monochrome, nonblank canvas artwork', async ({ page }) => {
  await checkInk(page);
  await start(page);
  await holdKeys(page, ['ArrowRight'], 2500);
  await settle(page);
  await checkInk(page);
});

test('S3: sustained rightward movement exceeds 40 units in 2.5 seconds; left reverses it', async ({ page }) => {
  await start(page);
  const initial = await read(page);
  await holdKeys(page, ['ArrowRight'], 2500);
  const right = await read(page);
  expect(right.playerX - initial.playerX).toBeGreaterThan(40);
  await holdKeys(page, ['ArrowLeft'], 850);
  expect((await read(page)).playerX).toBeLessThan(right.playerX);
});

test('S4: Space produces a vertical excursion and a stable landing on the starting bank', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(250);
  const ground = (await read(page)).playerY;
  expect(Number.isFinite(ground)).toBe(true);
  await page.keyboard.press('Space');
  await expect.poll(async () => Math.abs((await read(page)).playerY - ground), { timeout: 2000, intervals: [16, 20, 30] }).toBeGreaterThan(10);
  await expect.poll(async () => Math.abs((await read(page)).playerY - ground), { timeout: 4000, intervals: [20, 35, 50] }).toBeLessThanOrEqual(1);
  await page.waitForTimeout(150);
  expect(Math.abs((await read(page)).playerY - ground)).toBeLessThanOrEqual(1);
});

test('S5: at least three parallax depth layers are reported before and during travel', async ({ page }) => {
  const initial = await read(page);
  expect(Number.isInteger(initial.layers)).toBe(true);
  expect(initial.layers).toBeGreaterThanOrEqual(3);
  await start(page);
  await holdKeys(page, ['ArrowRight'], 1200);
  expect((await read(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: the five-crane objective starts empty and is communicated in play', async ({ page }) => {
  const initial = await read(page);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  expect(await checkProgress(page)).toBe(0);
  await start(page);
  expect(await checkProgress(page)).toBe(0);
  await expect(page.locator(journey.changed.visible)).toBeVisible();
  await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);
});

test('A keyboard start enters play without the programmatic start method', async ({ page }) => {
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await read(page)).started).toBe(true);
  await expect(page.locator(journey.entry)).toBeHidden();
  expect(await checkProgress(page)).toBe(0);
});

test('Normal route: collect, miss a landing, recover with progress, then gather every crane', async ({ page }) => {
  test.setTimeout(45000);
  await expect(page.locator(journey.entry)).toBeVisible();
  expect(await checkProgress(page)).toBe(0);
  for (const name of ['changed', 'failure', 'recovery', 'complete']) await expect(page.locator(journey[name].visible)).toBeHidden();
  const origin = (await read(page)).playerX;
  await replayPhase(page, journey.changed);
  expect((await read(page)).started).toBe(true);
  expect((await read(page)).playerX - origin).toBeGreaterThan(40);
  const approach = await checkProgress(page);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await expect(page.locator(journey.recovery.visible)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  await replayPhase(page, journey.failure);
  const failed = await checkProgress(page);
  expect(failed).toBeGreaterThanOrEqual(approach);
  expect(failed).toBeLessThan(5);
  await expect(page.locator('#return-to-bank')).toBeVisible();
  await expect(page.locator(journey.recovery.visible)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  await replayPhase(page, journey.recovery);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  const recovered = await checkProgress(page);
  expect(recovered).toBeGreaterThan(0);
  expect(recovered).toBeGreaterThanOrEqual(failed);
  expect(recovered).toBeLessThan(5);
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  await replayPhase(page, journey.complete);
  expect(await checkProgress(page)).toBe(5);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await checkInk(page);
});

test.describe('Touch-sized play', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test('Tap starts the game and illustrated touch controls allow a real jump', async ({ page }) => {
    await expect(page.locator(journey.entry)).toBeVisible();
    await page.locator('#enter-forest').tap();
    await expect.poll(async () => (await read(page)).started).toBe(true);
    await expect(page.locator('#move-east')).toBeVisible();
    await expect(page.locator('#leap')).toBeVisible();
    expect(await checkProgress(page)).toBe(0);
    await page.waitForTimeout(200);
    const ground = (await read(page)).playerY;
    await page.locator('#leap').tap();
    await expect.poll(async () => Math.abs((await read(page)).playerY - ground), { timeout: 2000, intervals: [16, 25, 40] }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await read(page)).playerY - ground), { timeout: 4000, intervals: [30, 50] }).toBeLessThanOrEqual(1);
    await checkInk(page);
  });
});
