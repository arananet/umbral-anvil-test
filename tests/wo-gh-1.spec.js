const { test, expect } = require('@playwright/test');

const errors = new WeakMap();
const external = new WeakMap();

async function readGame(page) {
  return page.evaluate(() => {
    const g = window.__umbral;
    return {
      started: g.started,
      playerX: g.playerX,
      playerY: g.playerY,
      screenX: g.screenX,
      screenY: g.screenY,
      layers: g.layers,
      goalTotal: g.goalTotal,
      goalCollected: g.goalCollected,
      consoleErrors: g.consoleErrors
    };
  });
}

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function begin(page) {
  await page.evaluate(() => { window.__umbral.start(); });
  await expect.poll(async () => (await readGame(page)).started).toBe(true);
  await settle(page);
}

async function hold(page, key, ms) {
  await page.keyboard.down(key);
  try {
    await page.waitForTimeout(ms);
  } finally {
    await page.keyboard.up(key);
  }
}

async function canvasPalette(page) {
  return page.evaluate(() => {
    const candidates = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
    });
    if (!candidates.length) throw new Error('No visible rendered canvas');
    const area = c => {
      const r = c.getBoundingClientRect();
      return r.width * r.height;
    };
    const source = candidates.sort((a,b) => area(b) - area(a))[0];
    const copy = document.createElement('canvas');
    copy.width = source.width;
    copy.height = source.height;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
    const stride = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 180000)));
    let samples = 0, opaque = 0, cool = 0, saturated = 0, ink = 0, paper = 0;
    let sum = 0, squares = 0;
    for (let y = 0; y < copy.height; y += stride) {
      for (let x = 0; x < copy.width; x += stride) {
        const i = (y * copy.width + x) * 4;
        samples++;
        if (pixels[i + 3] < 200) continue;
        opaque++;
        const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
        const hi = Math.max(r,g,b), lo = Math.min(r,g,b);
        const luminance = 0.2126*r + 0.7152*g + 0.0722*b;
        sum += luminance;
        squares += luminance * luminance;
        if (g-r >= 4 && b-r >= 2 && Math.abs(g-b) <= 25 && luminance < 225) cool++;
        if (hi-lo > 55 && (hi-lo)/hi > 0.40) saturated++;
        if (luminance < 100) ink++;
        if (luminance > 185) paper++;
      }
    }
    const n = Math.max(1, opaque);
    return {
      samples, coverage: opaque / samples, cool: cool/n, saturated: saturated/n,
      ink: ink/n, paper: paper/n,
      deviation: Math.sqrt(Math.max(0,squares/n - (sum/n)**2))
    };
  });
}

function checkPalette(p) {
  const details = JSON.stringify(p);
  expect(p.samples, details).toBeGreaterThan(1000);
  expect(p.coverage, details).toBeGreaterThan(0.5);
  expect(p.cool, details).toBeGreaterThan(0.05);
  expect(p.saturated, details).toBeLessThan(0.001);
  expect(p.ink, details).toBeGreaterThan(0.01);
  expect(p.paper, details).toBeGreaterThan(0.01);
  expect(p.deviation, details).toBeGreaterThan(20);
}

