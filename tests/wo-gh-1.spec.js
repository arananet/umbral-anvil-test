const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const journey = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));
const phases = ['changed', 'failure', 'recovery', 'complete'];
const observations = new WeakMap();

test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page, baseURL }) => {
  const url = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');
  const record = { errors: [], external: [], failed: [] };
  observations.set(page, record);
  page.on('pageerror', error => record.errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') record.errors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) record.failed.push(`${response.status()} ${response.url()}`);
  });
  page.on('websocket', socket => record.external.push(socket.url()));
  await page.route('**/*', async route => {
    const requestURL = new URL(route.request().url());
    if (['data:', 'blob:'].includes(requestURL.protocol) || requestURL.origin === url.origin) {
      await route.continue();
    } else {
      record.external.push(requestURL.href);
      await route.abort();
    }
  });
  const response = await page.goto(url.href, { waitUntil: 'load' });
  expect(response && response.ok(), 'Root index.html must load over HTTP').toBeTruthy();
  await expect(page.locator('canvas:visible').first()).toBeVisible();
  await page.waitForFunction(() => !!window.__umbral, undefined, { timeout: 10000 });
  await settle(page);
});

test.afterEach(async ({ page }) => {
  const record = observations.get(page);
  expect.soft(record.external, 'No external resources or socket dependencies').toEqual([]);
  expect.soft(record.failed, 'All requested local resources must exist').toEqual([]);
  expect.soft(record.errors, 'No browser exceptions or console errors').toEqual([]);
  if (!page.isClosed()) {
    expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);
  }
});

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
}

async function state(page) {
  return page.evaluate(() => {
    const { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors } = window.__umbral;
    return { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors };
  });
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

async function checkHUD(page, expectedCurrent) {
  const counter = page.locator('#objective-count');
  await expect(counter).toBeVisible();
  await expect(counter).toBeInViewport();
  await expect.poll(async () => {
    const text = await counter.innerText();
    const match = text.match(/(?:^|\D)(\d+)\s*\/\s*(\d+)(?:\D|$)/);
    const s = await state(page);
    return !!match && Number(match[1]) === s.goalCollected && Number(match[2]) === s.goalTotal && s.goalTotal > 0 && s.goalCollected >= 0 && s.goalCollected <= s.goalTotal && (expectedCurrent === undefined || s.goalCollected === expectedCurrent);
  }, { message: 'Visible current / total must agree with live objective telemetry', timeout: 2500 }).toBe(true);
}

async function sampleFrame(page) {
  return page.evaluate(() => {
    const canvases = [...document.querySelectorAll('canvas')].filter(c => {
      const r = c.getBoundingClientRect();
      const style = getComputedStyle(c);
      return r.width > 0 && r.height > 0 && c.width > 0 && c.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    });
    if (!canvases.length) throw new Error('No rendered canvas');
    const area = c => c.getBoundingClientRect().width * c.getBoundingClientRect().height;
    canvases.sort((a, b) => area(b) - area(a));
    const results = [];
    for (const canvas of canvases) {
      const copy = document.createElement('canvas');
      copy.width = canvas.width;
      copy.height = canvas.height;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(canvas, 0, 0);
      const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
      const step = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 160000)));
      let samples = 0, ink = 0, pale = 0, chromatic = 0, maxSpread = 0;
      let left = 0, right = 0, leftN = 0, rightN = 0;
      for (let y = 0; y < copy.height; y += step) {
        for (let x = 0; x < copy.width; x += step) {
          const i = 4 * (y * copy.width + x);
          const alpha = pixels[i + 3] / 255;
          const r = pixels[i] * alpha + 255 * (1 - alpha);
          const g = pixels[i + 1] * alpha + 255 * (1 - alpha);
          const b = pixels[i + 2] * alpha + 255 * (1 - alpha);
          const spread = Math.max(r, g, b) - Math.min(r, g, b);
          maxSpread = Math.max(maxSpread, spread);
          if (spread > 4) chromatic++;
          const value = (r + g + b) / 3;
          if (value < 95) ink++;
          if (value > 210) pale++;
          if (x < copy.width * 0.45) { left += value; leftN++; }
          if (x > copy.width * 0.65) { right += value; rightN++; }
          samples++;
        }
      }
      results.push({ width: copy.width, height: copy.height, samples, ink, pale, chromatic, maxSpread, left: left / leftN, right: right / rightN });
    }
    return results;
  });
}

