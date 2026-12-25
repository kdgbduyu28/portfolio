---
title: Pabili
shortName: Pabili
category: Shopping · Social commerce
platforms: [iOS, Android, Web]
iconImage: ../../assets/projects/pabili-icon.png
device: phone
embed: true
screens:
  - { image: ../../assets/projects/pabili-home.png, caption: Home with deals and games, bar: 'linear-gradient(90deg,#f43f5d,#f75c4d,#fa793c)', barText: light }
  - { image: ../../assets/projects/pabili-live.png, caption: Live selling, bar: '#ffffff', barText: dark }
  - { image: ../../assets/projects/pabili-slash.png, caption: Slash It, bar: 'linear-gradient(90deg,#f43f5d,#f75c4d,#fa793c)', barText: light }
  - { image: ../../assets/projects/pabili-spin.png, caption: Spin and win coins, bar: '#4c1d94', barText: light }
  - { image: ../../assets/projects/pabili-wrapped.png, caption: Monthly Wrapped, bar: 'linear-gradient(90deg,#7c3aec,#913ad3)', barText: light }
tagline: A pretend shopping app with the features people love about Shopee and Lazada
summary: A complete shopping app (browse, cart, vouchers, checkout, order tracking) plus the games and social features that keep people coming back. Everything is pretend; no real payments are taken.
year: 2026
status: Live
order: 3.8
featured: true
accent: '#f43f5e'
live: https://pabili.pages.dev
repo: https://github.com/kdgbduyu28/Pabili
links:
  - { label: Android APK, url: 'https://github.com/kdgbduyu28/Pabili/releases' }
role: Sole engineer. Product design and development.
stack: [Expo SDK 57, React Native, Expo Router, TypeScript, Zustand, Reanimated, Vitest, Playwright, axe, GitHub Actions, Cloudflare Pages]
skills: [React Native & Expo, Web apps & PWAs, React & TypeScript, Product design, Accessibility, Testing, CI/CD & automation, Cloudflare]
highlights:
  - Full shopping flow, from search and categories to cart, vouchers, an address book, checkout and order tracking
  - "Shopping tools: compare up to three products side by side, price alerts at your target, Buy Again at today's prices, Recently Viewed and a monthly budget that warns you at checkout"
  - Engagement features modeled on the big apps (daily coins, spin the wheel, Slash It, group buys, live selling, a virtual garden)
  - Shop pages, chat with sellers, ratings with photos, likes and following
  - Yearly "Wrapped" summary and achievements
  - Dark mode, Filipino/English toggle and local phone notifications
  - Installable as a web app, and as an Android APK that GitHub Actions builds and publishes for every version
stats:
  - { value: '42', label: 'screens' }
  - { value: '3', label: 'platforms, one codebase' }
  - { value: '82', label: 'unit tests' }
---

## Why build it

Shopee and Lazada are some of the most-used apps in the Philippines, and much of what makes them work isn't the shopping. It's the coins, the flash deals and the games. Pabili is a study of those patterns: how much product and UI work goes into an app that people open every day.

## What I built

A shopping app with real depth:

- **Shopping:** home feed, categories, search, product pages, shops, cart, vouchers, an address book with an address per order, checkout and order tracking through to unboxing and rating.
- **Shopping tools:** compare up to three products side by side, price alerts when a product drops to your target, Buy Again at today's prices, Recently Viewed, order search and a monthly pretend budget that warns you at checkout.
- **Engagement:** daily coin check-in, spin the wheel, Slash It (invite friends to cut a price), group buys, mega sales, a virtual garden and a shake-to-win game.
- **Social:** chat with sellers, a feed, following shops, likes and a yearly "Wrapped" recap.
- **Polish:** dark mode, Filipino/English, haptics and sounds, notifications for parcel arrivals and restocks, and an installable web app.

## How it works

Pabili is one **Expo / React Native** codebase that runs on the web, Android and iOS. Navigation uses **Expo Router**, and state lives in a **Zustand** store saved on the device. Nothing ships and nothing is charged.

- **Promotion math as pure functions.** Checkout groups lines by shop, then applies bundle discounts, shop vouchers, shipping fees and free-shipping gaps, the platform voucher and coins in a fixed order. It's plain TypeScript, so Vitest cases cover the money paths, the budget and the price-alert timing. Another 65 Playwright tests shop through the built web app, from search to returns, in light and dark mode and in Filipino.
- **A notification feed derived from state.** One function builds the feed from orders, cart, restock alerts, group buys and check-ins, and schedules local phone notifications that deep-link to the right screen.
- **Expo web on Cloudflare Pages.** Wrangler never uploads folders named `node_modules`, so the icon fonts Expo exports there returned 404 and every icon broke. The release script moves them and rewrites the bundle paths before deploying.

The web build is deployed to Cloudflare Pages. Pushing a version tag has GitHub Actions generate the native Android project, build a release APK and attach it to a GitHub Release, so there is nothing to build on my machine.

## Try it

The app is live. Use it in the phone frame on this page, or open [pabili.pages.dev](https://pabili.pages.dev) on your phone and add it to your home screen. For Android, download the APK from [GitHub Releases](https://github.com/kdgbduyu28/Pabili/releases).
