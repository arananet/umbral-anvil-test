{
  "journey": {
    "entry": "#umbral-title",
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
      "text": "First crane gathered",
      "visible": "#first-crane"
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
            "ms": 1800
          }
        },
        {
          "wait_ms": 500
        }
      ],
      "text": "Fell into the mist",
      "visible": "#mist-fall"
    },
    "recovery": {
      "actions": [
        {
          "click": "#return-to-path"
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
            "ms": 650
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
            "ms": 1050
          }
        }
      ],
      "text": "Second crane gathered",
      "visible": "#second-crane"
    },
    "complete": {
      "actions": [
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
            "ms": 650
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
            "ms": 1150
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
            "ms": 650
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
            "ms": 1150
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
            "ms": 650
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
            "ms": 1500
          }
        }
      ],
      "text": "All five cranes gathered",
      "visible": "#forest-complete"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst fs = require('node:fs');\nconst path = require('node:path');\nconst journey = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));\n\nconst diagnostics = new WeakMap();\n\nasync function readState(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return { started: u.started, playerX: u.playerX, playerY: u.playerY, layers: u.layers, goalTotal: u.goalTotal, goalCollected: u.goalCollected, consoleErrors: u.consoleErrors };\n  });\n}\n\nasync function settle(page) {\n  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));\n}\n\nasync function start(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await readState(page)).started).toBe(true);\n  await settle(page);\n}\n\nasync function holdKeys(page, keys, ms) {\n  const down = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      down.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of down.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function frameStats(page) {\n  return page.evaluate(() => {\n    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const s = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;\n    });\n    if (!canvases.length) throw new Error('No visible rendered canvas');\n    const canvas = canvases.sort((a, b) => {\n      const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();\n      return br.width * br.height - ar.width * ar.height;\n    })[0];\n    const w = canvas.width, h = canvas.height;\n    const copy = document.createElement('canvas');\n    copy.width = w;\n    copy.height = h;\n    const ctx = copy.getContext('2d', { willReadFrequently: true });\n    ctx.fillStyle = 'white';\n    ctx.fillRect(0, 0, w, h);\n    ctx.drawImage(canvas, 0, 0);\n    const pixels = ctx.getImageData(0, 0, w, h).data;\n    const step = Math.max(1, Math.floor(Math.sqrt(w * h / 180000)));\n    let count = 0, colored = 0, maxSpread = 0, dark = 0, light = 0;\n    let left = 0, right = 0, leftN = 0, rightN = 0;\n    const tones = new Set();\n    for (let y = 0; y < h; y += step) {\n      for (let x = 0; x < w; x += step) {\n        const i = 4 * (y * w + x);\n        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];\n        const spread = Math.max(r, g, b) - Math.min(r, g, b);\n        maxSpread = Math.max(maxSpread, spread);\n        if (spread > 3) colored++;\n        const v = (r + g + b) / 3;\n        tones.add(Math.round(v));\n        if (v < 100) dark++;\n        if (v > 215) light++;\n        if (x < w * 0.45) { left += v; leftN++; }\n        if (x > w * 0.65) { right += v; rightN++; }\n        count++;\n      }\n    }\n    return { count, colored, maxSpread, tones: tones.size, dark: dark / count, light: light / count, left: left / leftN, right: right / rightN };\n  });\n}\n\nasync function expectInk(page) {\n  const stats = await frameStats(page);\n  expect(stats.count).toBeGreaterThan(1000);\n  expect(stats.colored, `Maximum RGB channel spread: ${stats.maxSpread}`).toBe(0);\n  expect(stats.tones).toBeGreaterThan(8);\n  expect(stats.dark).toBeGreaterThan(0.001);\n  expect(stats.light).toBeGreaterThan(0.01);\n  return stats;\n}\n\nasync function expectProgress(page, expected) {\n  const hud = page.locator(journey.progress.visible);\n  await expect(hud).toBeVisible();\n  await expect.poll(async () => (await readState(page)).goalCollected).toBe(expected);\n  const state = await readState(page);\n  expect(state.goalTotal).toBe(5);\n  await expect(hud).toHaveText(new RegExp('^\\\\s*' + expected + '\\\\s*/\\\\s*' + state.goalTotal + '\\\\s*$'));\n}\n\nasync function replayAction(page, action, touch, session) {\n  if ('wait_ms' in action) return page.waitForTimeout(action.wait_ms);\n  if ('press' in action) return page.keyboard.press(action.press);\n  if ('click' in action || 'tap' in action) {\n    const target = page.locator(action.click || action.tap);\n    await expect(target).toBeVisible();\n    if (touch || 'tap' in action) return target.tap();\n    return target.click();\n  }\n  const hold = action.hold;\n  if (!touch) return holdKeys(page, hold.keys, hold.ms);\n  const points = [];\n  for (const selector of hold.touch) {\n    const target = page.locator(selector);\n    await expect(target).toBeVisible();\n    const box = await target.boundingBox();\n    expect(box).not.toBeNull();\n    points.push({ x: box.x + box.width / 2, y: box.y + box.height / 2, id: points.length + 1 });\n  }\n  try {\n    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points });\n    await page.waitForTimeout(hold.ms);\n  } finally {\n    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });\n  }\n}\n\nasync function replayJourney(page, touch) {\n  const phases = ['changed', 'failure', 'recovery', 'complete'];\n  await expect(page.locator(journey.entry)).toBeVisible();\n  for (const name of phases) await expect(page.locator(journey[name].visible)).toBeHidden();\n  const session = touch ? await page.context().newCDPSession(page) : null;\n  let previous = 0;\n  try {\n    for (let i = 0; i < phases.length; i++) {\n      const name = phases[i];\n      const phase = journey[name];\n      await test.step(name, async () => {\n        await expect(page.locator(phase.visible)).toBeHidden();\n        for (const action of phase.actions) {\n          await replayAction(page, action, touch, session);\n          const state = await readState(page);\n          expect(state.started).toBe(true);\n          expect(state.goalTotal).toBe(5);\n          expect(Number.isInteger(state.goalCollected)).toBe(true);\n          expect(state.goalCollected).toBeGreaterThanOrEqual(previous);\n          expect(state.goalCollected).toBeLessThanOrEqual(5);\n          expect(state.goalCollected - previous).toBeLessThanOrEqual(1);\n          previous = state.goalCollected;\n          await expectProgress(page, previous);\n        }\n        const status = page.locator(phase.visible);\n        await expect(status).toBeVisible();\n        await expect(status).toHaveText(phase.text);\n        for (const future of phases.slice(i + 1)) await expect(page.locator(journey[future].visible)).toBeHidden();\n        const expected = { changed: 1, failure: 1, recovery: 2, complete: 5 }[name];\n        await expectProgress(page, expected);\n        previous = expected;\n        if (name === 'failure') await expect(page.locator('#return-to-path')).toBeVisible();\n        if (name === 'recovery' || name === 'complete') await expect(page.locator(journey.failure.visible)).toBeHidden();\n      });\n    }\n    await page.waitForTimeout(350);\n    await expectProgress(page, 5);\n    await expect(page.locator(journey.complete.visible)).toHaveText(journey.complete.text);\n  } finally {\n    if (session) await session.detach();\n  }\n}\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const errors = [], external = [];\n  diagnostics.set(page, { errors, external });\n  page.on('pageerror', error => errors.push(error.message));\n  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });\n  const entry = new URL('index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/');\n  await page.route('**/*', async route => {\n    const url = new URL(route.request().url());\n    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== entry.origin) {\n      external.push(url.href);\n      return route.abort();\n    }\n    return route.continue();\n  });\n  const response = await page.goto(entry.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await page.waitForFunction(() => !!window.__umbral, undefined, { timeout: 10000 });\n  await settle(page);\n  await page.waitForTimeout(250);\n});\n\ntest.afterEach(async ({ page }) => {\n  const record = diagnostics.get(page);\n  expect.soft(record.external, 'No external runtime resources').toEqual([]);\n  expect.soft(record.errors, 'No browser errors').toEqual([]);\n  if (!page.isClosed()) {\n    const count = await page.evaluate(() => window.__umbral && window.__umbral.consoleErrors);\n    expect.soft(count).toBe(0);\n  }\n});\n\ntest('S1 / C1: clean HTTP load exposes the live public telemetry and a start state', async ({ page }) => {\n  const state = await readState(page);\n  expect(state.started).toBe(false);\n  expect(state.consoleErrors).toBe(0);\n  expect(Number.isFinite(state.playerX)).toBe(true);\n  expect(Number.isFinite(state.playerY)).toBe(true);\n  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await expect(page.locator('#begin-walk')).toBeVisible();\n  await expect(page.locator('canvas:visible').first()).toBeVisible();\n});\n\ntest('S2 / C2: opening canvas contains grayscale ink and white paper, with the forest weighted right', async ({ page }) => {\n  const stats = await expectInk(page);\n  const viewport = page.viewportSize();\n  if (viewport && viewport.width >= viewport.height) expect(stats.left).toBeGreaterThan(stats.right);\n});\n\ntest('S2 / C2: the playing frame remains monochrome after movement', async ({ page }) => {\n  await start(page);\n  await holdKeys(page, ['ArrowRight'], 1100);\n  await settle(page);\n  await expectInk(page);\n});\n\ntest('S3 / C3: holding ArrowRight for 2.5 seconds advances the figure more than 40 units', async ({ page }) => {\n  await start(page);\n  const before = await readState(page);\n  await holdKeys(page, ['ArrowRight'], 2500);\n  const after = await readState(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n});\n\ntest('The figure can reverse direction using ArrowLeft', async ({ page }) => {\n  await start(page);\n  await holdKeys(page, ['ArrowRight'], 950);\n  const right = await readState(page);\n  await holdKeys(page, ['ArrowLeft'], 650);\n  const left = await readState(page);\n  expect(left.playerX).toBeLessThan(right.playerX - 10);\n});\n\ntest('S4 / C4: Space produces a vertical excursion and a return to standing', async ({ page }) => {\n  await start(page);\n  await page.waitForTimeout(300);\n  const standing = (await readState(page)).playerY;\n  await page.keyboard.press('Space');\n  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 1800 });\n  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 4000 });\n  await page.waitForTimeout(180);\n  expect(Math.abs((await readState(page)).playerY - standing)).toBeLessThanOrEqual(2);\n});\n\ntest('S5 / C5: at least three depth layers are reported before and during play', async ({ page }) => {\n  const opening = await readState(page);\n  expect(Number.isInteger(opening.layers)).toBe(true);\n  expect(opening.layers).toBeGreaterThanOrEqual(3);\n  await start(page);\n  await holdKeys(page, ['ArrowRight'], 800);\n  expect((await readState(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: the five-crane objective begins at zero and is visible during play', async ({ page }) => {\n  const initial = await readState(page);\n  expect(Number.isInteger(initial.goalTotal)).toBe(true);\n  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(initial.goalCollected).toBe(0);\n  await start(page);\n  await expectProgress(page, 0);\n});\n\ntest('A normal keyboard action starts play without the programmatic start method', async ({ page }) => {\n  await page.keyboard.press('Space');\n  await expect.poll(async () => (await readState(page)).started).toBe(true);\n  await expectProgress(page, 0);\n});\n\ntest('Keyboard journey: gather, miss a landing, recover without losing progress, and finish', async ({ page }) => {\n  test.setTimeout(60000);\n  await replayJourney(page, false);\n});\n\ntest.describe('Narrow touch layout', () => {\n  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });\n\n  test('Tap begins play and exposes usable movement and jump controls', async ({ page }) => {\n    await page.locator('#begin-walk').tap();\n    await expect.poll(async () => (await readState(page)).started).toBe(true);\n    await expectProgress(page, 0);\n    for (const selector of ['#walk-left', '#walk-right', '#leap']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n    }\n    const y = (await readState(page)).playerY;\n    await page.locator('#leap').tap();\n    await page.waitForFunction(base => Math.abs(window.__umbral.playerY - base) > 10, y, { polling: 'raf', timeout: 1800 });\n    await page.waitForFunction(base => Math.abs(window.__umbral.playerY - base) <= 2, y, { polling: 'raf', timeout: 4000 });\n  });\n\n  test('Touch journey: sustained simultaneous walking and jumping reaches the same completion', async ({ page, browserName }) => {\n    test.skip(browserName !== 'chromium', 'Native simultaneous touch injection requires Chromium input support.');\n    test.setTimeout(60000);\n    await replayJourney(page, true);\n  });\n});\n"
}