async function monochrome(page) {
  const frames = await sampleFrame(page);
  for (const frame of frames) {
    expect(frame.chromatic, `Canvas ${frame.width}x${frame.height}: maximum RGB spread ${frame.maxSpread}`).toBe(0);
  }
  const scene = frames[0];
  expect(scene.samples).toBeGreaterThan(1000);
  expect(scene.ink / scene.samples, 'Visible dark ink, not an empty paper canvas').toBeGreaterThan(0.003);
  expect(scene.pale / scene.samples, 'Visible pale paper or mist').toBeGreaterThan(0.03);
  return scene;
}

test('S1 / C1: clean static load, complete public telemetry and start state', async ({ page }) => {
  await page.waitForTimeout(350);
  const s = await state(page);
  expect(s.started).toBe(false);
  expect(s.consoleErrors).toBe(0);
  expect(Number.isFinite(s.playerX)).toBe(true);
  expect(Number.isFinite(s.playerY)).toBe(true);
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
  await start(page);
  expect((await state(page)).started).toBe(true);
});

test('S2 / C2: monochrome opening and moving frames with ink and paper', async ({ page }) => {
  const opening = await monochrome(page);
  expect(opening.left, 'Opening pale field should be lighter than the right-hand forest').toBeGreaterThan(opening.right + 5);
  await start(page);
  await hold(page, ['ArrowRight'], 1800);
  await settle(page);
  await monochrome(page);
});

test('S3 / C3: sustained ArrowRight advances more than 40 units in 2.5 seconds', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
  expect(after.started).toBe(true);
});

test('Left reverses horizontal movement after walking away from the starting boundary', async ({ page }) => {
  await start(page);
  await hold(page, ['ArrowRight'], 1000);
  const before = await state(page);
  await hold(page, ['ArrowLeft'], 600);
  expect((await state(page)).playerX).toBeLessThan(before.playerX);
});

test('S4 / C4: Space produces an observable jump and a landing at standing height', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(350);
  const standing = (await state(page)).playerY;
  await page.keyboard.press('Space');
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2000 });
  const airborne = (await state(page)).playerY;
  expect(Math.abs(airborne - standing)).toBeGreaterThan(10);
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 1, standing, { polling: 'raf', timeout: 4000 });
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(1);
});

test('S5 / C5: at least three reported parallax depth layers remain active during traversal', async ({ page }) => {
  await start(page);
  const initial = await state(page);
  expect(Number.isInteger(initial.layers)).toBe(true);
  expect(initial.layers).toBeGreaterThanOrEqual(3);
  await hold(page, ['ArrowRight'], 1200);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: countable objective starts empty and is communicated through the visible HUD', async ({ page }) => {
  const initial = await state(page);
  expect(Number.isInteger(initial.goalTotal)).toBe(true);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  await page.locator('canvas:visible').first().click();
  await expect.poll(async () => (await state(page)).started).toBe(true);
  const playing = await state(page);
  expect(playing.goalTotal).toBe(initial.goalTotal);
  expect(playing.goalCollected).toBe(0);
  await checkHUD(page, 0);
  await expect(page.locator('#gathering')).toBeVisible();
  await expect(page.locator('#gathering')).toHaveText(journey.changed.text);
});

test('A keyboard gesture starts play without calling the programmatic start method', async ({ page }) => {
  expect((await state(page)).started).toBe(false);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await checkHUD(page, 0);
});

