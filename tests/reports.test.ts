import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseErrorReport, parseCspReports, isAllowedOrigin, blockedHostOf, LIMITS } from '../functions/_lib/reports.ts';

test('isAllowedOrigin', () => {
  assert.ok(isAllowedOrigin('https://pabili.pages.dev'));
  assert.ok(isAllowedOrigin('https://abc123.pabili.pages.dev'));
  assert.ok(isAllowedOrigin('https://rowphpatient.pages.dev'));
  assert.ok(isAllowedOrigin('http://localhost:8081'));
  assert.ok(!isAllowedOrigin('https://evil.pages.dev'));
  assert.ok(!isAllowedOrigin('https://pabili.pages.dev.evil.com'));
  assert.ok(!isAllowedOrigin('http://pabili.pages.dev'));
  assert.ok(!isAllowedOrigin(null));
});

test('parseErrorReport validates and truncates', () => {
  assert.deepEqual(parseErrorReport(null), { ok: false, status: 400, error: 'Expected a JSON object.' });
  assert.equal(parseErrorReport({ app: 'nope', message: 'x' }).ok, false);
  assert.equal((parseErrorReport({ app: 'nope', message: 'x' }) as { status: number }).status, 403);
  assert.equal(parseErrorReport({ app: 'pabili' }).ok, false);
  assert.equal(parseErrorReport({ app: 'pabili', message: '   ' }).ok, false);
  const r = parseErrorReport({ app: 'pabili', message: 'm'.repeat(900), stack: 's'.repeat(9000), url: 5, release: '1.2.3' });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.report.message.length, LIMITS.message);
    assert.equal(r.report.stack?.length, LIMITS.stack);
    assert.equal(r.report.url, null);
    assert.equal(r.report.release, '1.2.3');
  }
});

test('blockedHostOf', () => {
  assert.equal(blockedHostOf('inline'), 'inline');
  assert.equal(blockedHostOf('eval'), 'eval');
  assert.equal(blockedHostOf('https://Fonts.Googleapis.com/css?x=1'), 'fonts.googleapis.com');
  assert.equal(blockedHostOf('data:image/png;base64,AAA'), 'data');
  assert.equal(blockedHostOf('blob:https://pabili.pages.dev/1-2'), 'blob');
  assert.equal(blockedHostOf(''), 'unknown');
});

test('parseCspReports reads report-uri format', () => {
  const v = parseCspReports({
    'csp-report': {
      'document-uri': 'https://pabili.pages.dev/cart',
      'violated-directive': 'script-src-elem',
      'effective-directive': 'script-src-elem',
      'blocked-uri': 'https://cdn.example.com/x.js',
      'source-file': 'https://pabili.pages.dev/',
      'line-number': 3,
    },
  });
  assert.deepEqual(v, [
    { directive: 'script-src-elem', blockedHost: 'cdn.example.com', documentOrigin: 'https://pabili.pages.dev', sample: 'https://pabili.pages.dev/:3' },
  ]);
});

test('parseCspReports reads report-to format and drops foreign pages', () => {
  const v = parseCspReports([
    { type: 'csp-violation', url: 'https://presyo.pages.dev/', body: { documentURL: 'https://presyo.pages.dev/', effectiveDirective: 'style-src-attr', blockedURL: 'inline' } },
    { type: 'csp-violation', body: { documentURL: 'https://evil.com/', effectiveDirective: 'img-src', blockedURL: 'https://x.com/a.png' } },
    { type: 'deprecation', body: {} },
  ]);
  assert.deepEqual(v, [{ directive: 'style-src-attr', blockedHost: 'inline', documentOrigin: 'https://presyo.pages.dev', sample: null }]);
  assert.deepEqual(parseCspReports('nope'), []);
});
