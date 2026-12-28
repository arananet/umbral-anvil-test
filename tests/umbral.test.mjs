import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const { chromium } = createRequire(new URL('../tools/checks/package.json', import.meta.url))('playwright')
let server, browser, origin

before(async () => {
  server = spawn('python3', ['-u', '-m', 'http.server', '0', '--bind', '127.0.0.1'], {
    cwd: new URL('../', import.meta.url), stdio: ['ignore', 'pipe', 'inherit']
  })
  const [line] = await once(server.stdout, 'data')
  origin = 'http://127.0.0.1:' + line.toString().match(/port (\d+)/)[1]
  browser = await chromium.launch()
})

after(async () => {
  server?.kill()
  await browser?.close()
})

async function load(t) {
  const page = await browser.newPage()
  t.after(() => page.close())
  const response = await page.goto(origin + '/index.html')
  assert.equal(response.status(), 200, 'Expected root index.html over HTTP')
  await page.waitForLoadState('networkidle')
  return page
}

async function play(t) {
  const page = await load(t)
  await page.evaluate(() => window.__umbral.start())
  await page.waitForFunction(() => window.__umbral.started === true)
  return page
}

test('S1 Clean load', async t => {
  const page = await load(t)
  assert.equal(await page.evaluate(() => window.__umbral?.consoleErrors), 0)
})

test('S2 Monochrome frame', async t => {
  const page = await load(t)
  const fraction = await page.evaluate(() => {
    const [scene] = [...document.querySelectorAll('canvas')]
      .sort((a, b) => b.width * b.height - a.width * a.height)
    if (!scene?.width || !scene.height) throw Error('Missing rendered canvas')
    const w = Math.min(scene.width, 320)
    const h = Math.min(scene.height, 200)
    const ctx = new OffscreenCanvas(w, h).getContext('2d')
    ctx.drawImage(scene, 0, 0, w, h)
    const pixels = ctx.getImageData(0, 0, w, h).data
    let coloured = 0
    for (let i = 0; i < pixels.length; i += 4) {
      const [r, g, b] = pixels.subarray(i, i + 3)
      if (Math.max(r, g, b) - Math.min(r, g, b) > 14) coloured++
    }
    return coloured / (w * h)
  })
  assert.ok(fraction < 0.01, 'Coloured pixel fraction was ' + fraction)
})

test('S3 The figure walks', async t => {
  const page = await play(t)
  const x = await page.evaluate(() => window.__umbral.playerX)
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(2500)
  await page.keyboard.up('ArrowRight')
  const delta = await page.evaluate(() => window.__umbral.playerX) - x
  assert.ok(delta > 40, 'Horizontal displacement was ' + delta)
})

test('S4 The figure jumps', async t => {
  const page = await play(t)
  const y = await page.evaluate(() => window.__umbral.playerY)
  assert.ok(Number.isFinite(y))
  await page.keyboard.press('Space')
  await page.waitForFunction(base => Math.abs(window.__umbral.playerY - base) > 10, y, { timeout: 3000 })
  await page.waitForFunction(base => Math.abs(window.__umbral.playerY - base) < 1, y, { timeout: 5000 })
})

test('S5 Parallax depth', async t => {
  const page = await load(t)
  const layers = await page.evaluate(() => window.__umbral?.layers)
  assert.ok(layers >= 3, 'Layer count was ' + layers)
})

test('S6 An objective exists', async t => {
  const page = await load(t)
  const [total, collected] = await page.evaluate(() =>
    [window.__umbral?.goalTotal, window.__umbral?.goalCollected])
  assert.ok(total >= 1, 'Goal total was ' + total)
  assert.equal(collected, 0)
})
