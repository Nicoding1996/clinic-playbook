import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickMatch, scorePlaybook } from '../src/core/match.js';
import { DEMO_PLAYBOOKS } from '../src/core/demo.js';

const books = DEMO_PLAYBOOKS.map((p, i) => ({ id: String(i), title: p.title, triggers: p.triggers.join(' ') }));

test('autoclave ticket matches the sterilizer playbook through synonyms', () => {
  const { best } = pickMatch({ summary: 'Autoclave failed cycle twice', description: 'shows an error' }, books);
  assert.equal(best.playbook.title, DEMO_PLAYBOOKS[0].title);
  assert.ok(best.matched.length > 0);
});

test('fridge and refrigerator are the same word', () => {
  const { best } = pickMatch({ summary: 'Refrigerator alarm, temperature high' }, books);
  assert.equal(best.playbook.title, DEMO_PLAYBOOKS[2].title);
});

test('blackout maps to the power outage playbook', () => {
  const { best } = pickMatch({ summary: 'Blackout in procedure room' }, books);
  assert.equal(best.playbook.title, DEMO_PLAYBOOKS[4].title);
});

test('sphygmomanometer and blood pressure match', () => {
  const { best } = pickMatch({ summary: 'Sphygmomanometer readings look wrong' }, books);
  assert.equal(best.playbook.title, DEMO_PLAYBOOKS[1].title);
});

test('unrelated text returns no match', () => {
  const { best, alternatives } = pickMatch({ summary: 'Parking lot repainting', description: 'Lines are faded' }, books);
  assert.equal(best, null);
  assert.deepEqual(alternatives, []);
});

test('summary words weigh more than description words', () => {
  const a = scorePlaybook({ summary: 'autoclave', description: '' }, books[0]).score;
  const b = scorePlaybook({ summary: '', description: 'autoclave' }, books[0]).score;
  assert.ok(a > b);
});

test('up to two alternatives are returned', () => {
  const { alternatives } = pickMatch({ summary: 'Power outage and fridge alarm, autoclave stopped' }, books);
  assert.ok(alternatives.length <= 2 && alternatives.length >= 1);
});
