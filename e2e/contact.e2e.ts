import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';

const MESSAGE = 'Hello Tim, I have a project to talk about.';

const form = (page: Page) => ({
  name: page.getByLabel('Your name'),
  email: page.getByLabel('Email', { exact: true }),
  message: page.getByLabel('Message', { exact: true }),
  send: page.getByRole('button', { name: 'Send message' }),
  status: page.locator('[data-status]'),
  fallback: page.getByRole('link', { name: 'Email it instead' }),
});

async function fill(page: Page) {
  await page.goto('/contact/');
  const f = form(page);
  await expect(f.send, 'build with PUBLIC_TURNSTILE_SITE_KEY set, or there is no form').toBeVisible();
  await f.name.fill('Ana Reyes');
  await f.email.fill('ana@example.com');
  await f.message.fill(MESSAGE);
  return f;
}

test('sends, thanks and clears the form', async ({ page }) => {
  let sent: Record<string, string> = {};
  await page.route('**/api/contact', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  const f = await fill(page);
  await f.send.focus();
  await page.keyboard.press('Enter');

  await expect(f.status).toContainText('Your message is on its way');
  await expect(f.message).toHaveValue('');
  await expect(f.send).toBeFocused();
  await expect(f.fallback).toBeHidden();
  expect(sent).toMatchObject({ name: 'Ana Reyes', email: 'ana@example.com', message: MESSAGE, website: '' });
  expect(Number(sent.elapsed)).toBeGreaterThan(0);
});

test('a server error keeps the message and offers email', async ({ page }) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 502, json: { error: "Your message couldn't be sent right now." } }),
  );
  const f = await fill(page);
  await f.send.click();

  await expect(f.status).toContainText("couldn't be sent right now");
  await expect(f.message).toHaveValue(MESSAGE);
  await expect(f.fallback).toBeVisible();
  await expect(f.fallback).toHaveAttribute('href', new RegExp(`^mailto:.*${encodeURIComponent(MESSAGE)}`));
  await expect(f.send).not.toHaveAttribute('aria-disabled');
});

test('offline says so in plain words', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.abort('internetdisconnected'));
  const f = await fill(page);
  await f.send.click();

  await expect(f.status).toContainText("Couldn't reach the server. Check your connection.");
  await expect(f.message).toHaveValue(MESSAGE);
  await expect(f.fallback).toBeVisible();
});

test('missing details are named, marked and focused', async ({ page }) => {
  const f = await fill(page);
  await f.email.fill('ana@example');
  await f.message.fill('Call me');
  await f.send.click();

  await expect(f.status).toContainText('valid email address');
  await expect(f.status).toContainText('at least 10 characters');
  await expect(f.email).toBeFocused();
  await expect(f.email).toHaveAttribute('aria-invalid', 'true');
  await expect(f.name).not.toHaveAttribute('aria-invalid');
  await f.email.fill('ana@example.com');
  await expect(f.email).not.toHaveAttribute('aria-invalid');
});
