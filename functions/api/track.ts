// Cloudflare Pages Function: POST /api/track
//
// Receives page views and clicks from the beacon in src/layouts/Base.astro and stores them in D1.
// Always answers 204, whatever happens, so the page never waits on or learns anything from it.
// No cookies, no IPs stored: the visitor column is a hash that changes every day.

import { parseEvent, isBot, deviceOf, visitorId } from '../_lib/analytics.ts';

interface Env {
  DB?: D1Database;
  STATS_KEY?: string;
}

const done = () => new Response(null, { status: 204 });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) return done();
  const ua = request.headers.get('user-agent') ?? '';
  if (isBot(ua)) return done();

  // sendBeacon posts text/plain; ignore anything large.
  const text = await request.text();
  if (text.length > 4000) return done();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return done();
  }

  const event = parseEvent(body, new URL(request.url).host);
  if (!event) return done();

  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const country = (request.cf?.country as string | undefined) ?? null;

  try {
    await env.DB.prepare(
      'INSERT INTO events (ts, day, type, path, label, target, referrer, country, device, visitor) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(
        now.getTime(),
        day,
        event.type,
        event.path,
        event.label,
        event.target,
        event.referrer,
        country,
        deviceOf(ua),
        await visitorId(env.STATS_KEY ?? 'portfolio', day, ip, ua),
      )
      .run();
  } catch (err) {
    console.error('track insert failed', err);
  }
  return done();
};
