import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactProblems, readContact } from '../functions/_lib/contact.ts';

const fields = (name: string, email: string, message: string) =>
  contactProblems({ name, email, message }).map((p) => p.field);

test('readContact refuses anything but an object', () => {
  assert.equal(readContact(null), null);
  assert.equal(readContact('hi'), null);
  assert.equal(readContact([]), null);
});

test('readContact trims, truncates and ignores wrong types', () => {
  const c = readContact({ name: '  Ana\r\nReyes ', email: ' ana@example.com ', message: 'm'.repeat(6000), topic: 5, elapsed: '4200' });
  assert.ok(c);
  assert.equal(c.name, 'Ana Reyes');
  assert.equal(c.email, 'ana@example.com');
  assert.equal(c.message.length, 5000);
  assert.equal(c.topic, 'General');
  assert.equal(c.elapsed, 4200);
  assert.equal(c.token, '');
  assert.ok(Number.isNaN(readContact({})?.elapsed));
});

test('contactProblems names the fields to fix, in form order', () => {
  assert.deepEqual(fields('Ana', 'ana@example.com', 'Hello there, Tim'), []);
  assert.deepEqual(fields('', '', ''), ['name', 'email', 'message']);
  assert.deepEqual(fields('Ana', 'ana@example', 'Hello there, Tim'), ['email']);
  assert.match(contactProblems({ name: 'Ana', email: 'ana@example.com', message: 'Call me' })[0].text, /at least 10/);
});
