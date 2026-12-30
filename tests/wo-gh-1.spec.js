const { test, expect } = require('@playwright/test');
const journey = require('./wo-gh-1.journey.json');

const observed = new WeakMap();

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

async function frames(page, count = 3) {
  await page.evaluate(n => new Promise(resolve => {
    function tick() {
      if (--n <= 0) resolve();
      else requestAnimationFrame(tick);
    }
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

async function hud(page) {
  const u = await state(page);
  const counter = page.locator(journey.progress.visible);
  await expect(counter).toBeVisible();
  await expect(counter).toHaveText(new RegExp('^\\s*' + u.goalCollected + '\\s*/\\s*' + u.goalTotal + '\\s*$'));
  expect(Number.isInteger(u.goalCollected)).toBe(true);
  expect(u.goalCollected).toBeGreaterThanOrEqual(0);
  expect(u.goalCollected).toBeLessThanOrEqual(u.goalTotal);
  return u;
}

async function runActions(page, actions, onStep) {
  for (const action of actions) {
    if ('click' in action) await page.locator(action.click).click();
    else if ('tap' in action) await page.locator(action.tap).tap();
    else if ('press' in action) await page.keyboard.press(action.press);
    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);
    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);
    else throw new Error('Unknown journey action');
    await frames(page, 2);
    if (onStep) await onStep();
  }
}

async function inspectCanvas(page) {
  return page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
    });
    if (!canvases.length) throw new Error('No visible rendered canvas');
    canvases.sort((a, b) => {
      const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
      return y.width * y.height - x.width * x.height;
    });
    const result = { samples: 0, colored: 0, maxChroma: 0, dark: 0, light: 0, tones: 0, left: 0, right: 0 };
    const tones = new Set();
    for (const [index, src] of canvases.entries()) {
      const out = document.createElement('canvas');
      out.width = Math.min(640, src.width);
      out.height = Math.min(400, src.height);
      const ctx = out.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(src, 0, 0, out.width, out.height);
      const pixels = ctx.getImageData(0, 0, out.width, out.height).data;
      let leftN = 0, rightN = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        result.samples++;
        result.maxChroma = Math.max(result.maxChroma, chroma);
        if (chroma > 3) result.colored++;
        if (index !== 0) continue;
        const value = Math.round((r + g + b) / 3);
        tones.add(value);
        if (value < 105) result.dark++;
        if (value > 220) result.light++;
        const x = (i / 4) % out.width;
        if (x < out.width * 0.4) { result.left += value; leftN++; }
        if (x >= out.width * 0.6) { result.right += value; rightN++; }
      }
      if (index === 0) {
        result.left /= leftN;
        result.right /= rightN;
      }
    }
    result.tones = tones.size;
    return result;
  });
}

function monochrome(pixels) {
  expect(pixels.samples).toBeGreaterThan(1000);
  expect(pixels.colored, 'Canvas contains non-neutral pixels; maximum RGB channel spread: ' + pixels.maxChroma).toBe(0);
}

test.beforeEach(async ({ page, baseURL }) => {
  const problems = [];
  observed.set(page, problems);
  const root = baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/';
  const entry = new URL('/index.html', root);
  page.on('pageerror', error => problems.push('Uncaught: ' + error.message));
  page.on('console', message => {
    if (message.type() === 'error') problems.push('Console: ' + message.text());
  });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {
      problems.push('External resource: ' + url.href);
      await route.abort();
    } else await route.continue();
  });
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => window.__umbral != null && typeof window.__umbral.start === 'function');
  await frames(page, 5);
});

test.afterEach(async ({ page }) => {
  if (!page.isClosed()) {
    expect(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);
  }
  expect(observed.get(page)).toEqual([]);
});

test('S1: clean HTTP load, rendered canvas and live public telemetry', async ({ page }) => {
  await page.waitForTimeout(350);
  const u = await state(page);
  expect(u.consoleErrors).toBe(0);
  expect(u.started).toBe(false);
  expect(Number.isFinite(u.playerX)).toBe(true);
  expect(Number.isFinite(u.playerY)).toBe(true);
  await expect(page.locator('canvas:visible').first()).toBeVisible();
  await expect(page.locator(journey.entry)).toBeVisible();
});

test('S2: neutral ink pixels, tonal range and right-weighted opening', async ({ page }) => {
  const opening = await inspectCanvas(page);
  monochrome(opening);
  expect(opening.dark).toBeGreaterThan(50);
  expect(opening.light).toBeGreaterThan(100);
  expect(opening.tones).toBeGreaterThan(12);
  expect(opening.left).toBeGreaterThan(opening.right);
  await start(page);
  await hold(page, ['ArrowRight'], 900);
  await frames(page);
  monochrome(await inspectCanvas(page));
});

