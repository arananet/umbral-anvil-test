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
            "touch": [
              "#move-right"
            ],
            "ms": 2500
          }
        }
      ],
      "visible": "#gather-instruction",
      "text": "Gather 5 fallen leaves"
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
            "ms": 2200
          }
        },
        {
          "wait_ms": 700
        }
      ],
      "visible": "#fallen-status",
      "text": "You fell into the mist"
    },
    "recovery": {
      "actions": [
        {
          "click": "#return-to-crossing"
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
      "text": "Back on the crossing"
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
            "ms": 850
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
            "ms": 850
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
            "ms": 850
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
            "ms": 850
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
            "ms": 1200
          }
        },
        {
          "wait_ms": 600
        }
      ],
      "visible": "#leaves-complete",
      "text": "All five leaves gathered"
    },
    "progress": {
      "current": "goalCollected",
      "source": "__umbral",
      "total": "goalTotal",
      "visible": "#objective-count"
    }
  },
  "tests": "import { test, expect } from '@playwright/test';\nimport { readFileSync } from 'node:fs';\nimport { resolve } from 'node:path';\n\nconst journey = JSON.parse(readFileSync(resolve(process.cwd(), 'tests/wo-gh-1.journey.json'), 'utf8'));\nconst problems = new WeakMap();\n\ntest.use({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });\n\nasync function state(page) {\n  return page.evaluate(() => {\n    const u = window.__umbral;\n    return {\n      started: u.started, playerX: u.playerX, playerY: u.playerY,\n      layers: u.layers, goalTotal: u.goalTotal,\n      goalCollected: u.goalCollected, consoleErrors: u.consoleErrors,\n      canStart: typeof u.start === 'function'\n    };\n  });\n}\n\nasync function frames(page, count = 3) {\n  await page.evaluate(n => new Promise(resolve => {\n    function tick() { if (--n <= 0) resolve(); else requestAnimationFrame(tick); }\n    requestAnimationFrame(tick);\n  }), count);\n}\n\nasync function start(page) {\n  await page.evaluate(() => { window.__umbral.start(); });\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await frames(page);\n}\n\nasync function hold(page, keys, ms) {\n  const down = [];\n  try {\n    for (const key of keys) {\n      await page.keyboard.down(key);\n      down.push(key);\n    }\n    await page.waitForTimeout(ms);\n  } finally {\n    for (const key of down.reverse()) await page.keyboard.up(key);\n  }\n}\n\nasync function playActions(page, actions) {\n  for (const action of actions) {\n    if ('click' in action) await page.locator(action.click).click();\n    else if ('tap' in action) await page.locator(action.tap).tap();\n    else if ('press' in action) await page.keyboard.press(action.press);\n    else if ('wait_ms' in action) await page.waitForTimeout(action.wait_ms);\n    else if ('hold' in action) await hold(page, action.hold.keys, action.hold.ms);\n    else throw new Error('Unknown journey action: ' + JSON.stringify(action));\n  }\n}\n\nasync function checkProgress(page) {\n  const hud = page.locator(journey.progress.visible);\n  await expect(hud).toBeVisible();\n  await expect.poll(async () => {\n    const s = await state(page);\n    const text = (await hud.innerText()).replace(/\\s+/g, '');\n    return text === `${s.goalCollected}/${s.goalTotal}`;\n  }).toBe(true);\n  const s = await state(page);\n  expect(Number.isInteger(s.goalCollected)).toBe(true);\n  expect(s.goalCollected).toBeGreaterThanOrEqual(0);\n  expect(s.goalCollected).toBeLessThanOrEqual(s.goalTotal);\n  return s;\n}\n\nasync function sampleCanvas(page) {\n  return page.evaluate(() => {\n    const canvases = [...document.querySelectorAll('canvas')].filter(c => {\n      const r = c.getBoundingClientRect();\n      const style = getComputedStyle(c);\n      return c.width > 0 && c.height > 0 && r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;\n    }).sort((a,b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);\n    if (!canvases.length) throw new Error('No visible rendered canvas');\n    const source = canvases[0];\n    const copy = document.createElement('canvas');\n    copy.width = source.width;\n    copy.height = source.height;\n    const ctx = copy.getContext('2d', { willReadFrequently: true });\n    ctx.fillStyle = '#fff';\n    ctx.fillRect(0, 0, copy.width, copy.height);\n    ctx.drawImage(source, 0, 0);\n    const { width: w, height: h } = copy;\n    const pixels = ctx.getImageData(0, 0, w, h).data;\n    const step = Math.max(1, Math.floor(Math.sqrt(w * h / 250000)));\n    let count = 0, colored = 0, worst = 0, dark = 0, pale = 0, mid = 0;\n    let left = 0, right = 0, leftN = 0, rightN = 0;\n    const values = new Set();\n    for (let y = 0; y < h; y += step) {\n      for (let x = 0; x < w; x += step) {\n        const i = (y * w + x) * 4;\n        const r = pixels[i], g = pixels[i+1], b = pixels[i+2];\n        const spread = Math.max(r,g,b) - Math.min(r,g,b);\n        worst = Math.max(worst, spread);\n        if (spread > 3) colored++;\n        const v = Math.round((r + g + b) / 3);\n        values.add(v);\n        if (v < 100) dark++;\n        if (v > 220) pale++;\n        if (v >= 100 && v <= 220) mid++;\n        if (x < w * 0.4) { left += v; leftN++; }\n        if (x > w * 0.6) { right += v; rightN++; }\n        count++;\n      }\n    }\n    return { count, colored, worst, dark: dark/count, pale: pale/count, mid: mid/count, shades: values.size, left: left/leftN, right: right/rightN };\n  });\n}\n\nfunction expectInk(frame) {\n  expect(frame.count).toBeGreaterThan(1000);\n  expect(frame.colored, `Maximum RGB channel spread: ${frame.worst}`).toBe(0);\n  expect(frame.dark, 'The canvas must contain visible dark ink').toBeGreaterThan(0.001);\n  expect(frame.pale, 'The canvas must contain pale paper').toBeGreaterThan(0.01);\n  expect(frame.mid, 'The canvas must contain intermediate wash values').toBeGreaterThan(0.001);\n  expect(frame.shades).toBeGreaterThan(16);\n}\n\ntest.beforeEach(async ({ page, baseURL }) => {\n  const errors = [];\n  problems.set(page, errors);\n  page.on('pageerror', error => errors.push('Uncaught: ' + error.message));\n  page.on('console', message => { if (message.type() === 'error') errors.push('Console: ' + message.text()); });\n  const root = baseURL || process.env.BASE_URL || 'http://127.0.0.1:4173/';\n  const url = new URL('/index.html', root);\n  await page.route('**/*', async route => {\n    const request = new URL(route.request().url());\n    if (['http:', 'https:'].includes(request.protocol) && request.origin !== url.origin) {\n      errors.push('External runtime resource: ' + request.href);\n      await route.abort();\n    } else await route.continue();\n  });\n  const response = await page.goto(url.href, { waitUntil: 'load' });\n  expect(response && response.ok()).toBeTruthy();\n  await expect.poll(() => page.evaluate(() => typeof window.__umbral), { timeout: 10000 }).toBe('object');\n  await expect.poll(() => page.evaluate(() => window.__umbral !== null)).toBe(true);\n  await frames(page, 4);\n});\n\ntest.afterEach(async ({ page }) => {\n  expect(problems.get(page), 'No uncaught exceptions, console errors or external resources').toEqual([]);\n  if (!page.isClosed()) expect((await state(page)).consoleErrors).toBe(0);\n});\n\ntest('S1 / C1: clean HTTP load and public telemetry contract', async ({ page }) => {\n  await page.waitForTimeout(350);\n  const s = await state(page);\n  expect(s.consoleErrors).toBe(0);\n  expect(s.started).toBe(false);\n  expect(s.canStart).toBe(true);\n  expect(Number.isFinite(s.playerX)).toBe(true);\n  expect(Number.isFinite(s.playerY)).toBe(true);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  await expect(page.locator('canvas:visible').first()).toBeVisible();\n});\n\ntest('S2 / C2: sampled opening and moving canvas use neutral ink, paper and washes', async ({ page }) => {\n  const opening = await sampleCanvas(page);\n  expectInk(opening);\n  expect(opening.left, 'The opening clearing is lighter than the forest on the right').toBeGreaterThan(opening.right);\n  await start(page);\n  await hold(page, ['ArrowRight'], 1800);\n  await frames(page);\n  expectInk(await sampleCanvas(page));\n});\n\ntest('S3 / C3: 2.5 seconds of ArrowRight moves more than 40 units; ArrowLeft reverses direction', async ({ page }) => {\n  await start(page);\n  const before = await state(page);\n  await hold(page, ['ArrowRight'], 2500);\n  const after = await state(page);\n  expect(after.playerX - before.playerX).toBeGreaterThan(40);\n  await hold(page, ['ArrowLeft'], 800);\n  expect((await state(page)).playerX).toBeLessThan(after.playerX);\n});\n\ntest('S4 / C4: Space produces an airborne excursion over 10 units followed by landing', async ({ page }) => {\n  await start(page);\n  await page.waitForTimeout(300);\n  const standing = (await state(page)).playerY;\n  await page.keyboard.press('Space');\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n    intervals: [16, 16, 25, 30, 40], timeout: 2500\n  }).toBeGreaterThan(10);\n  await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n    intervals: [25, 40, 60, 80], timeout: 5000\n  }).toBeLessThanOrEqual(1);\n  await page.waitForTimeout(180);\n  expect(Math.abs((await state(page)).playerY - standing)).toBeLessThanOrEqual(1);\n});\n\ntest('S5 / C5: at least three parallax depth layers are reported during play', async ({ page }) => {\n  await start(page);\n  const s = await state(page);\n  expect(Number.isInteger(s.layers)).toBe(true);\n  expect(s.layers).toBeGreaterThanOrEqual(3);\n  await hold(page, ['ArrowRight'], 700);\n  expect((await state(page)).layers).toBeGreaterThanOrEqual(3);\n});\n\ntest('S6: a countable objective begins at zero and is communicated visibly', async ({ page }) => {\n  const initial = await state(page);\n  expect(Number.isInteger(initial.goalTotal)).toBe(true);\n  expect(initial.goalTotal).toBeGreaterThanOrEqual(1);\n  expect(initial.goalCollected).toBe(0);\n  await page.locator(journey.entry).click();\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  const playing = await checkProgress(page);\n  expect(playing.goalTotal).toBe(initial.goalTotal);\n  expect(playing.goalCollected).toBe(0);\n  await expect(page.locator(journey.changed.visible)).toHaveText(journey.changed.text);\n});\n\ntest('Keyboard entry starts the game without invoking the programmatic start surface', async ({ page }) => {\n  expect((await state(page)).started).toBe(false);\n  await page.keyboard.press('Enter');\n  await expect.poll(async () => (await state(page)).started).toBe(true);\n  await checkProgress(page);\n});\n\ntest('Visible journey: gather, miss a landing, recover with a moving jump and finish all five leaves', async ({ page }) => {\n  test.setTimeout(60000);\n  await expect(page.locator(journey.entry)).toBeVisible();\n  const phases = ['changed', 'failure', 'recovery', 'complete'];\n  for (const name of phases) await expect(page.locator(journey[name].visible)).toBeHidden();\n  const initial = await state(page);\n  expect(initial.goalCollected).toBe(0);\n  expect(initial.goalTotal).toBe(5);\n  let previous = initial;\n  for (let i = 0; i < phases.length; i++) {\n    const name = phases[i];\n    const phase = journey[name];\n    await test.step(name, async () => {\n      await expect(page.locator(phase.visible)).toBeHidden();\n      await playActions(page, phase.actions);\n      const status = page.locator(phase.visible);\n      await expect(status).toBeVisible();\n      await expect(status).toHaveText(phase.text);\n      for (const later of phases.slice(i + 1)) await expect(page.locator(journey[later].visible)).toBeHidden();\n      const now = await checkProgress(page);\n      expect(now.goalTotal).toBe(initial.goalTotal);\n      expect(now.consoleErrors).toBe(0);\n      if (name === 'changed') {\n        expect(now.started).toBe(true);\n        expect(now.playerX - initial.playerX).toBeGreaterThan(40);\n        expect(now.goalCollected).toBeLessThan(now.goalTotal);\n      }\n      if (name === 'failure') {\n        expect(now.goalCollected).toBeLessThan(now.goalTotal);\n        await expect(page.locator('#return-to-crossing')).toBeVisible();\n      }\n      if (name === 'recovery') {\n        await expect(page.locator(journey.failure.visible)).toBeHidden();\n        expect(now.goalCollected).toBeGreaterThan(0);\n        expect(now.goalCollected).toBeLessThan(now.goalTotal);\n        expect(now.started).toBe(true);\n      }\n      if (name === 'complete') {\n        expect(now.goalCollected).toBeGreaterThan(previous.goalCollected);\n        expect(now.goalCollected).toBe(now.goalTotal);\n        await expect(page.locator(journey.failure.visible)).toBeHidden();\n        await page.waitForTimeout(300);\n        await expect(status).toBeVisible();\n        expect((await checkProgress(page)).goalCollected).toBe(now.goalTotal);\n      }\n      previous = now;\n    });\n  }\n});\n\ntest.describe('Touch entry and controls', () => {\n  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });\n  test('A tap begins play; touch controls are visible and the jump control makes a real jump', async ({ page }) => {\n    await expect(page.locator(journey.entry)).toBeVisible();\n    expect((await state(page)).started).toBe(false);\n    await page.locator(journey.entry).tap();\n    await expect.poll(async () => (await state(page)).started).toBe(true);\n    await frames(page);\n    for (const selector of ['#move-left', '#move-right', '#jump']) {\n      const control = page.locator(selector);\n      await expect(control).toBeVisible();\n      await expect(control).toBeInViewport();\n    }\n    await checkProgress(page);\n    const standing = (await state(page)).playerY;\n    await page.locator('#jump').tap();\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n      intervals: [16, 20, 30, 40], timeout: 2500\n    }).toBeGreaterThan(10);\n    await expect.poll(async () => Math.abs((await state(page)).playerY - standing), {\n      intervals: [30, 50, 80], timeout: 5000\n    }).toBeLessThanOrEqual(1);\n    expectInk(await sampleCanvas(page));\n  });\n});\n"
}
