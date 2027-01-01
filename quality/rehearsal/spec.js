const { test, expect } = require('@playwright/test');

const entry = process.env.UMBRAL_URL || process.env.BASE_URL || '/';
const diagnostics = new WeakMap();

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });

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
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
}

async function start(page) {
  await page.evaluate(() => window.__umbral.start());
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
    return await state(page);
  } finally {
    for (const key of down.reverse()) await page.keyboard.up(key);
  }
}

async function checkHud(page, collected, total = 5) {
  const hud = page.locator('#objective-count');
  await expect(hud).toBeVisible();
  await expect(hud).toHaveText(new RegExp('^\\s*' + collected + '\\s*/\\s*' + total + '\\s*$'));
}

async function frameMetrics(page) {
  return page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0;
    });
    if (!canvases.length) throw new Error('No hay lienzo visible');
    const w = innerWidth, h = innerHeight;
    const target = document.createElement('canvas');
    target.width = w;
    target.height = h;
    const ctx = target.getContext('2d', { willReadFrequently: true });
    canvases.sort((a, b) => (Number(getComputedStyle(a).zIndex) || 0) - (Number(getComputedStyle(b).zIndex) || 0));
    for (const c of canvases) {
      const r = c.getBoundingClientRect();
      ctx.globalAlpha = Number(getComputedStyle(c).opacity);
      ctx.drawImage(c, r.left, r.top, r.width, r.height);
    }
    const pixels = ctx.getImageData(0, 0, w, h).data;
    let opaque = 0, teal = 0, vivid = 0, ink = 0, paper = 0, sum = 0, squares = 0;
    const cells = Array.from({ length: 9 }, () => ({ sum: 0, n: 0 }));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (pixels[i + 3] < 230) continue;
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        opaque++;
        sum += lum;
        squares += lum * lum;
        if (g - r >= 4 && b - r >= 2 && Math.abs(g - b) <= 28 && lum < 220) teal++;
        if (max - min > 55 && (max - min) / max > 0.34) vivid++;
        if (lum < 85) ink++;
        if (lum > 185 && max - min < 35) paper++;
        const cell = cells[Math.floor(y * 3 / h) * 3 + Math.floor(x * 3 / w)];
        cell.sum += lum;
        cell.n++;
      }
    }
    const means = cells.map(c => c.sum / Math.max(1, c.n));
    return {
      coverage: opaque / (w * h),
      teal: teal / Math.max(1, opaque),
      vivid: vivid / Math.max(1, opaque),
      ink: ink / Math.max(1, opaque),
      paper: paper / Math.max(1, opaque),
      deviation: Math.sqrt(Math.max(0, squares / Math.max(1, opaque) - Math.pow(sum / Math.max(1, opaque), 2))),
      means,
      crown: means.slice(0, 3).reduce((a, b) => a + b, 0) / 3,
      mist: means.slice(3, 6).reduce((a, b) => a + b, 0) / 3,
      water: means.slice(6).reduce((a, b) => a + b, 0) / 3
    };
  });
}

function checkPalette(m) {
  const info = JSON.stringify(m);
  expect(m.coverage, info).toBeGreaterThan(0.95);
  expect(m.teal, info).toBeGreaterThan(0.08);
  expect(m.vivid, info).toBeLessThan(0.001);
  expect(m.ink, info).toBeGreaterThan(0.035);
  expect(m.paper, info).toBeGreaterThan(0.2);
  expect(m.deviation, info).toBeGreaterThan(30);
  expect(m.mist - m.crown, info).toBeGreaterThan(35);
  expect(m.water - m.crown, info).toBeGreaterThan(30);
  for (let col = 0; col < 3; col++) {
    expect(m.means[col + 3] - m.means[col], info).toBeGreaterThan(20);
  }
}

test.beforeEach(async ({ page }) => {
  const errors = [];
  const requests = [];
  diagnostics.set(page, { errors, requests });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', request => {
    if (/^https?:/.test(request.url())) requests.push(request.url());
  });
  const response = await page.goto(entry, { waitUntil: 'load' });
  expect(response).not.toBeNull();
  expect(response.ok()).toBe(true);
  await page.waitForFunction(() => typeof window.__umbral === 'object' && window.__umbral !== null);
  await settle(page);
});

