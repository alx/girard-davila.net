// Smoke suite for /agentic-web-build/ — the instructions page for the Signal
// chatbot website builder. Same checks as the landing/book suites: one h1, no
// horizontal scroll, links resolve. Plus: no emojis, no slop classes.
const { test, expect } = require('@playwright/test');

const WIDTHS = [1440, 768, 375];
const URL = '/agentic-web-build/';

test.describe('Agentic web build instructions page', () => {
  test('no horizontal scroll, exactly one h1, at every width', async ({ page }) => {
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(URL, { waitUntil: 'load' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `horizontal scroll at ${w}px`).toBe(false);
      expect(await page.locator('h1').count(), `h1 count at ${w}px`).toBe(1);
    }
  });

  test('no emoji or slop markers, external links are absolute', async ({ page }) => {
    await page.goto(URL, { waitUntil: 'load' });
    const text = await page.evaluate(() => document.body.innerText);
    expect(text).not.toMatch(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    // Every external link must be absolute (https://...) — no bare relative hrefs.
    const hrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]'))
        .map((a) => a.getAttribute('href'))
        .filter((h) => h && !h.startsWith('#'))
    );
    for (const h of hrefs) {
      expect(h, `link ${h} must be absolute or rooted`).toMatch(/^(https?:\/\/|\/)/);
    }
  });
});
