{
  "journey": {
    "entry": "#opening",
    "changed": {
      "actions": [
        {
          "click": "#begin-walk"
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#walk-right"
            ],
            "ms": 1800
          }
        }
      ],
      "visible": "#forest-entered",
      "text": "Into the bamboo"
    },
    "failure": {
      "actions": [
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#walk-right"
            ],
            "ms": 2200
          }
        },
        {
          "wait_ms": 800
        }
      ],
      "visible": "#fallen",
      "text": "Lost in the mist"
    },
    "recovery": {
      "actions": [
        {
          "click": "#return-to-ledge"
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "touch": [
              "#walk-right",
              "#leap"
            ],
            "ms": 850
          }
        },
        {
          "wait_ms": 350
        }
      ],
      "visible": "#safe-landing",
      "text": "Across the ravine"
    },
    "complete": {
      "actions": [
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#walk-right"
            ],
            "ms": 900
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "touch": [
              "#walk-right",
              "#leap"
            ],
            "ms": 850
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#walk-right"
            ],
            "ms": 900
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "touch": [
              "#walk-right",
              "#leap"
            ],
            "ms": 850
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#walk-right"
            ],
            "ms": 900
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "touch": [
              "#walk-right",
              "#leap"
            ],
            "ms": 850
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#walk-right"
            ],
            "ms": 1400
          }
        },
        {
          "wait_ms": 500
        }
      ],
      "visible": "#leaves-gathered",
      "text": "All five leaves gathered"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst fs = require('node:fs');\nconst path = require('node:path');\nconst journey = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'tests', 'wo-gh-1.journey.json'), 'utf8'));\n\nconst errors = new WeakMap();\nconst external = new WeakMap();\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return { started: u.started, playerX: u.playerX, playerY: u.playerY, layers: u.layers, goalTotal: u.goalTotal, goalCollected: u.goalCollected, consoleErrors: u.consoleErrors };\n  });\n}\n\nasync function settle(page) {\n  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));\n}\n\nasync function begin(page) {\n  await page.evaluate(() => window.__umbral.start());\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await settle(page);\n}\n\nasync function hold(page, keys, ms) {\n  const down = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      down.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of down.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function checkHud(page) {\n  const s = await state(page);\n  expect(Number.isInteger(s.goalTotal)).toBe(true);\n  expect(Number.isInteger(s.goalCollected)).toBe(true);\n  expect(s.goalCollected).toBeGreaterThanOrEqual(0);\n  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);\n  const hud = page.locator(journey.progress.visible);\n  await expect(hud).toBeVisible();\n  await expect(hud).toHaveText(new RegExp('^\\\\s*' + s.goalCollected + '\\\\s*/\\\\s*' + s.goalTotal + '\\\\s*$'));\n  return s;\n}\n\nasync function frameStats(page) {\n  return page.evaluate(() => {\n    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const style = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;\n    });\n    if (!canvases.length) throw new Error('No visible rendered canvas');\n    let samples = 0, colored = 0, worst = 0, dark = 0, light = 0, grey = 0;\n    for (const c of canvases) {\n      const copy = document.createElement('canvas');\n      copy.width = c.width;\n      copy.height = c.height;\n      const ctx = copy.getContext('2d', { willReadFrequently: true });\n      ctx.fillStyle = '#fff';\n      ctx.fillRect(0, 0, copy.width, copy.height);\n      ctx.drawImage(c, 0, 0);\n      const data = ctx.getImageData(0, 0, copy.width, copy.height).data;\n      const step = Math.max(1, Math.floor(Math.sqrt(c.width * c.height / 180000)));\n      for (let y = 0; y < c.height; y += step) {\n        for (let x = 0; x < c.width; x += step) {\n          const i = 4 * (y * c.width + x);\n          const r = data[i], g = data[i + 1], b = data[i + 2];\n          const spread = Math.max(r, g, b) - Math.min(r, g, b);\n          worst = Math.max(worst, spread);\n          if (spread > 4) colored++;\n          const v = (r + g + b) / 3;\n          if (v < 85) dark++;\n          if (v > 215) light++;\n          if (v >= 85 && v <= 215) grey++;\n          samples++;\n        }\n      }\n    }\n    return { samples, colored, worst, dark, light, grey };\n  });\n}\n\nasync function checkInk(page) {\n  await settle(page);\n  const f = await frameStats(page);\n  expect(f.samples).toBeGreaterThan(1000);\n  expect(f.colored, 'Canvas contains chromatic pixels; maximum channel spread: ' + f.worst).toBe(0);\n  expect(f.dark, 'Missing dark ink').toBeGreaterThan(0);\n  expect(f.light, 'Missing pale paper').toBeGreaterThan(0);\n  expect(f.grey, 'Missing intermediate ink washes').toBeGreaterThan(0);\n}\n\nasync function replayPhase(page, phase) {\n  const target = page.locator(phase.visible);\n  await expect(target).toBeHidden();\n  for (const action of phase.actions) {\n    if (action.click) await page.locator(action.click).click();\n    else if (action.tap) await page.locator(action.tap).tap();\n    else if (action.press) await page.keyboard.press(action.press);\n    else if (action.hold) await hold(page, action.hold.keys, action.hold.ms);\n    else if (action.wait_ms) await page.waitForTimeout(action.wait_ms);\n    else throw new Error('Unknown journey action');\n  }\n  await expect(target).toBeVisible({ timeout: 4000 });\n  await expect(target).toHaveText(phase.text);\n  return checkHud(page);\n}\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  errors.set(page, []);\n  external.set(page, []);\n  page.on('pageerror', e => errors.get(page).push(e.message));\n  page.on('console', msg => { if (msg.type() === 'error') errors.get(page).push(msg.text()); });\n  const root = baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/';\n  const url = new URL('/index.html', root);\n  await page.route('**/*', async route => {\n    const requestUrl = new URL(route.request().url());\n    if (['http:', 'https:'].includes(requestUrl.protocol) && requestUrl.origin !== url.origin) {\n      external.get(page).push(requestUrl.href);\n      await route.abort();\n    } else await route.continue();\n  });\n  const response = await page.goto(url.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await page.waitForFunction(() => typeof window.__umbral === 'object' && window.__umbral !== null);\n  await settle(page);\n});\n\ntest.afterEach(async ({ page }) => {\n  expect(external.get(page), 'External runtime resources').toEqual([]);\n  expect(errors.get(page), 'Uncaught exceptions or console errors').toEqual([]);\n  if (!page.isClosed()) expect((await state(page)).consoleErrors).toBe(0);\n});\n\ntest('S1: clean HTTP load, visible opening and live telemetry', async ({ page }) => {\n  await page.waitForTimeout(400);\n  const s = await state(page);\n  expect(s.consoleErrors).toBe(0);\n  expect(s.started).toBe(false);\n  expect(Number.isFinite(s.playerX)).toBe(true);\n  expect(Number.isFinite(s.playerY)).toBe(true);\n  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await expect(page.locator('#begin-walk')).toBeVisible();\n  for (const name of ['changed', 'failure', 'recovery', 'complete']) await expect(page.locator(journey[name].visible)).toBeHidden();\n});\n\ntest('S2: opening and moving gameplay canvases contain only monochrome ink', async ({ page }) => {\n  await checkInk(page);\n  await begin(page);\n  await hold(page, ['ArrowRight'], 1400);\n  await checkInk(page);\n});\n\ntest('S3: ArrowRight advances more than 40 units in 2.5 seconds', async ({ page }) => {\n  await begin(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n});\n\ntest('Keyboard traversal also permits walking back to the left', async ({ page }) => {\n  await begin(page);\n  await hold(page, ['ArrowRight'], 1100);\n  const right = await state(page);\n  await hold(page, ['ArrowLeft'], 700);\n  expect((await state(page)).playerX).toBeLessThan(right.playerX);\n});\n\ntest('S4: Space produces a genuine jump and returns to standing height', async ({ page }) => {\n  await begin(page);\n  await page.waitForTimeout(300);\n  const standing = (await state(page)).playerY;\n  await page.keyboard.press('Space');\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 2500, intervals: [16, 20, 25, 30] }).toBeGreaterThan(10);\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000, intervals: [30, 50, 80] }).toBeLessThanOrEqual(2);\n  await page.waitForTimeout(150);\n  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);\n});\n\ntest('S5: telemetry reports at least three parallax depth layers', async ({ page }) => {\n  await begin(page);\n  const s = await state(page);\n  expect(Number.isInteger(s.layers)).toBe(true);\n  expect(s.layers).toBeGreaterThanOrEqual(3);\n  await hold(page, ['ArrowRight'], 900);\n  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: the five-leaf objective begins at zero and is communicated visibly', async ({ page }) => {\n  const initial = await checkHud(page);\n  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(initial.goalTotal).toBe(5);\n  expect(initial.goalCollected).toBe(0);\n  await expect(page.getByText('Gather five fallen leaves', { exact: true })).toBeVisible();\n  await begin(page);\n  const started = await checkHud(page);\n  expect(started.goalCollected).toBe(0);\n  expect(started.goalTotal).toBe(initial.goalTotal);\n});\n\ntest('A normal keyboard gesture starts play without the programmatic start method', async ({ page }) => {\n  await page.keyboard.press('Space');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await expect(page.locator(journey.entry)).toBeHidden();\n});\n\ntest('Visible-input journey: enter, fall, recover with progress, gather every leaf', async ({ page }) => {\n  test.setTimeout(60000);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  const initial = await checkHud(page);\n  expect(initial.goalCollected).toBe(0);\n  expect(initial.goalTotal).toBe(5);\n  const changed = await replayPhase(page, journey.changed);\n  expect(changed.started).toBe(true);\n  expect(changed.playerX).toBeGreaterThan(initial.playerX);\n  expect(changed.goalCollected).toBeLessThan(initial.goalTotal);\n  await expect(page.locator(journey.entry)).toBeHidden();\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await expect(page.locator(journey.recovery.visible)).toBeHidden();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const failed = await replayPhase(page, journey.failure);\n  expect(failed.goalTotal).toBe(initial.goalTotal);\n  expect(failed.goalCollected).toBeGreaterThanOrEqual(changed.goalCollected);\n  expect(failed.goalCollected).toBeLessThan(initial.goalTotal);\n  await expect(page.locator('#return-to-ledge')).toBeVisible();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const recovered = await replayPhase(page, journey.recovery);\n  expect(recovered.goalCollected).toBeGreaterThan(0);\n  expect(recovered.goalCollected).toBeGreaterThanOrEqual(failed.goalCollected);\n  expect(recovered.goalCollected).toBeLessThan(initial.goalTotal);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const finished = await replayPhase(page, journey.complete);\n  expect(finished.goalTotal).toBe(initial.goalTotal);\n  expect(finished.goalCollected).toBe(finished.goalTotal);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await checkInk(page);\n});\n\ntest.describe('Portrait touch controls', () => {\n  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });\n  test('Tap starts play and the illustrated touch controls are usable', async ({ page }) => {\n    await expect(page.locator(journey.entry)).toBeVisible();\n    await page.locator('#begin-walk').tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    await expect(page.locator(journey.entry)).toBeHidden();\n    for (const selector of ['#walk-left', '#walk-right', '#leap']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n      const box = await control.boundingBox();\n      expect(box.width).toBeGreaterThanOrEqual(32);\n      expect(box.height).toBeGreaterThanOrEqual(32);\n    }\n    await checkHud(page);\n    await page.waitForTimeout(300);\n    const standing = (await state(page)).playerY;\n    await page.locator('#leap').tap();\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 2500, intervals: [16, 25, 40] }).toBeGreaterThan(10);\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { timeout: 4000, intervals: [40, 60] }).toBeLessThanOrEqual(2);\n    await checkInk(page);\n  });\n});\n"
}
