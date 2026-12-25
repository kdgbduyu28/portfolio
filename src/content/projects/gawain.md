---
title: Gawain
shortName: Gawain
category: Productivity · Home
platforms: [iOS, Android, Web]
iconImage: ../../assets/projects/gawain-icon.png
device: phone
embed: true
screens:
  - { image: ../../assets/projects/gawain-today.png, caption: Chores that fit before your next meeting, bar: '#f4f5f3' }
  - { image: ../../assets/projects/gawain-chores.png, caption: Due from when you last did it, bar: '#f4f5f3' }
  - { image: ../../assets/projects/gawain-list.png, caption: Shopping list with run-out predictions, bar: '#f4f5f3' }
  - { image: ../../assets/projects/gawain-pantry.png, caption: Pantry that learns how long things last, bar: '#f4f5f3' }
tagline: A chore and meal-planning app for people who work from home, fitting housework into the gaps between meetings
summary: Chores repeat from the last time you actually did them, not on fixed dates. Gawain reads your calendar, suggests chores that fit before your next meeting, holds the washer reminder until your call ends, keeps a pantry and grocery list that reminds you when you leave the house, and plans a week of Filipino meals to a budget using this week's government prices. It can sync a household across devices and take events from smart-home buttons and sensors.
year: 2026
status: Live
order: 3.9
featured: true
accent: '#047857'
live: https://gawain-ccn.pages.dev
repo: https://github.com/kdgbduyu28/Gawain
links:
  - { label: Android APK, url: 'https://github.com/kdgbduyu28/Gawain/releases' }
role: Sole engineer. Product design and development.
stack: [Expo SDK 57, React Native, Expo Router, TypeScript, Zustand, Supabase, PostgreSQL, Supabase Realtime, expo-calendar, expo-location, expo-notifications, Service Worker, Cloudflare Pages Functions, Home Assistant, Open-Meteo, Vitest, PGlite, Maestro, GitHub Actions]
skills: [React Native & Expo, Web apps & PWAs, React & TypeScript, Supabase & PostgreSQL, Database security (RLS), Product design, Testing, CI/CD & automation, Cloudflare]
highlights:
  - Chores repeat from when you last did them, so doing one late moves the next one too, and nothing nags on the wrong day
  - "Chores on set days too (collection days, rent on the 15th), chores taken in turns across the household, and a week recap"
  - Laundry that checks the weather and tells you to wait out the rain, beat it, or bring the clothes in
  - Finds free time between meetings and suggests chores that fit, keeping work-hour breaks short and a buffer before each call
  - "Appliance timers that check your calendar: if the washer finishes during standup, the reminder comes when standup ends"
  - "Meal planner: a week of cooking to your budget from 76 Filipino recipes, priced with this week's DA, PSA and DTI prices from Presyo, with the grocery list in palengke units"
  - Meals that follow the weather and the calendar (sabaw on rainy days, a storm mode, payday budgets, holidays and Lent) and turn leftovers into the next dish
  - Pantry that learns how long each item lasts from your purchases and warns you before it runs out
  - Leave-home and arrive-at-store reminders through phone geofencing, with location kept on the device
  - Reads your calendar from the phone, or from a Google/Outlook iCal link with repeating meetings, time zones and moved or cancelled meetings
  - Installable web app that works offline, with browser reminders, desktop layout, dark mode, the whole app in Filipino and backup files; the Android APK is built by GitHub Actions
  - Optional sign-in syncs a household across phones and browsers, and keeps working offline in between
  - "Smart-home triggers: a Home Assistant sensor, an NFC tag or a button can mark a chore done or start the washer timer, and reminders can be spoken on a Sonos or Nest speaker"
  - Maestro flows run the Android build on an emulator in GitHub Actions, from onboarding to a finished meal plan
stats:
  - { value: '216', label: 'unit and sync tests' }
  - { value: '3', label: 'platforms, one codebase' }
  - { value: '0', label: 'sign-ups needed; sync is optional' }
---

## The problem

I work from home, and chores fill the small gaps in my day: ten minutes before a call, the hour after work. The usual tools get chores wrong.

Calendars and to-do apps repeat on fixed dates. "Clean the fridge every two weeks" really means two weeks after you last cleaned it. If you do it late, the next one should move too. Fixed dates nag you on the wrong day, so you start ignoring them. None of these apps know when you're free, either.

