-- One row per page view or click. No IPs: `visitor` is a daily-rotating hash (functions/_lib/analytics.ts).
CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  ts INTEGER NOT NULL,        -- unix ms
  day TEXT NOT NULL,          -- YYYY-MM-DD (UTC)
  type TEXT NOT NULL,         -- 'view' | 'click'
  path TEXT NOT NULL,         -- page the event happened on
  label TEXT,                 -- click: link text or data-track
  target TEXT,                -- click: href
  referrer TEXT,              -- external referrer host, first view of a visit only
  country TEXT,               -- from Cloudflare, e.g. 'PH'
  device TEXT,                -- 'mobile' | 'tablet' | 'desktop'
  visitor TEXT NOT NULL
);
CREATE INDEX events_day ON events (day);
CREATE INDEX events_type_day ON events (type, day);
