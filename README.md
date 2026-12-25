# Portfolio

Tim Borja's portfolio site: case studies with live demos, work history, skills tied to the projects that prove them, the résumé and technical portfolio as PDFs, and a contact form.

<p align="center">
  <img src="docs/screenshot.png" alt="The portfolio site on a desktop browser" width="72%">
  <img src="docs/screenshot-mobile.png" alt="The portfolio site on a phone" width="22%">
</p>

Built with [Astro](https://astro.build) and Tailwind CSS 4. Every page is static HTML, so it's fast and search engines can read it. The contact form is the only server code: one Cloudflare Pages Function.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npx astro check    # type check
```

## Where things live

| To change… | Edit |
|---|---|
| Name, headline, email, GitHub, LinkedIn, PDF links | `src/data/site.ts` |
| Work history and education | `src/data/experience.ts` |
| Team members (the Team section is off the home page while it's one person; add `<Team />` back in `src/pages/index.astro`) | `src/data/team.ts` |
| A project's case study | `src/content/projects/<slug>.md` (file name = URL) |
| Skills list and their groups | `src/data/projects.ts` (`SKILL_GROUPS`) |
| Colours and fonts | `src/styles/global.css` |
| Contact form email sending | `functions/api/contact.ts` |

### Adding a project

Copy one of the files in `src/content/projects/`, change the frontmatter, and write the story below it. The schema is in `src/content.config.ts`. Each project is shown like an app:

- **Icon:** `iconImage` (a real app icon) or `glyph` (a drawn symbol on the `accent` colour). `shortName` is the label under it on the home-screen phone.
- **Screens:** `device` is `phone`, `tablet` or `browser`, and `screens` lists real screenshots (`image`, 390×844 at 2×, in `src/assets/projects/`) or drawn mocks (`mock`, from `src/components/mocks`). A screen can override `device`. For screenshots, `bar` sets the phone status bar colour so it blends into the top of the image.
- **Live demo:** `embed: true` with a `live` URL adds "Try it live" (case page) and "Run live" (hero phone), which load the real web build in the frame.
- **Store page details:** `category`, `platforms`, `stats` (the info strip), `highlights`, `stack`, and optional `architecture` rows.

A project's `skills` must use the names in `SKILL_GROUPS` to show up under that skill. `team` lists member ids from `src/data/team.ts`.

Drawn tablet and desktop screens are laid out at 1024px wide and scaled to their frame, so they look like real screenshots at any size.

### Health platform data

D-Touch and the campus food platform are shown with drawn mocks (`src/components/mocks/`). Every name, order and record in them is made up. Never put screenshots of the live systems here.

### Résumé and portfolio PDFs

`public/resume.pdf` and `public/portfolio.pdf` are the downloadable versions. Their sources are `pdf/resume.html` and `pdf/portfolio.html` (shared styles in `pdf/pdf.css`); after editing, run `./scripts/build-pdfs.sh` to print them with headless Chrome, then release. Short links to share: `/resume` and `/portfolio` (set in `public/_redirects`).

To update one, replace the file and redeploy; keep the file names. Clear `resume` or `portfolio` in `src/data/site.ts` to hide its buttons.

The Experience section on the home page (`src/data/experience.ts`) is copied from the résumé, so update both together.

## Contact form

Spam protection, checked on the server in this order (`functions/api/contact.ts`):

1. **Honeypot:** a hidden field only bots fill in.
2. **Time on the form:** anything sent under 3 seconds after the page loaded is dropped.
3. **Cloudflare Turnstile:** the "Verify you are human" check, re-verified with Cloudflare on every message.

Messages caught by 1 or 2 get a fake "sent" reply, so bots learn nothing. If sending fails, the visitor keeps their text and gets an "Email it instead" button that opens their mail app with the message filled in.

Until a Turnstile site key is set, the contact page shows an email button instead of the form.

### Turning it on

1. **Turnstile widget.** Cloudflare dashboard → Turnstile → Add widget. Hostnames: `timothy-borja.pages.dev` and `localhost`. Widget mode: **Managed**. You get a site key and a secret key.
2. **Resend.** Sign up at [resend.com](https://resend.com) with the inbox that should receive messages, and create an API key (sending access is enough). Without a verified domain, Resend only sends to that sign-up address, which is all this form needs.
3. **Site key** (public; it ends up in the page HTML): put it in `.env` as `PUBLIC_TURNSTILE_SITE_KEY=…` (see `.env.example`).
4. **Secrets**, stored in Cloudflare. Run each and paste the value when asked:

   ```bash
   npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name timothy-borja
   npx wrangler pages secret put RESEND_API_KEY --project-name timothy-borja
   npx wrangler pages secret put CONTACT_TO --project-name timothy-borja
   npx wrangler pages secret put CONTACT_FROM --project-name timothy-borja
   ```

   `CONTACT_TO` is your Resend sign-up email. `CONTACT_FROM` is `Portfolio <onboarding@resend.dev>`, or an address on your own domain once it's verified in Resend.
5. **Redeploy:** `./scripts/release.sh`.

Messages arrive with Reply-To set to the visitor, so hitting reply answers them.

### Testing locally

Cloudflare's test keys always pass: build with `PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run build`, put `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` and the other three values in `.dev.vars`, then run `npx wrangler pages dev dist`.

## Analytics

The site counts its own page views and clicks; no third-party script, no cookies, no IPs stored.

- **What's sent:** every page view (page transitions included) and every click on a link or button go to `/api/track` (`functions/api/track.ts`) as a beacon from `src/layouts/Base.astro`. A link's name is its `data-track` attribute if it has one, else its text.
- **What's stored** (Cloudflare D1, table in `migrations/0001_events.sql`): page, click label and link, external referrer host, country, device type, and a visitor hash that changes daily (hash of a secret + date + IP + browser; the IP itself is never kept). Bots are dropped by user agent.
- **Reading it:** open [/stats](https://timothy-borja.pages.dev/stats) and enter your `STATS_KEY`. It's kept in that browser, and that browser stops being counted. The page is `noindex` and not in the sitemap.

### Error and CSP reports from the apps

The site also collects reports from the other live apps; both show on /stats (last 7 days, grouped).

- **`POST /api/report/error`** (`functions/api/report/error.ts`): JSON `{app, message, stack?, url?, ua?, release?}`. `app` must be one of `APPS` in `functions/_lib/reports.ts`; message is cut to 500 chars, stack to 4000. CORS allows the apps' `*.pages.dev` origins (and their preview deploys, and localhost). 10 reports per IP per minute (429 after that). Answers 204 when stored.
- **`POST /api/report/csp`** (`functions/api/report/csp.ts`): takes `application/csp-report` (report-uri) and `application/reports+json` (report-to). Stored once per (directive, blocked host, page origin) with a count. Reports from pages outside the apps' origins are dropped.
- Tables in `migrations/0002_reports.sql`.

### Monitoring

`.github/workflows/monitor.yml` runs `monitor/check.mjs` every 6 hours (and on demand): each live app is loaded in headless Chromium (HTTP 200, no uncaught page errors, body text, HSTS + nosniff headers) and the Kita and Sukat APIs' health routes are pinged. A failing target gets one open issue, `Monitor: <name> failing`, which is closed when it passes again. Run it locally with `node monitor/check.mjs` (after `npx playwright install chromium`).

### Turning it on (once)

```bash
npx wrangler d1 create portfolio-analytics
```

Paste the `database_id` it prints into `wrangler.toml` (replacing `REPLACE_WITH_D1_DATABASE_ID`), then:

```bash
npx wrangler d1 migrations apply portfolio-analytics --remote
```

```bash
npx wrangler pages secret put STATS_KEY --project-name timothy-borja
```

Use a long random value for the key (`openssl rand -hex 24`), then redeploy with `./scripts/release.sh`. With `wrangler.toml` present, Pages reads bindings from it instead of the dashboard; secrets are unaffected.

### Testing locally

```bash
npx wrangler d1 migrations apply portfolio-analytics --local
```

Put `STATS_KEY=dev` in `.dev.vars`, run `npm run build && npx wrangler pages dev dist`, browse a few pages, then open `/stats` with key `dev`. Helper tests: `node --test tests/*.test.ts`.

## Tests

CI runs all of these on every pull request and push to `main` (`.github/workflows/ci.yml`).

- **Type check:** `npx astro check`.
- **Unit tests** (`tests/`): the functions' input handling, with `node --test --experimental-strip-types tests/*.test.ts`.
- **Browser tests** (`e2e/`, Playwright and axe): every page in the built sitemap is checked for WCAG 2.1 AA in light and dark, one `h1`, a title and description, script errors, and sideways scrolling at 320 px. They also look for broken internal links, anchors and files, and cover the phone tab bar by keyboard and the contact form (sent, server error, offline).

The browser tests use the built site in `dist/`, block every outside request and stub `/api/contact`, so nothing is sent:

```bash
npx playwright install chromium
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run build
npm run test:e2e
```

That build has Turnstile's test key in it, so build again before deploying (`./scripts/release.sh` does).

## Deploy

```bash
./scripts/release.sh              # build + deploy to Cloudflare Pages
./scripts/release.sh --no-deploy  # build only
```

The Pages project is `timothy-borja` (override with `PAGES_PROJECT=…`), served at https://timothy-borja.pages.dev. If you rename it or add a custom domain, update `url` in `src/data/site.ts` and the sitemap line in `public/robots.txt`.
