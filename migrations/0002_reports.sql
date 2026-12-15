-- Error and CSP reports from the live apps (functions/api/report/error.ts, functions/api/report/csp.ts).

-- One row per client-side error. `ip_hash` is a daily-rotating hash used only for the
-- per-IP rate limit; the IP itself is never stored.
CREATE TABLE error_reports (
  id INTEGER PRIMARY KEY,
  ts INTEGER NOT NULL,        -- unix ms
  day TEXT NOT NULL,          -- YYYY-MM-DD (UTC)
  app TEXT NOT NULL,          -- allowlisted app id, e.g. 'pabili'
  message TEXT NOT NULL,      -- max 500 chars
  stack TEXT,                 -- max 4000 chars
  url TEXT,                   -- page the error happened on
  ua TEXT,                    -- user agent
  release TEXT,               -- app version / commit
  country TEXT,               -- from Cloudflare, e.g. 'PH'
  ip_hash TEXT NOT NULL
);
CREATE INDEX error_reports_day ON error_reports (day);
CREATE INDEX error_reports_ip_ts ON error_reports (ip_hash, ts);

-- CSP violations, deduplicated: one row per (directive, blocked host, document origin).
CREATE TABLE csp_reports (
  id INTEGER PRIMARY KEY,
  directive TEXT NOT NULL,        -- effective directive, e.g. 'script-src-elem'
  blocked_host TEXT NOT NULL,     -- host of the blocked URL, or 'inline' / 'eval' / 'data' / ...
  document_origin TEXT NOT NULL,  -- origin of the page that reported it
  count INTEGER NOT NULL DEFAULT 1,
  first_seen INTEGER NOT NULL,    -- unix ms
  last_seen INTEGER NOT NULL,     -- unix ms
  sample TEXT,                    -- last source file:line seen, for context
  UNIQUE (directive, blocked_host, document_origin)
);
CREATE INDEX csp_reports_last_seen ON csp_reports (last_seen);
