const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

function readJourney(info) {
  return JSON.parse(fs.readFileSync(path.join(path.dirname(info.file), 'wo-gh-1.journey.json'), 'utf8'));
}

async function openGame(page, info) {
  const errors = [];
  const external = [];
  const base = info.project.use.baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/';
  const url = new URL('index.html', base.endsWith('/') ? base : base + '/');
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', async route => {
    const requestURL = new URL(route.request().url());
    if (['http:', 'https:'].includes(requestURL.protocol) && requestURL.origin !== url.origin) {
      external.push(requestURL.href);
      return route.abort();
    }
    return route.continue();
  });
  const response = await page.goto(url.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => window.__umbral && typeof window.__umbral.start === 'function');
  await expect(page.locator('canvas:visible').first()).toBeVisible();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await page.waitForTimeout(250);
  return async () => {
    expect(external, 'No external runtime resources').toEqual([]);
    expect(errors, 'No browser exceptions or console errors').toEqual([]);
    expect(await page.evaluate(() => window.__umbral.consoleErrors)).toBe(0);
  };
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
  await page.waitForTimeout(200);
}

async function holdKeys(page, keys, ms) {
  const active = [];
  try {
    for (const key of keys) {
      await page.keyboard.down(key);
      active.push(key);
    }
    await page.waitForTimeout(ms);
  } finally {
    for (const key of active.reverse()) await page.keyboard.up(key);
  }
}

async function inspectInk(page) {
  return page.evaluate(() => {
    const canvases = [...document.querySelectorAll('canvas')].filter(c => {
      const r = c.getBoundingClientRect();
      const style = getComputedStyle(c);
      return r.width > 0 && r.height > 0 && c.width > 0 && c.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    });
    canvases.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);
    if (!canvases.length) throw new Error('No visible rendered canvas');
    const canvas = canvases[0];
    const copy = document.createElement('canvas');
    copy.width = canvas.width;
    copy.height = canvas.height;
    const context = copy.getContext('2d', { willReadFrequently: true });
    context.drawImage(canvas, 0, 0);
    const { width, height } = copy;
    const data = context.getImageData(0, 0, width, height).data;
    const step = Math.max(1, Math.floor(Math.min(width, height) / 240));
    let sampled = 0, colored = 0, darkest = 255, lightest = 0, maxSpread = 0;
    let left = 0, right = 0, leftN = 0, rightN = 0;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const i = (y * width + x) * 4;
        const a = data[i + 3] / 255;
        if (a === 0) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const spread = (Math.max(r, g, b) - Math.min(r, g, b)) * a;
        if (spread > 3) colored++;
        maxSpread = Math.max(maxSpread, spread);
        const value = (r + g + b) / 3 * a + 255 * (1 - a);
        darkest = Math.min(darkest, value);
        lightest = Math.max(lightest, value);
        sampled++;
        if (x < width * 0.45) { left += value; leftN++; }
        if (x > width * 0.65) { right += value; rightN++; }
      }
    }
    return { width, height, sampled, colored, maxSpread, darkest, lightest, left: left / leftN, right: right / rightN };
  });
}

function assertMonochrome(ink) {
  expect(ink.sampled, 'Canvas must contain a substantial rendered frame').toBeGreaterThan(1000);
  expect(ink.colored, `Maximum RGB spread: ${ink.maxSpread}`).toBe(0);
  expect(ink.lightest - ink.darkest, 'Ink and paper must both be present').toBeGreaterThan(100);
}

async function assertProgress(page, journey) {
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  await expect.poll(async () => {
    const s = await state(page);
    const text = await hud.innerText();
    const match = text.match(/(\d+)\s*\/\s*(\d+)/);
    return !!match && Number(match[1]) === s.goalCollected && Number(match[2]) === s.goalTotal;
  }, { message: 'Visible current / total must match live objective telemetry' }).toBe(true);
  const s = await state(page);
  expect(Number.isInteger(s.goalCollected)).toBe(true);
  expect(s.goalCollected).toBeGreaterThanOrEqual(0);
  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);
  return s;
}

