{
  "journey": {
    "entry": "#enter-grove",
    "changed": {
      "actions": [
        {
          "click": "#enter-grove"
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#move-right"
            ],
            "ms": 1800
          }
        }
      ],
      "text": "Into the grove",
      "visible": "#grove-entered"
    },
    "failure": {
      "actions": [
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#move-right"
            ],
            "ms": 4200
          }
        },
        {
          "wait_ms": 900
        }
      ],
      "text": "You fell into the mist",
      "visible": "#fall-message"
    },
    "recovery": {
      "actions": [
        {
          "click": "#return-to-ledge"
        },
        {
          "wait_ms": 350
        }
      ],
      "text": "Back on the ledge",
      "visible": "#recovery-message"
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
              "#move-right",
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
              "#move-right"
            ],
            "ms": 1050
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "touch": [
              "#move-right",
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
              "#move-right"
            ],
            "ms": 1050
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "touch": [
              "#move-right",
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
              "#move-right"
            ],
            "ms": 1050
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "touch": [
              "#move-right",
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
              "#move-right"
            ],
            "ms": 1800
          }
        },
        {
          "wait_ms": 600
        }
      ],
      "text": "Grove complete",
      "visible": "#grove-complete"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst journey = require('./wo-gh-1.journey.json');\n\nconst observations = new WeakMap();\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return {\n      started: u.started,\n      playerX: u.playerX,\n      playerY: u.playerY,\n      layers: u.layers,\n      goalTotal: u.goalTotal,\n      goalCollected: u.goalCollected,\n      consoleErrors: u.consoleErrors\n    };\n  });\n}\n\nasync function start(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await page.waitForTimeout(250);\n}\n\nasync function hold(page, keys, ms) {\n  const pressed = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      pressed.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of pressed.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function checkHud(page, expectedTotal) {\n  const hud = page.locator(journey.progress.visible);\n  await expect(hud).toBeVisible();\n  const s = await state(page);\n  expect(s.goalTotal).toBe(expectedTotal);\n  expect(Number.isInteger(s.goalCollected)).toBe(true);\n  expect(s.goalCollected).toBeGreaterThanOrEqual(0);\n  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);\n  await expect(hud).toHaveText(new RegExp('(?:^|[^0-9])' + s.goalCollected + '\\\\s*/\\\\s*' + s.goalTotal + '(?:[^0-9]|$)'));\n  return s.goalCollected;\n}\n\nasync function sampleFrame(page) {\n  return page.evaluate(() => {\n    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const style = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;\n    });\n    if (!canvases.length) throw new Error('No visible rendered canvas');\n    const results = canvases.map(canvas => {\n      const w = canvas.width;\n      const h = canvas.height;\n      const copy = document.createElement('canvas');\n      copy.width = w;\n      copy.height = h;\n      const ctx = copy.getContext('2d', { willReadFrequently: true });\n      ctx.fillStyle = '#fff';\n      ctx.fillRect(0, 0, w, h);\n      ctx.drawImage(canvas, 0, 0);\n      const pixels = ctx.getImageData(0, 0, w, h).data;\n      const step = Math.max(1, Math.floor(Math.sqrt(w * h / 150000)));\n      let samples = 0, colored = 0, maxSpread = 0, dark = 0, light = 0;\n      let leftSum = 0, rightSum = 0, leftN = 0, rightN = 0;\n      for (let y = 0; y < h; y += step) {\n        for (let x = 0; x < w; x += step) {\n          const i = (y * w + x) * 4;\n          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];\n          const spread = Math.max(r, g, b) - Math.min(r, g, b);\n          maxSpread = Math.max(maxSpread, spread);\n          if (spread > 2) colored++;\n          const value = (r + g + b) / 3;\n          if (value < 110) dark++;\n          if (value > 220) light++;\n          if (x < w * 0.4) { leftSum += value; leftN++; }\n          if (x >= w * 0.6) { rightSum += value; rightN++; }\n          samples++;\n        }\n      }\n      return { w, h, samples, colored, maxSpread, dark: dark / samples, light: light / samples, left: leftSum / leftN, right: rightSum / rightN };\n    });\n    return results.sort((a, b) => b.w * b.h - a.w * a.h);\n  });\n}\n\nasync function replayActions(page, actions) {\n  for (const action of actions) {\n    if ('click' in action) await page.locator(action.click).click();\n    else if ('tap' in action) await page.locator(action.tap).tap();\n    else if ('press' in action) await page.keyboard.press(action.press);\n    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);\n    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);\n    else throw new Error('Unknown journey action');\n  }\n}\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const report = { errors: [], external: [] };\n  observations.set(page, report);\n  page.on('pageerror', error => report.errors.push(error.message));\n  page.on('console', message => {\n    if (message.type() === 'error') report.errors.push(message.text());\n  });\n  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');\n  await page.route('**/*', async route => {\n    const url = new URL(route.request().url());\n    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== entry.origin) {\n      report.external.push(url.href);\n      await route.abort();\n    } else {\n      await route.continue();\n    }\n  });\n  const response = await page.goto(entry.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await page.waitForFunction(() => window.__umbral && typeof window.__umbral.start === 'function', null, { timeout: 10000 });\n  await page.waitForTimeout(500);\n});\n\ntest.afterEach(async ({ page }) => {\n  const report = observations.get(page);\n  expect.soft(report.external, 'All runtime resources must be local').toEqual([]);\n  expect.soft(report.errors, 'Unexpected browser or console errors').toEqual([]);\n  if (!page.isClosed()) {\n    expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);\n  }\n});\n\ntest('S1: clean HTTP load exposes live telemetry and a start state', async ({ page }) => {\n  const s = await state(page);\n  expect(s.consoleErrors).toBe(0);\n  expect(s.started).toBe(false);\n  expect(Number.isFinite(s.playerX)).toBe(true);\n  expect(Number.isFinite(s.playerY)).toBe(true);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await expect(page.locator('canvas:visible').first()).toBeVisible();\n  await start(page);\n  expect((await state(page)).started).toBe(true);\n});\n\ntest('S2: opening canvas contains monochrome ink, white paper and a darker right-hand forest', async ({ page }) => {\n  const frames = await sampleFrame(page);\n  expect(frames.length).toBeGreaterThan(0);\n  for (const frame of frames) {\n    expect(frame.colored, JSON.stringify(frame)).toBe(0);\n    expect(frame.maxSpread).toBeLessThanOrEqual(2);\n  }\n  const main = frames[0];\n  expect(main.samples).toBeGreaterThan(1000);\n  expect(main.dark, 'The opening needs visible dark ink').toBeGreaterThan(0.005);\n  expect(main.light, 'The opening needs substantial luminous paper').toBeGreaterThan(0.2);\n  expect(main.left - main.right, 'The opening forest should be darker on the right').toBeGreaterThan(5);\n});\n\ntest('S2: grayscale is preserved during play', async ({ page }) => {\n  await start(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const frames = await sampleFrame(page);\n  for (const frame of frames) expect(frame.colored, JSON.stringify(frame)).toBe(0);\n  expect(frames[0].dark).toBeGreaterThan(0.005);\n});\n\ntest('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {\n  await start(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n  expect(after.started).toBe(true);\n});\n\ntest('R3: ArrowLeft moves the traveler back along the approach', async ({ page }) => {\n  await start(page);\n  await hold(page, ['ArrowRight'], 1500);\n  const before = await state(page);\n  await hold(page, ['ArrowLeft'], 850);\n  expect((await state(page)).playerX).toBeLessThan(before.playerX - 5);\n});\n\ntest('S4: Space produces a real jump and a stable landing', async ({ page }) => {\n  await start(page);\n  const standing = (await state(page)).playerY;\n  await page.waitForTimeout(150);\n  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);\n  await page.keyboard.down('Space');\n  try {\n    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2000 });\n  } finally {\n    await page.keyboard.up('Space');\n  }\n  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 4000 });\n  await page.waitForTimeout(150);\n  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);\n});\n\ntest('S5: at least three parallax depth layers are reported', async ({ page }) => {\n  const initial = await state(page);\n  expect(Number.isInteger(initial.layers)).toBe(true);\n  expect(initial.layers).toBeGreaterThanOrEqual(3);\n  await start(page);\n  await hold(page, ['ArrowRight'], 1200);\n  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: the objective is countable, starts at zero and has a visible HUD', async ({ page }) => {\n  const initial = await state(page);\n  expect(Number.isInteger(initial.goalTotal)).toBe(true);\n  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(initial.goalCollected).toBe(0);\n  expect(await checkHud(page, initial.goalTotal)).toBe(0);\n  await start(page);\n  expect(await checkHud(page, initial.goalTotal)).toBe(0);\n});\n\ntest('R5: a normal keyboard gesture starts play without the telemetry method', async ({ page }) => {\n  expect((await state(page)).started).toBe(false);\n  await page.keyboard.press('Enter');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n});\n\ntest('R3: normal entry, collection, genuine fall, recovery and completion', async ({ page }) => {\n  test.setTimeout(60000);\n  const total = (await state(page)).goalTotal;\n  expect(total).toBeGreaterThanOrEqual(1);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  expect(await checkHud(page, total)).toBe(0);\n  for (const name of ['changed', 'failure', 'recovery', 'complete']) {\n    await expect(page.locator(journey[name].visible)).toBeHidden();\n  }\n  let previous = 0;\n  for (const name of ['changed', 'failure', 'recovery', 'complete']) {\n    const phase = journey[name];\n    const status = page.locator(phase.visible);\n    await expect(status).toBeHidden();\n    await replayActions(page, phase.actions);\n    await expect(status).toBeVisible({ timeout: 4000 });\n    await expect(status).toHaveText(phase.text);\n    const collected = await checkHud(page, total);\n    expect(collected, 'Earned progress must survive a fall and recovery').toBeGreaterThanOrEqual(previous);\n    if (name === 'changed') {\n      expect((await state(page)).started).toBe(true);\n      await expect(page.locator(journey.entry)).toBeHidden();\n    }\n    if (name === 'failure') {\n      expect(collected).toBeLessThan(total);\n      await expect(page.locator('#return-to-ledge')).toBeVisible();\n      await expect(page.locator(journey.complete.visible)).toBeHidden();\n    }\n    if (name === 'recovery') {\n      expect(collected).toBeGreaterThan(0);\n      expect(collected).toBeLessThan(total);\n      await expect(page.locator(journey.failure.visible)).toBeHidden();\n    }\n    if (name === 'complete') {\n      expect(collected).toBe(total);\n      await expect(page.locator(journey.failure.visible)).toBeHidden();\n    }\n    previous = collected;\n  }\n});\n\ntest.describe('Touch entry and controls', () => {\n  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });\n  test('R3/R5: tapping starts play and exposes usable directional and jump controls', async ({ page }) => {\n    await page.locator(journey.entry).tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    const initial = await state(page);\n    await checkHud(page, initial.goalTotal);\n    for (const selector of ['#move-left', '#move-right', '#leap']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n      const box = await control.boundingBox();\n      expect(box.width).toBeGreaterThanOrEqual(32);\n      expect(box.height).toBeGreaterThanOrEqual(32);\n    }\n    const y = (await state(page)).playerY;\n    await page.locator('#leap').tap();\n    await page.waitForFunction(standing => Math.abs(window.__umbral.playerY - standing) > 10, y, { polling: 'raf', timeout: 2000 });\n    await page.waitForFunction(standing => Math.abs(window.__umbral.playerY - standing) <= 2, y, { polling: 'raf', timeout: 4000 });\n    const frames = await sampleFrame(page);\n    for (const frame of frames) expect(frame.colored).toBe(0);\n  });\n});\n"
}
