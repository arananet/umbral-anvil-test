const { test, expect } = require('@playwright/test');

const entry = process.env.UMBRAL_URL || process.env.BASE_URL || '/index.html';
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

async function settle(page, frames = 3) {
  await page.evaluate(n => new Promise(resolve => {
    function tick() {
      if (--n <= 0) resolve();
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }), frames);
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

async function expectCounter(page) {
  const counter = page.locator('#objective-count');
  await expect(counter).toBeVisible();
  await expect.poll(async () => page.evaluate(() => {
    const u = window.__umbral;
    const node = document.querySelector('#objective-count');
    if (!node) return false;
    const text = node.innerText.replace(/\s+/g, ' ').trim();
    const match = text.match(/(?:^|\D)(\d+)\s*\/\s*(\d+)(?:\D|$)/);
    return !!match && Number(match[1]) === u.goalCollected && Number(match[2]) === u.goalTotal;
  })).toBe(true);
}

async function sampleFrame(page) {
  return page.evaluate(() => {
    const candidates = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
    });
    if (!candidates.length) throw new Error('No visible rendered canvas');
    const area = c => {
      const r = c.getBoundingClientRect();
      return r.width * r.height;
    };
    candidates.sort((a, b) => area(b) - area(a));
    const main = candidates[0];
    let samples = 0, colored = 0, maxChroma = 0, ink = 0, paper = 0, mainSamples = 0;
    for (const canvas of candidates) {
      const readback = document.createElement('canvas');
      readback.width = canvas.width;
      readback.height = canvas.height;
      const ctx = readback.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(canvas, 0, 0);
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const dx = Math.max(1, Math.floor(canvas.width / 400));
      const dy = Math.max(1, Math.floor(canvas.height / 260));
      for (let y = 0; y < canvas.height; y += dy) {
        for (let x = 0; x < canvas.width; x += dx) {
          const i = 4 * (y * canvas.width + x);
          const alpha = data[i + 3] / 255;
          if (!alpha) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) * alpha;
          maxChroma = Math.max(maxChroma, chroma);
          if (chroma > 3) colored++;
          samples++;
          if (canvas === main) {
            mainSamples++;
            const value = (r + g + b) / 3 * alpha + 255 * (1 - alpha);
            if (value < 110) ink++;
            if (value > 200) paper++;
          }
        }
      }
    }
    return { samples, colored, maxChroma, mainSamples, ink, paper };
  });
}

test.beforeEach(async ({ page, baseURL }) => {
  const report = { errors: [], external: [], failed: [] };
  observations.set(page, report);
  const url = new URL(entry, baseURL || 'http://127.0.0.1:4173');
  expect(['http:', 'https:']).toContain(url.protocol);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') report.errors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) report.failed.push(`${response.status()} ${response.url()}`);
  });
  await page.route('**/*', async route => {
    const requestURL = new URL(route.request().url());
    if (['http:', 'https:'].includes(requestURL.protocol) && requestURL.origin !== url.origin) {
      report.external.push(requestURL.href);
      return route.abort();
    }
    return route.continue();
  });
  page.on('websocket', socket => report.external.push(socket.url()));
  const response = await page.goto(url.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => !!window.__umbral, null, { timeout: 15000 });
  await settle(page);
});

test.afterEach(async ({ page }) => {
  const report = observations.get(page);
  if (!report) return;
  expect.soft(report.external, 'No external runtime resources or sockets').toEqual([]);
  expect.soft(report.failed, 'Local resources must load successfully').toEqual([]);
  expect.soft(report.errors, 'No uncaught exceptions or console errors').toEqual([]);
  if (!page.isClosed()) {
    const errors = await page.evaluate(() => window.__umbral?.consoleErrors);
    expect.soft(errors, 'Telemetry must remain error-free').toBe(0);
  }
});

