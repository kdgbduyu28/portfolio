#!/usr/bin/env node
// Uptime + health check for the live apps, run every 6 hours by .github/workflows/monitor.yml.
//
//   node monitor/check.mjs                 check everything, print results, exit 1 if anything fails
//   MONITOR_ISSUES=1 node monitor/check.mjs   also open/update/close one GitHub issue per failing target
//                                             ("Monitor: <name> failing"), using the `gh` CLI
//
// Sites: loads each page in headless Chromium, waits for network idle, and checks HTTP 200, no uncaught
// page errors, some body text (a canvas for the Godot games), and the HSTS + nosniff headers.
// APIs: GET the health route the way the app does and expect a 2xx. Render's free instances sleep: the
// first request can take 30-60 s, or be refused with 429 or 502 meanwhile, so those are asked again.
// Only a server that is still not answering after about 3 minutes counts as failing.

import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';

const SITES = [
  'https://pabili.pages.dev/',
  'https://presyo.pages.dev/',
  'https://gawain-ccn.pages.dev/',
  'https://lipad.pages.dev/',
  'https://abot-ph.pages.dev/',
  'https://upa-ph.pages.dev/',
  // Godot web exports: a canvas, no text
  { url: 'https://habulan.pages.dev/', canvas: true },
  { url: 'https://kaskasero.pages.dev/', canvas: true },
  { url: 'https://ya-ph.pages.dev/', canvas: true },
  'https://kita-ph-aa0.pages.dev/',
  'https://sukat-insights.pages.dev/',
  'https://bayarin-3q5.pages.dev/',
  'https://timothy-borja.pages.dev/',
];

const APIS = [
  // Through the web app, as in the browser; named after the API so its issue keeps its title.
  { name: 'kita-api-e97z.onrender.com', url: 'https://kita-ph-aa0.pages.dev/api/v1/health' },
  { name: 'sukat-api-muad.onrender.com', url: 'https://sukat-api-muad.onrender.com/api/health/' },
];

const PAGE_TIMEOUT = 60_000;
const API_TIMEOUT = 90_000;
const API_RETRY_WAITS = [20_000, 40_000, 90_000];
const ASLEEP = new Set([429, 502, 503, 504]);

async function checkSite(browser, site) {
  const { url, canvas = false } = typeof site === 'string' ? { url: site } : site;
  const problems = [];
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err?.message ?? err).slice(0, 300)));
  try {
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: PAGE_TIMEOUT });
    if (!res) problems.push('no response');
    else {
      if (res.status() !== 200) problems.push(`HTTP ${res.status()}`);
      const h = res.headers();
      if (!h['strict-transport-security']) problems.push('missing Strict-Transport-Security');
      if ((h['x-content-type-options'] ?? '').toLowerCase() !== 'nosniff') problems.push('missing X-Content-Type-Options: nosniff');
    }
    if (canvas) {
      if (!(await page.locator('canvas').count())) problems.push('no canvas on the page');
    } else {
      // Give client-rendered apps a moment past network idle to paint text.
      await page.waitForFunction(() => (document.body?.innerText ?? '').trim().length > 0, null, { timeout: 10_000 }).catch(() => {});
      const textLength = await page.evaluate(() => (document.body?.innerText ?? '').trim().length);
      if (!textLength) problems.push('empty body text');
    }
  } catch (err) {
    problems.push(`load failed: ${String(err?.message ?? err).split('\n')[0].slice(0, 200)}`);
  }
  for (const e of pageErrors) problems.push(`uncaught page error: ${e}`);
  await context.close();
  return { name: new URL(url).host, url, ok: problems.length === 0, problems };
}

async function checkApi({ name, url }) {
  const started = Date.now();
  let problems = [];
  for (const wait of [...API_RETRY_WAITS, 0]) {
    problems = [];
    let retry = true;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(API_TIMEOUT), headers: { 'user-agent': 'portfolio-monitor' } });
      if (!res.ok) problems.push(`HTTP ${res.status}`);
      retry = ASLEEP.has(res.status);
    } catch (err) {
      problems.push(`request failed: ${String(err?.message ?? err).slice(0, 200)}`);
    }
    if (!problems.length || !retry || !wait) break;
    await new Promise((done) => setTimeout(done, wait));
  }
  return { name, url, ok: problems.length === 0, problems, ms: Date.now() - started };
}

// ---- GitHub issues (CI only) ----

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' });
const titleFor = (name) => `Monitor: ${name} failing`;

function openIssueNumber(title) {
  const list = JSON.parse(gh('issue', 'list', '--state', 'open', '--search', `"${title}" in:title`, '--json', 'number,title', '--limit', '20'));
  return list.find((i) => i.title === title)?.number ?? null;
}

function syncIssue(result) {
  const title = titleFor(result.name);
  const number = openIssueNumber(title);
  const runUrl = process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : null;
  const when = new Date().toISOString();
  if (!result.ok) {
    const body = [`**${result.url}** failed at ${when}:`, '', ...result.problems.map((p) => `- ${p}`), '', runUrl ? `Run: ${runUrl}` : '']
      .join('\n')
      .trim();
    if (number) gh('issue', 'comment', String(number), '--body', body);
    else gh('issue', 'create', '--title', title, '--body', body);
  } else if (number) {
    gh('issue', 'close', String(number), '--comment', `Passing again at ${when}.${runUrl ? ` Run: ${runUrl}` : ''}`);
  }
}

// ---- main ----

const browser = await chromium.launch();
const results = [];
const apiChecks = Promise.all(APIS.map(checkApi)); // run alongside the page loads; Render may be cold
for (const site of SITES) results.push(await checkSite(browser, site));
await browser.close();
results.push(...(await apiChecks));

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ms ? ` (${(r.ms / 1000).toFixed(1)}s)` : ''}`);
  for (const p of r.problems) console.log(`      - ${p}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passing`);

if (process.env.MONITOR_ISSUES === '1') {
  for (const r of results) {
    try {
      syncIssue(r);
    } catch (err) {
      console.error(`could not update the issue for ${r.name}: ${err?.message ?? err}`);
    }
  }
}

process.exit(failed.length ? 1 : 0);