test.beforeEach(async ({ page, baseURL }) => {
  const failures = [];
  const requests = [];
  errors.set(page, failures);
  external.set(page, requests);
  page.on('pageerror', e => failures.push(e.message));
  page.on('console', m => { if (m.type() === 'error') failures.push(m.text()); });
  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {
      requests.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  const response = await page.goto(entry.href, { waitUntil: 'load' });
  expect(response && response.ok()).toBeTruthy();
  await page.waitForFunction(() => window.__umbral && typeof window.__umbral.start === 'function');
  await settle(page);
});

test.afterEach(async ({ page }) => {
  expect.soft(external.get(page), 'Runtime resources must be local').toEqual([]);
  expect.soft(errors.get(page), 'Uncaught exceptions and console errors').toEqual([]);
  if (!page.isClosed()) {
    const reported = await page.evaluate(() => window.__umbral?.consoleErrors);
    expect.soft(reported, 'Public console error count').toBe(0);
  }
});

test('S1 — clean HTTP load, rendered title and public telemetry', async ({ page }) => {
  await page.waitForTimeout(500);
  const state = await readGame(page);
  expect(state.consoleErrors).toBe(0);
  expect(state.started).toBe(false);
  await expect(page.locator('#title-screen')).toBeVisible();
  await expect(page.locator('#play')).toBeVisible();
  expect(await page.locator('canvas:visible').count()).toBeGreaterThan(0);
  for (const selector of ['#forest-hud #objective-count', '#fall-message', '#duel-title', '#ending #objective-count']) {
    await expect(page.locator(selector)).toBeHidden();
  }
});

test('S2 — title and forest canvases contain muted blue-green ink and pale paper', async ({ page }) => {
  await page.waitForTimeout(600);
  checkPalette(await canvasPalette(page));
  await begin(page);
  await page.waitForTimeout(600);
  checkPalette(await canvasPalette(page));
});

test('S3 — holding ArrowRight for 2.5 seconds walks more than 40 world units', async ({ page }) => {
  await begin(page);
  const before = await readGame(page);
  expect(Number.isFinite(before.playerX)).toBe(true);
  await hold(page, 'ArrowRight', 2500);
  const after = await readGame(page);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
  expect(after.started).toBe(true);
  await expect(page.locator('#fall-message')).toBeHidden();
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  for (const state of [before, after]) {
    expect(Number.isFinite(state.screenX)).toBe(true);
    expect(Number.isFinite(state.screenY)).toBe(true);
    expect(state.screenX).toBeGreaterThanOrEqual(0);
    expect(state.screenX).toBeLessThanOrEqual(viewport.width);
    expect(state.screenY).toBeGreaterThanOrEqual(0);
    expect(state.screenY).toBeLessThanOrEqual(viewport.height);
  }
});

test('S4 — Space produces a real jump followed by a stable landing', async ({ page }) => {
  await begin(page);
  await page.waitForTimeout(300);
  const standing = await readGame(page);
  expect(Number.isFinite(standing.playerY)).toBe(true);
  await page.keyboard.press('Space');
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing.playerY, { polling: 'raf', timeout: 1800 });
  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing.playerY, { polling: 'raf', timeout: 4000 });
  await page.waitForTimeout(180);
  const landed = await readGame(page);
  expect(Math.abs(landed.playerY - standing.playerY)).toBeLessThanOrEqual(2);
  expect(landed.goalCollected).toBe(standing.goalCollected);
  await expect(page.locator('#fall-message')).toBeHidden();
});

test('S5 — the forest reports at least three parallax depth layers', async ({ page }) => {
  await begin(page);
  const before = await readGame(page);
  expect(Number.isInteger(before.layers)).toBe(true);
  expect(before.layers).toBeGreaterThanOrEqual(3);
  await hold(page, 'ArrowRight', 700);
  const after = await readGame(page);
  expect(after.layers).toBeGreaterThanOrEqual(3);
  expect(after.playerX).toBeGreaterThan(before.playerX);
});

test('S6 — five cranes are available and none are credited on entry or spawn', async ({ page }) => {
  const title = await readGame(page);
  expect(title.goalTotal).toBeGreaterThanOrEqual(1);
  expect(title.goalTotal).toBe(5);
  expect(title.goalCollected).toBe(0);
  await begin(page);
  const playing = await readGame(page);
  expect(playing.goalTotal).toBe(5);
  expect(playing.goalCollected).toBe(0);
  const counter = page.locator('#objective-count');
  await expect(counter).toBeVisible();
  await expect(counter).toHaveText('0 / 5');
});

