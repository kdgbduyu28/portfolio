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
tagline: The integration hub of a 3PL warehouse, where every order reaches the warehouse and carrier, or waits for a person to fix and replay it
summary: Daloy ("flow" in Filipino) sits between a fictional Philippine 3PL's client brands and the systems that ship their orders. Orders arrive from Shopify webhooks, a Shopee-like marketplace's signed API and a retailer's SOAP purchase orders. Daloy runs each one through the warehouse and courier as a saga with undo steps, sends tracking and stock back to every channel, and parks anything that keeps failing as a dead letter that staff can inspect, edit and replay. Every partner is a simulator with a chaos panel, so failures can be caused on purpose. All data is synthetic.
year: 2026
status: In progress
order: 3.25
featured: true
accent: '#1D64B8'
repo: https://github.com/kdgbduyu28/Daloy
role: Sole engineer. Architecture, messaging, workflow engine, connectors, simulators and dashboard.
stack: [Node.js 24, TypeScript, Fastify 5, TypeBox, OpenAPI, PostgreSQL, Kysely, Row Level Security, RabbitMQ, amqplib, XSLT, AES-256-GCM, React 19, Vite, TanStack Query, Tailwind, Vitest, GitHub Actions, Cloudflare Pages]
skills: [Messaging & integrations, Node.js & GraphQL, PostgreSQL & database design, Database security (RLS), Dashboards & admin portals, React & TypeScript, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 'A transactional outbox: an order change and the messages it causes are saved together, then published with confirms, so a crash can repeat a message but never lose one'
  - 'Idempotent consumers record each message id in the same transaction as the work, so duplicate deliveries do nothing'
  - 'Retries on RabbitMQ delay queues (30 s, 2 min, 10 min, 1 h); permanent errors and the fifth failure are parked as dead letters for staff to replay'
  - 'Its own workflow engine runs the fulfillment saga: reserve, warehouse, label, ship, with undo steps when an order is cancelled halfway'
  - 'Connectors for a Shopify-style GraphQL store, a marketplace with signed requests and single-use token refresh, and a SOAP retailer mapped through XSLT'
  - 'Partner credentials sealed with AES-256-GCM and never sent back to the browser; an XSLT is tested on a sample order before it can be saved'
  - 'A chaos panel breaks any simulated partner with 500s, timeouts, 429 storms, duplicate or out-of-order webhooks'
  - 'Driving that chaos found two real bugs: retries sent to every queue, and a connection-pool deadlock; both now have tests'
stats:
  - { value: '270', label: 'API and dashboard tests' }
  - { value: '5', label: 'simulated partners' }
  - { value: '4', label: 'retry tiers before a dead letter' }
---

## The idea

Third-party logistics companies store and ship goods for many brands. Their integration teams spend their days on what breaks: a courier that times out, a webhook that arrives twice, an order cancelled after it was packed. I built Daloy to work through those failures properly, in TypeScript on RabbitMQ and Postgres.

## What I built

An **API and workers** that take orders from three kinds of sales channel and run each one through a fulfillment workflow. A **dashboard** for the 3PL's support staff and engineers: an overview, every order's timeline and messages, dead letters to replay or discard, connection health with write-only credentials, SKU mappings, alerts and an audit log. A **brand portal** where each client sees only its own orders and stock, enforced by Postgres row-level security. Five **simulated partners**, mounted in the same server, with a chaos panel and ready-made scenarios.

## How it works

- **Outbox and relay:** writes and their messages share one transaction; a relay publishes them with publisher confirms.
- **Consumers:** at-least-once delivery, deduplicated by message id. Failures go to retry tiers, then to a parking queue copied into Postgres.
- **Workflow engine:** each order's run is locked and versioned, so out-of-order events are retried, not misapplied. Cancelling runs the undo steps in reverse.
- **Roles:** support can replay a dead letter as it is; only engineers can edit the payload first, and the API enforces it.
- **Tests:** 251 Vitest tests against a real Postgres and RabbitMQ, including a live end-to-end run through the simulators, plus 19 dashboard tests.

## Where it stands

Plans 1 to 5 of 9 are built: the messaging backbone, simulators, workflow engine, connectors and dashboard. Next are API keys for brands, AI failure triage over runbooks and past incidents, and a public demo.
