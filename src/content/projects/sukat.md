---
title: Sukat
shortName: Sukat
category: Market research · Data dashboards
platforms: [Web]
iconImage: ../../assets/projects/sukat-icon.png
device: browser
screens:
  - { image: ../../assets/projects/sukat-dashboard.png, caption: 'Dashboard: NPS trends, breakdowns and the brand funnel, with "under the hood" timings' }
  - { image: ../../assets/projects/sukat-brand.png, caption: 'A brand page: funnel and NPS by month, with significant changes ringed' }
  - { image: ../../assets/projects/sukat-compare.png, caption: 'Compare two groups: every brand side by side, real differences flagged' }
  - { image: ../../assets/projects/sukat-api.png, caption: 'The Django REST Framework API, documented with OpenAPI and Swagger UI' }
  - { image: ../../assets/projects/sukat-phone.png, device: phone, caption: 'On a phone: filters, movers and NPS by month, in dark mode', bar: '#09090b', barText: light }
tagline: Survey insights for UK car buyers, from a Django REST API that stays fast on millions of rows
summary: Sukat ("measure" in Filipino) turns a large table of survey answers into dashboards people can filter and share. You can follow brand funnels and NPS month by month, weight results to the UK population, compare groups, build crosstabs, read and search what people wrote, and get findings written out in plain English. It shows which changes are real and which are noise. A Django REST Framework API over Postgres does the work, reading pre-aggregated summary tables so dashboards answer in milliseconds instead of scanning ten million ratings. All data is generated.
year: 2026
status: Live
order: 3.2
featured: true
accent: '#4F46E5'
live: https://sukat-insights.pages.dev
repo: https://github.com/kdgbduyu28/Sukat
role: Sole engineer. Data model, API, statistics, dashboard and deployment.
stack: [Python 3.12, Django 5.2, Django REST Framework, drf-spectacular, PostgreSQL, psycopg 3, Gunicorn, React 19, TypeScript, Vite, Tailwind, TanStack Query, Recharts, pytest, Vitest, Playwright, axe, GitHub Actions, Render, Neon, Cloudflare Pages]
skills: [Python APIs (Django, FastAPI), React & TypeScript, Dashboards & admin portals, PostgreSQL & database design, Accessibility, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 'Summary tables cut the brand funnel from 707 ms to 44 ms on 10M ratings, and tests prove they give exactly the same numbers as the raw data'
  - 'Changes and group differences are marked only when they pass a z test (90, 95 or 99%), with margins of error shaded on every brand chart'
  - Rim weighting (raking) to the UK population, with significance tests on the effective base, (Σw)² / Σw²
  - 'Open-ended comments coded into themes and searchable with Postgres full-text search: stemming, web syntax, ranking, a GIN index'
  - A monthly CSV import that validates the whole file, bulk-loads with COPY, re-weights, rebuilds summaries and sends a Django signal that alerts brand watchers
  - Answers cached under a data version, sent with ETags (304 Not Modified) and Server-Timing headers
  - 'Insights written as sentences, crosstabs, a loyalty and switching matrix, a head-to-head view and a sample size calculator'
  - 'Charts that work without color or sight: lines differ by dash as well as color, and each chart is also described in words'
  - Every view lives in the URL, so a filtered dashboard can be shared as a link; free hosting end to end on Render, Neon and Cloudflare Pages
stats:
  - { value: '10M', label: 'ratings, locally' }
  - { value: '16×', label: 'faster funnel from summaries' }
  - { value: '250+', label: 'backend and frontend tests' }
---

## The idea

Market-research platforms run continuous surveys and sell dashboards on top: who knows a brand, who would consider it, how loyal its owners are, broken down by age, region or the car people drive. The hard parts are speed on very large tables, and honesty about small samples and random noise. I built Sukat to work through both, in Django.

## What I built

A **dashboard** with NPS by month, breakdowns and the brand funnel (aware → would consider → prefer), filtered by month, age, gender, region, fuel type and current brand, with a switch that weights everything to the UK population and another for a 3-month rolling average. An **Insights** page writes the findings out as sentences. Each **brand page** shows its funnel and NPS with margins of error, who drives it, how its owners feel, what they say in their own words, and notes you pin to months. There are **crosstabs**, a **loyalty and switching** matrix, **head-to-head** brand comparisons, a **market** view of brand shares and the fuel mix, a searchable **comments** page, a **data dictionary** with a sample size calculator, and a **System** page showing table sizes and cache hit rates. Every chart exports to CSV, and it works on a phone, in dark mode and with a keyboard.

The generated survey has stories to find: EV ownership rises from 5% to 25% over two years, one brand's consideration halves from a given month, brands appeal to different people, and loyal owners are the ones who score their brand highly.

## How it works

- **Summary tables:** respondents and ratings pre-counted per month × brand × profile, rebuilt with one `INSERT … SELECT … GROUP BY` after each load. Their size depends on the number of combinations, not respondents, so dashboard time stays flat as data grows. The API falls back to the raw tables only when a summary can't answer, and says so.
- **Statistics:** each point carries its base size. A change or gap is flagged only when |z| passes the chosen level with at least 50 people a side; weighted results use the effective base.
- **Search:** comments are coded into themes on the way in and searched with Postgres full-text search behind a GIN index.
- **Caching:** answers are cached under a data version that every rebuild bumps, and sent with ETags, so a browser that already has an answer gets a 304 with no body.
- **API:** Django REST Framework with token auth, one shared filter serializer, a consistent `{data, meta}` envelope and OpenAPI docs. Each "Try the demo" visitor gets a temporary account.
- **Tests:** 217 pytest tests against a real Postgres, including raw-equals-summary checks on every metric, 34 Vitest tests for the dashboard, and 64 Playwright tests that use the real app and scan its pages with axe, all in GitHub Actions.

## Where it stands

Live at [sukat-insights.pages.dev](https://sukat-insights.pages.dev) with 100,000 generated respondents (the 1M-respondent dataset runs locally). Click "Try the demo" on the sign-in page.
