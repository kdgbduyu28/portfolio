---
title: Habulan
shortName: Habulan
category: Games · Action-adventure
platforms: [Android, Web]
iconImage: ../../assets/projects/habulan-icon.png
device: browser
screens:
  - { image: ../../assets/projects/habulan-footpath.jpg, caption: 'Old Footpath, World 1: Totoy sets out from the Ermitanyo''s camp at dusk, through bamboo and coconut palms' }
  - { image: ../../assets/projects/habulan-river.jpg, caption: 'Broken Bridge, World 1: Nene at the misty river, with a bangka pulled up beside the bridge' }
  - { image: ../../assets/projects/habulan-hamlet.jpg, caption: 'Abandoned Hamlet, World 1: nipa huts and fiesta bunting under a blood moon' }
  - { image: ../../assets/projects/habulan-shrine.jpg, caption: 'Cursed Forest Shrine, the World 1 dungeon: moonlight falls through the broken roof' }
  - { image: ../../assets/projects/habulan-arena.jpg, caption: 'The Aswang waits above her arena, with stone pillars to hide behind when she dives' }
  - { image: ../../assets/projects/habulan-mushrooms.jpg, caption: 'Mushroom Field, World 2: Nene, shrunk to duwende size, under mushrooms as tall as trees' }
  - { image: ../../assets/projects/habulan-crystals.jpg, caption: 'Crystal Burrows, World 2: Totoy crosses glowing tunnels to repair the crystal lift' }
  - { image: ../../assets/projects/habulan-king.jpg, caption: 'The Duwende King raises his hammer in the World 2 boss fight' }
  - { image: ../../assets/projects/habulan-lobby.jpg, caption: 'The campfire lobby: pick a hero, take quests, buy upgrades and change equipment' }
  - { image: ../../assets/projects/habulan-talk.jpg, caption: 'Conversations: the Ermitanyo welcomes the children while the hero you picked listens' }
  - { image: ../../assets/projects/habulan-map.jpg, caption: 'The world map: World 1, The Haunted Forest, with the hero-only extras still to find' }
  - { image: ../../assets/projects/habulan-level.jpg, caption: 'Each level card: recommended level, missing extras, and the hero you take in' }
  - { image: ../../assets/projects/habulan-phone.jpg, device: phone, caption: 'On a phone, held sideways: the campfire lobby', bar: '#0B0B10', barText: light }
tagline: A 3D action-adventure set in Filipino folklore, with lock-on combat and puzzles, for phones and the browser
summary: Habulan ("tag", the street game) is a third-person 3D action-adventure. From a campfire lobby you pick one of three heroes, pick a level on the world map and play it through. Totoy fights up close with an arnis stick and a trash-can lid, Nene picks off weak points and distant switches with her slingshot, and Boy Teks controls the field with Teks cards. Every level can be finished by any hero, and each hides extras only one of them can reach. There are two worlds of six levels each. The first is The Haunted Forest, which ends with the Aswang, and the second is Duwende Village, which ends with the Duwende King.
year: 2026
status: Live
order: 9
featured: true
accent: '#B3263A'
live: https://habulan.pages.dev
repo: https://github.com/kdgbduyu28/Habulan
links:
  - { label: Android APK, url: 'https://github.com/kdgbduyu28/Habulan/releases' }
