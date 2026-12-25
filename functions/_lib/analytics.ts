// Pure helpers for the analytics endpoints (functions/api/track.ts, functions/api/stats.ts).
// No Cloudflare APIs here, so tests/analytics.test.ts can run them under plain Node.

export type TrackEvent = {
  type: 'view' | 'click';
  path: string;
  label: string | null;
  target: string | null;
  referrer: string | null;
};

const clip = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string') return null;
  // Arrow glyphs on links ("Source ↗") are decoration, not part of the name.
  const s = v.replace(/[↗↘→←↑↓]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  return s || null;
};

// A mailto link can carry a whole message ("Email it instead" on the contact form); keep only the address.
const linkTarget = (v: unknown): string | null =>
  clip(typeof v === 'string' && /^mailto:/i.test(v) ? v.split('?')[0] : v, 300);

/** Host of an external referrer; null for our own site, junk, or nothing. */
const referrerHost = (v: unknown, ownHost: string): string | null => {
  if (typeof v !== 'string' || !v) return null;
  try {
    const host = new URL(v).host.toLowerCase();
    return host && host !== ownHost.toLowerCase() ? host.slice(0, 120) : null;
  } catch {
    return null;
  }
};

/** Validates a beacon body. Returns null for anything that isn't a well-formed view or click. */
export function parseEvent(body: unknown, ownHost: string): TrackEvent | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  if (b.type !== 'view' && b.type !== 'click') return null;
  if (typeof b.path !== 'string' || !b.path.startsWith('/') || b.path.startsWith('//')) return null;
  return {
    type: b.type,
    path: b.path.slice(0, 200),
    label: b.type === 'click' ? clip(b.label, 80) : null,
    target: b.type === 'click' ? linkTarget(b.target) : null,
    referrer: referrerHost(b.referrer, ownHost),
  };
}

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|fetch|curl|wget|python|axios|node-fetch|go-http|java\/|httpclient|scrapy|phantom|selenium|puppeteer|playwright/i;

/** Crawlers, link unfurlers, scripts and empty user agents. */
export const isBot = (ua: string): boolean => !ua || BOT.test(ua);

export function deviceOf(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/iPad|Tablet|(Android(?!.*Mobile))/i.test(ua)) return 'tablet';
  if (/Mobi|iPhone|iPod|Android/i.test(ua)) return 'mobile';
  return 'desktop';
}

/** Anonymous per-day visitor id: the IP is hashed with a secret and the date, never stored. */
export async function visitorId(secret: string, day: string, ip: string, ua: string): Promise<string> {
  const data = new TextEncoder().encode(`${secret}:${day}:${ip}:${ua}`);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(hash.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function clampDays(v: string | null): 7 | 30 | 90 {
  return v === '7' ? 7 : v === '90' ? 90 : 30;
}