test('S1 / C1: clean HTTP load exposes live telemetry and a start state', async ({ page }) => {
  await page.waitForTimeout(500);
  const initial = await state(page);
  expect(initial.consoleErrors).toBe(0);
  expect(initial.started).toBe(false);
  expect(Number.isFinite(initial.playerX)).toBe(true);
  expect(Number.isFinite(initial.playerY)).toBe(true);
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
  await expect(page.locator('#start')).toBeVisible();
  await expect(page.locator('#missed-landing')).toBeHidden();
  await expect(page.locator('#first-leaf')).toBeHidden();
  await expect(page.locator('#all-leaves')).toBeHidden();
});

test('S2 / C2: opening and playable canvas frames contain only neutral ink', async ({ page }) => {
  await page.waitForTimeout(400);
  const opening = await sampleFrame(page);
  expect(opening.samples).toBeGreaterThan(1000);
  expect(opening.mainSamples).toBeGreaterThan(1000);
  expect(opening.ink, 'Opening must render dark ink, not an empty pale canvas').toBeGreaterThan(0);
  expect(opening.paper, 'Opening must render a pale paper field').toBeGreaterThan(0);
  expect(opening.colored, JSON.stringify(opening)).toBe(0);
  expect(opening.maxChroma).toBeLessThanOrEqual(3);
  await start(page);
  await hold(page, ['ArrowRight'], 500);
  await settle(page);
  const playing = await sampleFrame(page);
  expect(playing.samples).toBeGreaterThan(1000);
  expect(playing.colored, JSON.stringify(playing)).toBe(0);
  expect(playing.maxChroma).toBeLessThanOrEqual(3);
});

test('S3 / C3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {
  await start(page);
  const before = await state(page);
  await hold(page, ['ArrowRight'], 2500);
  const after = await state(page);
  expect(Number.isFinite(after.playerX)).toBe(true);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('S4 / C4: Space produces a measurable airborne excursion and landing', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(350);
  const standing = (await state(page)).playerY;
  expect(Number.isFinite(standing)).toBe(true);
  const trace = page.evaluate(y0 => new Promise(resolve => {
    const begin = performance.now();
    let peak = 0, airborne = false, landedFrames = 0;
    const tick = now => {
      const y = window.__umbral.playerY;
      const delta = Math.abs(y - y0);
      peak = Math.max(peak, delta);
      if (delta > 10) airborne = true;
      if (airborne && delta <= 2) landedFrames++;
      else landedFrames = 0;
      if (landedFrames >= 3 || now - begin > 5000) {
        resolve({ peak, landedFrames, finalY: y });
      } else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), standing);
  await page.keyboard.press('Space', { delay: 100 });
  const jump = await trace;
  expect(jump.peak).toBeGreaterThan(10);
  expect(jump.landedFrames).toBeGreaterThanOrEqual(3);
  expect(Math.abs(jump.finalY - standing)).toBeLessThanOrEqual(2);
});

test('S5 / C5: at least three depth layers are reported during play', async ({ page }) => {
  await start(page);
  const initial = await state(page);
  expect(Number.isInteger(initial.layers)).toBe(true);
  expect(initial.layers).toBeGreaterThanOrEqual(3);
  await hold(page, ['ArrowRight'], 650);
  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);
});

test('S6: the countable objective starts empty and has a visible matching HUD', async ({ page }) => {
  const initial = await state(page);
  expect(Number.isInteger(initial.goalTotal)).toBe(true);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalCollected).toBe(0);
  await page.locator('#start').click();
  await expect.poll(async () => (await state(page)).started).toBe(true);
  const playing = await state(page);
  expect(playing.goalTotal).toBe(initial.goalTotal);
  expect(playing.goalCollected).toBe(0);
  await expectCounter(page);
  await expect(page.locator('#gathering')).toBeVisible();
  await expect(page.locator('#gathering')).toHaveText('Gather five leaves');
  expect(playing.goalTotal).toBe(5);
});

