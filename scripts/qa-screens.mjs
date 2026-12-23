#!/usr/bin/env node
/**
 * Visual QA: captures viewport + full-page screenshots at desktop, tablet and
 * mobile sizes and reports console errors and page errors.
 *
 *   node scripts/qa-screens.mjs [baseUrl] [outDir] [--sections=about,skills] [--reduced]
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const baseUrl = positional[0] ?? "http://localhost:3000";
const outDir = path.resolve(positional[1] ?? "qa-screenshots");
const sectionsArg = args.find((a) => a.startsWith("--sections="));
const sections = sectionsArg ? sectionsArg.split("=")[1].split(",").filter(Boolean) : [];
const reduced = args.includes("--reduced");

const viewports = [
  { name: "desktop", width: 1440, height: 900, isMobile: false },
  { name: "tablet", width: 834, height: 1112, isMobile: true },
  { name: "mobile", width: 390, height: 844, isMobile: true },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
let problems = 0;

for (const vp of viewports) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  const messages = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") messages.push(`[${msg.type()}] ${msg.text()}`);
  });
  page.on("pageerror", (err) => messages.push(`[pageerror] ${err.message}`));

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-preloader]", { state: "detached", timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(outDir, `${vp.name}-hero.png`) });

  // Scroll through the page so in-view reveals trigger before the full capture.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += Math.round(vp.height * 0.6)) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(140);
  }
  await page.waitForTimeout(900);

  for (const id of sections) {
    const el = await page.$(`#${id}`);
    if (!el) {
      messages.push(`[qa] section #${id} not found`);
      continue;
    }
    await el.scrollIntoViewIfNeeded();
    await page.evaluate((sid) => document.getElementById(sid)?.scrollIntoView({ block: "start", behavior: "instant" }), id);
    await page.waitForTimeout(1300);
    await page.screenshot({ path: path.join(outDir, `${vp.name}-${id}.png`) });
  }

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, `${vp.name}-full.png`), fullPage: true });

  // Compare with the configured viewport: on mobile, overflow silently widens innerWidth itself.
  const overflow = await page.evaluate((w) => Math.max(document.documentElement.scrollWidth, window.innerWidth) - w, vp.width);
  if (overflow > 1) messages.push(`[qa] horizontal overflow of ${overflow}px`);

  console.log(`\n=== ${vp.name} (${vp.width}x${vp.height}) ===`);
  if (messages.length === 0) console.log("no console errors or warnings");
  for (const m of messages) console.log(m);
  problems += messages.filter((m) => !m.startsWith("[warning]")).length;
  await context.close();
}

await browser.close();
console.log(`\nScreenshots: ${outDir}`);
process.exitCode = problems > 0 ? 1 : 0;
