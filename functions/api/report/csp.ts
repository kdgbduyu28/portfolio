// Cloudflare Pages Function: POST /api/report/csp
//
// CSP violation reports from the apps' Content-Security-Policy(-Report-Only) headers, in both formats:
//   application/csp-report    (report-uri)  {"csp-report": {...}}
//   application/reports+json  (report-to)   [{"type": "csp-violation", "body": {...}}]
// Stored deduplicated by (directive, blocked host, document origin) with a count. Reports from
// pages outside the apps' origins are dropped. Always answers 204. Read them on /stats.

import { parseCspReports } from '../../_lib/reports.ts';

interface Env {
  DB?: D1Database;
}

const MAX_BODY = 64_000;

// The Reporting API preflights cross-origin deliveries; this endpoint only ever writes, so any origin is fine.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
};

const done = () => new Response(null, { status: 204, headers: { ...CORS, 'cache-control': 'no-store' } });

export const onRequestOptions: PagesFunction<Env> = async () => done();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) return done();
  const text = await request.text();
  if (!text || text.length > MAX_BODY) return done();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return done();
  }
  const violations = parseCspReports(body);
  if (!violations.length) return done();

  const now = Date.now();
  const stmt = env.DB.prepare(
    `INSERT INTO csp_reports (directive, blocked_host, document_origin, count, first_seen, last_seen, sample)
     VALUES (?1, ?2, ?3, 1, ?4, ?4, ?5)
     ON CONFLICT (directive, blocked_host, document_origin)
     DO UPDATE SET count = count + 1, last_seen = excluded.last_seen, sample = COALESCE(excluded.sample, sample)`,
  );
  try {
    await env.DB.batch(violations.map((v) => stmt.bind(v.directive, v.blockedHost, v.documentOrigin, now, v.sample)));
  } catch (err) {
    console.error('csp report insert failed', err);
  }
  return done();
};