test('R3: keyboard input starts play and left movement reverses a rightward walk', async ({ page }) => {
  await page.locator('#start').focus();
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).started).toBe(true);
  await hold(page, ['ArrowRight'], 600);
  const right = (await state(page)).playerX;
  await hold(page, ['ArrowLeft'], 550);
  expect((await state(page)).playerX).toBeLessThan(right);
  await expectCounter(page);
});

test('R3: a real missed landing, retry, earned progress and five-leaf completion', async ({ page }) => {
  test.setTimeout(45000);
  const gathering = page.locator('#gathering');
  const failure = page.locator('#missed-landing');
  const recovered = page.locator('#first-leaf');
  const complete = page.locator('#all-leaves');
  for (const target of [gathering, failure, recovered, complete]) await expect(target).toBeHidden();
  await page.locator('#start').click();
  await page.waitForTimeout(400);
  await expect(gathering).toBeVisible();
  await expect(gathering).toHaveText('Gather five leaves');
  await expectCounter(page);
  const initial = await state(page);
  expect(initial.started).toBe(true);
  expect(initial.goalCollected).toBe(0);
  expect(initial.goalTotal).toBe(5);
  await expect(failure).toBeHidden();
  await hold(page, ['ArrowRight'], 2200);
  await page.waitForTimeout(1200);
  await expect(failure).toBeVisible();
  await expect(failure).toHaveText('Missed the landing');
  await expect(page.locator('#retry')).toBeVisible();
  await expectCounter(page);
  const missed = await state(page);
  expect(missed.goalCollected).toBe(0);
  await expect(recovered).toBeHidden();
  await expect(complete).toBeHidden();
  await page.locator('#retry').click();
  await expect(failure).toBeHidden();
  await expectCounter(page);
  await hold(page, ['ArrowRight'], 700);
  await hold(page, ['ArrowRight', 'Space'], 350);
  await hold(page, ['ArrowRight'], 450);
  await page.waitForTimeout(600);
  await expect(recovered).toBeVisible();
  await expect(recovered).toHaveText('First leaf gathered');
  await expectCounter(page);
  let progress = await state(page);
  expect(progress.goalCollected).toBe(1);
  expect(progress.goalCollected).toBeGreaterThan(missed.goalCollected);
  await expect(complete).toBeHidden();
  for (const duration of [650, 650, 650, 550]) {
    await hold(page, ['ArrowRight', 'Space'], 350);
    await hold(page, ['ArrowRight'], duration);
    const next = await state(page);
    expect(next.goalTotal).toBe(initial.goalTotal);
    expect(Number.isInteger(next.goalCollected)).toBe(true);
    expect(next.goalCollected).toBeGreaterThanOrEqual(progress.goalCollected);
    expect(next.goalCollected).toBeLessThanOrEqual(next.goalTotal);
    await expectCounter(page);
    progress = next;
  }
  await page.waitForTimeout(1200);
  await expect(complete).toBeVisible();
  await expect(complete).toHaveText('All five leaves gathered');
  await expect(failure).toBeHidden();
  await expectCounter(page);
  const final = await state(page);
  expect(final.goalTotal).toBe(initial.goalTotal);
  expect(final.goalCollected).toBe(final.goalTotal);
});

test.describe('Touch entry and controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('R3: tap starts play with visible, usable movement and jump controls', async ({ page }) => {
    await page.locator('#start').tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    await expectCounter(page);
    const boxes = [];
    for (const selector of ['#left', '#right', '#jump']) {
      const control = page.locator(selector);
      await expect(control).toBeVisible();
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(391);
      expect(box.y + box.height).toBeLessThanOrEqual(845);
      boxes.push(box);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        const overlap = Math.min(a.x + a.width, b.x + b.width) > Math.max(a.x, b.x) && Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y);
        expect(overlap).toBe(false);
      }
    }
    const standing = (await state(page)).playerY;
    await page.locator('#jump').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { intervals: [16, 25, 40, 50], timeout: 2000 }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 5000 }).toBeLessThanOrEqual(2);
    await expectCounter(page);
  });
});
