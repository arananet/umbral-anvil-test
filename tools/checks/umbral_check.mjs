// Umbral deterministic checks (spec .openspec/specs/umbral/spec.md, C1 to C6 + S6).
//
// Serves the repository root statically, loads index.html in headless
// Chromium, and reads the page's own telemetry (window.__umbral) plus
// sampled canvas pixels. No screenshots, no judgement: load, colour,
// motion, jump and layer evidence only. Exit code 0 only when every
// check passes.
//
// Run from the project root:  node tools/checks/umbral_check.mjs

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".ttf": "font/ttf",
  ".bin": "application/octet-stream", ".data": "application/octet-stream",
};

function serve() {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      try {
        let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
        if (path === "/") path = "/index.html";
        const file = normalize(join(ROOT, path));
        if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
        const body = await readFile(file);
        res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
        res.end(body);
      } catch {
        res.writeHead(404); res.end("not found");
      }
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function launchChromium() {
  const { chromium } = await import("playwright");
  try {
    return await chromium.launch();
  } catch {
    execSync("npx playwright install chromium", {
      cwd: new URL(".", import.meta.url).pathname,
      stdio: "inherit",
    });
    return await chromium.launch();
  }
}

const results = [];
function report(id, pass, detail) {
  results.push({ id, pass, detail });
  console.log(`${id}: ${pass ? "PASS" : "FAIL"} ${detail}`);
}

const server = await serve();
const port = server.address().port;
const browser = await launchChromium();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "load" });
  await page.waitForTimeout(2500);

  const boot = await page.evaluate(() => {
    const u = window.__umbral || null;
    return u ? {
      started: !!u.started, layers: u.layers,
      goalTotal: u.goalTotal, goalCollected: u.goalCollected,
      consoleErrors: u.consoleErrors, hasStart: typeof u.start === "function",
      playerX: u.playerX, playerY: u.playerY,
    } : null;
  });

  // C1: clean load with telemetry
  report("C1", !!boot && boot.consoleErrors === 0 && pageErrors.length === 0,
    boot ? `telemetry present, consoleErrors=${boot.consoleErrors}, pageErrors=${pageErrors.length}` : "window.__umbral missing");

  // S6: an objective exists
  report("S6", !!boot && boot.goalTotal >= 1 && boot.goalCollected === 0,
    boot ? `goalTotal=${boot.goalTotal}, goalCollected=${boot.goalCollected}` : "no telemetry");

  // C5: parallax layers
  report("C5", !!boot && boot.layers >= 3, boot ? `layers=${boot.layers}` : "no telemetry");

  // C6: Spanish interface
  const lang = await page.evaluate(() => document.documentElement.lang || "");
  report("C6", /^es\b/i.test(lang), `lang=${lang || "missing"}`);

  // C2: palette of the reference, sampled from the page's main canvas.
  // The reference measures mean spread 8.1, peak 22 and hue 180. A neutral
  // grey frame measures 0 and a saturated one goes far over the limit.
  const tint = await page.evaluate(() => {
    const cvs = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (!cvs || !cvs.width) return { ok: false, why: "no canvas" };
    const t = document.createElement("canvas");
    t.width = Math.min(320, cvs.width); t.height = Math.min(200, cvs.height);
    const g = t.getContext("2d", { willReadFrequently: true });
    g.drawImage(cvs, 0, 0, t.width, t.height);
    const d = g.getImageData(0, 0, t.width, t.height).data;
    let sampled = 0, total = 0, loud = 0, tinted = 0, cool = 0;
    for (let i = 0; i < d.length; i += 4 * 37) {
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      const spread = Math.max(r, gg, b) - Math.min(r, gg, b);
      sampled++; total += spread;
      if (spread > 60) loud++;
      if (spread > 8) { tinted++; if (r <= gg && r <= b) cool++; }
    }
    const mean = total / sampled;
    return { ok: mean >= 3 && loud / sampled < 0.02 && tinted > 0 && cool / tinted > 0.6,
      sampled, mean: mean.toFixed(1), loud, tinted, cool };
  });
  report("C2", tint.ok, `sampled=${tint.sampled} meanSpread=${tint.mean} saturated=${tint.loud} blueGreen=${tint.cool}/${tint.tinted} ${tint.why || ""}`);

  // Start play
  if (boot && boot.hasStart) await page.evaluate(() => window.__umbral.start());
  else await page.mouse.click(640, 400);
  await page.waitForTimeout(700);
  const x0 = await page.evaluate(() => window.__umbral && window.__umbral.playerX);

  // C3: walking moves the figure
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(2500);
  await page.keyboard.up("ArrowRight");
  const x1 = await page.evaluate(() => window.__umbral && window.__umbral.playerX);
  report("C3", typeof x0 === "number" && typeof x1 === "number" && x1 - x0 > 40,
    `playerX ${x0} -> ${x1}`);

  // C4: a real jump
  const yBase = await page.evaluate(() => window.__umbral && window.__umbral.playerY);
  await page.keyboard.press("Space");
  let yMaxDev = 0;
  for (let i = 0; i < 14; i++) {
    await page.waitForTimeout(100);
    const y = await page.evaluate(() => window.__umbral && window.__umbral.playerY);
    if (typeof y === "number" && typeof yBase === "number") yMaxDev = Math.max(yMaxDev, Math.abs(y - yBase));
  }
  report("C4", yMaxDev > 10, `playerY baseline=${yBase} maxDeviation=${yMaxDev.toFixed(1)}`);
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.pass);
console.log(failed.length === 0 ? "ALL CHECKS PASS" : `${failed.length} CHECK(S) FAILED: ${failed.map((f) => f.id).join(", ")}`);
process.exit(failed.length === 0 ? 0 : 1);
