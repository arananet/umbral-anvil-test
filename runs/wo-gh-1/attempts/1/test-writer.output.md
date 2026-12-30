{
  "journey": {
    "entry": "#umbral-title",
    "changed": {
      "actions": [
        {
          "click": "#begin-journey"
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1800,
            "touch": [
              "#walk-right"
            ]
          }
        }
      ],
      "text": "Gather five paper cranes",
      "visible": "#gather-instruction"
    },
    "failure": {
      "actions": [
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 2200,
            "touch": [
              "#walk-right"
            ]
          }
        },
        {
          "wait_ms": 800
        }
      ],
      "text": "Lost in the mist",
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
              "ArrowRight"
            ],
            "ms": 1050,
            "touch": [
              "#walk-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 900,
            "touch": [
              "#walk-right",
              "#leap"
            ]
          }
        },
        {
          "wait_ms": 400
        }
      ],
      "text": "Back on the path",
      "visible": "#path-recovered"
    },
    "complete": {
      "actions": [
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1050,
            "touch": [
              "#walk-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 900,
            "touch": [
              "#walk-right",
              "#leap"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1050,
            "touch": [
              "#walk-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 900,
            "touch": [
              "#walk-right",
              "#leap"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1050,
            "touch": [
              "#walk-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 900,
            "touch": [
              "#walk-right",
              "#leap"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1400,
            "touch": [
              "#walk-right"
            ]
          }
        },
        {
          "wait_ms": 600
        }
      ],
      "text": "Five cranes gathered",
      "visible": "#cranes-gathered"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst journey = require('./wo-gh-1.journey.json');\n\nconst errors = new WeakMap();\nconst external = new WeakMap();\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return {\n      started: u.started,\n      playerX: u.playerX,\n      playerY: u.playerY,\n      layers: u.layers,\n      goalTotal: u.goalTotal,\n      goalCollected: u.goalCollected,\n      consoleErrors: u.consoleErrors\n    };\n  });\n}\n\nasync function settle(page) {\n  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));\n}\n\nasync function start(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await settle(page);\n}\n\nasync function hold(page, keys, ms) {\n  const pressed = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      pressed.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of pressed.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function checkHud(page) {\n  const s = await state(page);\n  expect(Number.isInteger(s.goalTotal)).toBe(true);\n  expect(Number.isInteger(s.goalCollected)).toBe(true);\n  expect(s.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(s.goalCollected).toBeGreaterThanOrEqual(0);\n  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);\n  const hud = page.locator(journey.progress.visible);\n  await expect(hud).toBeVisible();\n  await expect(hud).toHaveText(new RegExp('^\\\\s*' + s.goalCollected + '\\\\s*/\\\\s*' + s.goalTotal + '\\\\s*$'));\n  return s;\n}\n\nasync function inspectFrame(page) {\n  return page.evaluate(() => {\n    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const css = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && css.visibility !== 'hidden' && css.display !== 'none' && Number(css.opacity) > 0;\n    });\n    const result = { canvases: canvases.length, samples: 0, colored: 0, darkest: 255, lightest: 0, maxSpread: 0 };\n    for (const canvas of canvases) {\n      const copy = document.createElement('canvas');\n      copy.width = canvas.width;\n      copy.height = canvas.height;\n      const ctx = copy.getContext('2d', { willReadFrequently: true });\n      ctx.drawImage(canvas, 0, 0);\n      const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;\n      const stride = Math.max(1, Math.floor(Math.sqrt(copy.width * copy.height / 180000)));\n      for (let y = 0; y < copy.height; y += stride) {\n        for (let x = (y / stride) % stride; x < copy.width; x += stride) {\n          const i = 4 * (y * copy.width + x);\n          const alpha = pixels[i + 3];\n          if (alpha < 16) continue;\n          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];\n          const spread = (Math.max(r, g, b) - Math.min(r, g, b)) * alpha / 255;\n          result.samples++;\n          result.maxSpread = Math.max(result.maxSpread, spread);\n          if (spread > 4) result.colored++;\n          const value = (r + g + b) / 3;\n          result.darkest = Math.min(result.darkest, value);\n          result.lightest = Math.max(result.lightest, value);\n        }\n      }\n    }\n    return result;\n  });\n}\n\nasync function checkFrame(page) {\n  const frame = await inspectFrame(page);\n  expect(frame.canvases).toBeGreaterThan(0);\n  expect(frame.samples, 'The canvas must contain a rendered scene, not an empty buffer').toBeGreaterThan(1000);\n  expect(frame.colored, 'Sampled canvas channel spread exceeded ink tolerance; maximum was ' + frame.maxSpread).toBe(0);\n  expect(frame.lightest - frame.darkest, 'The scene should contain contrasting ink and paper').toBeGreaterThan(80);\n}\n\nasync function perform(page, actions) {\n  for (const action of actions) {\n    if ('click' in action) await page.locator(action.click).click();\n    else if ('tap' in action) await page.locator(action.tap).tap();\n    else if ('press' in action) await page.keyboard.press(action.press);\n    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);\n    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);\n    else throw new Error('Unknown journey action');\n  }\n}\n\nasync function phase(page, name) {\n  const p = journey[name];\n  const target = page.locator(p.visible);\n  await expect(target).toBeHidden();\n  await perform(page, p.actions);\n  await expect(target).toBeVisible();\n  await expect(target).toHaveText(p.text);\n  return checkHud(page);\n}\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const seen = [];\n  const outside = [];\n  errors.set(page, seen);\n  external.set(page, outside);\n  page.on('pageerror', error => seen.push(error.message));\n  page.on('console', message => {\n    if (message.type() === 'error') seen.push(message.text());\n  });\n  const url = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');\n  await page.route('**/*', async route => {\n    const requestUrl = new URL(route.request().url());\n    if (['http:', 'https:'].includes(requestUrl.protocol) && requestUrl.origin !== url.origin) {\n      outside.push(requestUrl.href);\n      await route.abort();\n    } else {\n      await route.continue();\n    }\n  });\n  const response = await page.goto(url.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await page.waitForFunction(() => !!window.__umbral, null, { timeout: 8000 });\n  await settle(page);\n});\n\ntest.afterEach(async ({ page }) => {\n  expect(external.get(page) || [], 'The game must not request remote resources').toEqual([]);\n  expect(errors.get(page) || [], 'Unexpected browser or console errors').toEqual([]);\n  if (!page.isClosed()) {\n    const count = await page.evaluate(() => window.__umbral?.consoleErrors);\n    expect(count).toBe(0);\n  }\n});\n\ntest('S1: clean HTTP load exposes a settled title and live telemetry', async ({ page }) => {\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await expect(page.locator(journey.entry)).toHaveText(/umbral/i);\n  await expect(page.locator('canvas').first()).toBeVisible();\n  const initial = await state(page);\n  expect(initial.started).toBe(false);\n  expect(initial.consoleErrors).toBe(0);\n  expect(Number.isFinite(initial.playerX)).toBe(true);\n  expect(Number.isFinite(initial.playerY)).toBe(true);\n  expect(await page.evaluate(() => typeof window.__umbral.start)).toBe('function');\n  await page.waitForTimeout(350);\n  expect((await state(page)).consoleErrors).toBe(0);\n});\n\ntest('S2: opening and moving gameplay canvas pixels are monochrome', async ({ page }) => {\n  await checkFrame(page);\n  await start(page);\n  await hold(page, ['ArrowRight'], 1600);\n  await settle(page);\n  await checkFrame(page);\n});\n\ntest('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {\n  await start(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n});\n\ntest('The figure can walk back to the left using keyboard controls', async ({ page }) => {\n  await start(page);\n  await hold(page, ['ArrowRight'], 1100);\n  const right = await state(page);\n  await hold(page, ['ArrowLeft'], 650);\n  const left = await state(page);\n  expect(left.playerX).toBeLessThan(right.playerX);\n});\n\ntest('S4: Space produces a real standing jump and a return to ground', async ({ page }) => {\n  await start(page);\n  await page.waitForTimeout(250);\n  const standing = (await state(page)).playerY;\n  expect(Number.isFinite(standing)).toBe(true);\n  await page.keyboard.press('Space');\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n    timeout: 1800, intervals: [16, 20, 30, 40]\n  }).toBeGreaterThan(10);\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n    timeout: 3500, intervals: [30, 50, 75]\n  }).toBeLessThanOrEqual(2);\n  await page.waitForTimeout(150);\n  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(2);\n});\n\ntest('S5: at least three parallax depth layers are reported during play', async ({ page }) => {\n  await start(page);\n  const initial = await state(page);\n  expect(Number.isInteger(initial.layers)).toBe(true);\n  expect(initial.layers).toBeGreaterThanOrEqual(3);\n  await hold(page, ['ArrowRight'], 900);\n  const moved = await state(page);\n  expect(moved.playerX).toBeGreaterThan(initial.playerX);\n  expect(moved.layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: a countable crane objective starts at zero with a visible HUD', async ({ page }) => {\n  const entry = await checkHud(page);\n  expect(entry.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(entry.goalCollected).toBe(0);\n  await start(page);\n  const playing = await checkHud(page);\n  expect(playing.goalTotal).toBe(entry.goalTotal);\n  expect(playing.goalCollected).toBe(0);\n});\n\ntest('A normal keyboard gesture starts play without the programmatic start method', async ({ page }) => {\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await page.keyboard.press('Space');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await expect(page.locator(journey.entry)).toBeHidden();\n  await checkHud(page);\n});\n\ntest('A player gathers cranes, falls, recovers and finishes through visible controls', async ({ page }) => {\n  test.setTimeout(45000);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  const entry = await checkHud(page);\n  expect(entry.goalCollected).toBe(0);\n  expect(entry.goalTotal).toBe(5);\n  for (const name of ['changed', 'failure', 'recovery', 'complete']) {\n    await expect(page.locator(journey[name].visible)).toBeHidden();\n  }\n  const changed = await phase(page, 'changed');\n  expect(changed.started).toBe(true);\n  expect(changed.playerX).toBeGreaterThan(entry.playerX);\n  expect(changed.goalCollected).toBeLessThan(changed.goalTotal);\n  await expect(page.locator(journey.entry)).toBeHidden();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const failed = await phase(page, 'failure');\n  expect(failed.goalTotal).toBe(entry.goalTotal);\n  expect(failed.goalCollected).toBeLessThan(failed.goalTotal);\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const recovered = await phase(page, 'recovery');\n  expect(recovered.started).toBe(true);\n  expect(recovered.goalTotal).toBe(entry.goalTotal);\n  expect(recovered.goalCollected).toBeGreaterThan(0);\n  expect(recovered.goalCollected).toBeLessThan(recovered.goalTotal);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  await checkFrame(page);\n  const completed = await phase(page, 'complete');\n  expect(completed.goalTotal).toBe(entry.goalTotal);\n  expect(completed.goalCollected).toBe(completed.goalTotal);\n  expect(completed.goalCollected).toBeGreaterThan(recovered.goalCollected);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await checkFrame(page);\n});\n\ntest.describe('Touch entry and controls', () => {\n  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });\n\n  test('A tap starts the game and the touch HUD and movement controls are available', async ({ page }) => {\n    await expect(page.locator(journey.entry)).toBeVisible();\n    await page.locator('#begin-journey').tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    await expect(page.locator(journey.entry)).toBeHidden();\n    await checkHud(page);\n    for (const selector of ['#walk-left', '#walk-right', '#leap']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n    }\n    await page.waitForTimeout(200);\n    const standing = (await state(page)).playerY;\n    await page.locator('#leap').tap();\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n      timeout: 1800, intervals: [16, 20, 30, 40]\n    }).toBeGreaterThan(10);\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n      timeout: 3500, intervals: [30, 50, 75]\n    }).toBeLessThanOrEqual(2);\n    await checkFrame(page);\n  });\n});\n"
}
