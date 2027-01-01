{
  "journey": {
    "entry": "#start",
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    },
    "changed": {
      "actions": [
        {
          "click": "#start"
        },
        {
          "hold": {
            "keys": ["ArrowRight"],
            "ms": 650,
            "touch": ["#right"]
          }
        }
      ],
      "visible": "#crane-found",
      "text": "Primera grulla recogida"
    },
    "failure": {
      "actions": [
        {
          "hold": {
            "keys": ["ArrowRight"],
            "ms": 1800,
            "touch": ["#right"]
          }
        },
        {
          "wait_ms": 500
        }
      ],
      "visible": "#fall-message",
      "text": "Has caído al agua"
    },
    "recovery": {
      "actions": [
        {
          "click": "#retry"
        },
        {
          "wait_ms": 250
        }
      ],
      "visible": "#recovery-message",
      "text": "De vuelta al sendero"
    },
    "complete": {
      "actions": [
        {
          "hold": {
            "keys": ["ArrowRight", "Space"],
            "ms": 850,
            "touch": ["#right", "#jump"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "x"],
            "ms": 650,
            "touch": ["#right", "#sword"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "Space"],
            "ms": 850,
            "touch": ["#right", "#jump"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "x"],
            "ms": 650,
            "touch": ["#right", "#sword"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "Space"],
            "ms": 850,
            "touch": ["#right", "#jump"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "x"],
            "ms": 650,
            "touch": ["#right", "#sword"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "Space"],
            "ms": 850,
            "touch": ["#right", "#jump"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "x"],
            "ms": 650,
            "touch": ["#right", "#sword"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight", "Space"],
            "ms": 850,
            "touch": ["#right", "#jump"]
          }
        },
        {
          "hold": {
            "keys": ["ArrowRight"],
            "ms": 900,
            "touch": ["#right"]
          }
        },
        {
          "wait_ms": 500
        }
      ],
      "visible": "#completion-message",
      "text": "Has reunido las cinco grullas"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\n\nconst entry = process.env.UMBRAL_URL || process.env.BASE_URL || '/';\nconst diagnostics = new WeakMap();\n\ntest.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return {\n      started: u.started,\n      playerX: u.playerX,\n      playerY: u.playerY,\n      layers: u.layers,\n      goalTotal: u.goalTotal,\n      goalCollected: u.goalCollected,\n      consoleErrors: u.consoleErrors\n    };\n  });\n}\n\nasync function settle(page) {\n  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));\n}\n\nasync function start(page) {\n  await page.evaluate(() => window.__umbral.start());\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await settle(page);\n}\n\nasync function hold(page, keys, ms) {\n  const down = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      down.push(key);\n    }\n    await page.waitForTimeout(ms);\n    return await state(page);\n  } finally {\n    for (const key of down.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function checkHud(page, collected, total = 5) {\n  const hud = page.locator('#objective-count');\n  await expect(hud).toBeVisible();\n  await expect(hud).toHaveText(new RegExp('^\\\\s*' + collected + '\\\\s*/\\\\s*' + total + '\\\\s*$'));\n}\n\nasync function frameMetrics(page) {\n  return page.evaluate(() => {\n    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const s = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0;\n    });\n    if (!canvases.length) throw new Error('No hay lienzo visible');\n    const w = innerWidth, h = innerHeight;\n    const target = document.createElement('canvas');\n    target.width = w;\n    target.height = h;\n    const ctx = target.getContext('2d', { willReadFrequently: true });\n    canvases.sort((a, b) => (Number(getComputedStyle(a).zIndex) || 0) - (Number(getComputedStyle(b).zIndex) || 0));\n    for (const c of canvases) {\n      const r = c.getBoundingClientRect();\n      ctx.globalAlpha = Number(getComputedStyle(c).opacity);\n      ctx.drawImage(c, r.left, r.top, r.width, r.height);\n    }\n    const pixels = ctx.getImageData(0, 0, w, h).data;\n    let opaque = 0, teal = 0, vivid = 0, ink = 0, paper = 0, sum = 0, squares = 0;\n    const cells = Array.from({ length: 9 }, () => ({ sum: 0, n: 0 }));\n    for (let y = 0; y < h; y++) {\n      for (let x = 0; x < w; x++) {\n        const i = (y * w + x) * 4;\n        if (pixels[i + 3] < 230) continue;\n        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];\n        const max = Math.max(r, g, b), min = Math.min(r, g, b);\n        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;\n        opaque++;\n        sum += lum;\n        squares += lum * lum;\n        if (g - r >= 4 && b - r >= 2 && Math.abs(g - b) <= 28 && lum < 220) teal++;\n        if (max - min > 55 && (max - min) / max > 0.34) vivid++;\n        if (lum < 85) ink++;\n        if (lum > 185 && max - min < 35) paper++;\n        const cell = cells[Math.floor(y * 3 / h) * 3 + Math.floor(x * 3 / w)];\n        cell.sum += lum;\n        cell.n++;\n      }\n    }\n    const means = cells.map(c => c.sum / Math.max(1, c.n));\n    return {\n      coverage: opaque / (w * h),\n      teal: teal / Math.max(1, opaque),\n      vivid: vivid / Math.max(1, opaque),\n      ink: ink / Math.max(1, opaque),\n      paper: paper / Math.max(1, opaque),\n      deviation: Math.sqrt(Math.max(0, squares / Math.max(1, opaque) - Math.pow(sum / Math.max(1, opaque), 2))),\n      means,\n      crown: means.slice(0, 3).reduce((a, b) => a + b, 0) / 3,\n      mist: means.slice(3, 6).reduce((a, b) => a + b, 0) / 3,\n      water: means.slice(6).reduce((a, b) => a + b, 0) / 3\n    };\n  });\n}\n\nfunction checkPalette(m) {\n  const info = JSON.stringify(m);\n  expect(m.coverage, info).toBeGreaterThan(0.95);\n  expect(m.teal, info).toBeGreaterThan(0.08);\n  expect(m.vivid, info).toBeLessThan(0.001);\n  expect(m.ink, info).toBeGreaterThan(0.035);\n  expect(m.paper, info).toBeGreaterThan(0.2);\n  expect(m.deviation, info).toBeGreaterThan(30);\n  expect(m.mist - m.crown, info).toBeGreaterThan(35);\n  expect(m.water - m.crown, info).toBeGreaterThan(30);\n  for (let col = 0; col < 3; col++) {\n    expect(m.means[col + 3] - m.means[col], info).toBeGreaterThan(20);\n  }\n}\n\ntest.beforeEach(async ({ page }) => {\n  const errors = [];\n  const requests = [];\n  diagnostics.set(page, { errors, requests });\n  page.on('pageerror', error => errors.push(error.message));\n  page.on('console', message => {\n    if (message.type() === 'error') errors.push(message.text());\n  });\n  page.on('request', request => {\n    if (/^https?:/.test(request.url())) requests.push(request.url());\n  });\n  const response = await page.goto(entry, { waitUntil: 'load' });\n  expect(response).not.toBeNull();\n  expect(response.ok()).toBe(true);\n  await page.waitForFunction(() => typeof window.__umbral === 'object' && window.__umbral !== null);\n  await settle(page);\n});\n\ntest.afterEach(async ({ page }) => {\n  const d = diagnostics.get(page);\n  if (!d) return;\n  const origin = new URL(page.url()).origin;\n  expect.soft(d.requests.filter(url => new URL(url).origin !== origin), 'External runtime resources').toEqual([]);\n  expect.soft(d.errors, 'Uncaught exceptions and console errors').toEqual([]);\n  if (!page.isClosed()) {\n    const count = await page.evaluate(() => window.__umbral && window.__umbral.consoleErrors);\n    expect.soft(count, 'Telemetry consoleErrors').toBe(0);\n  }\n});\n\ntest('S1 / C1: clean HTTP load exposes live, finite game telemetry', async ({ page }) => {\n  await page.waitForTimeout(400);\n  const u = await state(page);\n  expect(u.consoleErrors).toBe(0);\n  expect(u.started).toBe(false);\n  expect(Number.isFinite(u.playerX)).toBe(true);\n  expect(Number.isFinite(u.playerY)).toBe(true);\n  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');\n  await expect(page.locator('#start')).toBeVisible();\n  await expect(page.locator('canvas:visible').first()).toBeVisible();\n});\n\ntest('S2 / C2: title and playable canvas have blue-green ink, pale mist and no vivid accents', async ({ page }) => {\n  checkPalette(await frameMetrics(page));\n  await start(page);\n  checkPalette(await frameMetrics(page));\n});\n\ntest('S2: the forest also fills a wide canvas without blank side panels', async ({ page }) => {\n  await page.setViewportSize({ width: 1280, height: 800 });\n  await settle(page);\n  checkPalette(await frameMetrics(page));\n});\n\ntest('S3 / C3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {\n  await start(page);\n  const before = await state(page);\n  const after = await hold(page, ['ArrowRight'], 2500);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n});\n\ntest('S4 / C4: Space produces an airborne excursion and a stable landing', async ({ page }) => {\n  await start(page);\n  await page.waitForTimeout(250);\n  const standing = (await state(page)).playerY;\n  await page.keyboard.press('Space');\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 1800, intervals: [16, 25, 40] }).toBeGreaterThan(10);\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000, intervals: [25, 40, 60] }).toBeLessThanOrEqual(2);\n  await page.waitForTimeout(150);\n  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);\n});\n\ntest('S5 / C5: at least three parallax layers are reported before and during movement', async ({ page }) => {\n  const initial = await state(page);\n  expect(Number.isInteger(initial.layers)).toBe(true);\n  expect(initial.layers).toBeGreaterThanOrEqual(3);\n  await start(page);\n  const moving = await hold(page, ['ArrowRight'], 350);\n  expect(moving.playerX).toBeGreaterThan(initial.playerX);\n  expect(moving.layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: five collectible cranes start at zero and the visible counter agrees', async ({ page }) => {\n  const initial = await state(page);\n  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(initial.goalTotal).toBe(5);\n  expect(initial.goalCollected).toBe(0);\n  await checkHud(page, 0);\n  await start(page);\n  const active = await state(page);\n  expect(active.goalTotal).toBe(5);\n  expect(active.goalCollected).toBe(0);\n  await checkHud(page, 0);\n});\n\ntest('S7 / C6: Spanish document language and accessible toolbar', async ({ page }) => {\n  await expect(page.locator('html')).toHaveAttribute('lang', /^es(?:-|$)/i);\n  for (const name of [/contraste/i, /pausa|pausar/i, /sonido|silenciar|audio/i, /pantalla completa/i]) {\n    const button = page.getByRole('button', { name });\n    await expect(button).toBeVisible();\n    await expect(button).toBeEnabled();\n  }\n});\n\ntest('A normal click starts play; left and right input move the figure in opposite directions', async ({ page }) => {\n  expect((await state(page)).started).toBe(false);\n  await page.locator('#start').click();\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  const x = (await state(page)).playerX;\n  const right = await hold(page, ['ArrowRight'], 350);\n  expect(right.playerX).toBeGreaterThan(x + 5);\n  const left = await hold(page, ['ArrowLeft'], 350);\n  expect(left.playerX).toBeLessThan(right.playerX - 5);\n});\n\ntest('A gameplay key starts play without the programmatic start method', async ({ page }) => {\n  expect((await state(page)).started).toBe(false);\n  await page.keyboard.press('ArrowRight');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n});\n\ntest('Pause freezes movement and resuming restores player control', async ({ page }) => {\n  await start(page);\n  await page.getByRole('button', { name: /pausa|pausar/i }).click();\n  await settle(page);\n  const frozen = await state(page);\n  const paused = await hold(page, ['ArrowRight'], 400);\n  expect(Math.abs(paused.playerX - frozen.playerX)).toBeLessThan(1);\n  expect(Math.abs(paused.playerY - frozen.playerY)).toBeLessThan(1);\n  await page.getByRole('button', { name: /reanudar|continuar|pausa/i }).first().click();\n  const resumed = await hold(page, ['ArrowRight'], 400);\n  expect(resumed.playerX - frozen.playerX).toBeGreaterThan(5);\n});\n\ntest('Sustained right and jump input moves the figure through the air together', async ({ page }) => {\n  await start(page);\n  const baseline = await state(page);\n  await page.keyboard.down('ArrowRight');\n  await page.keyboard.down('Space');\n  try {\n    await expect.poll(async () => {\n      const u = await state(page);\n      return u.playerX - baseline.playerX > 5 && Math.abs(u.playerY - baseline.playerY) > 10;\n    }, { timeout: 1500, intervals: [16, 25, 40] }).toBe(true);\n  } finally {\n    await page.keyboard.up('Space');\n    await page.keyboard.up('ArrowRight');\n  }\n});\n\ntest('A genuine fall and recovery retain the first crane and its visible count', async ({ page }) => {\n  const found = page.locator('#crane-found');\n  const failure = page.locator('#fall-message');\n  const recovery = page.locator('#recovery-message');\n  const complete = page.locator('#completion-message');\n  for (const target of [found, failure, recovery, complete]) await expect(target).toBeHidden();\n  await checkHud(page, 0);\n  await page.locator('#start').click();\n  await hold(page, ['ArrowRight'], 650);\n  await expect(found).toBeVisible();\n  await expect(found).toHaveText('Primera grulla recogida');\n  await expect.poll(async () => (await state(page)).goalCollected).toBe(1);\n  await checkHud(page, 1);\n  await expect(failure).toBeHidden();\n  await expect(recovery).toBeHidden();\n  const beforeFall = await state(page);\n  await hold(page, ['ArrowRight'], 1800);\n  await expect(failure).toBeVisible();\n  await expect(failure).toHaveText('Has caído al agua');\n  await expect(recovery).toBeHidden();\n  await expect(complete).toBeHidden();\n  const failed = await state(page);\n  expect(failed.goalCollected).toBe(beforeFall.goalCollected);\n  await checkHud(page, failed.goalCollected);\n  await page.locator('#retry').click();\n  await expect(failure).toBeHidden();\n  await expect(recovery).toBeVisible();\n  await expect(recovery).toHaveText('De vuelta al sendero');\n  const restored = await state(page);\n  expect(restored.goalCollected).toBe(failed.goalCollected);\n  expect(restored.started).toBe(true);\n  await checkHud(page, restored.goalCollected);\n  await expect(complete).toBeHidden();\n});\n\ntest.describe('Touch interface', () => {\n  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });\n\n  test('Tap starts play and all four touch targets are visible, separated and usable', async ({ page }) => {\n    await page.locator('#start').tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    const boxes = [];\n    for (const id of ['left', 'right', 'sword', 'jump']) {\n      const control = page.locator('#' + id);\n      await expect(control).toBeVisible();\n      await expect(control).toBeEnabled();\n      const box = await control.boundingBox();\n      expect(box).not.toBeNull();\n      expect(box.width).toBeGreaterThanOrEqual(36);\n      expect(box.height).toBeGreaterThanOrEqual(36);\n      expect(box.x).toBeGreaterThanOrEqual(0);\n      expect(box.x + box.width).toBeLessThanOrEqual(391);\n      expect(box.y).toBeGreaterThan(844 * 0.65);\n      expect(box.y + box.height).toBeLessThanOrEqual(845);\n      boxes.push(box);\n    }\n    expect(boxes[0].x).toBeLessThan(boxes[1].x);\n    expect(boxes[1].x + boxes[1].width).toBeLessThan(195);\n    expect(boxes[2].x).toBeGreaterThan(195);\n    expect(boxes[2].x).toBeLessThan(boxes[3].x);\n    const standing = (await state(page)).playerY;\n    await page.locator('#jump').tap();\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 1800, intervals: [16, 25, 40] }).toBeGreaterThan(10);\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000 }).toBeLessThanOrEqual(2);\n    await page.locator('#sword').tap();\n    await checkHud(page, 0);\n  });\n});\n"
}
