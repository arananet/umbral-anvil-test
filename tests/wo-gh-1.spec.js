const { test, expect } = require('@playwright/test');
const journey = require('./wo-gh-1.journey.json');

const observations = new WeakMap();

async function state(page) {
  return page.evaluate(() => {
    const u = window.__umbral;
    return {
      started: u.started,
      playerX: u.playerX,
      playerY: u.playerY,
      layers: u.layers,
      goalTotal: u.goalTotal,
      goalCollected: u.goalCollected,
      consoleErrors: u.consoleErrors
    };
  });
}

async function start(page) {
  await page.evaluate(() => { window.__umbral.start(); });
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await page.waitForTimeout(250);
}

async function hold(page, keys, ms) {
  const pressed = [];
  try {
    for (const key of keys) {
      await page.keyboard.down(key);
      pressed.push(key);
    }
    await page.waitForTimeout(ms);
  } finally {
    for (const key of pressed.reverse()) await page.keyboard.up(key);
  }
}

async function checkHud(page, expectedTotal) {
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  const s = await state(page);
  expect(s.goalTotal).toBe(expectedTotal);
  expect(Number.isInteger(s.goalCollected)).toBe(true);
  expect(s.goalCollected).toBeGreaterThanOrEqual(0);
  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);
  await expect(hud).toHaveText(new RegExp('(?:^|[^0-9])' + s.goalCollected + '\\s*/\\s*' + s.goalTotal + '(?:[^0-9]|$)'));
  return s.goalCollected;
}

async function sampleFrame(page) {
  return page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const style = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    });
    if (!canvases.length) throw new Error('No visible rendered canvas');
    const results = canvases.map(canvas => {
      const w = canvas.width;
      const h = canvas.height;
      const copy = document.createElement('canvas');
      copy.width = w;
      copy.height = h;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(canvas, 0, 0);
      const pixels = ctx.getImageData(0, 0, w, h).data;
      const step = Math.max(1, Math.floor(Math.sqrt(w * h / 150000)));
      let samples = 0, colored = 0, maxSpread = 0, dark = 0, light = 0;
      let leftSum = 0, rightSum = 0, leftN = 0, rightN = 0;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          const spread = Math.max(r, g, b) - Math.min(r, g, b);
          maxSpread = Math.max(maxSpread, spread);
          if (spread > 2) colored++;
          const value = (r + g + b) / 3;
          if (value < 110) dark++;
          if (value > 220) light++;
          if (x < w * 0.4) { leftSum += value; leftN++; }
          if (x >= w * 0.6) { rightSum += value; rightN++; }
          samples++;
        }
      }
      return { w, h, samples, colored, maxSpread, dark: dark / samples, light: light / samples, left: leftSum / leftN, right: rightSum / rightN };
    });
    return results.sort((a, b) => b.w * b.h - a.w * a.h);
  });
}

async function replayActions(page, actions) {
  for (const action of actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action');
  }
}

test.beforeEach(async ({ page, baseURL }) => {
  const report = { errors: [], external: [] };
  observations.set(page, report);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') report.errors.push(message.text());
  });
  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== entry.origin) {
      report.external.push(url.href);
      await route.abort();
    } else {
      await route.continue();
    }
  });
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => window.__umbral && typeof window.__umbral.start === 'function', null, { timeout: 10000 });
  await page.waitForTimeout(500);
});

test.afterEach(async ({ page }) => {
  const report = observations.get(page);
  expect.soft(report.external, 'All runtime resources must be local').toEqual([]);
  expect.soft(report.errors, 'Unexpected browser or console errors').toEqual([]);
  if (!page.isClosed()) {
    expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);
  }
});

test('S1: clean HTTP load exposes live telemetry and a start state', async ({ page }) => {
  const s = await state(page);
  expect(s.consoleErrors).toBe(0);
  expect(s.started).toBe(false);
  expect(Number.isFinite(s.playerX)).toBe(true);
  expect(Number.isFinite(s.playerY)).toBe(true);
  await expect(page.locator(journey.entry)).toBeVisible();
  await expect(page.locator('canvas:visible').first()).toBeVisible();
  await start(page);
  expect((await state(page)).started).toBe(true);
});

test('S2: opening canvas contains monochrome ink, white paper and a darker right-hand forest', async ({ page }) => {
  const frames = await sampleFrame(page);
  expect(frames.length).toBeGreaterThan(0);
  for (const frame of frames) {
    expect(frame.colored, JSON.stringify(frame)).toBe(0);
    expect(frame.maxSpread).toBeLessThanOrEqual(2);
  }
  const main = frames[0];
  expect(main.samples).toBeGreaterThan(1000);
  expect(main.dark, 'The opening needs visible dark ink').toBeGreaterThan(0.005);
  expect(main.light, 'The opening needs substantial luminous paper').toBeGreaterThan(0.2);
  expect(main.left - main.right, 'The opening forest should be darker on the right').toBeGreaterThan(5);
});

