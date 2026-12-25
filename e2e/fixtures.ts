import { expect, test as base } from '@playwright/test';

// The only other hosts the pages may ask for by themselves. They are blocked too, so the tests see
// the fallback fonts and no Turnstile widget.
const KNOWN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'challenges.cloudflare.com'];

export const test = base.extend<{ guard: void }>({
  // Runs for every test: nothing leaves this machine, and no page may throw.
  guard: [
    async ({ page, context, baseURL }, run) => {
      const outside: string[] = [];
      const crashes: string[] = [];
      const local = new URL(baseURL!).origin;
      await context.route(
        (url) => /^https?:$/.test(url.protocol) && url.origin !== local,
        (route) => {
          const url = route.request().url();
          if (!KNOWN.includes(new URL(url).host)) outside.push(url);
          return route.abort();
        },
      );
      page.on('pageerror', (e) => crashes.push(e.message));

      await run();

      expect(crashes, 'errors thrown in the page').toEqual([]);
      expect(outside, 'requests to other hosts').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
