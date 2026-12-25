---
title: Abot
shortName: Abot
category: Utilities · File transfer
platforms: [Web, Android]
iconImage: ../../assets/projects/abot-icon.png
device: phone
embed: false
screens:
  - { image: ../../assets/projects/abot-pick.png, caption: 'Pick files, optionally ask for a PIN, and start sharing', bar: '#0B1220', barText: light }
  - { image: ../../assets/projects/abot-share.png, caption: 'Share a link or QR code; each receiver gets their own connection and progress', bar: '#0B1220', barText: light }
  - { image: ../../assets/projects/abot-receive.png, caption: 'The receiver downloads straight from the sender, and every file is hash-checked', bar: '#0B1220', barText: light }
  - { image: ../../assets/projects/abot-home.png, caption: 'Nothing is uploaded: close the page and the files are gone', bar: '#0B1220', barText: light }
tagline: Send files straight from your phone or laptop, with nothing uploaded
summary: Abot (from "iabot", to hand over) is a disposable peer-to-peer file transfer. Pick files, share the link or QR code, and the other person downloads them directly from your browser over WebRTC. There's no account, no storage and no upload, and the server that connects the two sides can't read the key or the files. Built with Expo for the web and Android from one TypeScript codebase.
year: 2026
status: Live
order: 3.5
featured: true
accent: '#0F766E'
live: https://abot-ph.pages.dev
repo: https://github.com/kdgbduyu28/Abot
links:
  - { label: Android APK, url: 'https://github.com/kdgbduyu28/Abot/releases' }
role: Sole engineer. Protocol, security design, app, signaling server and release pipeline.
stack: [Expo SDK 57, React Native, React Native Web, TypeScript, WebRTC, react-native-webrtc, Cloudflare Workers, Durable Objects, Cloudflare TURN, AES-256-GCM, HMAC, '@noble crypto', Kotlin, Expo Modules API, Vitest, Playwright, axe, GitHub Actions, Cloudflare Pages]
skills: [React Native & Expo, Web apps & PWAs, React & TypeScript, Native Android (Kotlin), Cloudflare, Accessibility, Testing, CI/CD & automation]
highlights:
  - 'The key lives after the # in the link, so neither the static host nor the signaling server ever sees it'
  - 'Connection setup is sealed with AES-256-GCM under a key derived from the link, so the server can''t swap fingerprints and the data channel''s encryption is end to end'
  - 'An optional PIN checked with an HMAC challenge, so the PIN never crosses the wire; five wrong tries lock that receiver out'
  - '64 KiB chunks with backpressure and receiver acknowledgements, a SHA-256 check per file, and resume from the next missing chunk after a dropped connection'
  - 'Saves straight to disk in Chrome and Edge, and serves up to five receivers at once'
  - 'Signaling on a Cloudflare Worker with one Durable Object per room, which relays sealed messages only'
  - 'On Android, a Kotlin foreground service keeps sending with the screen off, and Abot appears in the share menu of other apps'
  - 'Every push to main tests, deploys the Worker and the site, and publishes an APK when the version changes'
stats:
  - { value: '0', label: 'bytes stored on a server' }
  - { value: '5', label: 'receivers at once' }
  - { value: '64 KiB', label: 'chunks, each acknowledged' }
---

## The idea

Sending a big video to someone nearby usually means uploading it somewhere first: a chat app that shrinks it, or a cloud drive that keeps it. I wanted the simplest possible handover. Open a page, pick files, send a link, and the files go straight from one device to the other and then disappear.

## What I built

The **sender** picks files (or drops them on the page, or shares them from another Android app), can require a PIN, and gets a link and QR code. Up to five people can download at once, each with their own progress. The **receiver** opens the link, downloads everything, and is told when every file has arrived intact. It detects Messenger, Facebook and Instagram's in-app browsers and asks people to open the link in a real browser. It's in English and Filipino, light and dark.

## How it works

- **Links:** `/r#<room>.<key>`. Everything after `#` stays in the browser.
- **Signaling:** a Cloudflare Worker with one Durable Object per room passes connection setup between the two sides. It's sealed with a key derived from the link key, so the Worker can neither read nor forge it.
- **Transfer:** WebRTC data channels, directly or through a Cloudflare TURN relay when a direct path isn't possible. Chunks are acknowledged so a slow disk can't flood memory, files are hashed, and a dropped connection resumes where it stopped.
- **One codebase:** the protocol is plain TypeScript shared by the app, the Worker and the Android build; only file picking and saving differ per platform.
- **Tests:** 34 unit tests cover the protocol, and 31 Playwright tests send real files between separate browsers and scan every screen with axe.

## Where it stands

Live at [abot-ph.pages.dev](https://abot-ph.pages.dev). A 48 MB transfer between two browsers on the live site arrives byte for byte, and resume after a dropped connection has been checked locally. The TURN relay is switched off for now, so two devices that can't reach each other directly can't transfer yet. The Android APK is on GitHub Releases but hasn't been tested on a phone yet, and neither has Safari.
