---
title: Daloy
shortName: Daloy
category: Logistics · Integrations
platforms: [Web]
iconImage: ../../assets/projects/daloy-icon.png
device: browser
screens:
  - { image: ../../assets/projects/daloy-overview.png, caption: 'Overview: orders in and shipped, failure rate, dead letters, connection health and queue depths' }
  - { image: ../../assets/projects/daloy-order.png, caption: 'One order: its timeline, every workflow step and every message, joined by correlation id' }
  - { image: ../../assets/projects/daloy-dead-letter.png, caption: 'A dead letter: what failed on each attempt, ready to replay, edit and replay, or discard with a reason' }
  - { image: ../../assets/projects/daloy-chaos.png, caption: 'The chaos panel: break any simulated partner, or run a scenario, and watch Daloy recover' }
  - { image: ../../assets/projects/daloy-phone.png, device: phone, caption: 'The brand portal on a phone: only that brand''s orders, with no internals', bar: '#ffffff', barText: dark }
tagline: An integration hub for a 3PL, where every order reaches the warehouse and the courier, or waits for a person to fix and replay it
summary: Daloy ("flow" in Filipino) sits between a fictional Philippine 3PL's client brands and the systems that ship their orders. Orders arrive from Shopify webhooks, a Shopee-like marketplace's signed API and a retailer's SOAP purchase orders. Daloy runs each one through the warehouse and courier as a saga with undo steps, sends tracking and stock back to every channel, and parks anything that keeps failing as a dead letter that staff can inspect, edit and replay. Brands can also plug in directly through a public REST API and signed webhooks. Every partner is a simulator with a chaos panel, so failures can be caused on purpose. All data is synthetic.
year: 2026
status: In progress
order: 3.25
featured: true
accent: '#1D64B8'
repo: https://github.com/kdgbduyu28/Daloy
role: Sole engineer. Architecture, messaging, workflow engine, connectors, simulators and dashboard.
stack: [Node.js 24, TypeScript, Fastify 5, TypeBox, OpenAPI 3.1, HMAC webhooks, PostgreSQL, Kysely, Row Level Security, RabbitMQ, amqplib, XSLT, AES-256-GCM, OpenTelemetry, PHP, WooCommerce, PHPUnit, React 19, Vite, TanStack Query, Tailwind, Vitest, Playwright, axe, GitHub Actions, Cloudflare Pages]
skills: [Messaging & integrations, Node.js & GraphQL, PostgreSQL & database design, Database security (RLS), Dashboards & admin portals, React & TypeScript, Observability, Accessibility, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 'A transactional outbox: an order change and the messages it causes are saved together, then published with confirms, so a crash can repeat a message but never lose one'
  - 'Idempotent consumers record each message id in the same transaction as the work, so duplicate deliveries do nothing'
  - 'Retries on RabbitMQ delay queues (30 s, 2 min, 10 min, 1 h); permanent errors and the fifth failure are parked as dead letters for staff to replay'
  - 'Its own workflow engine runs the fulfillment saga: reserve, warehouse, label, ship, with undo steps when an order is cancelled halfway'
  - 'Connectors for a Shopify-style GraphQL store, a marketplace with signed requests and single-use token refresh, and a SOAP retailer mapped through XSLT'
  - 'Partner credentials sealed with AES-256-GCM and never sent back to the browser; an XSLT is tested on a sample order before it can be saved'
  - 'A chaos panel breaks any simulated partner with 500s, timeouts, 429 storms, duplicate or out-of-order webhooks'
  - 'A public REST API for brands: hashed per-brand API keys that run under that brand''s row-level security, Idempotency-Key on order creation, rate limits, keyset paging and an OpenAPI reference generated from the same schemas the server validates with'
  - 'Partner webhooks written in the same transaction as the change, HMAC-signed, retried for up to 6 hours, resendable, and refused on private addresses (SSRF) both on save and before every delivery'
  - 'OpenTelemetry tracing follows one order from the HTTP request through the outbox and RabbitMQ to the partner call, with retries in the same trace and no customer data in the spans'
  - 'Alerts before it is too late: when a quarter of an order''s time to ship is left, when it runs out, and when a partner starts failing well above its usual rate'
  - 'Field mapping without code: staff choose which of a shop''s fields fill each order field, and preview it on a sample order'
  - 'A WooCommerce plugin in PHP sends a shop''s orders in the background with retries, checks webhook signatures, and writes tracking back to the order'
  - 'Failure triage: fixed rules name the likely cause of a dead letter or failing partner with a runbook of next steps, and confirmed causes are kept to find similar failures'
  - 'Driving that chaos found two real bugs: retries sent to every queue, and a connection-pool deadlock; both now have tests'
stats:
  - { value: '486', label: 'API and dashboard tests' }
  - { value: '5', label: 'simulated partners' }
  - { value: '4', label: 'retry tiers before a dead letter' }
---

## The idea

Third-party logistics companies store and ship goods for many brands. Their integration teams spend their days on what breaks: a courier that times out, a webhook that arrives twice, an order cancelled after it was packed. I built Daloy to work through those failures properly, in TypeScript on RabbitMQ and Postgres.

## What I built

An **API and workers** that take orders from three kinds of sales channel and run each one through a fulfillment workflow. A **dashboard** for the 3PL's support staff and engineers: an overview, every order's timeline and messages, dead letters to replay or discard, connection health with write-only credentials, SKU mappings, alerts and an audit log. A **brand portal** where each client sees only its own orders and stock, enforced by Postgres row-level security. A **public API** with API keys and webhooks, for brands that would rather integrate than log in. Five **simulated partners**, mounted in the same server, with a chaos panel and ready-made scenarios.

## How it works

- **Outbox and relay:** writes and their messages share one transaction; a relay publishes them with publisher confirms.
- **Consumers:** at-least-once delivery, deduplicated by message id. Failures go to retry tiers, then to a parking queue copied into Postgres.
- **Workflow engine:** each order's run is locked and versioned, so out-of-order events are retried, not misapplied. Cancelling runs the undo steps in reverse.
- **Tracing (off by default):** the trace context is saved in the outbox row with the message, so it survives the queue and any crash in between. Spans hold ids, partner names and status codes, never payloads, addresses, URLs or error messages, and tests check that.
- **Watching for trouble:** each order gets a ship-by time, 24 hours by default and adjustable per brand. A brand's late orders share one alert, so a stopped warehouse doesn't send hundreds. Once there are enough calls to judge by, a partner is reported when at least half of them fail, or when a fifth do and that's double its usual rate. Once it's back, staff can replay all of that partner's dead letters in one step.
- **Field mapping:** on a Shopify or marketplace connection, an order field can be filled from up to three of the shop's fields, such as address line 1 plus line 2. The same rules apply to webhooks and to the backup poll.
- **Roles:** support can replay a dead letter as it is; only engineers can edit the payload first, and the API enforces it.
- **Webhooks out:** each business event fans out over RabbitMQ to one delivery per subscription, signed with `Daloy-Signature`. A brand endpoint that fails 20 times in a row is switched off instead of filling the dead letters, and the connection is pinned to the address that passed the SSRF check, so DNS rebinding can't redirect it.
- **Cancelling through the API:** the answer is decided under a lock on the order's workflow, so it's true when it's given: cancelled, being stopped at the warehouse, or refused because a parcel has already left.
- **WooCommerce plugin:** orders go out through WordPress's Action Scheduler with a stable idempotency key, with shipping fee, cash on delivery and the customer's note. Its 64 PHPUnit tests run on PHP 7.4, 8.1 and 8.4 without a WordPress install.
- **Triage, rules first:** the cause comes from fixed rules, so it's the same every time. An AI summary can be added on top and is off by default.
- **Tests:** 450 Vitest tests against a real Postgres and RabbitMQ, including a live end-to-end run through the simulators, plus 36 dashboard tests. Another 26 Playwright tests drive the real dashboard, API and broker in a browser, from replaying a dead letter to a brand seeing only its own orders, and check every page for WCAG 2.1 A and AA problems with axe. All of them run in GitHub Actions.

## Where it stands

Plans 1 to 6 of 9 are built: the messaging backbone, simulators, workflow engine, connectors, dashboard, and the public API with partner webhooks. Tracing, the alerts, field mapping, failure triage, the WooCommerce plugin and browser tests came after that. The plugin hasn't been tried on a real shop yet. Next is a public demo.
