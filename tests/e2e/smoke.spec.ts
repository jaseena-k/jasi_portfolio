import { expect, skipPreloader, test } from "./fixtures";

test.describe("first load", () => {
  test("preloader shows the wordmark and hands off to the hero", async ({ page, consoleErrors }) => {
    await page.goto("/");
    const preloader = page.locator("[data-preloader]");
    await expect(preloader).toBeVisible();
    await expect(preloader).toHaveAccessibleName(/Loading Jaseena K/);
    await expect(preloader).toBeHidden({ timeout: 8000 });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Hello, I.m\s*Jaseena K/);
    // Second visit in the same session skips it.
    await page.reload();
    await expect(page.locator("[data-preloader]")).toBeHidden();
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("navigation", () => {
  test.beforeEach(async ({ page }) => {
    await skipPreloader(page);
  });

  test("renders every section with its heading", async ({ page, consoleErrors }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Jaseena K | Junior Software Engineer");
    for (const id of ["home", "about", "skills", "experience", "projects", "approach", "education", "contact"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(page.getByRole("heading", { level: 3, name: "Contextify" })).toBeAttached();
    await expect(page.getByText("Under development").first()).toBeAttached();
    await expect(page.getByText("My contributions within a larger platform")).toBeAttached();
    expect(consoleErrors).toEqual([]);
  });

  test("desktop nav scrolls to sections and marks the active one", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop navigation");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const [label, id] of [
      ["Projects", "projects"],
      ["Skills", "skills"],
      ["Contact", "contact"],
    ] as const) {
      await nav.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
      await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "location");
    }
  });

  test("mobile menu opens, navigates and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile navigation");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: /Experience/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#experience$/);
    await expect(page.locator("#experience")).toBeInViewport();
  });

  test("hero CTA works and no private contact data is published", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Explore Projects" }).click();
    await expect(page).toHaveURL(/#projects$/);
    // No phone number anywhere on the page, and no tel: links.
    expect(await page.locator("body").innerText()).not.toMatch(/7025935597|\+91/);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    // The CV (which contains the phone number) is no longer served; resumes are requested by email.
    expect((await page.request.get("/cv/Jaseena-K-CV.pdf")).status()).toBe(404);
    const request = page.getByRole("link", { name: /Request Resume/ }).first();
    await expect(request).toHaveAttribute("href", /^mailto:jaseenajas596@gmail\.com\?subject=Resume%20request$/);
  });

  test("the page never scrolls horizontally", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const viewport = page.viewportSize()!;
    const width = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth));
    expect(width).toBeLessThanOrEqual(viewport.width + 1);
  });
});

test.describe("tech stack", () => {
  test("layers open one at a time as the visitor scrolls through the section", async ({ page, consoleErrors }) => {
    await skipPreloader(page);
    await page.goto("/");
    const explorer = page.locator("#skills [data-mode]");
    // Both test viewports are tall enough for the pinned, scroll-driven list.
    await expect(explorer).toHaveAttribute("data-mode", /^(full|focus)$/);
    const track = page.locator("#skills [data-eco-track]");
    await expect(track).toHaveAttribute("data-step", /\d/);
    const geo = await track.evaluate((el) => ({
      top: el.getBoundingClientRect().top + window.scrollY,
      pinTop: parseFloat(getComputedStyle(el.querySelector("[data-eco-pinned]")!).top),
      step: Number(el.getAttribute("data-step")),
    }));
    const expanded = page.locator("#skills h3 button[aria-expanded=true]");

    // Approaching: the section is in view but every layer is still collapsed.
    await page.evaluate((y) => window.scrollTo(0, y), geo.top - 600);
    await expect(expanded).toHaveCount(0);

    const layers = ["Frontend", "Backend", "Database & Vector Search", "AI & LLM", "Cloud & DevOps", "Dev Tools"];
    for (const [i, name] of layers.entries()) {
      await page.evaluate((y) => window.scrollTo(0, y), geo.top - geo.pinTop + (i + 0.5) * geo.step);
      await expect(expanded).toHaveCount(1);
      await expect(expanded).toHaveText(`${String(i + 1).padStart(2, "0")} ${name}`);
    }

    // Scrolling back up reverses it.
    await page.evaluate((y) => window.scrollTo(0, y), geo.top - geo.pinTop + 1.5 * geo.step);
    await expect(expanded).toHaveText("02 Backend");
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("projects", () => {
  test("a card opens its details dialog and Escape closes it", async ({ page, consoleErrors }) => {
    await skipPreloader(page);
    await page.goto("/#projects");
    const trigger = page.getByRole("button", { name: /View details about Repo Quest/ });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Repo Quest" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Under development").first()).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "My contributions" })).toBeAttached();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await skipPreloader(page);
    await page.goto("/#contact");
  });

  async function fill(page: import("@playwright/test").Page) {
    await page.getByLabel("Name", { exact: true }).fill("E2E Tester");
    await page.getByLabel("Email", { exact: true }).fill("e2e@example.com");
    await page.getByLabel("Subject", { exact: true }).fill("Smoke test");
    await page.getByLabel("Message", { exact: true }).fill("Automated end-to-end check of the contact form.");
  }

  test("validates required fields", async ({ page }) => {
    await page.getByRole("button", { name: /Send Message/ }).click();
    await expect(page.getByText("Enter your name, at least 2 characters.")).toBeVisible();
    await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  });

  test("tells visitors the truth when no email service is configured", async ({ page }) => {
    await fill(page);
    const [response] = await Promise.all([
      page.waitForResponse("**/api/contact"),
      page.getByRole("button", { name: /Send Message/ }).click(),
    ]);
    expect(response.status()).toBe(503);
    await expect(page.getByText("Message not sent")).toBeVisible();
    await expect(page.getByText("Message sent.")).toHaveCount(0);
  });

  test("shows success when delivery is confirmed", async ({ page }) => {
    await page.route("**/api/contact", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, id: "e2e" }) }),
    );
    await fill(page);
    await page.getByRole("button", { name: /Send Message/ }).click();
    await expect(page.getByText("Message sent.")).toBeVisible();
  });
});
