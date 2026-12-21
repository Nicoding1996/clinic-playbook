import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectIdentifiers } from '../src/core/privacy.js';
import { computeSafety } from '../src/core/safety.js';

test('finds the invented identifiers from the demo ticket and masks them', () => {
  const f = detectIdentifiers('Complaint', 'Pt. Maria Dela Cruz, 0917 123 4567, DOB: 03/14/1985, MRN-12345 raised a complaint');
  const types = f.map((x) => x.type).sort();
  assert.deepEqual(types, ['dob', 'mobile', 'mrn', 'name']);
  const flat = JSON.stringify(f);
  assert.ok(!flat.includes('Maria'));
  assert.ok(!flat.includes('4567') || flat.includes('**67'));
  assert.ok(!flat.includes('123 4567'));
  assert.ok(!flat.includes('12345'));
  assert.ok(!flat.includes('1985'));
});

test('recognises +63 format and PID', () => {
  const f = detectIdentifiers('call +639171234567 about PID 998877');
  assert.deepEqual(f.map((x) => x.type).sort(), ['mobile', 'mrn']);
});

test('plain operational text has no findings', () => {
  assert.deepEqual(detectIdentifiers('Autoclave cycle 4521 failed on 12/03/2026 at Bacolod', 'Patient complaint about waiting time. Patient Safety review.'), []);
});

test('patient: Name form is found', () => {
  const f = detectIdentifiers('patient: Juan Santos fell near the door');
  assert.equal(f[0].type, 'name');
});

test('safety: risk label sets the floor', () => {
  assert.equal(computeSafety({ text: 'machine noisy', risk: 'high' }).key, 'patient-safety');
  assert.equal(computeSafety({ text: 'machine noisy', risk: 'low' }).key, 'facilities');
});

test('safety: keywords raise the level above the playbook risk', () => {
  assert.equal(computeSafety({ text: 'A patient fell near the entrance', risk: 'low' }).key, 'patient-safety');
  assert.equal(computeSafety({ text: 'Patient waiting for exam', risk: 'low' }).key, 'clinical');
  assert.equal(computeSafety({ text: 'Vaccine temperature out of range', risk: null }).key, 'patient-safety');
});

test('safety: extra keywords from settings count as patient safety', () => {
  assert.equal(computeSafety({ text: 'oxygen line hissing', risk: 'low', extraKeywords: ['oxygen'] }).key, 'patient-safety');
});

test('safety: words inside other words do not match', () => {
  assert.equal(computeSafety({ text: 'Waterfall mural repair', risk: 'low' }).key, 'facilities');
});
