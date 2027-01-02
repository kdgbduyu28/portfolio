---
title: Presyo
shortName: Presyo
category: Utilities · Price tracker
platforms: [iOS, Android, Web]
iconImage: ../../assets/projects/presyo-icon.png
device: phone
embed: true
screens:
  - { image: ../../assets/projects/presyo-home.png, caption: Today's prices near you, bar: '#f5f5f0' }
  - { image: ../../assets/projects/presyo-map.png, caption: 'Price map: fuel nearby, with estimates marked ~', bar: '#f5f5f0' }
  - { image: ../../assets/projects/presyo-fuel.png, caption: Pump prices by brand, bar: '#f5f5f0' }
  - { image: ../../assets/projects/presyo-basket.png, caption: Palengke basket by market, bar: '#f5f5f0' }
  - { image: ../../assets/projects/presyo-rice.png, caption: Rice by wet market, bar: '#f5f5f0' }
tagline: What things cost in the Philippines today, from official government data and store prices
summary: A price tracker for rice, meat, vegetables, fuel, LPG, electricity, water, jeepney, bus and train fares, exchange rates, medicines and gadgets. A Python pipeline reads the government's PDF and CSV reports and the big stores' catalogs twice a day, and publishes them as a fast app with no server to run.
year: 2026
status: Live
order: 3.3
featured: true
accent: '#15803d'
live: https://presyo.pages.dev
repo: https://github.com/kdgbduyu28/Presyo
links:
  - { label: Android APK, url: 'https://github.com/kdgbduyu28/Presyo/releases' }
role: Sole engineer. Data pipeline, app and automation.
stack: [Python, uv, httpx, pdfplumber, shapely, pytest, Expo, React Native Web, TypeScript, Zustand, schema.org JSON-LD, Lighthouse CI, Playwright, axe, GitHub Actions, Cloudflare Pages]
skills: [Python data pipelines, Web apps & PWAs, SEO & static pages, Accessibility, React Native & Expo, React & TypeScript, Testing, CI/CD & automation, Cloudflare, Product design]
highlights:
  - "19 sources: DA, PSA, DOE, DTI, DOH, BSP, Meralco, MWSS, LTFRB and other official reports, plus Apple, Samsung and five local gadget stores"
  - Phone, tablet, laptop and console prices across stores with price history, recent drops and 30-day lows, and Apple prices abroad converted at the BSP rate
  - Government price guides for common medicines, read from the DOH's PDF booklets
  - Star an item and get an alert in the app when its price drops below your target
  - "Compare tab: your place against a second one, including electricity and water rates side by side"
  - LRT-1, LRT-2 and MRT-3 fares between any two stations, and electricity bills from four utilities' own rates
  - "A price map you can move and zoom: fuel stations, market food, your whole basket's total and LPG, cheaper pins in green, estimates marked, and prices you save yourself"
  - What your basket cost each week or month, and any price shared as an image card
  - 1,736 PSGC places and 39 geocoded wet markets, matched from messy place names like "Sta. Cruz" or "City of Cebu"
  - Updates itself twice a day with GitHub Actions, then rebuilds and redeploys; a version tag also builds the Android APK
  - "About 200 plain HTML price pages for search engines, one per product plus category lists, generated in Python with structured data and a sitemap on every deploy"
  - "No backend: everything is precomputed, and the app picks the nearest place on the device"
  - Each source runs on its own, so one government site being down doesn't stop the update
  - 55 browser tests go through the tabs, search, alerts and failed loads, with accessibility checks, on every change
  - English and Filipino throughout, dark mode, saved preferences and a desktop layout as well as a phone layout
stats:
  - { value: '19', label: 'data sources' }
  - { value: '1,736', label: 'places mapped' }
  - { value: '2×', label: 'automatic updates a day' }
---

## The problem

The Philippine government publishes a lot of price data: palengke prices from the Department of Agriculture, pump prices from the DOE, suggested retail prices from the DTI, exchange rates from the BSP. But it comes as PDFs and spreadsheets spread over a dozen websites, in different formats, with many reports a week.

Nobody checks five PDFs before going to the market. So the data exists, but most people never see it.

## What I built

**Presyo** puts it all in one app: pick a city and see today's prices for rice, meat, fish, vegetables, gasoline and diesel by brand, LPG, electricity rates, an electricity bill estimate by kWh (Meralco, Visayan Electric, Davao Light, Cotabato Light), water rates, jeepney, bus and train fares, peso exchange rates and the government's price guide for medicines.

A Gadgets tab follows phones, tablets, Macs, consoles and games across Apple, Samsung and local resellers, with each model's price history, so you can tell a real sale from a normal price. It also shows what the same iPhone costs in the US, Japan or Singapore, and works out installments.

A Compare tab puts your place next to a second one, and a Map tab shows nearby fuel stations, wet markets and LPG with a price on each pin. Most fuel prices are reported per area, not per station, so those pins are marked as estimates, and you can save the price you actually saw. The app runs in English or Filipino.

Each price shows where it came from and when it was last updated, so you can check it against the original report.

## How it works

- **Ingest (Python, uv, httpx, pdfplumber):** fetches each source and parses the PDFs and CSVs into one normalized format, keeping the history in the repository. DA and DOE tables differ by region and change format, so each source has its own parser with pytest tests. The BSP site rejects ordinary scripts, so it uses a browser-like TLS client.
- **Places (shapely):** reports write "Sta. Cruz", "City of Cebu" or "Taguig". A normalizer folds abbreviations and city prefixes and matches them against 1,736 PSGC places, with centroids computed from boundary polygons.
- **Store prices:** Apple's own store pages embed their price data, the local Apple resellers run Shopify with a public product feed, and Samsung has a product-finder API. A price is stored only when it changes, so history stays small.
- **Build:** precomputes small JSON files per source and place, with headline items and sparklines, so the app never filters large files.
- **App (Expo / React Native):** resolves the nearest place on the device and fetches one small file per source. Hosting is static, so there is no server to run.
- **Price pages (Python):** the app is drawn in the browser, so a crawler sees no prices. After the web build, a generator turns the same JSON into about 200 HTML pages with no JavaScript under [/prices/](https://presyo.pages.dev/prices/), plus a sitemap. Government prices are marked up as datasets and gadgets as products with store offers. Food nobody reported lately and gadgets with a single offer get no page. CI runs Lighthouse on six of the pages and fails under 95 for SEO or accessibility, or under 90 for performance.
- **Automation:** GitHub Actions runs test → fetch → commit → build → deploy at 12:00 and 20:00 Manila time. Failures are logged as warnings, and the build still ships with the data that did arrive. If the price pages fail to build, the new prices go out without them. When a source stops producing new documents, the job opens a GitHub issue that lists it and closes the issue once everything is current; that check is how I found that Meralco had moved its website. A separate workflow builds the Android APK on each version tag; the APK reads the same published data, so it stays current without a new release.

## Try it

The app is live. Use it in the phone frame on this page, or open [presyo.pages.dev](https://presyo.pages.dev) on your phone. For Android, download the APK from [GitHub Releases](https://github.com/kdgbduyu28/Presyo/releases).
