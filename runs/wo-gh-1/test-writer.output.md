{
  "journey": {
    "entry": "#umbral-title",
    "changed": {
      "actions": [
        {
          "click": "#start-journey"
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
      "visible": "#forest-objective",
      "text": "Gather five paper cranes"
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
          "wait_ms": 600
        }
      ],
      "visible": "#ravine-failure",
      "text": "You fell into the mist"
    },
    "recovery": {
      "actions": [
        {
          "click": "#retry-crossing"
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
            "ms": 850
          }
        },
        {
          "wait_ms": 350
        }
      ],
      "visible": "#crossing-recovered",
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
              "#move-right"
            ],
            "ms": 1200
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
            "ms": 1500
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
            "ms": 1500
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
            "ms": 2500
          }
        },
        {
          "wait_ms": 600
        }
      ],
      "visible": "#cranes-complete",
      "text": "All five cranes gathered"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst fs = require('node:fs');\nconst path = require('node:path');\nconst journey = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));\n\nconst observations = new WeakMap();\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const errors = [];\n  const external = [];\n  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');\n  observations.set(page, { errors, external });\n  page.on('pageerror', error => errors.push(error.message));\n  page.on('console', message => {\n    if (message.type() === 'error') errors.push(message.text());\n  });\n  await page.route('**/*', async route => {\n    const url = new URL(route.request().url());\n    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {\n      external.push(url.href);\n      await route.abort();\n    } else {\n      await route.continue();\n    }\n  });\n  const response = await page.goto(entry.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await expect.poll(() => page.evaluate(() => typeof window.__umbral), { timeout: 10000 }).toBe('object');\n  await page.waitForFunction(() => window.__umbral !== null && typeof window.__umbral.start === 'function');\n  await page.waitForFunction(() => Array.from(document.querySelectorAll('canvas')).some(c => c.width > 0 && c.height > 0 && c.getBoundingClientRect().width > 0 && c.getBoundingClientRect().height > 0));\n  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));\n});\n\ntest.afterEach(async ({ page }) => {\n  const observed = observations.get(page);\n  expect.soft(observed.external, 'Runtime resources must be local').toEqual([]);\n  expect.soft(observed.errors, 'No console errors or uncaught exceptions').toEqual([]);\n  if (!page.isClosed()) {\n    expect.soft(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);\n  }\n});\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return { started: u.started, playerX: u.playerX, playerY: u.playerY, layers: u.layers, goalTotal: u.goalTotal, goalCollected: u.goalCollected, consoleErrors: u.consoleErrors };\n  });\n}\n\nasync function start(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await page.waitForTimeout(200);\n}\n\nasync function hold(page, keys, ms) {\n  const down = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      down.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of down.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function sampleFrame(page) {\n  return page.evaluate(() => {\n    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const s = getComputedStyle(c);\n      return r.width > 0 && r.height > 0 && c.width > 0 && c.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;\n    });\n    let samples = 0, colored = 0, dark = 0, pale = 0, intermediate = 0, maxSpread = 0;\n    for (const canvas of canvases) {\n      const copy = document.createElement('canvas');\n      copy.width = canvas.width;\n      copy.height = canvas.height;\n      const ctx = copy.getContext('2d', { willReadFrequently: true });\n      ctx.drawImage(canvas, 0, 0);\n      const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;\n      const step = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 150000)));\n      for (let y = 0; y < copy.height; y += step) {\n        for (let x = 0; x < copy.width; x += step) {\n          const i = 4 * (y * copy.width + x);\n          if (pixels[i + 3] < 32) continue;\n          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];\n          const spread = Math.max(r, g, b) - Math.min(r, g, b);\n          maxSpread = Math.max(maxSpread, spread);\n          if (spread > 3) colored++;\n          const luminance = (r + g + b) / 3;\n          if (luminance < 85) dark++;\n          if (luminance > 200) pale++;\n          if (luminance >= 85 && luminance <= 200) intermediate++;\n          samples++;\n        }\n      }\n    }\n    return { canvases: canvases.length, samples, colored, dark, pale, intermediate, maxSpread };\n  });\n}\n\nasync function expectInk(page) {\n  const frame = await sampleFrame(page);\n  expect(frame.canvases).toBeGreaterThan(0);\n  expect(frame.samples, 'The canvas must contain rendered pixels').toBeGreaterThan(1000);\n  expect(frame.colored, `Maximum RGB channel spread: ${frame.maxSpread}`).toBe(0);\n  expect(frame.dark, 'Visible dark ink').toBeGreaterThan(0);\n  expect(frame.pale, 'Visible pale paper or mist').toBeGreaterThan(0);\n  expect(frame.intermediate, 'Visible grey wash').toBeGreaterThan(0);\n}\n\nasync function expectProgress(page) {\n  const hud = page.locator(journey.progress.visible);\n  await expect(hud).toBeVisible();\n  await expect.poll(async () => {\n    const s = await state(page);\n    const text = (await hud.innerText()).replace(/\\s+/g, ' ').trim();\n    const match = text.match(/(\\d+)\\s*\\/\\s*(\\d+)/);\n    return Boolean(match && Number(match[1]) === s.goalCollected && Number(match[2]) === s.goalTotal);\n  }, { message: 'Visible current / total must agree with live telemetry' }).toBe(true);\n  const s = await state(page);\n  expect(Number.isInteger(s.goalCollected)).toBe(true);\n  expect(s.goalCollected).toBeGreaterThanOrEqual(0);\n  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);\n  return s;\n}\n\nasync function replayPhase(page, phase) {\n  const target = page.locator(phase.visible);\n  await expect(target).toBeHidden();\n  for (const action of phase.actions) {\n    if ('click' in action) await page.locator(action.click).click();\n    else if ('tap' in action) await page.locator(action.tap).tap();\n    else if ('press' in action) await page.keyboard.press(action.press);\n    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);\n    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);\n    else throw new Error('Unknown journey action');\n  }\n  await expect(target).toBeVisible();\n  await expect(target).toHaveText(phase.text);\n  return expectProgress(page);\n}\n\ntest('S1: clean static HTTP entry and complete public telemetry', async ({ page }) => {\n  await page.waitForTimeout(350);\n  const s = await state(page);\n  expect(s.started).toBe(false);\n  expect(s.consoleErrors).toBe(0);\n  for (const key of ['playerX', 'playerY', 'layers', 'goalTotal', 'goalCollected']) {\n    expect(Number.isFinite(s[key]), `${key} must be a finite number`).toBe(true);\n  }\n  await expect(page.locator(journey.entry)).toBeVisible();\n  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');\n});\n\ntest('S2: opening and moving canvas frames contain only monochrome ink', async ({ page }) => {\n  await expectInk(page);\n  await start(page);\n  await hold(page, ['ArrowRight'], 1600);\n  await expectInk(page);\n});\n\ntest('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {\n  await start(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n});\n\ntest('The traveler can reverse direction using ArrowLeft', async ({ page }) => {\n  await start(page);\n  await hold(page, ['ArrowRight'], 1200);\n  const right = await state(page);\n  await hold(page, ['ArrowLeft'], 850);\n  const left = await state(page);\n  expect(left.playerX).toBeLessThan(right.playerX);\n});\n\ntest('S4: Space produces a real jump and a return to standing height', async ({ page }) => {\n  await start(page);\n  await page.waitForTimeout(350);\n  const ground = (await state(page)).playerY;\n  await page.keyboard.press('Space');\n  await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 2000, intervals: [16, 16, 25, 35] }).toBeGreaterThan(10);\n  await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 5000, intervals: [25, 40, 60] }).toBeLessThanOrEqual(2);\n  await page.waitForTimeout(180);\n  expect(Math.abs((await state(page)).playerY - ground)).toBeLessThanOrEqual(2);\n});\n\ntest('S5: at least three parallax depth layers remain available during play', async ({ page }) => {\n  const opening = await state(page);\n  expect(Number.isInteger(opening.layers)).toBe(true);\n  expect(opening.layers).toBeGreaterThanOrEqual(3);\n  await start(page);\n  await hold(page, ['ArrowRight'], 1000);\n  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: a countable objective starts at zero and is communicated visibly', async ({ page }) => {\n  const opening = await expectProgress(page);\n  expect(Number.isInteger(opening.goalTotal)).toBe(true);\n  expect(opening.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(opening.goalCollected).toBe(0);\n  await start(page);\n  const playing = await expectProgress(page);\n  expect(playing.goalTotal).toBe(opening.goalTotal);\n  expect(playing.goalCollected).toBe(0);\n  await expect(page.locator(journey.changed.visible)).toBeVisible();\n  await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);\n});\n\ntest('A keyboard start works without the programmatic start method', async ({ page }) => {\n  expect((await state(page)).started).toBe(false);\n  await page.keyboard.press('Enter');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await expectProgress(page);\n});\n\ntest('Normal entry, crane collection, genuine fall, recovery and completion', async ({ page }) => {\n  test.setTimeout(60000);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  const initial = await expectProgress(page);\n  expect(initial.started).toBe(false);\n  expect(initial.goalCollected).toBe(0);\n  expect(initial.goalTotal).toBe(5);\n  for (const phase of ['changed', 'failure', 'recovery', 'complete']) {\n    await expect(page.locator(journey[phase].visible)).toBeHidden();\n  }\n  const changed = await replayPhase(page, journey.changed);\n  expect(changed.started).toBe(true);\n  expect(changed.playerX).toBeGreaterThan(initial.playerX);\n  expect(changed.goalCollected).toBeLessThan(changed.goalTotal);\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const failed = await replayPhase(page, journey.failure);\n  expect(failed.goalCollected).toBeLessThan(failed.goalTotal);\n  await expect(page.locator('#retry-crossing')).toBeVisible();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const recovered = await replayPhase(page, journey.recovery);\n  expect(recovered.started).toBe(true);\n  expect(recovered.goalCollected).toBeGreaterThan(0);\n  expect(recovered.goalCollected).toBeLessThan(recovered.goalTotal);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const completed = await replayPhase(page, journey.complete);\n  expect(completed.goalTotal).toBe(initial.goalTotal);\n  expect(completed.goalCollected).toBe(completed.goalTotal);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await expectInk(page);\n});\n\ntest.describe('Narrow touch viewport', () => {\n  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });\n\n  test('Tap starts play and visible touch controls move and jump', async ({ page }) => {\n    await expect(page.locator(journey.entry)).toBeVisible();\n    await page.locator('#start-journey').tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    await expectProgress(page);\n    for (const selector of ['#move-left', '#move-right', '#jump']) {\n      await expect(page.locator(selector)).toBeVisible();\n      await expect(page.locator(selector)).toBeInViewport();\n    }\n    const before = await state(page);\n    await page.locator('#move-right').tap();\n    await expect.poll(async () => (await state(page)).playerX, { timeout: 2000, intervals: [16, 30, 60] }).toBeGreaterThan(before.playerX);\n    const ground = (await state(page)).playerY;\n    await page.locator('#jump').tap();\n    await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 2000, intervals: [16, 20, 30] }).toBeGreaterThan(10);\n    await expect.poll(async () => Math.abs((await state(page)).playerY - ground), { timeout: 5000 }).toBeLessThanOrEqual(2);\n    await expectInk(page);\n  });\n});\n"
}
