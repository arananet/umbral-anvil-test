import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const journey = JSON.parse(readFileSync(resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));
const problems = new WeakMap();

test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });

async function state(page) {
  return page.evaluate(() => {
    const u = window.__umbral;
    return {
      started: u.started, playerX: u.playerX, playerY: u.playerY,
      layers: u.layers, goalTotal: u.goalTotal,
      goalCollected: u.goalCollected, consoleErrors: u.consoleErrors,
      canStart: typeof u.start === 'function'
    };
  });
}

async function frames(page, count = 3) {
  await page.evaluate(n => new Promise(resolve => {
    function tick() { if (--n <= 0) resolve(); else requestAnimationFrame(tick); }
    requestAnimationFrame(tick);
  }), count);
}

async function start(page) {
  await page.evaluate(() => { window.__umbral.start(); });
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await frames(page);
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

async function playActions(page, actions) {
  for (const action of actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action: ' + JSON.stringify(action));
  }
}

async function checkProgress(page) {
  const hud = page.locator(journey.progress.visible);
  await expect(hud).toBeVisible();
  await expect.poll(async () => {
    const s = await state(page);
    const text = (await hud.innerText()).replace(/\s+/g, '');
    return text === `${s.goalCollected}/${s.goalTotal}`;
  }).toBe(true);
  const s = await state(page);
  expect(Number.isInteger(s.goalCollected)).toBe(true);
  expect(s.goalCollected).toBeGreaterThanOrEqual(0);
  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);
  return s;
}

async function sampleCanvas(page) {
  return page.evaluate(() => {
    const canvases = [...document.querySelectorAll('canvas')].filter(c => {
      const r = c.getBoundingClientRect();
      const style = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    }).sort((a,b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);
    if (!canvases.length) throw new Error('No visible rendered canvas');
    const source = canvases[0];
    const copy = document.createElement('canvas');
    copy.width = source.width;
    copy.height = source.height;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, copy.width, copy.height);
    ctx.drawImage(source, 0, 0);
    const { width: w, height: h } = copy;
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const step = Math.max(1, Math.floor(Math.sqrt(w * h / 250000)));
    let count = 0, colored = 0, worst = 0, dark = 0, pale = 0, mid = 0;
    let left = 0, right = 0, leftN = 0, rightN = 0;
    const values = new Set();
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const i = (y * w + x) * 4;
        const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
        const spread = Math.max(r,g,b) - Math.min(r,g,b);
        worst = Math.max(worst, spread);
        if (spread > 3) colored++;
        const v = Math.round((r + g + b) / 3);
        values.add(v);
        if (v < 100) dark++;
        if (v > 220) pale++;
        if (v >= 100 && v <= 220) mid++;
        if (x < w * 0.4) { left += v; leftN++; }
        if (x > w * 0.6) { right += v; rightN++; }
        count++;
      }
    }
    return { count, colored, worst, dark: dark/count, pale: pale/count, mid: mid/count, shades: values.size, left: left/leftN, right: right/rightN };
  });
}

function expectInk(frame) {
  expect(frame.count).toBeGreaterThan(1000);
  expect(frame.colored, `Maximum RGB channel spread: ${frame.worst}`).toBe(0);
  expect(frame.dark, 'The canvas must contain visible dark ink').toBeGreaterThan(0.001);
  expect(frame.pale, 'The canvas must contain pale paper').toBeGreaterThan(0.01);
  expect(frame.mid, 'The canvas must contain intermediate wash values').toBeGreaterThan(0.001);
  expect(frame.shades).toBeGreaterThan(16);
}

test.beforeEach(async ({ page, baseURL }) => {
  const errors = [];
  problems.set(page, errors);
  page.on('pageerror', error => errors.push('Uncaught: ' + error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push('Console: ' + message.text()); });
  const root = baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/';
  const url = new URL('/index.html', root);
  await page.route('**/*', async route => {
    const request = new URL(route.request().url());
    if (['http:', 'https:'].includes(request.protocol) && request.origin !== url.origin) {
      errors.push('External runtime resource: ' + request.href);
      await route.abort();
    } else await route.continue();
  });
  const response = await page.goto(url.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await expect.poll(() => page.evaluate(() => typeof window.__umbral), { timeout: 10000 }).toBe('object');
  await expect.poll(() => page.evaluate(() => window.__umbral !== null)).toBe(true);
  await frames(page, 4);
});

test.afterEach(async ({ page }) => {
  expect(problems.get(page), 'No uncaught exceptions, console errors or external resources').toEqual([]);
  if (!page.isClosed()) expect((await state(page)).consoleErrors).toBe(0);
});

test('S1 / C1: clean HTTP load and public telemetry contract', async ({ page }) => {
  await page.waitForTimeout(350);
  const s = await state(page);
  expect(s.consoleErrors).toBe(0);
  expect(s.started).toBe(false);
  expect(s.canStart).toBe(true);
  expect(Number.isFinite(s.playerX)).toBe(true);
  expect(Number.isFinite(s.playerY)).toBe(true);
  await expect(page.locator(journey.entry)).toBeVisible();
  await expect(page.locator('canvas:visible').first()).toBeVisible();
});

test('S2 / C2: sampled opening and moving canvas use neutral ink, paper and washes', async ({ page }) => {
  const opening = await sampleCanvas(page);
  expectInk(opening);
  expect(opening.left, 'The opening clearing is lighter than the forest on the right').toBeGreaterThan(opening.right);
  await start(page);
  await hold(page, ['ArrowRight'], 1800);
  await frames(page);
  expectInk(await sampleCanvas(page));
});

test('S3 / C3: 2.5 seconds of ArrowRight moves more than 40 units; ArrowLeft reverses direction', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
  await hold(page, ['ArrowLeft'], 800);
  expect((await state(page)).playerX).toBeLessThan(after.playerX);
});

