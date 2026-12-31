const { test, expect } = require('@playwright/test');
const journey = require('./wo-gh-1.journey.json');

const diagnostics = new WeakMap();

test.beforeEach(async ({ page, baseURL }) => {
  const errors = [];
  const external = [];
  diagnostics.set(page, { errors, external });
  const entry = new URL('index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/');
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {
      external.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok(), 'Entry document must be served successfully over HTTP').toBeTruthy();
  await page.waitForFunction(() => window.__umbral && typeof window.__umbral.start === 'function');
  await expect(page.locator('canvas:visible').first()).toBeVisible();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
});

test.afterEach(async ({ page }) => {
  const result = diagnostics.get(page);
  expect.soft(result.external, 'Runtime resources must stay on the local origin').toEqual([]);
  expect.soft(result.errors, 'No console errors or uncaught exceptions').toEqual([]);
  if (!page.isClosed()) {
    expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);
  }
});

async function state(page) {
  return page.evaluate(() => {
    const { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors } = window.__umbral;
    return { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors };
  });
}

async function begin(page) {
  await page.evaluate(() => { window.__umbral.start(); });
  await expect.poll(async () => (await state(page)).started).toBe(true);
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

async function checkFrame(page) {
  const frame = await page.evaluate(() => {
    const canvases = [...document.querySelectorAll('canvas')].filter(canvas => {
      const box = canvas.getBoundingClientRect();
      const style = getComputedStyle(canvas);
      return canvas.width > 0 && canvas.height > 0 && box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    });
    let samples = 0, colored = 0, darkest = 255, lightest = 0, maxSpread = 0;
    for (const canvas of canvases) {
      const copy = document.createElement('canvas');
      copy.width = canvas.width;
      copy.height = canvas.height;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(canvas, 0, 0);
      const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
      const stride = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 100000)));
      for (let y = 0; y < copy.height; y += stride) {
        for (let x = 0; x < copy.width; x += stride) {
          const i = 4 * (y * copy.width + x);
          const alpha = data[i + 3];
          if (alpha < 16) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const spread = (Math.max(r, g, b) - Math.min(r, g, b)) * alpha / 255;
          samples++;
          if (spread > 3) colored++;
          maxSpread = Math.max(maxSpread, spread);
          const value = 255 - (255 - (r + g + b) / 3) * alpha / 255;
          darkest = Math.min(darkest, value);
          lightest = Math.max(lightest, value);
        }
      }
    }
    return { canvases: canvases.length, samples, colored, darkest, lightest, maxSpread };
  });
  expect(frame.canvases).toBeGreaterThan(0);
  expect(frame.samples, 'A nonempty scene must be rendered').toBeGreaterThan(1000);
  expect(frame.colored, `Maximum channel spread: ${frame.maxSpread}`).toBe(0);
  expect(frame.lightest - frame.darkest, 'The frame must contain both ink and paper, not a blank fill').toBeGreaterThan(100);
}

async function checkProgress(page, expectedTotal) {
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  await expect.poll(async () => {
    const s = await state(page);
    const text = (await hud.innerText()).trim();
    const match = text.match(/(\d+)\s*\/\s*(\d+)/);
    return Boolean(match && Number(match[1]) === s.goalCollected && Number(match[2]) === s.goalTotal && s.goalTotal === expectedTotal && Number.isInteger(s.goalCollected) && s.goalCollected >= 0 && s.goalCollected <= s.goalTotal);
  }, { message: 'Visible current / total must agree with live objective telemetry' }).toBe(true);
}

async function replay(page, phase) {
  const target = page.locator(phase.visible);
  await expect(target, 'The phase outcome must be hidden before its triggering inputs').toBeHidden();
  for (const action of phase.actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action');
  }
  await expect(target).toBeVisible();
  await expect(target).toHaveText(phase.text, { useInnerText: true });
}

