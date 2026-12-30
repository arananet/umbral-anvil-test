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
            "ms": 650,
            "touch": [
              "#move-right"
            ]
          }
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
            "ms": 3000,
            "touch": [
              "#move-right"
            ]
          }
        },
        {
          "wait_ms": 600
        }
      ],
      "text": "Lost in the mist",
      "visible": "#mist-fall"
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
            "ms": 850,
            "touch": [
              "#move-right",
              "#jump"
            ]
          }
        },
        {
          "wait_ms": 400
        }
      ],
      "text": "First ink leaf gathered",
      "visible": "#first-leaf"
    },
    "complete": {
      "actions": [
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 700,
            "touch": [
              "#move-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 850,
            "touch": [
              "#move-right",
              "#jump"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 700,
            "touch": [
              "#move-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 850,
            "touch": [
              "#move-right",
              "#jump"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 700,
            "touch": [
              "#move-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 850,
            "touch": [
              "#move-right",
              "#jump"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 700,
            "touch": [
              "#move-right"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 850,
            "touch": [
              "#move-right",
              "#jump"
            ]
          }
        },
        {
          "wait_ms": 600
        }
      ],
      "text": "All 5 ink leaves gathered",
      "visible": "#grove-complete"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst journey = require('./wo-gh-1.journey.json');\n\nconst observed = new WeakMap();\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return {\n      started: u.started,\n      playerX: u.playerX,\n      playerY: u.playerY,\n      layers: u.layers,\n      goalTotal: u.goalTotal,\n      goalCollected: u.goalCollected,\n      consoleErrors: u.consoleErrors\n    };\n  });\n}\n\nasync function frames(page, count = 3) {\n  await page.evaluate(n => new Promise(resolve => {\n    function tick() {\n      if (--n <= 0) resolve();\n      else requestAnimationFrame(tick);\n    }\n    requestAnimationFrame(tick);\n  }), count);\n}\n\nasync function start(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await frames(page);\n}\n\nasync function hold(page, keys, ms) {\n  const down = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      down.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of down.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function hud(page) {\n  const u = await state(page);\n  const counter = page.locator(journey.progress.visible);\n  await expect(counter).toBeVisible();\n  await expect(counter).toHaveText(new RegExp('^\\\\s*' + u.goalCollected + '\\\\s*/\\\\s*' + u.goalTotal + '\\\\s*$'));\n  expect(Number.isInteger(u.goalCollected)).toBe(true);\n  expect(u.goalCollected).toBeGreaterThanOrEqual(0);\n  expect(u.goalCollected).toBeLessThanOrEqual(u.goalTotal);\n  return u;\n}\n\nasync function runActions(page, actions, onStep) {\n  for (const action of actions) {\n    if ('click' in action) await page.locator(action.click).click();\n    else if ('tap' in action) await page.locator(action.tap).tap();\n    else if ('press' in action) await page.keyboard.press(action.press);\n    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);\n    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);\n    else throw new Error('Unknown journey action');\n    await frames(page, 2);\n    if (onStep) await onStep();\n  }\n}\n\nasync function inspectCanvas(page) {\n  return page.evaluate(() => {\n    const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const s = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;\n    });\n    if (!canvases.length) throw new Error('No visible rendered canvas');\n    canvases.sort((a, b) => {\n      const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();\n      return y.width * y.height - x.width * x.height;\n    });\n    const result = { samples: 0, colored: 0, maxChroma: 0, dark: 0, light: 0, tones: 0, left: 0, right: 0 };\n    const tones = new Set();\n    for (const [index, src] of canvases.entries()) {\n      const out = document.createElement('canvas');\n      out.width = Math.min(640, src.width);\n      out.height = Math.min(400, src.height);\n      const ctx = out.getContext('2d', { willReadFrequently: true });\n      ctx.fillStyle = '#fff';\n      ctx.fillRect(0, 0, out.width, out.height);\n      ctx.drawImage(src, 0, 0, out.width, out.height);\n      const pixels = ctx.getImageData(0, 0, out.width, out.height).data;\n      let leftN = 0, rightN = 0;\n      for (let i = 0; i < pixels.length; i += 4) {\n        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];\n        const chroma = Math.max(r, g, b) - Math.min(r, g, b);\n        result.samples++;\n        result.maxChroma = Math.max(result.maxChroma, chroma);\n        if (chroma > 3) result.colored++;\n        if (index !== 0) continue;\n        const value = Math.round((r + g + b) / 3);\n        tones.add(value);\n        if (value < 105) result.dark++;\n        if (value > 220) result.light++;\n        const x = (i / 4) % out.width;\n        if (x < out.width * 0.4) { result.left += value; leftN++; }\n        if (x >= out.width * 0.6) { result.right += value; rightN++; }\n      }\n      if (index === 0) {\n        result.left /= leftN;\n        result.right /= rightN;\n      }\n    }\n    result.tones = tones.size;\n    return result;\n  });\n}\n\nfunction monochrome(pixels) {\n  expect(pixels.samples).toBeGreaterThan(1000);\n  expect(pixels.colored, 'Canvas contains non-neutral pixels; maximum RGB channel spread: ' + pixels.maxChroma).toBe(0);\n}\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const problems = [];\n  observed.set(page, problems);\n  const root = baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/';\n  const entry = new URL('/index.html', root);\n  page.on('pageerror', error => problems.push('Uncaught: ' + error.message));\n  page.on('console', message => {\n    if (message.type() === 'error') problems.push('Console: ' + message.text());\n  });\n  await page.route('**/*', async route => {\n    const url = new URL(route.request().url());\n    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {\n      problems.push('External resource: ' + url.href);\n      await route.abort();\n    } else await route.continue();\n  });\n  const response = await page.goto(entry.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await page.waitForFunction(() => window.__umbral != null && typeof window.__umbral.start === 'function');\n  await frames(page, 5);\n});\n\ntest.afterEach(async ({ page }) => {\n  if (!page.isClosed()) {\n    expect(await page.evaluate(() => window.__umbral?.consoleErrors)).toBe(0);\n  }\n  expect(observed.get(page)).toEqual([]);\n});\n\ntest('S1: clean HTTP load, rendered canvas and live public telemetry', async ({ page }) => {\n  await page.waitForTimeout(350);\n  const u = await state(page);\n  expect(u.consoleErrors).toBe(0);\n  expect(u.started).toBe(false);\n  expect(Number.isFinite(u.playerX)).toBe(true);\n  expect(Number.isFinite(u.playerY)).toBe(true);\n  await expect(page.locator('canvas:visible').first()).toBeVisible();\n  await expect(page.locator(journey.entry)).toBeVisible();\n});\n\ntest('S2: neutral ink pixels, tonal range and right-weighted opening', async ({ page }) => {\n  const opening = await inspectCanvas(page);\n  monochrome(opening);\n  expect(opening.dark).toBeGreaterThan(50);\n  expect(opening.light).toBeGreaterThan(100);\n  expect(opening.tones).toBeGreaterThan(12);\n  expect(opening.left).toBeGreaterThan(opening.right);\n  await start(page);\n  await hold(page, ['ArrowRight'], 900);\n  await frames(page);\n  monochrome(await inspectCanvas(page));\n});\n\ntest('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {\n  await start(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n});\n\ntest('S4: Space produces a real standing jump and returns to the same ground', async ({ page }) => {\n  await start(page);\n  await page.waitForTimeout(300);\n  const standing = (await state(page)).playerY;\n  await page.keyboard.press('Space');\n  const jump = await page.evaluate(async y0 => {\n    const deadline = performance.now() + 4500;\n    let maxDeparture = 0, airborne = false, settled = 0;\n    const positions = new Set();\n    while (performance.now() < deadline) {\n      await new Promise(resolve => requestAnimationFrame(resolve));\n      const y = window.__umbral.playerY;\n      if (!Number.isFinite(y)) throw new Error('Invalid playerY');\n      positions.add(Math.round(y * 10));\n      const departure = Math.abs(y - y0);\n      maxDeparture = Math.max(maxDeparture, departure);\n      if (departure > 10) airborne = true;\n      if (airborne && departure <= 1) settled++;\n      else settled = 0;\n      if (settled >= 3) break;\n    }\n    return { maxDeparture, settled, positions: positions.size };\n  }, standing);\n  expect(jump.maxDeparture).toBeGreaterThan(10);\n  expect(jump.positions).toBeGreaterThan(2);\n  expect(jump.settled).toBeGreaterThanOrEqual(3);\n});\n\ntest('S5: at least three parallax depth layers are reported during play', async ({ page }) => {\n  await start(page);\n  const u = await state(page);\n  expect(Number.isInteger(u.layers)).toBe(true);\n  expect(u.layers).toBeGreaterThanOrEqual(3);\n  await hold(page, ['ArrowRight'], 600);\n  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: countable objective begins at zero and is communicated on screen', async ({ page }) => {\n  const entry = await hud(page);\n  expect(Number.isInteger(entry.goalTotal)).toBe(true);\n  expect(entry.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(entry.goalCollected).toBe(0);\n  await page.locator(journey.entry).click();\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  const playing = await hud(page);\n  expect(playing.goalTotal).toBe(entry.goalTotal);\n  expect(playing.goalCollected).toBe(0);\n  await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);\n});\n\ntest('Keyboard start and reversible horizontal travel', async ({ page }) => {\n  await page.keyboard.press('Enter');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  const origin = (await state(page)).playerX;\n  await hold(page, ['ArrowRight'], 650);\n  const right = (await state(page)).playerX;\n  expect(right).toBeGreaterThan(origin);\n  await hold(page, ['ArrowLeft'], 400);\n  expect((await state(page)).playerX).toBeLessThan(right);\n});\n\ntest('Visible journey: enter, fall into mist, recover a leaf and finish the grove', async ({ page }) => {\n  test.setTimeout(60000);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  const initial = await hud(page);\n  expect(initial.goalCollected).toBe(0);\n  expect(initial.goalTotal).toBe(5);\n  const phases = ['changed', 'failure', 'recovery', 'complete'];\n  for (const name of phases) await expect(page.locator(journey[name].visible)).toBeHidden();\n  let previous = 0;\n  for (const [index, name] of phases.entries()) {\n    const phase = journey[name];\n    await test.step(name, async () => {\n      await expect(page.locator(phase.visible)).toBeHidden();\n      await runActions(page, phase.actions, async () => {\n        const u = await hud(page);\n        expect(u.goalTotal).toBe(initial.goalTotal);\n        expect(u.goalCollected).toBeGreaterThanOrEqual(previous);\n        previous = u.goalCollected;\n      });\n      const status = page.locator(phase.visible);\n      await expect(status).toBeVisible();\n      await expect(status).toHaveText(phase.text);\n      for (const future of phases.slice(index + 1)) {\n        await expect(page.locator(journey[future].visible)).toBeHidden();\n      }\n      const u = await hud(page);\n      if (name === 'changed') {\n        expect(u.started).toBe(true);\n        expect(u.playerX).toBeGreaterThan(initial.playerX);\n      }\n      if (name === 'failure') {\n        expect(u.goalCollected).toBeLessThan(u.goalTotal);\n        await expect(page.locator('#return-to-ledge')).toBeVisible();\n      }\n      if (name === 'recovery') {\n        await expect(page.locator(journey.failure.visible)).toBeHidden();\n        expect(u.goalCollected).toBeGreaterThan(0);\n        expect(u.goalCollected).toBeLessThan(u.goalTotal);\n      }\n      if (name === 'complete') {\n        expect(u.goalCollected).toBe(u.goalTotal);\n        await expect(page.locator(journey.failure.visible)).toBeHidden();\n        await page.waitForTimeout(400);\n        expect((await hud(page)).goalCollected).toBe(initial.goalTotal);\n        await expect(status).toBeVisible();\n        monochrome(await inspectCanvas(page));\n      }\n    });\n  }\n});\n\ntest.describe('Narrow touch viewport', () => {\n  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });\n  test('Tap starts play and exposes usable movement and jump controls', async ({ page }) => {\n    const entry = await hud(page);\n    expect(entry.goalCollected).toBe(0);\n    await page.locator(journey.entry).tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);\n    for (const selector of ['#move-left', '#move-right', '#jump']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n      const box = await control.boundingBox();\n      expect(box.width).toBeGreaterThanOrEqual(32);\n      expect(box.height).toBeGreaterThanOrEqual(32);\n    }\n    await page.waitForTimeout(250);\n    const y = (await state(page)).playerY;\n    await page.locator('#jump').tap();\n    await expect.poll(async () => Math.abs((await state(page)).playerY - y), { timeout: 2000, intervals: [16, 25, 40] }).toBeGreaterThan(10);\n    await expect.poll(async () => Math.abs((await state(page)).playerY - y), { timeout: 4500, intervals: [40, 80] }).toBeLessThanOrEqual(1);\n    await hud(page);\n    monochrome(await inspectCanvas(page));\n  });\n});\n"
}