async function replayAction(page, action) {
  if ('click' in action) {
    await page.locator(action.click).first().click();
  } else if ('tap' in action) {
    await page.locator(action.tap).first().tap();
  } else if ('press' in action) {
    await page.keyboard.press(action.press);
  } else if ('hold' in action) {
    await hold(page, action.hold.keys, action.hold.ms);
  } else if ('wait_ms' in action) {
    await page.waitForTimeout(action.wait_ms);
  } else {
    throw new Error(`Unknown journey action: ${JSON.stringify(action)}`);
  }
}

test('Mandatory interaction replay: enter, miss a leaf, recover it through a moving jump, gather all five', async ({ page }) => {
  test.setTimeout(45000);
  await expect(page.locator(journey.entry).first()).toBeVisible();
  expect((await state(page)).started).toBe(false);
  const total = (await state(page)).goalTotal;
  expect(total).toBe(5);
  expect((await state(page)).goalCollected).toBe(0);
  expect(new Set(phases.map(name => journey[name].visible)).size).toBe(phases.length);
  expect(new Set(phases.map(name => journey[name].text)).size).toBe(phases.length);
  let previous = 0;
  for (let i = 0; i < phases.length; i++) {
    const name = phases[i];
    const phase = journey[name];
    await test.step(name, async () => {
      for (const pending of phases.slice(i)) {
        await expect(page.locator(journey[pending].visible), `${pending} must not already be visible`).toBeHidden();
      }
      expect(phase.actions.length).toBeGreaterThanOrEqual(1);
      expect(phase.actions.length).toBeLessThanOrEqual(12);
      expect(phase.actions.some(action => !('wait_ms' in action))).toBe(true);
      for (const action of phase.actions) {
        await replayAction(page, action);
        await checkHUD(page);
        const progress = await state(page);
        expect(progress.goalTotal).toBe(total);
        expect(Number.isInteger(progress.goalCollected)).toBe(true);
        expect(progress.goalCollected).toBeGreaterThanOrEqual(previous);
        expect(progress.goalCollected).toBeLessThanOrEqual(total);
        previous = progress.goalCollected;
      }
      const label = page.locator(phase.visible);
      await expect(label).toBeVisible({ timeout: 3000 });
      await expect(label).toBeInViewport();
      await expect(label).toHaveText(phase.text);
      const s = await state(page);
      if (name === 'changed') {
        expect(s.started).toBe(true);
        expect(s.goalCollected).toBe(0);
      } else if (name === 'failure') {
        expect(s.goalCollected).toBe(0);
        await expect(page.locator(journey.complete.visible)).toBeHidden();
      } else if (name === 'recovery') {
        expect(s.goalCollected).toBe(1);
        await expect(page.locator(journey.failure.visible)).toBeHidden();
      } else {
        expect(s.goalCollected).toBe(total);
        await expect(page.locator(journey.failure.visible)).toBeHidden();
        await page.waitForTimeout(500);
        await expect(label).toBeVisible();
        expect((await state(page)).goalCollected).toBe(total);
      }
      await checkHUD(page, s.goalCollected);
    });
  }
});

test.describe('Touch and narrow screens', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });

  test('Tap starts play; visible directional and jump controls are usable on a phone', async ({ page }) => {
    await monochrome(page);
    await page.locator('canvas:visible').first().tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await checkHUD(page, 0);
    const boxes = [];
    for (const selector of ['#left', '#right', '#jump']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport({ ratio: 1 });
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(box.width).toBeGreaterThanOrEqual(48);
      expect(box.height).toBeGreaterThanOrEqual(48);
      for (const other of boxes) {
        const overlapX = Math.min(box.x + box.width, other.x + other.width) - Math.max(box.x, other.x);
        const overlapY = Math.min(box.y + box.height, other.y + other.height) - Math.max(box.y, other.y);
        expect(overlapX > 0 && overlapY > 0, 'Touch targets must not overlap').toBe(false);
      }
      boxes.push(box);
    }
    await page.waitForTimeout(350);
    const standing = (await state(page)).playerY;
    await page.locator('#jump').tap();
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2000 });
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 1, standing, { polling: 'raf', timeout: 4000 });
    await checkHUD(page, 0);
    await monochrome(page);
  });
});