async function runActions(page, actions) {
  for (const action of actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await holdKeys(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action');
  }
}

test('S1: clean HTTP load, initial title and public telemetry', async ({ page }, info) => {
  const clean = await openGame(page, info);
  const s = await state(page);
  expect(s.started).toBe(false);
  expect(Number.isFinite(s.playerX)).toBe(true);
  expect(Number.isFinite(s.playerY)).toBe(true);
  expect(s.consoleErrors).toBe(0);
  await expect(page.locator(readJourney(info).entry)).toBeVisible();
  await clean();
});

test('S2: opening and playing canvases contain monochrome ink on paper', async ({ page }, info) => {
  const clean = await openGame(page, info);
  const opening = await inspectInk(page);
  assertMonochrome(opening);
  expect(opening.left, 'Opening white field should be brighter than the bamboo wall').toBeGreaterThan(opening.right);
  await start(page);
  await holdKeys(page, ['ArrowRight'], 1200);
  assertMonochrome(await inspectInk(page));
  await clean();
});

test('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }, info) => {
  const clean = await openGame(page, info);
  await start(page);
  const before = await state(page);
  await holdKeys(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
  await clean();
});

test('S4: Space produces a real jump and a return to standing height', async ({ page }, info) => {
  const clean = await openGame(page, info);
  await start(page);
  const standing = (await state(page)).playerY;
  await page.keyboard.press('Space');
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2500 });
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 1, standing, { polling: 'raf', timeout: 5000 });
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(1);
  await clean();
});

test('S5: running game reports at least three depth layers', async ({ page }, info) => {
  const clean = await openGame(page, info);
  await start(page);
  const s = await state(page);
  expect(Number.isInteger(s.layers)).toBe(true);
  expect(s.layers).toBeGreaterThanOrEqual(3);
  await clean();
});

test('S6: countable objective begins at zero and the HUD agrees', async ({ page }, info) => {
  const clean = await openGame(page, info);
  const journey = readJourney(info);
  const initial = await state(page);
  expect(Number.isInteger(initial.goalTotal)).toBe(true);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  await start(page);
  const playing = await assertProgress(page, journey);
  expect(playing.goalTotal).toBe(initial.goalTotal);
  expect(playing.goalCollected).toBe(0);
  await clean();
});

test('Keyboard starts play and ArrowLeft reverses movement', async ({ page }, info) => {
  const clean = await openGame(page, info);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await holdKeys(page, ['ArrowRight'], 900);
  const right = (await state(page)).playerX;
  await holdKeys(page, ['ArrowLeft'], 650);
  expect((await state(page)).playerX).toBeLessThan(right);
  await clean();
});

test('Normal entry, failed crossing, recovery and completion with visible progress', async ({ page }, info) => {
  test.setTimeout(60000);
  const clean = await openGame(page, info);
  const journey = readJourney(info);
  const names = ['changed', 'failure', 'recovery', 'complete'];
  await expect(page.locator(journey.entry)).toBeVisible();
  const initial = await state(page);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  for (const name of names) await expect(page.locator(journey[name].visible)).toBeHidden();
  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const phase = journey[name];
    await test.step(name, async () => {
      await expect(page.locator(phase.visible)).toBeHidden();
      await runActions(page, phase.actions);
      const status = page.locator(phase.visible);
      await expect(status).toBeVisible();
      await expect(status).toHaveText(phase.text);
      const s = await assertProgress(page, journey);
      expect(s.goalTotal).toBe(initial.goalTotal);
      if (name === 'changed') expect(s.started).toBe(true);
      if (name === 'failure') {
        expect(s.goalCollected).toBeLessThan(s.goalTotal);
        await expect(page.locator('#retry-crossing')).toBeVisible();
      }
      if (name === 'recovery') {
        await expect(page.locator(journey.failure.visible)).toBeHidden();
        expect(s.goalCollected).toBeGreaterThan(0);
        expect(s.goalCollected).toBeLessThan(s.goalTotal);
      }
      if (name === 'complete') {
        expect(s.goalCollected).toBe(s.goalTotal);
        await expect(page.locator(journey.failure.visible)).toBeHidden();
      }
      for (const future of names.slice(i + 1)) await expect(page.locator(journey[future].visible)).toBeHidden();
      await clean();
    });
  }
});

test.describe('Touch entry and controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('A tap starts the game and the touch controls are usable', async ({ page }, info) => {
    const clean = await openGame(page, info);
    const journey = readJourney(info);
    await page.locator(journey.entry).tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await assertProgress(page, journey);
    for (const selector of ['#move-left', '#move-right', '#leap']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
    }
    const standing = (await state(page)).playerY;
    await page.locator('#leap').tap();
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2500 });
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 1, standing, { polling: 'raf', timeout: 5000 });
    assertMonochrome(await inspectInk(page));
    await clean();
  });
});