test('S4 / C4: Space produces an airborne excursion over 10 units followed by landing', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(300);
  const standing = (await state(page)).playerY;
  await page.keyboard.press('Space');
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
    intervals: [16, 16, 25, 30, 40], timeout: 2500
  }).toBeGreaterThan(10);
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
    intervals: [25, 40, 60, 80], timeout: 5000
  }).toBeLessThanOrEqual(1);
  await page.waitForTimeout(180);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(1);
});

test('S5 / C5: at least three parallax depth layers are reported during play', async ({ page }) => {
  await start(page);
  const s = await state(page);
  expect(Number.isInteger(s.layers)).toBe(true);
  expect(s.layers).toBeGreaterThanOrEqual(3);
  await hold(page, ['ArrowRight'], 700);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: a countable objective begins at zero and is communicated visibly', async ({ page }) => {
  const initial = await state(page);
  expect(Number.isInteger(initial.goalTotal)).toBe(true);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  await page.locator(journey.entry).click();
  await expect.poll(async () => (await state(page)).started).toBe(true);
  const playing = await checkProgress(page);
  expect(playing.goalTotal).toBe(initial.goalTotal);
  expect(playing.goalCollected).toBe(0);
  await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);
});

test('Keyboard entry starts the game without invoking the programmatic start surface', async ({ page }) => {
  expect((await state(page)).started).toBe(false);
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await checkProgress(page);
});

test('Visible journey: gather, miss a landing, recover with a moving jump and finish all five leaves', async ({ page }) => {
  test.setTimeout(60000);
  await expect(page.locator(journey.entry)).toBeVisible();
  const phases = ['changed', 'failure', 'recovery', 'complete'];
  for (const name of phases) await expect(page.locator(journey[name].visible)).toBeHidden();
  const initial = await state(page);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  let previous = initial;
  for (let i = 0; i < phases.length; i++) {
    const name = phases[i];
    const phase = journey[name];
    await test.step(name, async () => {
      await expect(page.locator(phase.visible)).toBeHidden();
      await playActions(page, phase.actions);
      const status = page.locator(phase.visible);
      await expect(status).toBeVisible();
      await expect(status).toHaveText(phase.text);
      for (const later of phases.slice(i + 1)) await expect(page.locator(journey[later].visible)).toBeHidden();
      const now = await checkProgress(page);
      expect(now.goalTotal).toBe(initial.goalTotal);
      expect(now.consoleErrors).toBe(0);
      if (name === 'changed') {
        expect(now.started).toBe(true);
        expect(now.playerX - initial.playerX).toBeGreaterThan(40);
        expect(now.goalCollected).toBeLessThan(now.goalTotal);
      }
      if (name === 'failure') {
        expect(now.goalCollected).toBeLessThan(now.goalTotal);
        await expect(page.locator('#return-to-crossing')).toBeVisible();
      }
      if (name === 'recovery') {
        await expect(page.locator(journey.failure.visible)).toBeHidden();
        expect(now.goalCollected).toBeGreaterThan(0);
        expect(now.goalCollected).toBeLessThan(now.goalTotal);
        expect(now.started).toBe(true);
      }
      if (name === 'complete') {
        expect(now.goalCollected).toBeGreaterThan(previous.goalCollected);
        expect(now.goalCollected).toBe(now.goalTotal);
        await expect(page.locator(journey.failure.visible)).toBeHidden();
        await page.waitForTimeout(300);
        await expect(status).toBeVisible();
        expect((await checkProgress(page)).goalCollected).toBe(now.goalTotal);
      }
      previous = now;
    });
  }
});

test.describe('Touch entry and controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test('A tap begins play; touch controls are visible and the jump control makes a real jump', async ({ page }) => {
    await expect(page.locator(journey.entry)).toBeVisible();
    expect((await state(page)).started).toBe(false);
    await page.locator(journey.entry).tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await frames(page);
    for (const selector of ['#move-left', '#move-right', '#jump']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
    }
    await checkProgress(page);
    const standing = (await state(page)).playerY;
    await page.locator('#jump').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
      intervals: [16, 20, 30, 40], timeout: 2500
    }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {
      intervals: [30, 50, 80], timeout: 5000
    }).toBeLessThanOrEqual(1);
    expectInk(await sampleCanvas(page));
  });
});
