# Portfolio analytics (views + clicks) — short design

**Intent.** Timothy wants to know how many people view the portfolio and what they click — mainly
for job hunting: is the résumé opened, which projects get attention, where visitors come from.

**Goals.** Page views (incl. ClientRouter navigations), clicks on links/downloads/PDFs/contact,
rough daily-unique visitors, referrers, countries, device; a private `/stats` page.
**Non-goals.** Per-person tracking, session replay, heatmaps, real-time.
**Anti-goals.** Cookies or consent banners, storing IPs, third-party scripts, slowing the site,
the owner's own visits inflating numbers.

**Approaches considered.**
1. *Own tracker* — Pages Function + Cloudflare D1 + private `/stats`. Free, no new account, views
   and clicks, a showcase piece. Needs a one-time D1 create + binding. **Picked.**
2. *Cloudflare Web Analytics* — one toggle, but views only, no clicks.
3. *Hosted (Umami/GoatCounter/PostHog)* — views + clicks, polished UI, but another account and a
   third-party script.

**Design.**
- `public/` none; client script in `Base.astro` sends `navigator.sendBeacon('/api/track', …)` on
  `astro:page-load` (view) and on clicks of `a`, `button[type=submit]` (click: label + href + page).
  Label = `data-track` attribute if present, else link text, trimmed to 80 chars.
- `functions/api/track.ts`: validates/clips input, drops bots by user-agent. Owner opt-out is a
  `localStorage` flag checked client-side (no cookies), so the owner's browser never sends events.
  Country from `request.cf.country`, device from UA, referrer host only (external only).
  Visitor = SHA-256(daily salt + IP + UA) truncated; salt rotates daily, IP never stored.
- D1 table `events(ts, day, type, path, label, target, referrer, country, device, visitor)`.
- `functions/api/stats.ts`: `GET ?days=7|30|90` with `Authorization: Bearer <STATS_KEY>`;
  returns aggregates (totals, per-day views/uniques, top pages, top clicks, referrers, countries,
  devices).
- `src/pages/stats.astro`: `noindex`, asks for the key once (kept in localStorage), sets the
  owner opt-out flag, renders the aggregates with simple inline SVG/bars in the site's style.
- Config: `wrangler.toml` with `pages_build_output_dir = "dist"` and the D1 binding `DB`;
  `STATS_KEY` as a Pages secret. Migration file in `migrations/`.

**Left to the builder.** Exact chart styling, retention (none for now), local dev via
`wrangler pages dev` with a local D1.