test('S7 — Spanish document language and accessible gameplay controls', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('lang', /^es(?:-[a-z0-9]+)*$/i);
  await begin(page);
  for (const name of [/contraste/i, /pausa|pausar/i, /sonido|silenciar|audio/i, /pantalla completa/i]) {
    await expect(page.getByRole('button', { name }).first()).toBeVisible();
  }
});

test('Normal entry, first crane, water failure and checkpoint preserve progress', async ({ page }) => {
  await page.locator('#play').click();
  await expect(page.locator('#skip-story')).toBeVisible();
  expect((await readGame(page)).started).toBe(false);
  await page.locator('#skip-story').click();
  await expect.poll(async () => (await readGame(page)).started).toBe(true);
  await expect(page.locator('#objective-count')).toHaveText('0 / 5');
  await hold(page, 'ArrowRight', 2600);
  await expect(page.locator('#forest-hud #objective-count')).toHaveText('1 / 5');
  expect((await readGame(page)).goalCollected).toBe(1);
  await expect(page.locator('#fall-message')).toBeHidden();
  await page.keyboard.down('ArrowRight');
  try {
    await expect(page.locator('#fall-message')).toBeVisible({ timeout: 5000 });
  } finally {
    await page.keyboard.up('ArrowRight');
  }
  await expect(page.locator('#fall-message')).toHaveText('Has caído al agua');
  await expect(page.locator('#objective-count')).toHaveText('1 / 5');
  expect((await readGame(page)).goalCollected).toBe(1);
  await expect(page.locator('#fall-message')).toBeHidden({ timeout: 6000 });
  const recovered = await readGame(page);
  expect(recovered.started).toBe(true);
  expect(recovered.goalCollected).toBe(1);
  await expect(page.locator('#objective-count')).toHaveText('1 / 5');
  await hold(page, 'ArrowRight', 350);
  expect((await readGame(page)).playerX).toBeGreaterThan(recovered.playerX);
});

test('The first pier supports four seconds of uninterrupted walking', async ({ page }) => {
  await begin(page);
  const initial = await readGame(page);
  await page.keyboard.down('ArrowRight');
  try {
    for (let i = 0; i < 8; i++) {
      await page.waitForTimeout(490);
      const now = await readGame(page);
      expect(now.playerX).toBeGreaterThan(initial.playerX);
      expect(Math.abs(now.playerY - initial.playerY)).toBeLessThanOrEqual(3);
      await expect(page.locator('#fall-message')).toBeHidden();
    }
  } finally {
    await page.keyboard.up('ArrowRight');
  }
});

test('Keyboard entry reaches the illustrated story without using the telemetry shortcut', async ({ page }) => {
  await page.keyboard.press('Enter');
  await expect(page.locator('#skip-story')).toBeVisible();
  await expect(page.locator('#title-screen')).toBeHidden();
  await page.locator('#skip-story').click();
  await expect.poll(async () => (await readGame(page)).started).toBe(true);
  await expect(page.locator('#objective-count')).toHaveText('0 / 5');
});

test.describe('Portrait touch play', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('Tap through normal entry and jump with the visible touch controls', async ({ page }) => {
    await page.locator('#play').tap();
    await page.locator('#skip-story').tap();
    await expect.poll(async () => (await readGame(page)).started).toBe(true);
    for (const selector of ['#left', '#right', '#sword', '#jump']) {
      const button = page.locator(selector);
      await expect(button).toBeVisible();
      await expect(button).toBeInViewport();
      const box = await button.boundingBox();
      expect(box).not.toBeNull();
      expect(box.y + box.height / 2).toBeGreaterThan(844 / 2);
    }
    const standing = await readGame(page);
    await page.locator('#jump').tap();
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing.playerY, { polling: 'raf', timeout: 1800 });
    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing.playerY, { polling: 'raf', timeout: 4000 });
    await expect(page.locator('#objective-count')).toHaveText('0 / 5');
    checkPalette(await canvasPalette(page));
  });
});