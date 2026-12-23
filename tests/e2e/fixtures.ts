import { test as base, expect, type Page } from "@playwright/test";

/** Skip the once-per-session preloader for tests that aren't about it. */
export async function skipPreloader(page: Page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("jk-preloaded", "1");
    } catch {
      /* ignore */
    }
  });
}

/** Collects console errors and uncaught exceptions for the whole test. */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const text = msg.text();
      // The contact API answers 503 by design when no email service is configured.
      if (/status of 503/.test(text)) return;
      errors.push(text);
    });
    await provide(errors);
  },
});

export { expect };
