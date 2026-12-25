import { expect, test } from './fixtures.ts';
import { LIVE, PAGES, REDIRECT_TARGETS } from './site.ts';

test('internal links, anchors and files all exist', async ({ page, request, baseURL }) => {
  test.setTimeout(180_000);
  const local = new URL(baseURL!).origin;
  const ids = new Map<string, Set<string>>();
  const found = new Map<string, string>(); // address → a page it's on

  for (const path of PAGES) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const seen = await page.evaluate(() => {
      const all = (selector: string, attribute: string) =>
        [...document.querySelectorAll(selector)].map((el) => el.getAttribute(attribute) ?? '');
      return {
        ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
        urls: [
          ...all('a[href], link[href]', 'href'),
          ...all('img[src], script[src], source[src]', 'src'),
          ...all('img[srcset], source[srcset]', 'srcset').flatMap((set) => set.split(', ').map((s) => s.trim().split(' ')[0])),
          ...all('meta[property="og:image"], meta[property="og:url"]', 'content'),
        ],
      };
    });
    ids.set(path, new Set(seen.ids));
    for (const raw of seen.urls) {
      const url = new URL(raw, local + path);
      // Links written with the live address are checked in this build too.
      const own = url.origin === LIVE ? new URL(url.pathname + url.search + url.hash, local) : url;
      if (own.origin === local && !found.has(own.href)) found.set(own.href, path);
    }
  }
  for (const target of REDIRECT_TARGETS) found.set(new URL(target, local).href, '_redirects');

  const broken: string[] = [];
  for (const [href, from] of found) {
    const url = new URL(href);
    const res = await request.get(url.origin + url.pathname);
    if (!res.ok()) {
      broken.push(`${url.pathname} (${res.status()}), on ${from}`);
    } else if (url.hash) {
      const target = ids.get(new URL(res.url()).pathname);
      if (!target?.has(decodeURIComponent(url.hash.slice(1)))) broken.push(`${url.pathname}${url.hash} (no such anchor), on ${from}`);
    }
  }
  expect(broken).toEqual([]);
});

test('an unknown address gets the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page doesn't exist.");
});