test('S2: grayscale is preserved during play', async ({ page }) => {
  await start(page);
  await hold(page, ['ArrowRight'], 2500);
  const frames = await sampleFrame(page);
  for (const frame of frames) expect(frame.colored, JSON.stringify(frame)).toBe(0);
  expect(frames[0].dark).toBeGreaterThan(0.005);
});

test('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
  expect(after.started).toBe(true);
});

test('R3: ArrowLeft moves the traveler back along the approach', async ({ page }) => {
  await start(page);
  await hold(page, ['ArrowRight'], 1500);
  const before = await state(page);
  await hold(page, ['ArrowLeft'], 850);
  expect((await state(page)).playerX).toBeLessThan(before.playerX - 5);
});

test('S4: Space produces a real jump and a stable landing', async ({ page }) => {
  await start(page);
  const standing = (await state(page)).playerY;
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);
  await page.keyboard.down('Space');
  try {
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2000 });
  } finally {
    await page.keyboard.up('Space');
  }
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 4000 });
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);
});

test('S5: at least three parallax depth layers are reported', async ({ page }) => {
  const initial = await state(page);
  expect(Number.isInteger(initial.layers)).toBe(true);
  expect(initial.layers).toBeGreaterThanOrEqual(3);
  await start(page);
  await hold(page, ['ArrowRight'], 1200);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: the objective is countable, starts at zero and has a visible HUD', async ({ page }) => {
  const initial = await state(page);
  expect(Number.isInteger(initial.goalTotal)).toBe(true);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  expect(await checkHud(page, initial.goalTotal)).toBe(0);
  await start(page);
  expect(await checkHud(page, initial.goalTotal)).toBe(0);
});

test('R5: a normal keyboard gesture starts play without the telemetry method', async ({ page }) => {
  expect((await state(page)).started).toBe(false);
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).started).toBe(true);
});

test('R3: normal entry, collection, genuine fall, recovery and completion', async ({ page }) => {
  test.setTimeout(60000);
  const total = (await state(page)).goalTotal;
  expect(total).toBeGreaterThanOrEqual(1);
  await expect(page.locator(journey.entry)).toBeVisible();
  expect(await checkHud(page, total)).toBe(0);
  for (const name of ['changed', 'failure', 'recovery', 'complete']) {
    await expect(page.locator(journey[name].visible)).toBeHidden();
  }
  let previous = 0;
  for (const name of ['changed', 'failure', 'recovery', 'complete']) {
    const phase = journey[name];
    const status = page.locator(phase.visible);
    await expect(status).toBeHidden();
    await replayActions(page, phase.actions);
    await expect(status).toBeVisible({ timeout: 4000 });
    await expect(status).toHaveText(phase.text);
    const collected = await checkHud(page, total);
    expect(collected, 'Earned progress must survive a fall and recovery').toBeGreaterThanOrEqual(previous);
    if (name === 'changed') {
      expect((await state(page)).started).toBe(true);
      await expect(page.locator(journey.entry)).toBeHidden();
    }
    if (name === 'failure') {
      expect(collected).toBeLessThan(total);
      await expect(page.locator('#return-to-ledge')).toBeVisible();
      await expect(page.locator(journey.complete.visible)).toBeHidden();
    }
    if (name === 'recovery') {
      expect(collected).toBeGreaterThan(0);
      expect(collected).toBeLessThan(total);
      await expect(page.locator(journey.failure.visible)).toBeHidden();
    }
    if (name === 'complete') {
      expect(collected).toBe(total);
      await expect(page.locator(journey.failure.visible)).toBeHidden();
    }
    previous = collected;
  }
});

test.describe('Touch entry and controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('R3/R5: tapping starts play and exposes usable directional and jump controls', async ({ page }) => {
    await page.locator(journey.entry).tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    const initial = await state(page);
    await checkHud(page, initial.goalTotal);
    for (const selector of ['#move-left', '#move-right', '#leap']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
      const box = await control.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(32);
      expect(box.height).toBeGreaterThanOrEqual(32);
    }
    const y = (await state(page)).playerY;
    await page.locator('#leap').tap();
    await page.waitForFunction(standing => Math.abs(window.__umbral.playerY - standing) > 10, y, { polling: 'raf', timeout: 2000 });
    await page.waitForFunction(standing => Math.abs(window.__umbral.playerY - standing) <= 2, y, { polling: 'raf', timeout: 4000 });
    const frames = await sampleFrame(page);
    for (const frame of frames) expect(frame.colored).toBe(0);
  });
});
