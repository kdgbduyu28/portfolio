import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { LIVE, PAGES } from './site.ts';

/**
 * WCAG 2.1 A and AA. The drawn app screens are pictures (role="img" with a description), so the
 * small text inside them isn't measured.
 */
async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    // It counts the tiny text inside the drawn screens as each link's visible label.
    .disableRules(['label-content-name-mismatch'])
    .exclude('[role="img"] > *')
    .analyze();
  return violations.flatMap((v) =>
    v.nodes.map((n) => `${v.id}: ${n.html.slice(0, 160)} (${n.any[0]?.message ?? n.all[0]?.message ?? n.none[0]?.message ?? v.help})`),
  );
}

/** Opens a page and waits until its size observers have run. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

for (const path of [...PAGES, '/404.html']) {
  test(`page ${path}`, async ({ page }) => {
    await open(page, path);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/\S/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
    if (path !== '/404.html') {
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', LIVE + path);
    }
    for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) {
      expect(() => JSON.parse(json), 'structured data is valid JSON').not.toThrow();
    }

    expect(await scan(page), 'light').toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page, path);
    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await scan(page), 'dark').toEqual([]);
  });

  test(`page ${path} at 320 px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, path);
    const { width, wide } = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      wide: document.documentElement.scrollWidth,
    }));
    expect(wide, 'page is wider than the screen').toBeLessThanOrEqual(width);
    expect(await scan(page)).toEqual([]);
  });
}
