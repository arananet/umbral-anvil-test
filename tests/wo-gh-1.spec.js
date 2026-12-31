const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const journey = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));

const observations = new WeakMap();

test.beforeEach(async ({ page, baseURL }) => {
  const errors = [];
  const external = [];
  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');
  observations.set(page, { errors, external });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {
      external.push(url.href);
      await route.abort();
    } else {
      await route.continue();
    }
  });
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await expect.poll(() => page.evaluate(() => typeof window.__umbral), { timeout: 10000 }).toBe('object');
  await page.waitForFunction(() => window.__umbral !== null && typeof window.__umbral.start === 'function');
  await page.waitForFunction(() => Array.from(document.querySelectorAll('canvas')).some(c => c.width > 0 && c.height > 0 && c.getBoundingClientRect().width > 0 && c.getBoundingClientRect().height > 0));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
});

test.afterEach(async ({ page }) => {
  const observed = observations.get(page);
  expect.soft(observed.external, 'Runtime resources must be local').toEqual([]);
  expect.soft(observed.errors, 'No console errors or uncaught exceptions').toEqual([]);
  if (!page.isClosed()) {
    expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);
  }
});

async function state(page) {
  return page.evaluate(() => {
    const u = window.__umbral;
    return { started: u.started, playerX: u.playerX, playerY: u.playerY, layers: u.layers, goalTotal: u.goalTotal, goalCollected: u.goalCollected, consoleErrors: u.consoleErrors };
  });
}

async function start(page) {
  await page.evaluate(() => { window.__umbral.start(); });
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await page.waitForTimeout(200);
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

async function sampleFrame(page) {
  return page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      return r.width > 0 && r.height > 0 && c.width > 0 && c.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
    });
    let samples = 0, colored = 0, dark = 0, pale = 0, intermediate = 0, maxSpread = 0;
    for (const canvas of canvases) {
      const copy = document.createElement('canvas');
      copy.width = canvas.width;
      copy.height = canvas.height;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(canvas, 0, 0);
      const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
      const step = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 150000)));
      for (let y = 0; y < copy.height; y += step) {
        for (let x = 0; x < copy.width; x += step) {
          const i = 4 * (y * copy.width + x);
          if (pixels[i + 3] < 32) continue;
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          const spread = Math.max(r, g, b) - Math.min(r, g, b);
          maxSpread = Math.max(maxSpread, spread);
          if (spread > 3) colored++;
          const luminance = (r + g + b) / 3;
          if (luminance < 85) dark++;
          if (luminance > 200) pale++;
          if (luminance >= 85 && luminance <= 200) intermediate++;
          samples++;
        }
      }
    }
    return { canvases: canvases.length, samples, colored, dark, pale, intermediate, maxSpread };
  });
}

async function expectInk(page) {
  const frame = await sampleFrame(page);
  expect(frame.canvases).toBeGreaterThan(0);
  expect(frame.samples, 'The canvas must contain rendered pixels').toBeGreaterThan(1000);
  expect(frame.colored, `Maximum RGB channel spread: ${frame.maxSpread}`).toBe(0);
  expect(frame.dark, 'Visible dark ink').toBeGreaterThan(0);
  expect(frame.pale, 'Visible pale paper or mist').toBeGreaterThan(0);
  expect(frame.intermediate, 'Visible grey wash').toBeGreaterThan(0);
}

async function expectProgress(page) {
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  await expect.poll(async () => {
    const s = await state(page);
    const text = (await hud.innerText()).replace(/\s+/g, ' ').trim();
    const match = text.match(/(\d+)\s*\/\s*(\d+)/);
    return Boolean(match && Number(match[1]) === s.goalCollected && Number(match[2]) === s.goalTotal);
  }, { message: 'Visible current / total must agree with live telemetry' }).toBe(true);
  const s = await state(page);
  expect(Number.isInteger(s.goalCollected)).toBe(true);
  expect(s.goalCollected).toBeGreaterThanOrEqual(0);
  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);
  return s;
}

async function replayPhase(page, phase) {
  const target = page.locator(phase.visible);
  await expect(target).toBeHidden();
  for (const action of phase.actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action');
  }
  await expect(target).toBeVisible();
  await expect(target).toHaveText(phase.text);
  return expectProgress(page);
}

test('S1: clean static HTTP entry and complete public telemetry', async ({ page }) => {
  await page.waitForTimeout(350);
  const s = await state(page);
  expect(s.started).toBe(false);
  expect(s.consoleErrors).toBe(0);
  for (const key of ['playerX', 'playerY', 'layers', 'goalTotal', 'goalCollected']) {
    expect(Number.isFinite(s[key]), `${key} must be a finite number`).toBe(true);
  }
  await expect(page.locator(journey.entry)).toBeVisible();
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
});