role: Sole developer. Game design, programming, writing and release.
stack: [Godot 4.7, GDScript, GL Compatibility renderer, GUT, KayKit low-poly assets, WebAssembly, GitHub Actions, Cloudflare Pages]
skills: [Game development (Godot), Product design, Testing, CI/CD & automation, Cloudflare]
highlights:
  - 'One Godot 4 project ships to Android (an APK built and signed by GitHub Actions on a version tag) and the browser (Cloudflare Pages), with touch, keyboard and gamepad controls'
  - 'A follow camera that avoids walls and recenters itself, lock-on that cycles targets and prefers a boss''s weak point, and block, dodge and counter with stamina'
  - 'Levels are written as data: text layouts assembled into scenes by a tool, with a solver that proves every hero can finish every level'
  - 'Each level has its own time of night (dusk, river mist, deep night, blood moon) from shaders for the sky, ground and water, and a forest of bamboo, coconut, banana and balete trees generated in code'
  - 'Per-level heightmaps raise the forest into hills around the paths, and a playtime estimator holds every World 1 level to an 8–12 minute target for each hero'
  - 'Puzzles per hero: heavy blocks and breakable barriers for Totoy, ropes, distant switches and fire for Nene, hidden paths and magic mechanisms for Boy Teks'
  - 'An Aswang boss that splits into shadow doubles and dives from the dark, a Duwende King who swings a hammer and shrinks his arena, and a Spirit Lantern that lights hidden routes and secrets'
  - 'Campfire lobby with quests from the Ermitanyo, upgrades from Misteryosong Tao, charms, equipment, a versioned save and mid-level checkpoints that resume on the next launch'
  - 'Menus, conversations and the fight display share one hand-painted brush style, with enemy health bars, warnings for attacks from off screen, a skippable tutorial and graphics settings'
  - 'CC0 KayKit models recolored with palette tiles, and folklore creatures and plants built from code, so there''s no 3D modeling tool in the pipeline'
  - 'Game rules are plain GDScript with 600 GUT tests, and a headless smoke run loads every scene in CI'
stats:
  - { value: '600', label: 'unit tests for the game rules' }
  - { value: '12', label: 'levels across two worlds' }
  - { value: '3', label: 'heroes, each with their own puzzles' }
---

## The idea

I wanted a game I'd actually play on my phone, and a showcase anyone can open in a browser. Habulan borrows the classic 3D-adventure conventions (lock-on combat, item and ability puzzles, hand-built dungeons, multi-phase bosses) and fits them into short levels you pick from a lobby, set in the folklore every lola warned about.

## What I built

**The campfire.** Pick a hero, read the Ermitanyo's journal and take his quests, buy upgrades and charms from Misteryosong Tao, change equipment and remap controls.

**The world map.** World 1, The Haunted Forest: Old Footpath, Broken Bridge, Lantern Clearing, Abandoned Hamlet, the Cursed Forest Shrine dungeon and the Aswang. World 2, Duwende Village: Giant Root Arch, Mushroom Field, Hidden Market, Crystal Burrows, the Buried Workshop dungeon and the Duwende King. Each card shows the recommended level and which hero-only extras you haven't found yet.

**Three heroes.** Totoy Patintero takes the least damage, staggers enemies, breaks weak barriers and moves heavy blocks. Nene Tirador has the best range and hits weak points, distant switches and ropes. Boy Teks finds secrets, pushes enemies back and works magical mechanisms. You choose one per level and keep them for that level.

**Enemies and the boss.** Bats, wisps, husks, elites and spirit nests, and the Aswang, who splits into shadow doubles and dives from the dark. Underground there are burrow mites, crystal beetles, tunnel brutes, decoy spirits and tin soldiers, and the Duwende King, whose weak point is the crystal pack on his back.

## How it works

- **Godot 4.7, Compatibility renderer:** the same project runs on phones and in WebGL 2, in a toon style that stays fast on mid-range Android.
- **Data-driven levels:** levels are text layouts plus JSON for enemies, puzzles, NPCs and objectives. A builder turns them into scenes, and a validator walks each level as each hero to prove the main path can be finished.
- **Atmosphere on a phone budget:** the sky, blended ground, cliffs and water are shaders, and the plants are small generated meshes drawn in batches. In the views I compared, the web version draws about a third of the triangles it did before the forest was rebuilt.
- **Rules as plain, tested code:** combat numbers, XP, upgrades, quests, saving and the solver are pure GDScript with 600 GUT tests, plus a headless smoke run of every scene.
- **Shipping:** a version tag builds and signs the APK and attaches it to a GitHub release. The web build goes to Cloudflare Pages, with the engine gzipped under Pages' 25 MB file limit.

## Where it stands

Version 0.5.0 is live in the browser and as an APK: the lobby, the world map and two worlds of six levels each, with all three heroes. World 2, Duwende Village, shrinks the heroes to duwende size and adds bouncing mushrooms, a hidden market with side quests, conveyors and rolling gears, and a Burrow Charm that opens root tunnels back in World 1. The levels are designed for roughly 8–14 minutes each, with a shorter boss fight at the end of each world.
