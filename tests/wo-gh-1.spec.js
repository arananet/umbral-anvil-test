const { test, expect } = require('@playwright/test');
const journey = require('./wo-gh-1.journey.json');

const errors = new WeakMap();
const external = new WeakMap();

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

async function checkHud(page) {
  const s = await state(page);
  expect(Number.isInteger(s.goalTotal)).toBe(true);
  expect(Number.isInteger(s.goalCollected)).toBe(true);
  expect(s.goalTotal).toBeGreaterThanOrEqual(1);
  expect(s.goalCollected).toBeGreaterThanOrEqual(0);
  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  await expect(hud).toHaveText(new RegExp('^\\s*' + s.goalCollected + '\\s*/\\s*' + s.goalTotal + '\\s*$'));
  return s;
}

async function inspectFrame(page) {
  return page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const css = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && css.visibility !== 'hidden' && css.display !== 'none' && Number(css.opacity) > 0;
    });
    const result = { canvases: canvases.length, samples: 0, colored: 0, darkest: 255, lightest: 0, maxSpread: 0 };
    for (const canvas of canvases) {
      const copy = document.createElement('canvas');
      copy.width = canvas.width;
      copy.height = canvas.height;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(canvas, 0, 0);
      const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
      const stride = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 180000)));
      for (let y = 0; y < copy.height; y += stride) {
        for (let x = (y / stride) % stride; x < copy.width; x += stride) {
          const i = 4 * (y * copy.width + x);
          const alpha = pixels[i + 3];
          if (alpha < 16) continue;
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          const spread = (Math.max(r, g, b) - Math.min(r, g, b)) * alpha / 255;
          result.samples++;
          result.maxSpread = Math.max(result.maxSpread, spread);
          if (spread > 4) result.colored++;
          const value = (r + g + b) / 3;
          result.darkest = Math.min(result.darkest, value);
          result.lightest = Math.max(result.lightest, value);
        }
      }
    }
    return result;
  });
}

async function checkFrame(page) {
  const frame = await inspectFrame(page);
  expect(frame.canvases).toBeGreaterThan(0);
  expect(frame.samples, 'The canvas must contain a rendered scene, not an empty buffer').toBeGreaterThan(1000);
  expect(frame.colored, 'Sampled canvas channel spread exceeded ink tolerance; maximum was ' + frame.maxSpread).toBe(0);
  expect(frame.lightest - frame.darkest, 'The scene should contain contrasting ink and paper').toBeGreaterThan(80);
}

async function perform(page, actions) {
  for (const action of actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action');
  }
}

async function phase(page, name) {
  const p = journey[name];
  const target = page.locator(p.visible);
  await expect(target).toBeHidden();
  await perform(page, p.actions);
  await expect(target).toBeVisible();
  await expect(target).toHaveText(p.text);
  return checkHud(page);
}

test.beforeEach(async ({ page, baseURL }) => {
  const seen = [];
  const outside = [];
  errors.set(page, seen);
  external.set(page, outside);
  page.on('pageerror', error => seen.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') seen.push(message.text());
  });
  const url = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');
  await page.route('**/*', async route => {
    const requestUrl = new URL(route.request().url());
    if (['http:', 'https:'].includes(requestUrl.protocol) && requestUrl.origin !== url.origin) {
      outside.push(requestUrl.href);
      await route.abort();
    } else {
      await route.continue();
    }
  });
  const response = await page.goto(url.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => !!window.__umbral, null, { timeout: 8000 });
  await settle(page);
});

test.afterEach(async ({ page }) => {
  expect(external.get(page) || [], 'The game must not request remote resources').toEqual([]);
  expect(errors.get(page) || [], 'Unexpected browser or console errors').toEqual([]);
  if (!page.isClosed()) {
    const count = await page.evaluate(() => window.__umbral?.consoleErrors);
    expect(count).toBe(0);
  }
});

test('S1: clean HTTP load exposes a settled title and live telemetry', async ({ page }) => {
  await expect(page.locator(journey.entry)).toBeVisible();
  await expect(page.locator(journey.entry)).toHaveText(/umbral/i);
  await expect(page.locator('canvas').first()).toBeVisible();
  const initial = await state(page);
  expect(initial.started).toBe(false);
  expect(initial.consoleErrors).toBe(0);
  expect(Number.isFinite(initial.playerX)).toBe(true);
  expect(Number.isFinite(initial.playerY)).toBe(true);
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
  await page.waitForTimeout(350);
  expect((await state(page)).consoleErrors).toBe(0);
});

