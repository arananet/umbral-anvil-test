{
  "journey": {
    "entry": "#title-screen",
    "changed": {
      "actions": [
        {
          "click": "#begin-journey"
        }
      ],
      "text": "Gather 5 ink leaves",
      "visible": "#gather-instruction"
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
            "ms": 3200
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
              "#jump"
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
              "#move-right"
            ],
            "ms": 2400
          }
        },
        {
          "wait_ms": 900
        }
      ],
      "text": "Lost in the mist",
      "visible": "#fall-inscription"
    },
    "recovery": {
      "actions": [
        {
          "click": "#return-to-bank"
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "touch": [
              "#move-right"
            ],
            "ms": 450
          }
        }
      ],
      "text": "Gather 5 ink leaves",
      "visible": "#gather-instruction"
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
              "#jump"
            ],
            "ms": 700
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
            "ms": 1250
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
              "#jump"
            ],
            "ms": 700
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
            "ms": 1250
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
              "#jump"
            ],
            "ms": 700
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
            "ms": 1250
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
              "#jump"
            ],
            "ms": 700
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
            "ms": 1500
          }
        },
        {
          "wait_ms": 700
        }
      ],
      "text": "All 5 ink leaves gathered",
      "visible": "#completion-inscription"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst journey = require('./wo-gh-1.journey.json');\n\nconst diagnostics = new WeakMap();\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const errors = [];\n  const external = [];\n  diagnostics.set(page, { errors, external });\n  const entry = new URL('index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/');\n  page.on('pageerror', error => errors.push(error.message));\n  page.on('console', message => {\n    if (message.type() === 'error') errors.push(message.text());\n  });\n  await page.route('**/*', async route => {\n    const url = new URL(route.request().url());\n    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {\n      external.push(url.href);\n      return route.abort();\n    }\n    return route.continue();\n  });\n  const response = await page.goto(entry.href, { waitUntil: 'load' });\n  expect(response && response.ok(), 'Entry document must be served successfully over HTTP').toBeTruthy();\n  await page.waitForFunction(() => window.__umbral && typeof window.__umbral.start === 'function');\n  await expect(page.locator('canvas:visible').first()).toBeVisible();\n  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));\n});\n\ntest.afterEach(async ({ page }) => {\n  const result = diagnostics.get(page);\n  expect.soft(result.external, 'Runtime resources must stay on the local origin').toEqual([]);\n  expect.soft(result.errors, 'No console errors or uncaught exceptions').toEqual([]);\n  if (!page.isClosed()) {\n    expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);\n  }\n});\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors } = window.__umbral;\n    return { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors };\n  });\n}\n\nasync function begin(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n}\n\nasync function hold(page, keys, ms) {\n  const pressed = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      pressed.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of pressed.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function checkFrame(page) {\n  const frame = await page.evaluate(() => {\n    const canvases = [...document.querySelectorAll('canvas')].filter(canvas => {\n      const box = canvas.getBoundingClientRect();\n      const style = getComputedStyle(canvas);\n      return canvas.width > 0 && canvas.height > 0 && box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;\n    });\n    let samples = 0, colored = 0, darkest = 255, lightest = 0, maxSpread = 0;\n    for (const canvas of canvases) {\n      const copy = document.createElement('canvas');\n      copy.width = canvas.width;\n      copy.height = canvas.height;\n      const ctx = copy.getContext('2d', { willReadFrequently: true });\n      ctx.drawImage(canvas, 0, 0);\n      const data = ctx.getImageData(0, 0, copy.width, copy.height).data;\n      const stride = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 100000)));\n      for (let y = 0; y < copy.height; y += stride) {\n        for (let x = 0; x < copy.width; x += stride) {\n          const i = 4 * (y * copy.width + x);\n          const alpha = data[i + 3];\n          if (alpha < 16) continue;\n          const r = data[i], g = data[i + 1], b = data[i + 2];\n          const spread = (Math.max(r, g, b) - Math.min(r, g, b)) * alpha / 255;\n          samples++;\n          if (spread > 3) colored++;\n          maxSpread = Math.max(maxSpread, spread);\n          const value = 255 - (255 - (r + g + b) / 3) * alpha / 255;\n          darkest = Math.min(darkest, value);\n          lightest = Math.max(lightest, value);\n        }\n      }\n    }\n    return { canvases: canvases.length, samples, colored, darkest, lightest, maxSpread };\n  });\n  expect(frame.canvases).toBeGreaterThan(0);\n  expect(frame.samples, 'A nonempty scene must be rendered').toBeGreaterThan(1000);\n  expect(frame.colored, `Maximum channel spread: ${frame.maxSpread}`).toBe(0);\n  expect(frame.lightest - frame.darkest, 'The frame must contain both ink and paper, not a blank fill').toBeGreaterThan(100);\n}\n\nasync function checkProgress(page, expectedTotal) {\n  const hud = page.locator(journey.progress.visible);\n  await expect(hud).toBeVisible();\n  await expect.poll(async () => {\n    const s = await state(page);\n    const text = (await hud.innerText()).trim();\n    const match = text.match(/(\\d+)\\s*\\/\\s*(\\d+)/);\n    return Boolean(match && Number(match[1]) === s.goalCollected && Number(match[2]) === s.goalTotal && s.goalTotal === expectedTotal && Number.isInteger(s.goalCollected) && s.goalCollected >= 0 && s.goalCollected <= s.goalTotal);\n  }, { message: 'Visible current / total must agree with live objective telemetry' }).toBe(true);\n}\n\nasync function replay(page, phase) {\n  const target = page.locator(phase.visible);\n  await expect(target, 'The phase outcome must be hidden before its triggering inputs').toBeHidden();\n  for (const action of phase.actions) {\n    if ('click' in action) await page.locator(action.click).click();\n    else if ('tap' in action) await page.locator(action.tap).tap();\n    else if ('press' in action) await page.keyboard.press(action.press);\n    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);\n    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);\n    else throw new Error('Unknown journey action');\n  }\n  await expect(target).toBeVisible();\n  await expect(target).toHaveText(phase.text, { useInnerText: true });\n}\n\ntest('S1: clean HTTP load, public telemetry and title state', async ({ page }) => {\n  await page.waitForTimeout(350);\n  const s = await state(page);\n  expect(s.started).toBe(false);\n  expect(s.consoleErrors).toBe(0);\n  expect(Number.isFinite(s.playerX)).toBe(true);\n  expect(Number.isFinite(s.playerY)).toBe(true);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n});\n\ntest('S2: opening and moving canvas frames are monochrome', async ({ page }) => {\n  await checkFrame(page);\n  await begin(page);\n  await hold(page, ['ArrowRight'], 2500);\n  await checkFrame(page);\n});\n\ntest('S3: 2.5 seconds of sustained rightward walking advances more than 40 units', async ({ page }) => {\n  await begin(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n});\n\ntest('Keyboard movement also works to the left', async ({ page }) => {\n  await begin(page);\n  await hold(page, ['ArrowRight'], 1200);\n  const right = await state(page);\n  await hold(page, ['ArrowLeft'], 800);\n  expect((await state(page)).playerX).toBeLessThan(right.playerX);\n});\n\ntest('S4: Space produces a real jump and a stable return to standing height', async ({ page }) => {\n  await begin(page);\n  await page.waitForTimeout(350);\n  const standing = (await state(page)).playerY;\n  await page.keyboard.press('Space', { delay: 65 });\n  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2500 });\n  await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 5000 });\n  await page.waitForTimeout(150);\n  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);\n});\n\ntest('S5: at least three parallax depth layers are reported during play', async ({ page }) => {\n  await begin(page);\n  const s = await state(page);\n  expect(Number.isInteger(s.layers)).toBe(true);\n  expect(s.layers).toBeGreaterThanOrEqual(3);\n  await hold(page, ['ArrowRight'], 1000);\n  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: countable objective begins at zero and has a visible progress HUD', async ({ page }) => {\n  const initial = await state(page);\n  expect(Number.isInteger(initial.goalTotal)).toBe(true);\n  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(initial.goalCollected).toBe(0);\n  await begin(page);\n  const playing = await state(page);\n  expect(playing.goalCollected).toBe(0);\n  expect(playing.goalTotal).toBe(initial.goalTotal);\n  await checkProgress(page, initial.goalTotal);\n});\n\ntest('A keyboard input can begin play without calling the programmatic start method', async ({ page }) => {\n  expect((await state(page)).started).toBe(false);\n  await page.keyboard.press('Enter');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await expect(page.locator(journey.entry)).toBeHidden();\n});\n\ntest('Normal interaction journey: enter, gather, fall, recover and finish', async ({ page }) => {\n  test.setTimeout(60000);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  const initial = await state(page);\n  expect(initial.goalCollected).toBe(0);\n  expect(initial.goalTotal).toBe(5);\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  await replay(page, journey.changed);\n  expect((await state(page)).started).toBe(true);\n  await expect(page.locator(journey.entry)).toBeHidden();\n  await checkProgress(page, initial.goalTotal);\n  await replay(page, journey.failure);\n  await checkProgress(page, initial.goalTotal);\n  const failed = await state(page);\n  expect(failed.goalCollected).toBeLessThan(initial.goalTotal);\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  await replay(page, journey.recovery);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await checkProgress(page, initial.goalTotal);\n  const recovered = await state(page);\n  expect(recovered.started).toBe(true);\n  expect(recovered.goalCollected).toBeGreaterThan(0);\n  expect(recovered.goalCollected).toBeLessThan(initial.goalTotal);\n  await replay(page, journey.complete);\n  await checkProgress(page, initial.goalTotal);\n  const finished = await state(page);\n  expect(finished.goalCollected).toBe(initial.goalTotal);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n});\n\ntest.describe('Narrow touch viewport', () => {\n  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });\n\n  test('Tap begins play and visible touch controls accept real input', async ({ page }) => {\n    await expect(page.locator(journey.entry)).toBeVisible();\n    await page.locator(journey.changed.actions[0].click).tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);\n    for (const selector of ['#move-left', '#move-right', '#jump']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n    }\n    await checkProgress(page, (await state(page)).goalTotal);\n    await page.waitForTimeout(300);\n    const standing = (await state(page)).playerY;\n    await page.locator('#jump').tap();\n    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) > 10, standing, { polling: 'raf', timeout: 2500 });\n    await page.waitForFunction(y => Math.abs(window.__umbral.playerY - y) <= 2, standing, { polling: 'raf', timeout: 5000 });\n    await checkFrame(page);\n  });\n});\n"
}
