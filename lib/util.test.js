import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sign, verify, escapeHtml, clean, isLinkedIn } from './util.js';

test('signed payload round-trips', () => {
  const p = { name: 'Ana', text: 'Great work.\n\nTwo paragraphs — with “quotes”.', date: '2026-12-09T00:00:00.000Z' };
  const { data, sig } = sign(p, 'secret');
  assert.deepEqual(verify(data, sig, 'secret'), p);
});

test('tampered or wrong-key tokens fail', () => {
  const { data, sig } = sign({ text: 'x', date: 'd' }, 'secret');
  assert.equal(verify(data, sig, 'other'), null);
  const i = data.length >> 1;
  const flipped = data.slice(0, i) + (data[i] === 'B' ? 'C' : 'B') + data.slice(i + 1);
  assert.equal(verify(flipped, sig, 'secret'), null);
  assert.equal(verify(data, sig.slice(0, -1), 'secret'), null);
  assert.equal(verify('', '', 'secret'), null);
});

test('long recommendations keep the link a reasonable size', () => {
  const { data, sig } = sign({ text: 'word '.repeat(500), name: 'N', date: 'd' }, 's');
  assert.ok(data.length + sig.length < 6000);
});

test('escapes html', () => {
  assert.equal(escapeHtml('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
});

test('clean keeps paragraphs, trims, caps', () => {
  assert.equal(clean('  a   b \r\n\r\n\r\n c ', 100), 'a b\n\nc');
  assert.equal(clean('abcdef', 3), 'abc');
  assert.equal(clean(42, 3), '');
});

test('linkedin url check', () => {
  assert.ok(isLinkedIn('https://www.linkedin.com/in/jane-doe'));
  assert.ok(!isLinkedIn('javascript:alert(1)'));
  assert.ok(!isLinkedIn('https://evil.com/linkedin.com/in/x'));
});