test('S1: clean HTTP load, public telemetry and title state', async ({ page }) => {
  await page.waitForTimeout(350);
  const s = await state(page);
  expect(s.started).toBe(false);
  expect(s.consoleErrors).toBe(0);
  expect(Number.isFinite(s.playerX)).toBe(true);
  expect(Number.isFinite(s.playerY)).toBe(true);
  await expect(page.locator(journey.entry)).toBeVisible();
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await expect(page.locator(journey.complete.visible)).toBeHidden();
});

test('S2: opening and moving canvas frames are monochrome', async ({ page }) => {
  await checkFrame(page);
  await begin(page);
  await hold(page, ['ArrowRight'], 2500);
  await checkFrame(page);
});

test('S3: 2.5 seconds of sustained rightward walking advances more than 40 units', async ({ page }) => {
  await begin(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('Keyboard movement also works to the left', async ({ page }) => {
  await begin(page);
  await hold(page, ['ArrowRight'], 1200);
  const right = await state(page);
  await hold(page, ['ArrowLeft'], 800);
  expect((await state(page)).playerX).toBeLessThan(right.playerX);
});

test('S4: Space produces a real jump and a stable return to standing height', async ({ page }) => {
  await begin(page);
  await page.waitForTimeout(350);
  const standing = (await state(page)).playerY;
  await page.keyboard.press('Space', { delay: 65 });
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2500 });
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 5000 });
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);
});

test('S5: at least three parallax depth layers are reported during play', async ({ page }) => {
  await begin(page);
  const s = await state(page);
  expect(Number.isInteger(s.layers)).toBe(true);
  expect(s.layers).toBeGreaterThanOrEqual(3);
  await hold(page, ['ArrowRight'], 1000);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: countable objective begins at zero and has a visible progress HUD', async ({ page }) => {
  const initial = await state(page);
  expect(Number.isInteger(initial.goalTotal)).toBe(true);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  await begin(page);
  const playing = await state(page);
  expect(playing.goalCollected).toBe(0);
  expect(playing.goalTotal).toBe(initial.goalTotal);
  await checkProgress(page, initial.goalTotal);
});

test('A keyboard input can begin play without calling the programmatic start method', async ({ page }) => {
  expect((await state(page)).started).toBe(false);
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await expect(page.locator(journey.entry)).toBeHidden();
});

test('Normal interaction journey: enter, gather, fall, recover and finish', async ({ page }) => {
  test.setTimeout(60000);
  await expect(page.locator(journey.entry)).toBeVisible();
  const initial = await state(page);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  await replay(page, journey.changed);
  expect((await state(page)).started).toBe(true);
  await expect(page.locator(journey.entry)).toBeHidden();
  await checkProgress(page, initial.goalTotal);
  await replay(page, journey.failure);
  await checkProgress(page, initial.goalTotal);
  const failed = await state(page);
  expect(failed.goalCollected).toBeLessThan(initial.goalTotal);
  await expect(page.locator(journey.complete.visible)).toBeHidden();
  await replay(page, journey.recovery);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
  await checkProgress(page, initial.goalTotal);
  const recovered = await state(page);
  expect(recovered.started).toBe(true);
  expect(recovered.goalCollected).toBeGreaterThan(0);
  expect(recovered.goalCollected).toBeLessThan(initial.goalTotal);
  await replay(page, journey.complete);
  await checkProgress(page, initial.goalTotal);
  const finished = await state(page);
  expect(finished.goalCollected).toBe(initial.goalTotal);
  await expect(page.locator(journey.failure.visible)).toBeHidden();
});

test.describe('Narrow touch viewport', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('Tap begins play and visible touch controls accept real input', async ({ page }) => {
    await expect(page.locator(journey.entry)).toBeVisible();
    await page.locator(journey.changed.actions[0].click).tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);
    for (const selector of ['#move-left', '#move-right', '#jump']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
    }
    await checkProgress(page, (await state(page)).goalTotal);
    await page.waitForTimeout(300);
    const standing = (await state(page)).playerY;
    await page.locator('#jump').tap();
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2500 });
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 5000 });
    await checkFrame(page);
  });
});
