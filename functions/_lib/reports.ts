// Pure helpers for the report endpoints (functions/api/report/error.ts, functions/api/report/csp.ts).
// No Cloudflare APIs here, so tests/reports.test.ts can run them under plain Node.

/** Apps allowed to send error reports. */
export const APPS = [
  'abot',
  'bayarin',
  'gawain',
  'habulan',
  'kanta',
  'kita',
  'lipad',
  'pabili',
  'portfolio',
  'presyo',
  'sukat',
  'upa',
  'health',
] as const;
export type AppId = (typeof APPS)[number];

/** Cloudflare Pages projects whose pages (and preview deploys) may post reports from a browser. */
const PAGES_PROJECTS = [
  'abot-ph',
  'bayarin-3q5',
  'gawain-ccn',
  'habulan',
  'kita-ph-aa0',
  'lipad',
  'pabili',
  'presyo',
  'sukat-insights',
  'upa-ph',
  'timothy-borja',
  'rowphpatient',
  'rowphdoctor',
  'rowphassistant',
  'rowphadmin',
];

const PAGES_ORIGIN = new RegExp(`^https://([a-z0-9-]+\\.)?(${PAGES_PROJECTS.join('|')})\\.pages\\.dev$`);
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;

/** True for the apps' own origins (production, preview deploys, local dev). */
export const isAllowedOrigin = (origin: string | null): boolean =>
  !!origin && (PAGES_ORIGIN.test(origin) || LOCAL_ORIGIN.test(origin));

export const LIMITS = { message: 500, stack: 4000, url: 500, ua: 300, release: 60 } as const;
/** Error reports accepted per IP per minute. */
export const RATE_PER_MINUTE = 10;

const str = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string') return null;
  const s = v.trim().slice(0, max);
  return s || null;
};

export type ErrorReport = {
  app: AppId;
  message: string;
  stack: string | null;
  url: string | null;
  ua: string | null;
  release: string | null;
};

export type ParseResult = { ok: true; report: ErrorReport } | { ok: false; status: 400 | 403; error: string };

/** Validates and truncates an error report body. */
export function parseErrorReport(body: unknown): ParseResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, status: 400, error: 'Expected a JSON object.' };
  const b = body as Record<string, unknown>;
  if (typeof b.app !== 'string' || !(APPS as readonly string[]).includes(b.app)) {
    return { ok: false, status: 403, error: 'Unknown app.' };
  }
  const message = str(b.message, LIMITS.message);
  if (!message) return { ok: false, status: 400, error: 'message is required.' };
  return {
    ok: true,
    report: {
      app: b.app as AppId,
      message,
      stack: str(b.stack, LIMITS.stack),
      url: str(b.url, LIMITS.url),
      ua: str(b.ua, LIMITS.ua),
      release: str(b.release, LIMITS.release),
    },
  };
}

export type CspViolation = { directive: string; blockedHost: string; documentOrigin: string; sample: string | null };

/** 'inline', 'eval', 'data', 'blob', a host, or 'unknown'. */
export function blockedHostOf(blocked: unknown): string {
  if (typeof blocked !== 'string' || !blocked.trim()) return 'unknown';
  const b = blocked.trim();
  if (/^[a-z-]+$/i.test(b)) return b.toLowerCase().slice(0, 40); // inline, eval, wasm-eval, self, trusted-types-policy
  try {
    const u = new URL(b);
    if (u.host) return u.host.toLowerCase().slice(0, 120);
    return u.protocol.replace(':', '').slice(0, 20) || 'unknown'; // data:, blob:
  } catch {
    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(b);
    return scheme ? scheme[1].toLowerCase().slice(0, 20) : 'unknown';
  }
}

const directiveOf = (effective: unknown, violated: unknown): string | null => {
  const raw = typeof effective === 'string' && effective ? effective : typeof violated === 'string' ? violated.split(' ')[0] : '';
  const d = raw.trim().toLowerCase();
  return /^[a-z-]{2,40}$/.test(d) ? d : null;
};

const originOf = (u: unknown): string | null => {
  if (typeof u !== 'string') return null;
  try {
    return new URL(u).origin;
  } catch {
    return null;
  }
};

const sampleOf = (file: unknown, line: unknown): string | null => {
  const f = typeof file === 'string' ? file.slice(0, 200) : '';
  if (!f) return null;
  return typeof line === 'number' ? `${f}:${line}` : f;
};

/** Max violations taken from one request. */
export const MAX_CSP_PER_REQUEST = 20;

/**
 * Accepts both formats: `application/csp-report` ({"csp-report": {...}}, from report-uri)
 * and `application/reports+json` ([{type: "csp-violation", body: {...}}], from report-to).
 * Reports from pages outside the apps' origins are dropped.
 */
export function parseCspReports(body: unknown): CspViolation[] {
  const out: CspViolation[] = [];
  const push = (v: CspViolation | null) => {
    if (v && out.length < MAX_CSP_PER_REQUEST) out.push(v);
  };

  if (Array.isArray(body)) {
    for (const r of body) {
      if (!r || typeof r !== 'object') continue;
      const rep = r as Record<string, unknown>;
      if (rep.type !== 'csp-violation' || !rep.body || typeof rep.body !== 'object') continue;
      const b = rep.body as Record<string, unknown>;
      push(build(b.effectiveDirective, b.violatedDirective, b.blockedURL, b.documentURL ?? rep.url, b.sourceFile, b.lineNumber));
    }
  } else if (body && typeof body === 'object' && 'csp-report' in body) {
    const b = (body as Record<string, unknown>)['csp-report'];
    if (b && typeof b === 'object') {
      const c = b as Record<string, unknown>;
      push(build(c['effective-directive'], c['violated-directive'], c['blocked-uri'], c['document-uri'], c['source-file'], c['line-number']));
    }
  }
  return out;
}

function build(effective: unknown, violated: unknown, blocked: unknown, documentUrl: unknown, file: unknown, line: unknown): CspViolation | null {
  const directive = directiveOf(effective, violated);
  const documentOrigin = originOf(documentUrl);
  if (!directive || !documentOrigin || !isAllowedOrigin(documentOrigin)) return null;
  return { directive, blockedHost: blockedHostOf(blocked), documentOrigin, sample: sampleOf(file, line) };
}
