const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const journey = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));
const errors = new WeakMap();
const external = new WeakMap();

test.setTimeout(60000);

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

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function start(page) {
  await page.evaluate(() => { window.__umbral.start(); });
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

async function hud(page) {
  const s = await state(page);
  expect(Number.isInteger(s.goalTotal)).toBe(true);
  expect(Number.isInteger(s.goalCollected)).toBe(true);
  expect(s.goalTotal).toBeGreaterThanOrEqual(1);
  expect(s.goalCollected).toBeGreaterThanOrEqual(0);
  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);
  const counter = page.locator(journey.progress.visible);
  await expect(counter).toBeVisible();
  await expect(counter).toHaveText(new RegExp('^\\s*' + s.goalCollected + '\\s*/\\s*' + s.goalTotal + '\\s*$'));
  return s;
}

async function frame(page) {
  return page.evaluate(() => {
    const candidates = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const style = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    });
    candidates.sort((a, b) => {
      const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
      return br.width * br.height - ar.width * ar.height;
    });
    if (!candidates.length) throw new Error('No visible rendered canvas');
    const source = candidates[0];
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const dx = Math.max(1, Math.floor(canvas.width / 320));
    const dy = Math.max(1, Math.floor(canvas.height / 180));
    let count = 0, colored = 0, maxSpread = 0, low = 255, high = 0, dark = 0, pale = 0;
    for (let y = 0; y < canvas.height; y += dy) {
      for (let x = 0; x < canvas.width; x += dx) {
        const i = (y * canvas.width + x) * 4;
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const spread = Math.max(r, g, b) - Math.min(r, g, b);
        maxSpread = Math.max(maxSpread, spread);
        if (spread > 3) colored++;
        const value = (r + g + b) / 3;
        low = Math.min(low, value);
        high = Math.max(high, value);
        if (value < 100) dark++;
        if (value > 200) pale++;
        count++;
      }
    }
    return { count, colored, maxSpread, low, high, dark, pale };
  });
}

async function assertMonochrome(page) {
  const f = await frame(page);
  expect(f.count).toBeGreaterThan(1000);
  expect(f.colored, 'Sampled canvas pixels outside neutral ink tolerance: ' + JSON.stringify(f)).toBe(0);
  expect(f.maxSpread).toBeLessThanOrEqual(3);
  expect(f.high - f.low, 'The scene must not be a blank canvas').toBeGreaterThan(100);
  expect(f.dark).toBeGreaterThan(0);
  expect(f.pale).toBeGreaterThan(0);
}

test.beforeEach(async ({ page, baseURL }) => {
  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');
  const problems = [];
  const remote = [];
  errors.set(page, problems);
  external.set(page, remote);
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {
      remote.push(url.href);
      await route.abort();
    } else {
      await route.continue();
    }
  });
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => !!window.__umbral && typeof window.__umbral.start === 'function');
  await expect(page.locator('canvas:visible').first()).toBeVisible();
  await settle(page);
});

test.afterEach(async ({ page }) => {
  expect(external.get(page) || [], 'Runtime resources must be local').toEqual([]);
  expect(errors.get(page) || [], 'No browser errors').toEqual([]);
  if (!page.isClosed() && await page.evaluate(() => !!window.__umbral)) {
    expect((await state(page)).consoleErrors).toBe(0);
  }
});

test('S1: clean HTTP load exposes live telemetry and a start state', async ({ page }) => {
  await page.waitForTimeout(500);
  const s = await state(page);
  expect(s.consoleErrors).toBe(0);
  expect(s.started).toBe(false);
  expect(Number.isFinite(s.playerX)).toBe(true);
  expect(Number.isFinite(s.playerY)).toBe(true);
  await expect(page.locator(journey.entry)).toBeVisible();
  await start(page);
  expect((await state(page)).started).toBe(true);
});

test('S2: opening and advancing canvas frames contain neutral ink and paper', async ({ page }) => {
  await assertMonochrome(page);
  await start(page);
  await hold(page, ['ArrowRight'], 2500);
  await settle(page);
  await assertMonochrome(page);
});

test('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
  expect(after.started).toBe(true);
});

test('Keyboard movement also permits walking back toward the opening', async ({ page }) => {
  await start(page);
  await hold(page, ['ArrowRight'], 1400);
  const right = await state(page);
  await hold(page, ['ArrowLeft'], 800);
  const left = await state(page);
  expect(left.playerX).toBeLessThan(right.playerX);
});