test.afterEach(async ({ page }) => {
  const d = diagnostics.get(page);
  if (!d) return;
  const origin = new URL(page.url()).origin;
  expect.soft(d.requests.filter(url => new URL(url).origin !== origin), 'External runtime resources').toEqual([]);
  expect.soft(d.errors, 'Uncaught exceptions and console errors').toEqual([]);
  if (!page.isClosed()) {
    const count = await page.evaluate(() => window.__umbral && window.__umbral.consoleErrors);
    expect.soft(count, 'Telemetry consoleErrors').toBe(0);
  }
});

test('S1 / C1: clean HTTP load exposes live, finite game telemetry', async ({ page }) => {
  await page.waitForTimeout(400);
  const u = await state(page);
  expect(u.consoleErrors).toBe(0);
  expect(u.started).toBe(false);
  expect(Number.isFinite(u.playerX)).toBe(true);
  expect(Number.isFinite(u.playerY)).toBe(true);
  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');
  await expect(page.locator('#start')).toBeVisible();
  await expect(page.locator('canvas:visible').first()).toBeVisible();
});

test('S2 / C2: title and playable canvas have blue-green ink, pale mist and no vivid accents', async ({ page }) => {
  checkPalette(await frameMetrics(page));
  await start(page);
  checkPalette(await frameMetrics(page));
});

test('S2: the forest also fills a wide canvas without blank side panels', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await settle(page);
  checkPalette(await frameMetrics(page));
});

test('S3 / C3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {
  await start(page);
  const before = await state(page);
  const after = await hold(page, ['ArrowRight'], 2500);
  expect(after.playerX - before.playerX).toBeGreaterThan(40);
});

test('S4 / C4: Space produces an airborne excursion and a stable landing', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(250);
  const standing = (await state(page)).playerY;
  await page.keyboard.press('Space');
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 1800, intervals: [16, 25, 40] }).toBeGreaterThan(10);
  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000, intervals: [25, 40, 60] }).toBeLessThanOrEqual(2);
  await page.waitForTimeout(150);
  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);
});

test('S5 / C5: at least three parallax layers are reported before and during movement', async ({ page }) => {
  const initial = await state(page);
  expect(Number.isInteger(initial.layers)).toBe(true);
  expect(initial.layers).toBeGreaterThanOrEqual(3);
  await start(page);
  const moving = await hold(page, ['ArrowRight'], 350);
  expect(moving.playerX).toBeGreaterThan(initial.playerX);
  expect(moving.layers).toBeGreaterThanOrEqual(3);
});

test('S6: five collectible cranes start at zero and the visible counter agrees', async ({ page }) => {
  const initial = await state(page);
  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);
  expect(initial.goalTotal).toBe(5);
  expect(initial.goalCollected).toBe(0);
  await checkHud(page, 0);
  await start(page);
  const active = await state(page);
  expect(active.goalTotal).toBe(5);
  expect(active.goalCollected).toBe(0);
  await checkHud(page, 0);
});

test('S7 / C6: Spanish document language and accessible toolbar', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('lang', /^es(?:-|$)/i);
  for (const name of [/contraste/i, /pausa|pausar/i, /sonido|silenciar|audio/i, /pantalla completa/i]) {
    const button = page.getByRole('button', { name });
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
  }
});

test('A normal click starts play; left and right input move the figure in opposite directions', async ({ page }) => {
  expect((await state(page)).started).toBe(false);
  await page.locator('#start').click();
  await expect.poll(async () => (await state(page)).started).toBe(true);
  const x = (await state(page)).playerX;
  const right = await hold(page, ['ArrowRight'], 350);
  expect(right.playerX).toBeGreaterThan(x + 5);
  const left = await hold(page, ['ArrowLeft'], 350);
  expect(left.playerX).toBeLessThan(right.playerX - 5);
});

test('A gameplay key starts play without the programmatic start method', async ({ page }) => {
  expect((await state(page)).started).toBe(false);
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await state(page)).started).toBe(true);
});

