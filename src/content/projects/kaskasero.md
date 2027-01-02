---
title: Kaskasero
shortName: Kaskasero
category: Games · Racing
platforms: [Android, Web]
iconImage: ../../assets/projects/kaskasero-icon.png
device: browser
screens:
  - { image: ../../assets/projects/kaskasero-edsa.jpg, caption: 'EDSA at sunset: a jeepney squeezes past a taxi under the train line' }
  - { image: ../../assets/projects/kaskasero-quiapo.jpg, caption: 'Quiapo: a tricycle takes the lead past a white car' }
  - { image: ../../assets/projects/kaskasero-bgc.jpg, caption: 'BGC at night: four close passes in a row fill the nitro' }
  - { image: ../../assets/projects/kaskasero-espana.jpg, caption: 'España in the rain on a 125cc motorcycle' }
tagline: A 3D arcade racing game through Metro Manila traffic, for the browser and Android
summary: Kaskasero ("reckless driver") is a racing game where the traffic is the track. You race a jeepney, a tricycle or a city bus against rivals on roads traced from the real EDSA, España, Quiapo, Skyway and BGC, and passing close to other vehicles is what fills your nitro. It has nine vehicles, twelve roads, a career with boss races, items like a thrown tsinelas, and rain, floods and night.
year: 2026
status: Live
order: 9.1
accent: '#B7791F'
live: https://kaskasero.pages.dev
repo: https://github.com/kdgbduyu28/Kaskasero
links:
  - { label: Android APK, url: 'https://github.com/kdgbduyu28/Kaskasero/releases' }
role: Sole developer. Game design, programming and release.
stack: [Godot 4.7, GDScript, GL Compatibility renderer, GUT, OpenStreetMap data, WebAssembly, GitHub Actions, Cloudflare Pages]
skills: [Game development (Godot), Product design, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 'Twelve roads traced from OpenStreetMap shapes and shortened: EDSA, España, Quezon City, Pasay, Quiapo, the Skyway and BGC'
  - 'Nine vehicles, from an e-bike to a city bus, each with its own handling, and each can be upgraded, painted and decorated'
  - 'Singit: a close pass fills the nitro, so the fastest way through traffic is also the riskiest'
  - 'Bots race the same road hundreds of times to check that traffic stays fair; they found the Skyway''s lanes jamming shut in about 1 race in 20, and thinner traffic cut that to 1 in 200'
  - 'The race runs as plain GDScript with no scenes, so tests and bots can play it without drawing anything'
  - 'Career cups with boss races, plus rush hour, time trial, elimination and delivery modes'
  - 'Keyboard, touch, tilt and gamepad controls, with keys you can change'
  - 'One project ships to the browser and, on a version tag, to an Android APK built by GitHub Actions'
stats:
  - { value: '224', label: 'automated tests' }
  - { value: '12', label: 'roads from real map data' }
  - { value: '9', label: 'vehicles' }
---

## The idea

Most racing games clear the road for you. Anyone who has crossed Metro Manila knows the traffic is the hard part, so I made it the game: everyday Filipino vehicles instead of supercars, and a reward for fitting through gaps you probably shouldn't.

## How it works

- **Simulation first.** The race, the traffic and the rivals are plain GDScript with no scenes attached. The screen only draws what the simulation says, so the same race can run with nobody watching.
- **Bots as testers.** A command races a bot through any number of traffic patterns and reports how often it was blocked or hit. That is how I balanced the career and found roads that sometimes shut completely.
- **Roads from real maps.** Road shapes come from OpenStreetMap, shortened to race length and built from data files, so a new road is mostly data.
- **Light enough for a browser.** Simple shapes, few draw calls and Godot's Compatibility renderer keep it running in WebGL 2.

## Where it stands

Version 0.1.0 is live in the browser and as an APK, with no ads, purchases or account. It has been tested with automated runs and in a desktop browser, not yet on a range of phones. Road data © OpenStreetMap contributors. Drivers, bus lines and shops are invented.
