import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSettings, validateSettings } from '../src/core/settings.js';
import { adfToText, docFromText } from '../src/core/adf.js';

test('settings are trimmed, keys normalised and keywords split', () => {
  const s = normalizeSettings({ spaceKey: ' OPS ', projectKey: 'clinic', threshold: '4', windowDays: '45', extraKeywords: 'Oxygen, , sharps\nlatex' });
  assert.deepEqual(s, { spaceKey: 'OPS', projectKey: 'CLINIC', threshold: 4, windowDays: 45, extraKeywords: ['oxygen', 'sharps', 'latex'] });
  assert.equal(validateSettings(s), null);
});

test('invalid settings give a readable message', () => {
  const ok = normalizeSettings({ spaceKey: 'OPS' });
  assert.match(validateSettings({ ...ok, spaceKey: '' }), /space key/);
  assert.match(validateSettings({ ...ok, spaceKey: 'a b' }), /space key/);
  assert.match(validateSettings({ ...ok, projectKey: '1bad' }), /project key/);
  assert.match(validateSettings({ ...ok, threshold: 1 }), /threshold/);
  assert.match(validateSettings({ ...ok, windowDays: 3 }), /window/);
  assert.match(validateSettings(normalizeSettings({ spaceKey: 'OPS', threshold: 'abc' })), /threshold/);
});

test('adf text round trip', () => {
  assert.equal(adfToText(docFromText('First line\n\nSecond paragraph')), 'First line\nSecond paragraph');
  assert.equal(adfToText(null), '');
  assert.equal(adfToText('plain'), 'plain');
});
