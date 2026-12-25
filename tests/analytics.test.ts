import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEvent, isBot, deviceOf, visitorId, clampDays } from '../functions/_lib/analytics.ts';

const HOST = 'timothy-borja.pages.dev';
const CHROME_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const IPAD =
  'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID_PHONE =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

test('parseEvent rejects junk', () => {
  assert.equal(parseEvent(null, HOST), null);
  assert.equal(parseEvent('view', HOST), null);
  assert.equal(parseEvent([], HOST), null);
  assert.equal(parseEvent({ type: 'hover', path: '/' }, HOST), null);
  assert.equal(parseEvent({ type: 'view', path: 'https://evil.com/' }, HOST), null);
  assert.equal(parseEvent({ type: 'view', path: '//evil.com' }, HOST), null);
  assert.equal(parseEvent({ type: 'view' }, HOST), null);
});

test('parseEvent never keeps what a mailto link carries', () => {
  const target = 'mailto:tim@example.com?subject=Portfolio%20from%20Ana&body=Private';
  assert.equal(parseEvent({ type: 'click', path: '/contact/', label: 'Email it instead', target }, HOST)?.target, 'mailto:tim@example.com');
});

test('parseEvent accepts a view and a click', () => {
  assert.deepEqual(parseEvent({ type: 'view', path: '/projects/kita' }, HOST), {
    type: 'view',
    path: '/projects/kita',
    label: null,
    target: null,
    referrer: null,
  });
  const click = parseEvent(
    { type: 'click', path: '/projects/kita', label: '  GitHub  ', target: 'https://github.com/kdgbduyu28/Kita' },
    HOST,
  );
  assert.equal(click?.type, 'click');
  assert.equal(click?.label, 'GitHub');
  assert.equal(click?.target, 'https://github.com/kdgbduyu28/Kita');
});

test('parseEvent drops arrow glyphs from labels', () => {
  assert.equal(parseEvent({ type: 'click', path: '/', label: 'Source ↗' }, HOST)?.label, 'Source');
});

test('parseEvent clips long strings and collapses whitespace in labels', () => {
  const e = parseEvent({ type: 'click', path: '/' + 'a'.repeat(500), label: 'x\n\n y'.repeat(50), target: 'h'.repeat(999) }, HOST);
  assert.equal(e?.path.length, 200);
  assert.ok((e?.label ?? '').length <= 80);
  assert.ok(!(e?.label ?? '').includes('\n'));
  assert.equal(e?.target?.length, 300);
});

test('parseEvent keeps external referrer host only, drops internal and junk', () => {
  assert.equal(parseEvent({ type: 'view', path: '/', referrer: 'https://www.linkedin.com/feed?x=1' }, HOST)?.referrer, 'www.linkedin.com');
  assert.equal(parseEvent({ type: 'view', path: '/', referrer: `https://${HOST}/projects` }, HOST)?.referrer, null);
  assert.equal(parseEvent({ type: 'view', path: '/', referrer: 'not a url' }, HOST)?.referrer, null);
  assert.equal(parseEvent({ type: 'view', path: '/', referrer: 'android-app://com.linkedin.android/' }, HOST)?.referrer, 'com.linkedin.android');
});

test('isBot', () => {
  assert.equal(isBot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'), true);
  assert.equal(isBot('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36'), true);
  assert.equal(isBot('curl/8.4.0'), true);
  assert.equal(isBot(''), true);
  assert.equal(isBot(CHROME_MAC), false);
  assert.equal(isBot(IPHONE), false);
});

test('deviceOf', () => {
  assert.equal(deviceOf(IPHONE), 'mobile');
  assert.equal(deviceOf(ANDROID_PHONE), 'mobile');
  assert.equal(deviceOf(IPAD), 'tablet');
  assert.equal(deviceOf(CHROME_MAC), 'desktop');
});

test('visitorId is short, stable within a day, different across days', async () => {
  const a = await visitorId('k', '2026-12-15', '1.2.3.4', CHROME_MAC);
  const b = await visitorId('k', '2026-12-15', '1.2.3.4', CHROME_MAC);
  const c = await visitorId('k', '2026-12-16', '1.2.3.4', CHROME_MAC);
  assert.match(a, /^[0-9a-f]{16}$/);
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('clampDays', () => {
  assert.equal(clampDays('7'), 7);
  assert.equal(clampDays('90'), 90);
  assert.equal(clampDays('abc'), 30);
  assert.equal(clampDays('14'), 30);
  assert.equal(clampDays(null), 30);
});