## What I built

**Gawain** (Filipino for "chore" or "task") keeps each chore on its own interval, counted from when you actually did it. The Today screen looks at your meetings and says what fits right now: "20 min before Design review. Take out the trash (5 min)?" During work hours it suggests only short chores. Bigger ones wait until evening.

Appliance timers work the same way. Start the washer and Gawain works out that it finishes during a meeting, so it reminds you a couple of minutes after the meeting ends.

The pantry side tracks what's running low. Mark something Low or Out and it goes on the shopping list. Tick it off when you buy it, and after a few purchases Gawain learns how long each item lasts and warns you before it runs out. On a phone it can remind you when you leave home, and when you walk into a store you've saved it shows only that store's items.

The Meals tab plans a week of cooking. A short questionnaire covers your budget, household and kitchen, then Gawain picks dishes from 76 Filipino recipes and prices them with this week's government data from [Presyo](/projects/presyo). It builds the grocery list in palengke units, points you to the cheapest Metro Manila markets for it, and schedules the cooking around your meetings like any other chore. Leftovers carry over (adobo becomes adobo flakes, rice becomes sinangag), rainy days get sabaw, and a hands-free cook mode reads the steps with timers.

## How it works

- **Scheduling (TypeScript, Vitest):** pure functions for due dates, urgency, free-time gaps and meeting-aware reminders, all unit tested. Gaps are split at work-hour boundaries so a break between meetings gets one quick chore, not a long one.
- **Calendars:** on phones, `expo-calendar` reads busy times from every account on the device, read-only. Anywhere else, you paste a Google or Outlook iCal link. A small parser expands repeating meetings (daily, weekly, "second Tuesday"), applies time zones including Outlook's Windows zone names, and handles skipped, moved and cancelled meetings.
- **Web:** a Cloudflare Pages Function fetches the calendar link for the browser, because calendar sites block cross-site requests. It only talks to known calendar hosts, and the link travels in the request body, so it never shows up in logs. A service worker makes the app open offline, and reminders arrive as browser notifications while the app is open.
- **Location:** `expo-location` geofencing hands the watching to the phone's OS, so the app doesn't run in the background and battery use stays low. A small background task builds the "you're out, 6 items on your list" notification.
- **Local first, sync optional:** everything is stored on the device with Zustand, and the app works fully without an account. Signing in (Supabase) syncs a household across devices. Each device keeps the server's last copy of every row plus its own unsent edits, and merges last-write-wins per row, so it works offline and catches up later. Row-level security keeps each household's rows to its members, and the sync is tested against a real Postgres (PGlite) with several simulated devices.
- **Smart home:** anything that can send a web request (Home Assistant, an iPhone Shortcut on an NFC tag, `curl`) posts "washer finished" or "trash pressed" to the household's secret link. A Pages Function passes it to a Postgres function that only stores a hash of the link's token, and devices pick the event up over Realtime and apply it with the app's own rules: a button press counts as doing the chore, and a washer that finishes mid-meeting reminds you after it.
- **Meal planning:** recipes, swaps, nutrition per portion and gas or power per dish are plain data and functions with tests. Prices come from Presyo's published JSON, the weather from Open-Meteo, and the plan, kitchen stock and LPG tank sync through the same household sync as chores.
- **End-to-end tests (Maestro):** pull requests that touch the app build an Android APK and run five flows on an emulator: onboarding, chores, groceries, a week of meals and switching to Filipino. The first run caught a real bug: a chore you had just marked done could be missing from the seven-day count for up to a minute. It's fixed and has a unit test.
- **Browser tests (Playwright):** 128 checks go through the web app at desktop and phone sizes, from first run to a planned week, with axe looking for accessibility problems on every screen.
- **Spoken reminders:** reminders can be announced on a speaker through your own Home Assistant. The address and token stay on the device and are left out of backups.

## Try it

The web app is live. Use it in the phone frame on this page, or open [gawain-ccn.pages.dev](https://gawain-ccn.pages.dev) on your phone and add it to your home screen. For Android, download the APK from [GitHub Releases](https://github.com/kdgbduyu28/Gawain/releases). The code is on [GitHub](https://github.com/kdgbduyu28/Gawain).
