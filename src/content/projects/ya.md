---
title: Ya
shortName: Ya
category: Games · Simulation
platforms: [Android, Web]
iconImage: ../../assets/projects/ya-icon.png
device: browser
screens:
  - { image: ../../assets/projects/ya-corner.jpg, caption: 'The corner: wipe the windshield and collect before the light turns green' }
  - { image: ../../assets/projects/ya-perform.jpg, caption: 'Performing for the crowd, with a tanod on the way' }
  - { image: ../../assets/projects/ya-junkshop.jpg, caption: 'The junk shop: sorted bottles, tins and cardboard get the full price' }
  - { image: ../../assets/projects/ya-ukay.jpg, caption: 'The ukay-ukay stall: seven costumes, each good for something' }
tagline: A 3D game about getting by on small jobs in one busy Filipino neighborhood
summary: In Ya (short for kuya, which is what everyone calls you) you start by holding a store door for tips. There is no job menu. You walk up to a chance and take it, whether that's guiding cars, calling passengers at the jeepney terminal, wiping windshields at the red light or sorting bottles for the junk shop. Each day lasts eight minutes, and people open up as they get to know you.
year: 2026
status: Live
order: 9.2
accent: '#8A6A12'
live: https://ya-ph.pages.dev
repo: https://github.com/kdgbduyu28/Ya
links:
  - { label: Android APK, url: 'https://github.com/kdgbduyu28/Ya/releases' }
role: Sole developer. Game design, programming, writing and release.
stack: [Godot 4.7, GDScript, GL Compatibility renderer, GUT, WebAssembly, GitHub Actions, Cloudflare Pages]
skills: [Game development (Godot), Product design, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 'One open block with its jobs in the street, not in a menu: walk up to start, walk away to stop'
  - 'Each job plays differently: timing at the store door, guiding cars into a slot, matching a song to the crowd, sorting against the clock'
  - 'A day in four parts, umaga to gabi, sometimes with rain, and each part is busier somewhere else'
  - 'Trust with each place, better gear, and regulars who tell their story a little each day'
  - 'Bots play whole days to check that choosing between jobs pays better than repeating one'
  - 'Rules, pay and dialogue live in plain code and data files, apart from the 3D scene, so they can be tested without drawing it'
stats:
  - { value: '309', label: 'automated tests' }
  - { value: '8', label: 'minutes in a day' }
  - { value: '7', label: 'costumes with a use' }
---

## The idea

The people who guide your car into a slot or call out a jeepney's route are part of every Filipino street, and games rarely show them. I wanted one about that work: reading a crowd, being in the right place at the right hour, and being trusted.

## How it works

- **A simulated street.** Shoppers, cars, jeepneys and a rival who wants the same tips move by their own rules, and the jobs come out of what they do.
- **Balance by playing it.** Bots work the same neighborhood for several days, sticking to one job or choosing as they go, and the results set what each job pays. That is still being tuned: at last count, choosing pays a little less than I'm aiming for.
- **Care with the subject.** Kids in the game go to school, play patintero and share tips. They never work.

## Where it stands

This is an early version: 0.1.0 is the solo part of the game, live in the browser and as an APK. A crew, a small business and a contest over the best spots are in development. It hasn't been tested on a range of phones yet. Its people, stores and jeepneys are invented.
