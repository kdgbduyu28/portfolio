import { expect, test } from './fixtures.ts';

test('skip link moves to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('a focused project card shows an outline', async ({ page }) => {
  await page.goto('/projects/');
  await page.getByRole('group', { name: 'Filter by skill' }).getByRole('button').last().focus();
  await page.keyboard.press('Tab');
  const card = page.getByRole('article').first();
  await expect(card.getByRole('heading').getByRole('link')).toBeFocused();
  await expect(card).toHaveCSS('outline-style', 'solid');
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the tab bar replaces the top menu and works by keyboard', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Main' });
    await expect(menu).toHaveCount(1); // the top menu is hidden
    await expect(menu.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

    await page.getByRole('contentinfo').getByRole('link').last().focus();
    await page.keyboard.press('Tab');
    await expect(menu.getByRole('link', { name: 'Home' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(menu.getByRole('link', { name: 'Projects' })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("Everything I've built.");
    await expect(menu.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
    await expect(menu.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });
});

test('home-screen apps open, run live, close and reopen by keyboard', async ({ page }) => {
  await page.route('https://gawain-ccn.pages.dev/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Live app</title><p>Hello</p>' }),
  );
  await page.goto('/');
  const icon = page.getByRole('button', { name: 'Open Gawain' });
  const app = page.locator('[data-app="gawain"]');
  const back = app.getByRole('button', { name: 'Back to home screen' });
  const run = app.getByRole('button', { name: 'Run live' });

  await icon.focus();
  await page.keyboard.press('Enter');
  await expect(back).toBeFocused();

  await run.focus();
  await page.keyboard.press('Enter');
  await expect(run).toBeHidden();
  await expect(app.locator('iframe')).toHaveCount(1);
  await expect(back).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(app).toBeHidden();
  await expect(icon).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(app.locator('iframe')).toHaveCount(0);
  await expect(run).toBeVisible();
  await expect(app.getByRole('link', { name: 'Case study' })).toBeVisible();
});