test('S4: Space produces a real jump and a settled landing', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(350);
  const standing = (await state(page)).playerY;
  expect(Number.isFinite(standing)).toBe(true);
  await page.keyboard.press('Space');
  const result = await page.evaluate(async ground => {
    const begin = performance.now();
    let excursion = 0, landedFrames = 0;
    while (performance.now() - begin < 5000) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      const y = window.__umbral.playerY;
      if (!Number.isFinite(y)) throw new Error('Invalid playerY during jump');
      const distance = Math.abs(y - ground);
      excursion = Math.max(excursion, distance);
      if (excursion > 10 && distance <= 1) landedFrames++;
      else landedFrames = 0;
      if (landedFrames >= 3) return { excursion, landed: true, finalY: y };
    }
    return { excursion, landed: false, finalY: window.__umbral.playerY };
  }, standing);
  expect(result.excursion).toBeGreaterThan(10);
  expect(result.landed).toBe(true);
  expect(Math.abs(result.finalY - standing)).toBeLessThanOrEqual(1);
});

test('S5: at least three parallax depth layers are reported', async ({ page }) => {
  const opening = await state(page);
  expect(Number.isInteger(opening.layers)).toBe(true);
  expect(opening.layers).toBeGreaterThanOrEqual(3);
  await start(page);
  await hold(page, ['ArrowRight'], 1500);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: objective starts at zero and remains readable when play begins', async ({ page }) => {
  const opening = await hud(page);
  expect(opening.goalTotal).toBeGreaterThanOrEqual(1);
  expect(opening.goalCollected).toBe(0);
  await start(page);
  const playing = await hud(page);
  expect(playing.goalTotal).toBe(opening.goalTotal);
  expect(playing.goalCollected).toBe(0);
});

test('A keyboard key can begin play without the telemetry start method', async ({ page }) => {
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await hud(page);
});

async function perform(page, action) {
  if ('click' in action) await page.locator(action.click).click();
  else if ('tap' in action) await page.locator(action.tap).tap();
  else if ('press' in action) await page.keyboard.press(action.press);
  else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
  else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);
  else throw new Error('Unknown journey action: ' + JSON.stringify(action));
}

async function phase(page, name) {
  const step = journey[name];
  const target = page.locator(step.visible);
  await expect(target).toBeHidden();
  for (const action of step.actions) {
    await perform(page, action);
    await expect(page.locator(journey.progress.visible)).toBeVisible();
  }
  await expect(target).toBeVisible();
  await expect(target).toHaveText(step.text);
  return hud(page);
}

test('Visible journey: enter, fall into the mist, retain a leaf, recover and gather all five', async ({ page }) => {
  await expect(page.locator(journey.entry)).toBeVisible();
  const initial = await hud(page);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  for (const name of ['changed', 'failure', 'recovery', 'complete']) {
    await expect(page.locator(journey[name].visible)).toBeHidden();
  }
  const changed = await phase(page, 'changed');
  expect(changed.started).toBe(true);
  expect(changed.playerX - initial.playerX).toBeGreaterThan(40);
  expect(changed.goalCollected).toBeLessThan(changed.goalTotal);
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const failed = await phase(page, 'failure');
  expect(failed.goalTotal).toBe(initial.goalTotal);
  expect(failed.goalCollected).toBeGreaterThanOrEqual(changed.goalCollected);
  expect(failed.goalCollected).toBeLessThan(failed.goalTotal);
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  await expect(page.locator('#return-to-crossing')).toBeVisible();
  const recovered = await phase(page, 'recovery');
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  expect(recovered.started).toBe(true);
  expect(recovered.goalCollected).toBeGreaterThan(0);
  expect(recovered.goalCollected).toBeGreaterThanOrEqual(failed.goalCollected);
  expect(recovered.goalCollected).toBeLessThan(recovered.goalTotal);
  expect(recovered.goalTotal).toBe(initial.goalTotal);
  const complete = await phase(page, 'complete');
  expect(complete.goalTotal).toBe(initial.goalTotal);
  expect(complete.goalCollected).toBe(complete.goalTotal);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await assertMonochrome(page);
  await page.waitForTimeout(350);
  const final = await hud(page);
  expect(final.goalCollected).toBe(final.goalTotal);
});

test.describe('Narrow touch viewport', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test('Touch entry and illustrated controls are accessible without keyboard input', async ({ page }) => {
    const initial = await hud(page);
    expect(initial.goalCollected).toBe(0);
    await page.locator(journey.entry).tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);
    for (const selector of ['#move-left', '#move-right', '#leap']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
    }
    await page.waitForTimeout(350);
    const standing = (await state(page)).playerY;
    await page.locator('#leap').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { intervals: [16, 25, 40, 50], timeout: 2500 }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { intervals: [50, 100], timeout: 5000 }).toBeLessThanOrEqual(1);
    await hud(page);
    await assertMonochrome(page);
  });
});
