# Portfolio Analytics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Count page views and clicks on the portfolio and show them on a private `/stats` page.

**Architecture:** A tiny inline script in `Base.astro` beacons `view`/`click` events to a Pages
Function (`/api/track`) that writes rows to Cloudflare D1. `/api/stats` aggregates them behind a
bearer key; `src/pages/stats.astro` renders the result client-side.

**Tech Stack:** Astro 7 (static), Cloudflare Pages Functions, D1, `node --test` (type stripping).

**Spec:** `docs/superpowers/specs/2026-12-15-analytics-design.md`

## Global Constraints

- No cookies; never store IPs; referrer stored as external host only.
- Visitor id = first 16 hex chars of SHA-256(`${STATS_KEY}:${day}:${ip}:${ua}`) — rotates daily.
- `days` accepted values: 7, 30, 90 (anything else → 30).
- Owner opt-out: `localStorage['analytics:off'] === '1'` → no events sent.
- `/stats` is `noindex` and excluded from the sitemap.
- String limits: path 200, label 80, target 300.
- No commit, no deploy until the owner says so (owner preference overrides "frequent commits").

## Review Focus

- Bots/crawlers (Googlebot, HeadlessChrome, curl) → no row written.
- Garbage/oversized JSON to `/api/track` → 204, nothing written, no 500.
- Internal referrer (same host) → stored as null, not as a referrer.
- Wrong/missing key on `/api/stats` → 401, no data.
- ClientRouter navigation → exactly one view per page, including the first load.

---

### Task 1: Pure helpers

**Files:** Create `functions/lib/analytics.ts`, Test `functions/lib/analytics.test.ts`;
Modify `functions/tsconfig.json` (`allowImportingTsExtensions: true`).

**Produces:**
- `type TrackEvent = { type: 'view' | 'click'; path: string; label: string | null; target: string | null; referrer: string | null }`
- `parseEvent(body: unknown, ownHost: string): TrackEvent | null`
- `isBot(ua: string): boolean`
- `deviceOf(ua: string): 'mobile' | 'tablet' | 'desktop'`
- `visitorId(secret: string, day: string, ip: string, ua: string): Promise<string>`
- `clampDays(v: string | null): 7 | 30 | 90`

- [ ] Tests: parseEvent rejects non-object / bad type / path not starting with `/`; clips label to 80;
  external referrer `https://www.linkedin.com/feed` → `www.linkedin.com`; same-host referrer → null;
  isBot true for Googlebot/HeadlessChrome/curl, false for Chrome UA; deviceOf iPhone → mobile,
  iPad → tablet, Mac Chrome → desktop; visitorId 16 hex chars, stable for same input, differs by day;
  clampDays('7')→7, ('abc')→30.
- [ ] Run `node --test functions/lib/` → FAIL, implement, → PASS.

### Task 2: Storage + `/api/track`

**Files:** Create `migrations/0001_events.sql`, `wrangler.toml`, `functions/api/track.ts`.

- [ ] `events(id INTEGER PK, ts INTEGER, day TEXT, type TEXT, path TEXT, label TEXT, target TEXT, referrer TEXT, country TEXT, device TEXT, visitor TEXT)` + indexes on `(day)`, `(type, day)`.
- [ ] `wrangler.toml`: `name = "timothy-borja"`, `pages_build_output_dir = "dist"`, `compatibility_date`, `[[d1_databases]] binding = "DB" database_name = "portfolio-analytics"`.
- [ ] `onRequestPost`: body via `request.text()` (beacon sends text/plain) → JSON.parse in try;
  bots/invalid → 204; insert row with `request.cf?.country`; always 204.

### Task 3: `/api/stats`

**Files:** Create `functions/api/stats.ts`.

- [ ] `onRequestGet`: 401 unless `Authorization: Bearer ${STATS_KEY}`; `days = clampDays(...)`;
  one `DB.batch` returning `{ days, totals: {views, visitors, clicks}, daily: [{day, views, visitors}], pages, clicks: [{label, target, n}], referrers, countries, devices }` (top 10 each); `cache-control: no-store`.

### Task 4: Client tracker

**Files:** Modify `src/layouts/Base.astro`.

- [ ] Inline script: on `astro:page-load` send view (path + `document.referrer` on first load only);
  on document click (capture), nearest `a[href]` or `button[type=submit]` → click with label
  (`data-track` ?? text) and target (href). Skip if opt-out flag. `navigator.sendBeacon('/api/track', JSON)`.

### Task 5: `/stats` page

**Files:** Create `src/pages/stats.astro`; Modify `src/layouts/Base.astro` (`noindex` prop),
`astro.config.mjs` (sitemap filter).

- [ ] Key prompt (stored in localStorage `analytics:key`), sets opt-out flag, 7/30/90 toggle,
  totals tiles, views-per-day bar chart (inline SVG), top lists as bars, "forget key" button.

### Task 6: Verify + docs

- [ ] `npm run build`, `wrangler d1 migrations apply portfolio-analytics --local`,
  `wrangler pages dev dist` with `.dev.vars` `STATS_KEY=dev`; browse pages, click links, open
  `/stats` → numbers match. README section "Analytics" with the one-time live setup commands.