test('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('S4: Space produces a real standing jump and returns to the same ground', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(300);
  const standing = (await state(page)).playerY;
  await page.keyboard.press('Space');
  const jump = await page.evaluate(async y0 => {
    const deadline = performance.now() + 4500;
    let maxDeparture = 0, airborne = false, settled = 0;
    const positions = new Set();
    while (performance.now() < deadline) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      const y = window.__umbral.playerY;
      if (!Number.isFinite(y)) throw new Error('Invalid playerY');
      positions.add(Math.round(y * 10));
      const departure = Math.abs(y - y0);
      maxDeparture = Math.max(maxDeparture, departure);
      if (departure > 10) airborne = true;
      if (airborne && departure <= 1) settled++;
      else settled = 0;
      if (settled >= 3) break;
    }
    return { maxDeparture, settled, positions: positions.size };
  }, standing);
  expect(jump.maxDeparture).toBeGreaterThan(10);
  expect(jump.positions).toBeGreaterThan(2);
  expect(jump.settled).toBeGreaterThanOrEqual(3);
});

test('S5: at least three parallax depth layers are reported during play', async ({ page }) => {
  await start(page);
  const u = await state(page);
  expect(Number.isInteger(u.layers)).toBe(true);
  expect(u.layers).toBeGreaterThanOrEqual(3);
  await hold(page, ['ArrowRight'], 600);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: countable objective begins at zero and is communicated on screen', async ({ page }) => {
  const entry = await hud(page);
  expect(Number.isInteger(entry.goalTotal)).toBe(true);
  expect(entry.goalTotal).toBeGreaterThanOrEqual(1);
  expect(entry.goalCollected).toBe(0);
  await page.locator(journey.entry).click();
  await expect.poll(async () => (await state(page)).started).toBe(true);
  const playing = await hud(page);
  expect(playing.goalTotal).toBe(entry.goalTotal);
  expect(playing.goalCollected).toBe(0);
  await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);
});

test('Keyboard start and reversible horizontal travel', async ({ page }) => {
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  const origin = (await state(page)).playerX;
  await hold(page, ['ArrowRight'], 650);
  const right = (await state(page)).playerX;
  expect(right).toBeGreaterThan(origin);
  await hold(page, ['ArrowLeft'], 400);
  expect((await state(page)).playerX).toBeLessThan(right);
});

test('Visible journey: enter, fall into mist, recover a leaf and finish the grove', async ({ page }) => {
  test.setTimeout(60000);
  await expect(page.locator(journey.entry)).toBeVisible();
  const initial = await hud(page);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  const phases = ['changed', 'failure', 'recovery', 'complete'];
  for (const name of phases) await expect(page.locator(journey[name].visible)).toBeHidden();
  let previous = 0;
  for (const [index, name] of phases.entries()) {
    const phase = journey[name];
    await test.step(name, async () => {
      await expect(page.locator(phase.visible)).toBeHidden();
      await runActions(page, phase.actions, async () => {
        const u = await hud(page);
        expect(u.goalTotal).toBe(initial.goalTotal);
        expect(u.goalCollected).toBeGreaterThanOrEqual(previous);
        previous = u.goalCollected;
      });
      const status = page.locator(phase.visible);
      await expect(status).toBeVisible();
      await expect(status).toHaveText(phase.text);
      for (const future of phases.slice(index + 1)) {
        await expect(page.locator(journey[future].visible)).toBeHidden();
      }
      const u = await hud(page);
      if (name === 'changed') {
        expect(u.started).toBe(true);
        expect(u.playerX).toBeGreaterThan(initial.playerX);
      }
      if (name === 'failure') {
        expect(u.goalCollected).toBeLessThan(u.goalTotal);
        await expect(page.locator('#return-to-ledge')).toBeVisible();
      }
      if (name === 'recovery') {
        await expect(page.locator(journey.failure.visible)).toBeHidden();
        expect(u.goalCollected).toBeGreaterThan(0);
        expect(u.goalCollected).toBeLessThan(u.goalTotal);
      }
      if (name === 'complete') {
        expect(u.goalCollected).toBe(u.goalTotal);
        await expect(page.locator(journey.failure.visible)).toBeHidden();
        await page.waitForTimeout(400);
        expect((await hud(page)).goalCollected).toBe(initial.goalTotal);
        await expect(status).toBeVisible();
        monochrome(await inspectCanvas(page));
      }
    });
  }
});

test.describe('Narrow touch viewport', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });
  test('Tap starts play and exposes usable movement and jump controls', async ({ page }) => {
    const entry = await hud(page);
    expect(entry.goalCollected).toBe(0);
    await page.locator(journey.entry).tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);
    for (const selector of ['#move-left', '#move-right', '#jump']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
      const box = await control.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(32);
      expect(box.height).toBeGreaterThanOrEqual(32);
    }
    await page.waitForTimeout(250);
    const y = (await state(page)).playerY;
    await page.locator('#jump').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - y), { timeout: 2000, intervals: [16, 25, 40] }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - y), { timeout: 4500, intervals: [40, 80] }).toBeLessThanOrEqual(1);
    await hud(page);
    monochrome(await inspectCanvas(page));
  });
});