test('S2: opening and moving canvas frames contain only monochrome ink', async ({ page }) => {
  await expectInk(page);
  await start(page);
  await hold(page, ['ArrowRight'], 1600);
  await expectInk(page);
});

test('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('The traveler can reverse direction using ArrowLeft', async ({ page }) => {
  await start(page);
  await hold(page, ['ArrowRight'], 1200);
  const right = await state(page);
  await hold(page, ['ArrowLeft'], 850);
  const left = await state(page);
  expect(left.playerX).toBeLessThan(right.playerX);
});

test('S4: Space produces a real jump and a return to standing height', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(350);
  const ground = (await state(page)).playerY;
  await page.keyboard.press('Space');
  await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 2000, intervals: [16, 16, 25, 35] }).toBeGreaterThan(10);
  await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 5000, intervals: [25, 40, 60] }).toBeLessThanOrEqual(2);
  await page.waitForTimeout(180);
  expect(Math.abs((await state(page)).playerY - ground)).toBeLessThanOrEqual(2);
});

test('S5: at least three parallax depth layers remain available during play', async ({ page }) => {
  const opening = await state(page);
  expect(Number.isInteger(opening.layers)).toBe(true);
  expect(opening.layers).toBeGreaterThanOrEqual(3);
  await start(page);
  await hold(page, ['ArrowRight'], 1000);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: a countable objective starts at zero and is communicated visibly', async ({ page }) => {
  const opening = await expectProgress(page);
  expect(Number.isInteger(opening.goalTotal)).toBe(true);
  expect(opening.goalTotal).toBeGreaterThanOrEqual(1);
  expect(opening.goalCollected).toBe(0);
  await start(page);
  const playing = await expectProgress(page);
  expect(playing.goalTotal).toBe(opening.goalTotal);
  expect(playing.goalCollected).toBe(0);
  await expect(page.locator(journey.changed.visible)).toBeVisible();
  await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);
});

test('A keyboard start works without the programmatic start method', async ({ page }) => {
  expect((await state(page)).started).toBe(false);
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await expectProgress(page);
});

test('Normal entry, crane collection, genuine fall, recovery and completion', async ({ page }) => {
  test.setTimeout(60000);
  await expect(page.locator(journey.entry)).toBeVisible();
  const initial = await expectProgress(page);
  expect(initial.started).toBe(false);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  for (const phase of ['changed', 'failure', 'recovery', 'complete']) {
    await expect(page.locator(journey[phase].visible)).toBeHidden();
  }
  const changed = await replayPhase(page, journey.changed);
  expect(changed.started).toBe(true);
  expect(changed.playerX).toBeGreaterThan(initial.playerX);
  expect(changed.goalCollected).toBeLessThan(changed.goalTotal);
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const failed = await replayPhase(page, journey.failure);
  expect(failed.goalCollected).toBeLessThan(failed.goalTotal);
  await expect(page.locator('#retry-crossing')).toBeVisible();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const recovered = await replayPhase(page, journey.recovery);
  expect(recovered.started).toBe(true);
  expect(recovered.goalCollected).toBeGreaterThan(0);
  expect(recovered.goalCollected).toBeLessThan(recovered.goalTotal);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const completed = await replayPhase(page, journey.complete);
  expect(completed.goalTotal).toBe(initial.goalTotal);
  expect(completed.goalCollected).toBe(completed.goalTotal);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await expectInk(page);
});

test.describe('Narrow touch viewport', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });

  test('Tap starts play and visible touch controls move and jump', async ({ page }) => {
    await expect(page.locator(journey.entry)).toBeVisible();
    await page.locator('#start-journey').tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await expectProgress(page);
    for (const selector of ['#move-left', '#move-right', '#jump']) {
      await expect(page.locator(selector)).toBeVisible();
      await expect(page.locator(selector)).toBeInViewport();
    }
    const before = await state(page);
    await page.locator('#move-right').tap();
    await expect.poll(async () => (await state(page)).playerX, { timeout: 2000, intervals: [16, 30, 60] }).toBeGreaterThan(before.playerX);
    const ground = (await state(page)).playerY;
    await page.locator('#jump').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 2000, intervals: [16, 20, 30] }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 5000 }).toBeLessThanOrEqual(2);
    await expectInk(page);
  });
});
