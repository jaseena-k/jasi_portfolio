import AxeBuilder from "@axe-core/playwright";
import { expect, skipPreloader, test } from "./fixtures";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test.describe("accessibility (axe, WCAG 2.1 AA)", () => {
  test("home page has no violations", async ({ page }) => {
    await skipPreloader(page);
    await page.emulateMedia({ reducedMotion: "reduce" }); // settle reveals so axe sees final colours
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Expand every disclosure so collapsed content is audited too.
    for (const button of await page.locator("button[aria-expanded=false][aria-controls]").all()) {
      if (await button.isVisible()) await button.click();
    }
    // Scroll the whole page so scroll-triggered reveals finish; otherwise axe
    // measures text mid-fade and reports transient contrast failures.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1500);
    const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
    expect(summary).toEqual([]);
  });

  test("an open project dialog has no violations", async ({ page }) => {
    await skipPreloader(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#projects");
    await page.getByRole("button", { name: /View details about Contextify/ }).click();
    await expect(page.getByRole("dialog", { name: "Contextify" })).toBeVisible();
    await page.waitForTimeout(800);
    const results = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(WCAG).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });

  test("404 page has no violations", async ({ page }) => {
    await page.goto("/this-page-does-not-exist");
    const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test("respects reduced motion: the hero portrait does not loop", async ({ page }) => {
    await skipPreloader(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForTimeout(1500);
    const iterations = await page.locator(".float-bob").evaluate((el) => getComputedStyle(el).animationIterationCount);
    expect(iterations).toBe("1");
    // The tech stack does not pin or open layers on scroll; it is a plain click-to-open list.
    await expect(page.locator("#skills [data-mode]")).toHaveAttribute("data-mode", "manual");
  });

  test("keyboard users can reach main content via the skip link", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard");
    await skipPreloader(page);
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
  });
});

test.describe("SEO", () => {
  test("metadata, canonical, Open Graph and Person structured data", async ({ page }) => {
    await skipPreloader(page);
    await page.goto("/");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Junior Software Engineer/);
    // Next.js normalises the "/" canonical to the bare origin.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    await expect(page.locator('link[rel="icon"]').first()).toBeAttached();

    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(ld["@type"]).toBe("Person");
    expect(ld.name).toBe("Jaseena K");
    expect(ld.image.url).toMatch(/\/images\/jaseena-k-portrait\.jpg$/);
  });

  test("robots, sitemap, manifest and OG image are served", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toMatch(/Sitemap: .*\/sitemap\.xml/);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("<loc>");

    expect((await request.get("/manifest.webmanifest")).status()).toBe(200);

    const og = await request.get("/opengraph-image");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
  });

  test("unknown routes return the custom 404", async ({ page }) => {
    const response = await page.goto("/missing-page");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("404");
    await expect(page.getByRole("link", { name: "Back to Home" })).toHaveAttribute("href", "/");
  });
});
