// Cloudflare Pages Function: GET /api/stats?days=7|30|90
//
// Aggregates for the private /stats page. Needs `Authorization: Bearer <STATS_KEY>`;
// STATS_KEY is a secret on the Pages project (README → Analytics).

import { clampDays } from '../_lib/analytics.ts';

interface Env {
  DB?: D1Database;
  STATS_KEY?: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const TOP = 10;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB || !env.STATS_KEY) return json({ error: "Analytics isn't set up yet." }, 503);
  if (request.headers.get('authorization') !== `Bearer ${env.STATS_KEY}`) {
    return json({ error: 'Wrong key.' }, 401);
  }

  const days = clampDays(new URL(request.url).searchParams.get('days'));
  // Inclusive of today: 7 days = today and the 6 before it (UTC).
  const since = new Date(Date.now() - (days - 1) * 86_400_000).toISOString().slice(0, 10);

  const q = (sql: string) => env.DB!.prepare(sql).bind(since);
  const [totals, daily, pages, clicks, referrers, countries, devices] = await env.DB.batch([
    q(`SELECT
         SUM(type = 'view') AS views,
         COUNT(DISTINCT CASE WHEN type = 'view' THEN day || visitor END) AS visitors,
         SUM(type = 'click') AS clicks
       FROM events WHERE day >= ?1`),
    q(`SELECT day, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors
       FROM events WHERE type = 'view' AND day >= ?1 GROUP BY day ORDER BY day`),
    q(`SELECT path AS name, COUNT(*) AS n FROM events
       WHERE type = 'view' AND day >= ?1 GROUP BY path ORDER BY n DESC LIMIT ${TOP}`),
    q(`SELECT label, target, path, COUNT(*) AS n FROM events
       WHERE type = 'click' AND day >= ?1 GROUP BY label, target, path ORDER BY n DESC LIMIT ${TOP * 2}`),
    q(`SELECT referrer AS name, COUNT(*) AS n FROM events
       WHERE type = 'view' AND referrer IS NOT NULL AND day >= ?1 GROUP BY referrer ORDER BY n DESC LIMIT ${TOP}`),
    q(`SELECT country AS name, COUNT(DISTINCT day || visitor) AS n FROM events
       WHERE type = 'view' AND country IS NOT NULL AND day >= ?1 GROUP BY country ORDER BY n DESC LIMIT ${TOP}`),
    q(`SELECT device AS name, COUNT(DISTINCT day || visitor) AS n FROM events
       WHERE type = 'view' AND day >= ?1 GROUP BY device ORDER BY n DESC`),
  ]);

  // Error and CSP reports from the apps (functions/api/report/*): always the last 7 days, grouped.
  const weekAgo = Date.now() - 7 * 86_400_000;
  const [errors, csp] = await env.DB.batch([
    env.DB.prepare(
      `SELECT app, message, COUNT(*) AS n, MAX(ts) AS last_ts,
              (SELECT e2.url FROM error_reports e2 WHERE e2.app = e.app AND e2.message = e.message ORDER BY e2.ts DESC LIMIT 1) AS url,
              (SELECT e2.release FROM error_reports e2 WHERE e2.app = e.app AND e2.message = e.message ORDER BY e2.ts DESC LIMIT 1) AS release
       FROM error_reports e WHERE ts >= ?1 GROUP BY app, message ORDER BY n DESC, last_ts DESC LIMIT 50`,
    ).bind(weekAgo),
    env.DB.prepare(
      `SELECT directive, blocked_host, document_origin, count AS n, last_seen AS last_ts, sample
       FROM csp_reports WHERE last_seen >= ?1 ORDER BY count DESC, last_seen DESC LIMIT 50`,
    ).bind(weekAgo),
  ]);

  const t = (totals.results[0] ?? {}) as Record<string, number | null>;
  return json({
    days,
    since,
    totals: { views: t.views ?? 0, visitors: t.visitors ?? 0, clicks: t.clicks ?? 0 },
    daily: daily.results,
    pages: pages.results,
    clicks: clicks.results,
    referrers: referrers.results,
    countries: countries.results,
    devices: devices.results,
    errors: errors.results,
    csp: csp.results,
  });
};