test('Pause freezes movement and resuming restores player control', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: /pausa|pausar/i }).click();
  await settle(page);
  const frozen = await state(page);
  const paused = await hold(page, ['ArrowRight'], 400);
  expect(Math.abs(paused.playerX - frozen.playerX)).toBeLessThan(1);
  expect(Math.abs(paused.playerY - frozen.playerY)).toBeLessThan(1);
  await page.getByRole('button', { name: /reanudar|continuar|pausa/i }).first().click();
  const resumed = await hold(page, ['ArrowRight'], 400);
  expect(resumed.playerX - frozen.playerX).toBeGreaterThan(5);
});

test('Sustained right and jump input moves the figure through the air together', async ({ page }) => {
  await start(page);
  const baseline = await state(page);
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('Space');
  try {
    await expect.poll(async () => {
      const u = await state(page);
      return u.playerX - baseline.playerX > 5 && Math.abs(u.playerY - baseline.playerY) > 10;
    }, { timeout: 1500, intervals: [16, 25, 40] }).toBe(true);
  } finally {
    await page.keyboard.up('Space');
    await page.keyboard.up('ArrowRight');
  }
});

test('A genuine fall and recovery retain the first crane and its visible count', async ({ page }) => {
  const found = page.locator('#crane-found');
  const failure = page.locator('#fall-message');
  const recovery = page.locator('#recovery-message');
  const complete = page.locator('#completion-message');
  for (const target of [found, failure, recovery, complete]) await expect(target).toBeHidden();
  await checkHud(page, 0);
  await page.locator('#start').click();
  await hold(page, ['ArrowRight'], 650);
  await expect(found).toBeVisible();
  await expect(found).toHaveText('Primera grulla recogida');
  await expect.poll(async () => (await state(page)).goalCollected).toBe(1);
  await checkHud(page, 1);
  await expect(failure).toBeHidden();
  await expect(recovery).toBeHidden();
  const beforeFall = await state(page);
  await hold(page, ['ArrowRight'], 1800);
  await expect(failure).toBeVisible();
  await expect(failure).toHaveText('Has caído al agua');
  await expect(recovery).toBeHidden();
  await expect(complete).toBeHidden();
  const failed = await state(page);
  expect(failed.goalCollected).toBe(beforeFall.goalCollected);
  await checkHud(page, failed.goalCollected);
  await page.locator('#retry').click();
  await expect(failure).toBeHidden();
  await expect(recovery).toBeVisible();
  await expect(recovery).toHaveText('De vuelta al sendero');
  const restored = await state(page);
  expect(restored.goalCollected).toBe(failed.goalCollected);
  expect(restored.started).toBe(true);
  await checkHud(page, restored.goalCollected);
  await expect(complete).toBeHidden();
});

test.describe('Touch interface', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('Tap starts play and all four touch targets are visible, separated and usable', async ({ page }) => {
    await page.locator('#start').tap();
    await expect.poll(async () => (await state(page)).started).toBe(true);
    const boxes = [];
    for (const id of ['left', 'right', 'sword', 'jump']) {
      const control = page.locator('#' + id);
      await expect(control).toBeVisible();
      await expect(control).toBeEnabled();
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(box.width).toBeGreaterThanOrEqual(36);
      expect(box.height).toBeGreaterThanOrEqual(36);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(391);
      expect(box.y).toBeGreaterThan(844 * 0.65);
      expect(box.y + box.height).toBeLessThanOrEqual(845);
      boxes.push(box);
    }
    expect(boxes[0].x).toBeLessThan(boxes[1].x);
    expect(boxes[1].x + boxes[1].width).toBeLessThan(195);
    expect(boxes[2].x).toBeGreaterThan(195);
    expect(boxes[2].x).toBeLessThan(boxes[3].x);
    const standing = (await state(page)).playerY;
    await page.locator('#jump').tap();
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 1800, intervals: [16, 25, 40] }).toBeGreaterThan(10);
    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000 }).toBeLessThanOrEqual(2);
    await page.locator('#sword').tap();
    await checkHud(page, 0);
  });
});
