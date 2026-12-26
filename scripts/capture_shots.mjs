// Capture 1280x800 homepage screenshots for VISUAL ATLAS with headless Chrome (Playwright).
// Usage: NODE_PATH=/Users/mac/.local/lib/node_modules node scripts/capture_shots.mjs targets.json [outDir]
// targets.json: [{ "slug": "...", "url": "https://..." }]
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
// Playwright is installed globally for this machine; allow PLAYWRIGHT_MODULE to point at it.
const requirePlaywright = createRequire(process.env.PLAYWRIGHT_MODULE || "/Users/mac/.local/lib/node_modules/");
const { chromium } = requirePlaywright("playwright");

const targetsPath = process.argv[2];
const outDir = process.argv[3] || "/tmp/atlas-captures";
if (!targetsPath) {
  console.error("usage: node scripts/capture_shots.mjs scripts/capture_targets.json /tmp/visual-atlas-captures");
  process.exit(1);
}
const targets = JSON.parse(readFileSync(targetsPath, "utf8"));
mkdirSync(outDir, { recursive: true });
const reportPath = path.join(outDir, "report.json");
const report = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, "utf8")) : {};
const pending = targets.filter((t) => !report[t.slug]);

const CONCURRENCY = Number(process.env.CONCURRENCY || 4);
const WAIT_MS = Number(process.env.WAIT_MS || 3200);
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS || 32000);
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const BAD_TITLE = /just a moment|attention required|access denied|security checkpoint|checking your browser|verify you are human|robot check|ddos-guard|please wait/i;
const HIDE_CSS = `
  #onetrust-consent-sdk, #CybotCookiebotDialog, .cookie-banner, .cookie-consent, [class*="CookieBanner"],
  [id*="cookie-banner"], [class*="cookie-banner"], [aria-label*="cookie" i], [id*="intercom-container"],
  .intercom-lightweight-app, [class*="drift-frame"], [id*="drift-widget"], [class*="chat-widget"] { display: none !important; }
  html { scroll-behavior: auto !important; }
`;

function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timeout ${label}`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-blink-features=AutomationControlled", "--hide-scrollbars", "--mute-audio", "--disable-dev-shm-usage"],
});

let index = 0;
let done = 0;
async function worker(id) {
  while (index < pending.length) {
    const t = pending[index++];
    const started = Date.now();
    let context;
    try {
      context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 1,
        locale: "en-US",
        timezoneId: "America/Los_Angeles",
        userAgent: UA,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      await page.route("**/*", (route) => {
        const type = route.request().resourceType();
        if (type === "media") return route.abort();
        return route.continue();
      });
      let status = 0;
      try {
        const resp = await page.goto(t.url, { waitUntil: "domcontentloaded", timeout: TIMEOUT_MS });
        status = resp ? resp.status() : 0;
      } catch (e) {
        // Some sites never fire domcontentloaded; try to continue with whatever rendered.
        status = -1;
      }
      await page.addStyleTag({ content: HIDE_CSS }).catch(() => {});
      await page.waitForTimeout(WAIT_MS);
      const title = await page.title().catch(() => "");
      if (BAD_TITLE.test(title)) throw new Error(`challenge page: ${title}`);
      const finalUrl = page.url();
      const file = path.join(outDir, `${t.slug}.png`);
      await page.screenshot({ path: file, type: "png", timeout: 15000 });
      report[t.slug] = { ok: true, url: finalUrl, status, title: title.slice(0, 120), ms: Date.now() - started };
    } catch (e) {
      report[t.slug] = { ok: false, error: String(e.message || e).slice(0, 180), ms: Date.now() - started };
    } finally {
      if (context) await context.close().catch(() => {});
      done++;
      writeFileSync(reportPath, JSON.stringify(report, null, 1));
      const r = report[t.slug];
      console.log(`[${String(done).padStart(3)}/${pending.length}] ${r.ok ? "OK  " : "FAIL"} ${t.slug} ${r.ok ? r.title.slice(0, 50) : r.error.slice(0, 70)}`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));
await browser.close();
const ok = Object.values(report).filter((r) => r.ok).length;
console.log(`done: ${ok}/${Object.keys(report).length} captured`);
