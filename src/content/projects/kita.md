---
title: Kita
shortName: Kita
category: Finance · AI copilot
platforms: [Web]
iconImage: ../../assets/projects/kita-icon.png
device: browser
screens:
  - { image: ../../assets/projects/kita-overview.png, caption: 'Overview: a month from gross sales to net, and what each channel still owes' }
  - { image: ../../assets/projects/kita-exceptions.png, caption: 'Exceptions found by reconciliation: a short payout, a fee charged twice, a return with no refund' }
  - { image: ../../assets/projects/kita-taxes.png, caption: 'Taxes: RR 16-2023 withholding per platform and quarter, checked against the BIR 2307s on file' }
  - { image: ../../assets/projects/kita-forecast.png, caption: 'A 13-week payout forecast and a borrowing capacity with every line of the formula shown' }
  - { image: ../../assets/projects/kita-phone.png, device: phone, caption: 'On a phone: the same overview, laid out for one hand', bar: '#ffffff', barText: dark }
tagline: Where a Philippine online seller's money went, across Shopee, Lazada, TikTok Shop and their own store, with an AI copilot that has to show its sources
summary: Kita ("earnings" in Filipino) gives an online seller one honest view of their money. It reconciles Shopee, Lazada and TikTok Shop reports, payment gateways and bank deposits into one ledger, flags short payouts, double-charged fees and missing refunds, checks the 1% withholding tax against BIR Form 2307s, forecasts the next 13 weeks of cash and shares a report with a lender. On top sits an AI copilot that answers questions like "why was my Lazada payout lower?" from the ledger, and the AI around it (report column mapping, 2307 reading, product matching) is built so code, not the model, decides what's true. All demo data is synthetic.
year: 2026
status: Live
order: 3
featured: true
accent: '#0F8A4B'
live: https://kita-ph-aa0.pages.dev
repo: https://github.com/kdgbduyu28/Kita
role: Sole engineer. Product design, data model, reconciliation, AI features, evals and deployment.
stack: [Python 3.12, FastAPI, SQLAlchemy 2, Alembic, PostgreSQL 17, pgvector, Row Level Security, sqlglot, fastembed, LlamaIndex, MCP, Ollama, Gemini API, Claude API, React, TypeScript, Vite, Tailwind, TanStack Query, Recharts, pytest, Vitest, Playwright, axe, GitHub Actions, Render, Supabase, Cloudflare Pages]
skills: [AI agents & LLMs, Search & retrieval, Python APIs (Django, FastAPI), Supabase & PostgreSQL, Database security (RLS), Dashboards & admin portals, React & TypeScript, Accessibility, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 'A hand-written agent loop (about 150 lines, no framework) that works on Ollama, Gemini or Claude: one schema-validated step at a time, read-only tools, and every peso amount in an answer must appear in a tool result or it retries and warns'
  - 'Safe text-to-SQL: sqlglot allows a single SELECT over read-only views, run as a read-only role inside the seller''s row-level security, with a 5 s timeout and a 200-row cap; 30 attack queries are refused in CI'
  - 'Changes only by approval: the copilot can draft one of four allow-listed actions, the seller approves it, and the same code as the app''s buttons runs it; ids must come from a tool result and the summary is written by code, not the model'
  - 'Hybrid RAG over the help guides: Postgres full-text search plus pgvector, merged with reciprocal rank fusion and re-ranked by a cross-encoder'
  - 'The model maps report columns but never does arithmetic: every imported row must reconcile or the mapping is rejected, across 40 generated report layouts in English and Filipino'
  - 'An eval set for every AI feature, graded against the demo generator''s known answers, with a score table per model so model choices are measured, not assumed'
  - 'Reconciliation in integer centavos finds short payouts, two payouts in one deposit, stuck COD remittances and fees charged twice, each explained in plain language'
  - 'Playwright tests open the demo in a real browser and check each page they visit for WCAG 2.1 A and AA problems with axe'
  - 'An MCP server exposes the same read-only tools to Claude Desktop or any MCP client, per-seller and under the same row-level security'
stats:
  - { value: '333', label: 'backend and frontend tests' }
  - { value: '30', label: 'SQL attack queries refused' }
  - { value: '6', label: 'eval sets on known answers' }
---

## The idea

A Filipino online seller can sell on Shopee, Lazada, TikTok Shop and their own website in the same week. Each platform pays out on its own schedule, takes its own commission, vouchers and shipping fees, and since 2024 withholds 1% tax under RR 16-2023. Working out whether every payout was right, which deposits are still missing and whether the tax certificates match is a spreadsheet job most sellers never finish. Lenders who fund these sellers have the same problem from the other side.

I built Kita to do that job, and to try AI features where a wrong answer costs real money, so they have to be checkable.

## What I built

**Overview** shows a month as a waterfall from gross sales through vouchers, commission, fees, shipping, refunds and withholding to net, and what each channel still owes. **Ledger** lists every money event with an order drawer. **Channels** imports Shopee, Lazada and TikTok Shop reports in any column layout, and has connectors for PayMongo, Xendit, Shopify, Xero and, not switched on yet, TikTok Shop. **Exceptions** lists what reconciliation found, each with a plain explanation and an "Ask AI" button, and sums up each week in pesos with the 2307s to chase. **Taxes** compares withholding per platform and quarter with the 2307s on file, with an upload that reads a 2307's fields. **Forecast** projects 13 weeks of payouts and an illustrative borrowing capacity, and **Share** gives a lender a link as a web page, JSON API or PDF, with expiry, a view log and revoke.

The **Copilot** answers questions from the ledger with citations and can suggest a change for the seller to approve. It never writes anything itself.

## How the AI is kept honest

- **One provider interface** with adapters for Ollama (local, free), Gemini's free tier (synthetic demo data only) and Claude (only with a key the visitor pastes, never stored). A router retries an invalid answer once, falls back on errors and rate limits, and logs metadata, never content.
- **Code checks the model.** Column mappings must reconcile row by row; 2307 fields are checked for TIN format, a single-quarter period and the 1% relationship; product matches under 0.85 go to review; anomaly flags come from statistics, and the model only explains them.
- **The copilot is read-only.** Its SQL runs as a role that can only read `copilot.*` views, inside the seller's row-level security. Its proposals run through the same functions as the app's buttons, only after a click.
- **Evals and feedback.** Each feature has an eval built on the demo generator's ground truth. Thumbs-down answers and seller corrections become eval candidates for review.

## How it's built

FastAPI and SQLAlchemy on Postgres 17 with pgvector. Money is integer centavos, dates are Manila dates, and every seller table has forced row-level security with the seller set per transaction. A deterministic generator builds a year of a demo bag shop with planted problems: a ₱1,204.00 short payout, a double shipping fee, a stuck COD remittance, a missing and a wrong 2307. The React dashboard is served from Cloudflare Pages, which proxies `/api` to the API on Render so session cookies stay first-party. GitHub Actions run the tests, migrations, a nightly demo reset and the sync tick.

**Riding out a sleeping server.** The API is on a free plan that sleeps when nobody uses it, and it refused most of the scheduled sync calls while it slept. The host also turns away GitHub's own servers while the API sleeps, so the sync job wakes it through the website, as a visitor would, waits longer if the server asks, backs off on 429 and 502, and only then runs the sync, which is safe to repeat. The dashboard does the same for people: it says the server is waking up, retries by itself and opens when it's ready, instead of falling back to the sign-in page.

**Repairing old imports.** An early version of the importer kept one row per order and fee type, so a second item or a later refund was lost. Sellers can check an earlier report against their ledger, see exactly which rows are missing and what the total becomes, and add them with one click. Anything unclear is shown as a conflict and left alone, existing entries are never changed, and running it twice adds nothing.

**A slow query that wasn't slow.** Rebuilding the demo took 19 seconds of work. The queries and indexes were fine, but Postgres had no statistics for rows loaded moments earlier and joined them one by one. Running `ANALYZE` right after the load brought it to 7.

**Browser tests.** Nine Playwright tests run in CI against a real API and a freshly seeded database, from sign-in, imports and payout problems to the lender's PDF and the waking-up screen. Each one also runs axe, and the contrast and labeling problems it found are fixed.

## Where it stands

Live at [kita-ph-aa0.pages.dev](https://kita-ph-aa0.pages.dev): click "Try the demo" (the free API sleeps when idle, so the first load can take a minute). Reconciliation, exceptions, taxes, forecasts and lender links all work on the demo. The copilot and "Ask AI" haven't been checked against a real model yet, so on the live demo they don't answer. Nor have the PayMongo, Xendit, Shopify and Xero connectors been run against their test APIs. The TikTok Shop connector is written from TikTok's public documentation and tested against a fake TikTok, and stays hidden until an app is approved. Fee rates are illustrative, and nothing here is tax or credit advice.
