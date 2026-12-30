{
  "journey": {
    "entry": "#umbral-start",
    "changed": {
      "actions": [
        {
          "click": "#umbral-start"
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 2500,
            "touch": [
              "#move-right"
            ]
          }
        }
      ],
      "text": "Gather five leaves",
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
              "#move-right"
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
          "click": "#return-to-crossing"
        },
        {
          "wait_ms": 350
        }
      ],
      "text": "Back on the crossing",
      "visible": "#crossing-restored"
    },
    "complete": {
      "actions": [
        {
          "hold": {
            "keys": [
              "ArrowRight",
              "Space"
            ],
            "ms": 850,
            "touch": [
              "#move-right",
              "#leap"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1000,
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
              "#leap"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1000,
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
              "#leap"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1000,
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
              "#leap"
            ]
          }
        },
        {
          "hold": {
            "keys": [
              "ArrowRight"
            ],
            "ms": 1500,
            "touch": [
              "#move-right"
            ]
          }
        },
        {
          "wait_ms": 500
        }
      ],
      "text": "All five leaves gathered",
      "visible": "#leaves-gathered"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "const { test, expect } = require('@playwright/test');\nconst fs = require('node:fs');\nconst path = require('node:path');\n\nconst journey = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));\nconst errors = new WeakMap();\nconst external = new WeakMap();\n\ntest.setTimeout(60000);\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return {\n      started: u.started,\n      playerX: u.playerX,\n      playerY: u.playerY,\n      layers: u.layers,\n      goalTotal: u.goalTotal,\n      goalCollected: u.goalCollected,\n      consoleErrors: u.consoleErrors\n    };\n  });\n}\n\nasync function settle(page) {\n  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));\n}\n\nasync function start(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await settle(page);\n}\n\nasync function hold(page, keys, ms) {\n  const down = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      down.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of down.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function hud(page) {\n  const s = await state(page);\n  expect(Number.isInteger(s.goalTotal)).toBe(true);\n  expect(Number.isInteger(s.goalCollected)).toBe(true);\n  expect(s.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(s.goalCollected).toBeGreaterThanOrEqual(0);\n  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);\n  const counter = page.locator(journey.progress.visible);\n  await expect(counter).toBeVisible();\n  await expect(counter).toHaveText(new RegExp('^\\\\s*' + s.goalCollected + '\\\\s*/\\\\s*' + s.goalTotal + '\\\\s*$'));\n  return s;\n}\n\nasync function frame(page) {\n  return page.evaluate(() => {\n    const candidates = Array.from(document.querySelectorAll('canvas')).filter(c => {\n      const r = c.getBoundingClientRect();\n      const style = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;\n    });\n    candidates.sort((a, b) => {\n      const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();\n      return br.width * br.height - ar.width * ar.height;\n    });\n    if (!candidates.length) throw new Error('No visible rendered canvas');\n    const source = candidates[0];\n    const canvas = document.createElement('canvas');\n    canvas.width = source.width;\n    canvas.height = source.height;\n    const ctx = canvas.getContext('2d', { willReadFrequently: true });\n    ctx.fillStyle = '#fff';\n    ctx.fillRect(0, 0, canvas.width, canvas.height);\n    ctx.drawImage(source, 0, 0);\n    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;\n    const dx = Math.max(1, Math.floor(canvas.width / 320));\n    const dy = Math.max(1, Math.floor(canvas.height / 180));\n    let count = 0, colored = 0, maxSpread = 0, low = 255, high = 0, dark = 0, pale = 0;\n    for (let y = 0; y < canvas.height; y += dy) {\n      for (let x = 0; x < canvas.width; x += dx) {\n        const i = (y * canvas.width + x) * 4;\n        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];\n        const spread = Math.max(r, g, b) - Math.min(r, g, b);\n        maxSpread = Math.max(maxSpread, spread);\n        if (spread > 3) colored++;\n        const value = (r + g + b) / 3;\n        low = Math.min(low, value);\n        high = Math.max(high, value);\n        if (value < 100) dark++;\n        if (value > 200) pale++;\n        count++;\n      }\n    }\n    return { count, colored, maxSpread, low, high, dark, pale };\n  });\n}\n\nasync function assertMonochrome(page) {\n  const f = await frame(page);\n  expect(f.count).toBeGreaterThan(1000);\n  expect(f.colored, 'Sampled canvas pixels outside neutral ink tolerance: ' + JSON.stringify(f)).toBe(0);\n  expect(f.maxSpread).toBeLessThanOrEqual(3);\n  expect(f.high - f.low, 'The scene must not be a blank canvas').toBeGreaterThan(100);\n  expect(f.dark).toBeGreaterThan(0);\n  expect(f.pale).toBeGreaterThan(0);\n}\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const entry = new URL('/index.html', baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173');\n  const problems = [];\n  const remote = [];\n  errors.set(page, problems);\n  external.set(page, remote);\n  page.on('pageerror', error => problems.push(error.message));\n  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });\n  await page.route('**/*', async route => {\n    const url = new URL(route.request().url());\n    if (['http:', 'https:'].includes(url.protocol) && url.origin !== entry.origin) {\n      remote.push(url.href);\n      await route.abort();\n    } else {\n      await route.continue();\n    }\n  });\n  const response = await page.goto(entry.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await page.waitForFunction(() => !!window.__umbral && typeof window.__umbral.start === 'function');\n  await expect(page.locator('canvas:visible').first()).toBeVisible();\n  await settle(page);\n});\n\ntest.afterEach(async ({ page }) => {\n  expect(external.get(page) || [], 'Runtime resources must be local').toEqual([]);\n  expect(errors.get(page) || [], 'No browser errors').toEqual([]);\n  if (!page.isClosed() && await page.evaluate(() => !!window.__umbral)) {\n    expect((await state(page)).consoleErrors).toBe(0);\n  }\n});\n\ntest('S1: clean HTTP load exposes live telemetry and a start state', async ({ page }) => {\n  await page.waitForTimeout(500);\n  const s = await state(page);\n  expect(s.consoleErrors).toBe(0);\n  expect(s.started).toBe(false);\n  expect(Number.isFinite(s.playerX)).toBe(true);\n  expect(Number.isFinite(s.playerY)).toBe(true);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await start(page);\n  expect((await state(page)).started).toBe(true);\n});\n\ntest('S2: opening and advancing canvas frames contain neutral ink and paper', async ({ page }) => {\n  await assertMonochrome(page);\n  await start(page);\n  await hold(page, ['ArrowRight'], 2500);\n  await settle(page);\n  await assertMonochrome(page);\n});\n\ntest('S3: holding ArrowRight for 2.5 seconds advances more than 40 units', async ({ page }) => {\n  await start(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n  expect(after.started).toBe(true);\n});\n\ntest('Keyboard movement also permits walking back toward the opening', async ({ page }) => {\n  await start(page);\n  await hold(page, ['ArrowRight'], 1400);\n  const right = await state(page);\n  await hold(page, ['ArrowLeft'], 800);\n  const left = await state(page);\n  expect(left.playerX).toBeLessThan(right.playerX);\n});\n\ntest('S4: Space produces a real jump and a settled landing', async ({ page }) => {\n  await start(page);\n  await page.waitForTimeout(350);\n  const standing = (await state(page)).playerY;\n  expect(Number.isFinite(standing)).toBe(true);\n  await page.keyboard.press('Space');\n  const result = await page.evaluate(async ground => {\n    const begin = performance.now();\n    let excursion = 0, landedFrames = 0;\n    while (performance.now() - begin < 5000) {\n      await new Promise(resolve => requestAnimationFrame(resolve));\n      const y = window.__umbral.playerY;\n      if (!Number.isFinite(y)) throw new Error('Invalid playerY during jump');\n      const distance = Math.abs(y - ground);\n      excursion = Math.max(excursion, distance);\n      if (excursion > 10 && distance <= 1) landedFrames++;\n      else landedFrames = 0;\n      if (landedFrames >= 3) return { excursion, landed: true, finalY: y };\n    }\n    return { excursion, landed: false, finalY: window.__umbral.playerY };\n  }, standing);\n  expect(result.excursion).toBeGreaterThan(10);\n  expect(result.landed).toBe(true);\n  expect(Math.abs(result.finalY - standing)).toBeLessThanOrEqual(1);\n});\n\ntest('S5: at least three parallax depth layers are reported', async ({ page }) => {\n  const opening = await state(page);\n  expect(Number.isInteger(opening.layers)).toBe(true);\n  expect(opening.layers).toBeGreaterThanOrEqual(3);\n  await start(page);\n  await hold(page, ['ArrowRight'], 1500);\n  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: objective starts at zero and remains readable when play begins', async ({ page }) => {\n  const opening = await hud(page);\n  expect(opening.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(opening.goalCollected).toBe(0);\n  await start(page);\n  const playing = await hud(page);\n  expect(playing.goalTotal).toBe(opening.goalTotal);\n  expect(playing.goalCollected).toBe(0);\n});\n\ntest('A keyboard key can begin play without the telemetry start method', async ({ page }) => {\n  await page.keyboard.press('Enter');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await hud(page);\n});\n\nasync function perform(page, action) {\n  if ('click' in action) await page.locator(action.click).click();\n  else if ('tap' in action) await page.locator(action.tap).tap();\n  else if ('press' in action) await page.keyboard.press(action.press);\n  else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);\n  else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);\n  else throw new Error('Unknown journey action: ' + JSON.stringify(action));\n}\n\nasync function phase(page, name) {\n  const step = journey[name];\n  const target = page.locator(step.visible);\n  await expect(target).toBeHidden();\n  for (const action of step.actions) {\n    await perform(page, action);\n    await expect(page.locator(journey.progress.visible)).toBeVisible();\n  }\n  await expect(target).toBeVisible();\n  await expect(target).toHaveText(step.text);\n  return hud(page);\n}\n\ntest('Visible journey: enter, fall into the mist, retain a leaf, recover and gather all five', async ({ page }) => {\n  await expect(page.locator(journey.entry)).toBeVisible();\n  const initial = await hud(page);\n  expect(initial.goalCollected).toBe(0);\n  expect(initial.goalTotal).toBe(5);\n  for (const name of ['changed', 'failure', 'recovery', 'complete']) {\n    await expect(page.locator(journey[name].visible)).toBeHidden();\n  }\n  const changed = await phase(page, 'changed');\n  expect(changed.started).toBe(true);\n  expect(changed.playerX - initial.playerX).toBeGreaterThan(40);\n  expect(changed.goalCollected).toBeLessThan(changed.goalTotal);\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  const failed = await phase(page, 'failure');\n  expect(failed.goalTotal).toBe(initial.goalTotal);\n  expect(failed.goalCollected).toBeGreaterThanOrEqual(changed.goalCollected);\n  expect(failed.goalCollected).toBeLessThan(failed.goalTotal);\n  await expect(page.locator(journey.complete.visible)).toBeHidden();\n  await expect(page.locator('#return-to-crossing')).toBeVisible();\n  const recovered = await phase(page, 'recovery');\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  expect(recovered.started).toBe(true);\n  expect(recovered.goalCollected).toBeGreaterThan(0);\n  expect(recovered.goalCollected).toBeGreaterThanOrEqual(failed.goalCollected);\n  expect(recovered.goalCollected).toBeLessThan(recovered.goalTotal);\n  expect(recovered.goalTotal).toBe(initial.goalTotal);\n  const complete = await phase(page, 'complete');\n  expect(complete.goalTotal).toBe(initial.goalTotal);\n  expect(complete.goalCollected).toBe(complete.goalTotal);\n  await expect(page.locator(journey.failure.visible)).toBeHidden();\n  await assertMonochrome(page);\n  await page.waitForTimeout(350);\n  const final = await hud(page);\n  expect(final.goalCollected).toBe(final.goalTotal);\n});\n\ntest.describe('Narrow touch viewport', () => {\n  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });\n  test('Touch entry and illustrated controls are accessible without keyboard input', async ({ page }) => {\n    const initial = await hud(page);\n    expect(initial.goalCollected).toBe(0);\n    await page.locator(journey.entry).tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);\n    for (const selector of ['#move-left', '#move-right', '#leap']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n    }\n    await page.waitForTimeout(350);\n    const standing = (await state(page)).playerY;\n    await page.locator('#leap').tap();\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { intervals: [16, 25, 40, 50], timeout: 2500 }).toBeGreaterThan(10);\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), { intervals: [50, 100], timeout: 5000 }).toBeLessThanOrEqual(1);\n    await hud(page);\n    await assertMonochrome(page);\n  });\n});\n"
}
