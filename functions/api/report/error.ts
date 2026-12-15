// Cloudflare Pages Function: POST /api/report/error
//
// Client-side error reports from the live apps. Body (JSON, sent as application/json or text/plain):
//   { app, message, stack?, url?, ua?, release? }
// `app` must be one of APPS in functions/_lib/reports.ts. message is cut to 500 chars, stack to 4000.
// Browsers may post from the apps' own *.pages.dev origins (CORS); native apps send no Origin.
// At most RATE_PER_MINUTE reports per IP per minute. Read them on /stats.

import { parseErrorReport, isAllowedOrigin, RATE_PER_MINUTE } from '../../_lib/reports.ts';
import { visitorId } from '../../_lib/analytics.ts';

interface Env {
  DB?: D1Database;
  STATS_KEY?: string;
}

const MAX_BODY = 16_000;

const cors = (origin: string | null): Record<string, string> =>
  origin && isAllowedOrigin(origin)
    ? {
        'access-control-allow-origin': origin,
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type',
        'access-control-max-age': '86400',
        vary: 'Origin',
      }
    : { vary: 'Origin' };

const reply = (origin: string | null, status: number, error?: string) =>
  new Response(error ? JSON.stringify({ error }) : null, {
    status,
    headers: { ...cors(origin), 'cache-control': 'no-store', ...(error ? { 'content-type': 'application/json' } : {}) },
  });

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  const origin = request.headers.get('origin');
  return reply(origin, isAllowedOrigin(origin) ? 204 : 403);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const origin = request.headers.get('origin');
  // Browsers always send Origin on a cross-origin POST; a foreign one is refused outright.
  if (origin && !isAllowedOrigin(origin) && origin !== new URL(request.url).origin) {
    return reply(origin, 403, 'Origin not allowed.');
  }
  if (!env.DB) return reply(origin, 503, 'Reports are not set up.');

  const text = await request.text();
  if (text.length > MAX_BODY) return reply(origin, 413, 'Body too large.');
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply(origin, 400, 'Body must be JSON.');
  }
  const parsed = parseErrorReport(body);
  if (!parsed.ok) return reply(origin, parsed.status, parsed.error);
  const r = parsed.report;

  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const ipHash = await visitorId(env.STATS_KEY ?? 'portfolio', day, ip, 'report');

  try {
    const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM error_reports WHERE ip_hash = ? AND ts > ?')
      .bind(ipHash, now.getTime() - 60_000)
      .first<{ n: number }>();
    if ((recent?.n ?? 0) >= RATE_PER_MINUTE) return reply(origin, 429, 'Too many reports.');

    await env.DB.prepare(
      'INSERT INTO error_reports (ts, day, app, message, stack, url, ua, release, country, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(
        now.getTime(),
        day,
        r.app,
        r.message,
        r.stack,
        r.url,
        r.ua ?? request.headers.get('user-agent')?.slice(0, 300) ?? null,
        r.release,
        (request.cf?.country as string | undefined) ?? null,
        ipHash,
      )
      .run();
  } catch (err) {
    console.error('error report insert failed', err);
    return reply(origin, 500, 'Could not store the report.');
  }
  return reply(origin, 204);
};
