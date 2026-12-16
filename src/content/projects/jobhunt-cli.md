---
title: jobhunt-cli
shortName: jobhunt
category: Developer tools · Open-source contribution
platforms: [Desktop]
glyph: briefcase
device: browser
screens:
  - { image: ../../assets/projects/jobhunt-dashboard.png, caption: 'The daily dashboard: top leads by match, the application pipeline and follow-ups' }
  - { image: ../../assets/projects/jobhunt-boards.png, caption: 'Leads per day and each job board’s health, with failed runs marked' }
  - { image: ../../assets/projects/jobhunt-dark.png, caption: 'The same page in dark mode, as one offline file that also works on a phone' }
  - { image: ../../assets/projects/jobhunt-cli.png, caption: 'The CLI help I added, and the test suite I grew from 16 to 29 tests' }
tagline: A job search that runs on your own machine every morning. Christian Daguio built it; I hardened it, added tests and put it under CI
summary: jobhunt-cli reads job boards like JobStreet, LinkedIn and Upwork through the user's own signed-in Chrome, so it sees what a normal user sees. Claude Code then shortlists and scores the fresh postings and writes a tailored CV and cover letter for the best ones. Christian Daguio created it. I read through the whole codebase and opened a pull request that fixes real bugs, adds tests for every job board and runs the suite on Linux, macOS and Windows.
year: 2026
status: Source only
order: 11
featured: false
accent: '#1f3a5f'
credit: { name: Christian Daguio, url: 'https://github.com/cmd0x5f' }
repo: https://github.com/cmd0x5f/jobhunt-cli
links:
  - { label: My pull request, url: 'https://github.com/cmd0x5f/jobhunt-cli/pull/1' }
role: Contributor. Code review, bug fixes, tests and CI.
stack: [Node.js, JavaScript (ES modules), node:test, GitHub Actions, opencli, Claude Code]
skills: [Testing, CI/CD & automation]
highlights:
  - Found that the list of already-seen postings grew forever, and made it forget postings that haven't appeared for 90 days, without letting a re-posted job come back as new
  - Stopped one company's job in two different cities from being merged into a single lead, while still merging the same job spelled differently on two boards
  - Moved each job board's data mapping out of the browser code into a small pure function, so all five boards now have tests
  - Fixed npm test, which failed on the oldest Node version the project supports, and added CI on Linux, macOS and Windows
  - Added help and --version to the CLI, and made the document previewer work on Windows
  - Fixed a cut-off date label on the dashboard chart and a spacing bug in Upwork client details
stats:
  - { value: '16 → 29', label: 'tests' }
  - { value: '5', label: 'job boards now tested' }
  - { value: '3', label: 'operating systems in CI' }
---

## The project

[jobhunt-cli](https://github.com/cmd0x5f/jobhunt-cli) is Christian Daguio's open-source job-search assistant. Every morning it opens the job boards in the user's own Chrome, collects the last few days of postings, and hands them to Claude Code. Claude picks the ones worth applying to, scores how well each fits, and writes a CV and cover letter for the best ones. It only uses facts from the user's own profile, and a second reviewer checks every claim. The user still applies themselves. The results land in a spreadsheet and a dashboard that open on a phone.

Christian designed and built all of that. My part is one pull request.

## What I did

I read every file, then fixed what I found, keeping to the project's own style and adding no new dependencies:

- **The seen-list.** So that you only see each posting once, the tool remembers every posting it has shown you. That list only ever grew. Now it forgets a posting once it hasn't appeared for a set number of days (90 by default). Each entry is dated by the last time the posting appeared, because if it were dated by the first time, a board re-listing an old job would make it show up as new again.
- **Duplicates.** The same job on two boards is merged into one lead. But "Frontend Developer at the same company" in Makati and in Cebu was being merged too. Now two postings merge only when their locations could be the same place. "Makati City" and "Makati, Metro Manila" still count as one.
- **Testable boards.** Each job board's code mixed "read the page in the browser" with "turn that into a job". I split out the second half into a small function per board that runs without a browser. Then I wrote tests for all five boards using sample data shaped like what each board returns. The tests check every field the project's own board guide requires.
- **Tests that run everywhere.** `npm test` used a file pattern that only newer Node versions understand, so it failed on Node 20, which the project says it supports. I fixed it and added GitHub Actions to run the suite on Linux, macOS and Windows with Node 20 and 22.
- **Small things.** The CLI now has `help` and `--version`. The previewer finds its tools on Windows. The dashboard chart's last date label no longer gets cut off, and Upwork client details no longer have a double space.

## Where it stands

Christian merged the pull request. The tests went from 16 to 29 and all pass. The screenshots above are the tool's real dashboard and CLI, rendered from sample data with made-up companies.
