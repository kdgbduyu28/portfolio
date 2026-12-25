---
title: D-Touch Health Platform
shortName: D-Touch
category: Medical · Clinic management
platforms: [Web, Android]
glyph: tooth
device: tablet
screens:
  - { mock: clinic-day, caption: Doctor's day and dental chart }
  - { mock: clinic-patient, caption: Patient booking, device: phone }
  - { mock: clinic-board, caption: Front-desk status board }
tagline: Clinic management SaaS for many independent clinics, with every authorization rule enforced in PostgreSQL
summary: Four React Native apps (patient, doctor, front desk, admin), on the web and as Android builds, on one Supabase Postgres backend, serving any number of clinics. There is no custom application server; tenant isolation, roles and privacy all live in the database. The first clinic is set up on the production database ahead of launch, with no patient records yet.
year: 2024
status: Pre-launch
order: 2
featured: true
accent: '#0f766e'
repo: https://github.com/kdgbduyu28/health-platform-fe
links:
  - { label: Backend repo, url: 'https://github.com/kdgbduyu28/health-platform-be' }
  - { label: Android APKs, url: 'https://github.com/kdgbduyu28/health-platform-fe/releases' }
role: Sole engineer. Product, front end, database and deployment.
stack: [React Native for Web, Expo Router, React 19, TypeScript, TanStack Query, Supabase, PostgreSQL 17, Row Level Security, PL/pgSQL, Deno Edge Functions, Web Push, Cloudflare Pages, Turnstile, Vitest, Playwright, axe, GitHub Actions]
skills: [React Native & Expo, Dashboards & admin portals, Web apps & PWAs, React & TypeScript, Supabase & PostgreSQL, Database security (RLS), Product design, Accessibility, Observability, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 142 Row Level Security policies across 42 tables; tables deny by default
  - 892 database checks verify tenant isolation and every role's access
  - Two-step sign-in (authenticator app) that a clinic can require of all staff, enforced by the database on every request, plus a screen lock with a staff PIN on shared tablets
  - Browser tests for booking, staff sign-in, the idle lock and the patient form, with automated WCAG 2.1 A and AA checks, on every change
  - Booking without an account, confirmed by a one-time code, and text reminders through a local SMS gateway with opt-out and a daily cap
  - A public patient form behind a QR code at the clinic's door; staff review each one before it touches a chart, and unreviewed forms are deleted after 30 days
  - Clinicians can sign a visit note, which locks it; anything learned later goes in a dated addendum
  - Admins can see who opened a patient's record, and when
  - Patients can download all their data or ask for it to be deleted, and the clinic answers each request on record
  - Exclusion constraints make double-booking impossible for any doctor or patient chart
  - Prescriptions the patient can read and print, priced treatment estimates the patient accepts before they're billed, and x-rays and photos on the chart in private storage
  - Clinic reports (visits, no-shows, doctors, services, new patients) and one-tap recall reminders for everyone due a check-up
  - CSV imports you can preview with a real dry run, then undo as a batch
  - An audit log written by database triggers, so no client can skip it
  - Consent recorded per Privacy Policy version and per clinic, under the Data Privacy Act (RA 10173)
  - A nightly backup job that encrypts each database dump before storing it, and app errors reported to the platform's own database instead of a third-party service, so patient data stays in one place
  - Rewritten from Flutter to React Native for Web, about 37,000 lines and 88 routes, with 287 Vitest tests
  - "The same code runs on Android: GitHub Actions builds an APK of each app per version, with phone versions of the web-only controls (pickers, calendar taps) and room for the system bars"
stats:
  - { value: '142', label: 'RLS policies' }
  - { value: '892', label: 'database checks' }
  - { value: '287', label: 'Vitest tests' }
---

## What it is

Small clinics in the Philippines often run on paper logbooks, Messenger and a spreadsheet. This platform gives each clinic four apps, one for each person's job, built for landscape tablets and desktops:

- **Patient:** book and reschedule (with or without an account), a four-step intake form a guardian can complete, visit history, prescriptions, treatment estimates to accept or decline, shared x-rays and photos, and a private calendar feed.
- **Doctor:** day, week and month views, tooth charting (FDI or Universal), clinician-only notes that can be signed and locked, prescriptions to write, void and print, x-rays and photos on the chart, and patient handover.
- **Front desk:** a drag-and-drop status board from confirmed to arrived, in consultation and completed, plus walk-ins, a recall list to work through, forms sent from the QR page, and an end-of-day page that shows money by method and visits nobody closed or billed.
- **Admin:** staff invite codes with approval, billing with GCash, QR Ph, bank transfer or cash, treatment estimates that turn into bills, reports on visits, no-shows, doctors and services, an expense ledger, CSV import and export, and the audit log.

It started as one dental practice with three hard-coded clinic identities. It is now multi-tenant: clinics are data rows, the clinic type switches dental features on per vertical, and each clinic has its own public page.

## The database is the backend

There is no custom application server and no role logic in client queries. The apps talk to PostgREST and Supabase Auth, and **PostgreSQL enforces every rule**: 142 Row Level Security policies, 150+ functions and 60+ triggers, checked by 892 database tests.

- **A role that leaked across tenants.** Roles used to live on the global user profile, so one clinic's admin could promote a person at another clinic. Roles now sit on each clinic membership, a trigger restricts branch-locked admins, and a guard keeps every clinic's last full admin.
- **Overlap rules that respect privacy.** Scheduling clashes are checked per patient chart, not per person. A person-wide rule would let one clinic discover that the same patient has a booking at another.
- **Notifications sent from the database.** One SQL function writes the inbox row, checks mutes, and calls a Deno Edge Function through `pg_net` for Web Push. `pg_cron` sends reminders.
- **Two-step sign-in the API can't skip.** A clinic can require an authenticator app for all its staff. A restrictive policy on every table and a check before each request refuse a session that hasn't passed the second step, whichever app sent it.
- **Integrity by construction.** Time-range exclusion constraints stop double-booking, composite foreign keys keep each appointment inside its own clinic, and walk-ins run in one transaction, so a lost slot race leaves no orphan chart.

## Ready for a real clinic

The first clinic is moving off paper, so the last round of work was about what a real clinic needs on day one: a read-only offline view for when the Wi-Fi drops, an idle lock with a staff PIN for shared tablets, a paper-chart import that adds a patient's history in one undoable step, a nightly backup job that encrypts each dump before it is stored, and a page where the platform operator sees problems the apps reported.

## Tested in a browser, on invented data

13 Playwright tests run in CI on every change. They cover booking with and without an account, staff sign-in with the second step, the idle lock and the patient form, and run axe on the screens along the way. A stand-in backend inside the browser answers every request with made-up people, and a request to any other host fails the test, so the tests can't reach a real clinic.

The idle lock takes the records behind it out of reach of the keyboard and screen readers, not only out of sight. The test presses Tab 40 times on the lock screen and fails if focus ever leaves it.

## Privacy

The platform is **pre-launch**: the first clinic is set up, with no patient records yet. The Android apps are early builds for testing, installed from GitHub Releases. The picture on this page is a drawn mock-up with made-up patients and visits; no real patient information appears on this site.

Sign-up records which version of the Privacy Policy and Terms each person was shown. Consent to process health information is collected separately, per clinic, as the National Privacy Commission recommends.