test('S2: opening and moving gameplay canvas pixels are monochrome', async ({ page }) => {
  await checkFrame(page);
  await start(page);
  await hold(page, ['ArrowRight'], 1600);
  await settle(page);
  await checkFrame(page);
});

test('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('The figure can walk back to the left using keyboard controls', async ({ page }) => {
  await start(page);
  await hold(page, ['ArrowRight'], 1100);
  const right = await state(page);
  await hold(page, ['ArrowLeft'], 650);
  const left = await state(page);
  expect(left.playerX).toBeLessThan(right.playerX);
});

test('S4: Space produces a real standing jump and a return to ground', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(250);
  const standing = (await state(page)).playerY;
  expect(Number.isFinite(standing)).toBe(true);
  await page.keyboard.press('Space');
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
    timeout: 1800, intervals: [16, 20, 30, 40]
  }).toBeGreaterThan(10);
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
    timeout: 3500, intervals: [30, 50, 75]
  }).toBeLessThanOrEqual(2);
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);
});

test('S5: at least three parallax depth layers are reported during play', async ({ page }) => {
  await start(page);
  const initial = await state(page);
  expect(Number.isInteger(initial.layers)).toBe(true);
  expect(initial.layers).toBeGreaterThanOrEqual(3);
  await hold(page, ['ArrowRight'], 900);
  const moved = await state(page);
  expect(moved.playerX).toBeGreaterThan(initial.playerX);
  expect(moved.layers).toBeGreaterThanOrEqual(3);
});

test('S6: a countable crane objective starts at zero with a visible HUD', async ({ page }) => {
  const entry = await checkHud(page);
  expect(entry.goalTotal).toBeGreaterThanOrEqual(1);
  expect(entry.goalCollected).toBe(0);
  await start(page);
  const playing = await checkHud(page);
  expect(playing.goalTotal).toBe(entry.goalTotal);
  expect(playing.goalCollected).toBe(0);
});

test('A normal keyboard gesture starts play without the programmatic start method', async ({ page }) => {
  await expect(page.locator(journey.entry)).toBeVisible();
  await page.keyboard.press('Space');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await expect(page.locator(journey.entry)).toBeHidden();
  await checkHud(page);
});

test('A player gathers cranes, falls, recovers and finishes through visible controls', async ({ page }) => {
  test.setTimeout(45000);
  await expect(page.locator(journey.entry)).toBeVisible();
  const entry = await checkHud(page);
  expect(entry.goalCollected).toBe(0);
  expect(entry.goalTotal).toBe(5);
  for (const name of ['changed', 'failure', 'recovery', 'complete']) {
    await expect(page.locator(journey[name].visible)).toBeHidden();
  }
  const changed = await phase(page, 'changed');
  expect(changed.started).toBe(true);
  expect(changed.playerX).toBeGreaterThan(entry.playerX);
  expect(changed.goalCollected).toBeLessThan(changed.goalTotal);
  await expect(page.locator(journey.entry)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const failed = await phase(page, 'failure');
  expect(failed.goalTotal).toBe(entry.goalTotal);
  expect(failed.goalCollected).toBeLessThan(failed.goalTotal);
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  const recovered = await phase(page, 'recovery');
  expect(recovered.started).toBe(true);
  expect(recovered.goalTotal).toBe(entry.goalTotal);
  expect(recovered.goalCollected).toBeGreaterThan(0);
  expect(recovered.goalCollected).toBeLessThan(recovered.goalTotal);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  await checkFrame(page);
  const completed = await phase(page, 'complete');
  expect(completed.goalTotal).toBe(entry.goalTotal);
  expect(completed.goalCollected).toBe(completed.goalTotal);
  expect(completed.goalCollected).toBeGreaterThan(recovered.goalCollected);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await checkFrame(page);
});

test.describe('Touch entry and controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('A tap starts the game and the touch HUD and movement controls are available', async ({ page }) => {
    await expect(page.locator(journey.entry)).toBeVisible();
    await page.locator('#begin-journey').tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await expect(page.locator(journey.entry)).toBeHidden();
    await checkHud(page);
    for (const selector of ['#walk-left', '#walk-right', '#leap']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
    }
    await page.waitForTimeout(200);
    const standing = (await state(page)).playerY;
    await page.locator('#leap').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
      timeout: 1800, intervals: [16, 20, 30, 40]
    }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
      timeout: 3500, intervals: [30, 50, 75]
    }).toBeLessThanOrEqual(2);
    await checkFrame(page);
  });
});
