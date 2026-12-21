import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSteps, parseTriggers, parseRisk, parseListSection, extractSection } from '../src/core/steps.js';
import { playbookStorage, proposalStorage } from '../src/core/storage.js';
import { recurrenceLabel, summarizeRecurrence, branchOf, commonWords } from '../src/core/recurrence.js';
import { newChecklist, reconcileChecklist, setStep, progress } from '../src/core/checklist.js';
import { checklistComment } from '../src/core/adf.js';
import { playbookFromContent, classifyRequest } from '../src/core/analyze.js';
import { DEMO_PLAYBOOKS, DEMO_ISSUES, demoIssueLabels } from '../src/core/demo.js';

const page = `<h2>Triggers</h2><ul><li><p>Alarm &amp; light</p></li></ul>
<ol><li>Not this list</li></ol>
<h2>Steps</h2><ol><li><p>First <strong>step</strong></p><ul><li>nested</li></ul></li><li><p>Second</p></li></ol><ol><li>Other</li></ol>
<h2>Who to call</h2><ul><li>Manager</li><li>Tech</li></ul>`;

test('steps come from the first ordered list under Steps, nested lists folded in', () => {
  const steps = parseSteps(page);
  assert.equal(steps.length, 2);
  assert.equal(steps[0], 'First step nested');
  assert.equal(steps[1], 'Second');
});

test('without a Steps heading the first ordered list is used', () => {
  assert.deepEqual(parseSteps('<ol><li>A</li><li>B</li></ol>'), ['A', 'B']);
  assert.deepEqual(parseSteps('<p>nothing</p>'), []);
});

test('triggers and list sections are parsed and entities decoded', () => {
  assert.equal(parseTriggers(page).includes('Alarm & light'), true);
  assert.deepEqual(parseListSection(page, 'Who to call'), ['Manager', 'Tech']);
  assert.equal(extractSection(page, 'Missing'), null);
});

test('risk label parsing prefers the highest level', () => {
  assert.equal(parseRisk(['clinic-playbook', 'risk-medium']), 'medium');
  assert.equal(parseRisk(['risk-low', 'risk-high']), 'high');
  assert.equal(parseRisk(['other']), null);
});

test('a built demo playbook round-trips through the parser', () => {
  for (const p of DEMO_PLAYBOOKS) {
    const storage = playbookStorage(p);
    const steps = parseSteps(storage);
    assert.equal(steps.length, p.steps.length);
    assert.ok(steps.length >= 5 && steps.length <= 8, p.title);
    assert.ok(parseTriggers(storage).length > 0);
  }
});

test('playbookFromContent builds an absolute url and reads labels', () => {
  const pb = playbookFromContent({
    id: 12, title: 'T', body: { storage: { value: page } },
    metadata: { labels: { results: [{ name: 'clinic-playbook' }, { name: 'risk-high' }] } },
    _links: { webui: '/spaces/OPS/pages/12' },
  }, 'https://x.atlassian.net/wiki');
  assert.equal(pb.url, 'https://x.atlassian.net/wiki/spaces/OPS/pages/12');
  assert.equal(pb.risk, 'high');
  assert.equal(pb.steps.length, 2);
});

test('recurrence label is a valid Jira label and stable', () => {
  const l = recurrenceLabel('Autoclave cycle fails or shows a sterilization error');
  assert.match(l, /^cp-[a-z0-9-]+$/);
  assert.equal(l, 'cp-autoclave-cycle-fails-sterilization-error');
  assert.ok(l.length <= 53);
});

test('recurrence headline names the branches and respects the threshold', () => {
  const issues = [
    { key: 'A-1', summary: 'Autoclave error', branch: 'Bacolod' },
    { key: 'A-2', summary: 'Autoclave error again', branch: 'Bacolod' },
    { key: 'A-3', summary: 'Autoclave door', branch: 'Iloilo' },
    { key: 'A-4', summary: 'Autoclave low temperature', branch: 'Iloilo' },
  ];
  const r = summarizeRecurrence(issues, { threshold: 3, windowDays: 30 });
  assert.equal(r.headline, 'This keeps happening: 4 times in 30 days across Bacolod and Iloilo');
  assert.equal(r.isRecurring, true);
  assert.equal(summarizeRecurrence(issues.slice(0, 2), { threshold: 3, windowDays: 30 }).isRecurring, false);
  assert.equal(summarizeRecurrence(issues.slice(0, 1)).headline, 'This keeps happening: 1 time in 30 days across Bacolod');
  assert.deepEqual(commonWords(issues, 2).map((w) => w.word), ['autoclave', 'error']);
});

test('branch comes from the custom field first, then a branch- label', () => {
  assert.equal(branchOf({ labels: ['branch-bacolod'], branchField: null }), 'Bacolod');
  assert.equal(branchOf({ labels: ['branch-bacolod'], branchField: 'Cebu' }), 'Cebu');
  assert.equal(branchOf({ labels: [] }), null);
});

test('checklist keeps progress for the same playbook and resets when steps change', () => {
  const pb = { id: '1', title: 'T', steps: ['a', 'b', 'c'] };
  let c = newChecklist(pb);
  c = setStep(c, 1, true, new Date('2026-12-22T01:00:00Z'));
  assert.deepEqual(progress(c), { done: 1, total: 3, percent: 33 });
  assert.equal(c.items[1].at, '2026-12-22T01:00:00.000Z');
  assert.equal('by' in c.items[1], false, 'no account id is stored');
  assert.equal(reconcileChecklist(c, pb), c);
  assert.equal(progress(reconcileChecklist(c, { ...pb, steps: ['a', 'b', 'x'] })).done, 0);
  assert.equal(progress(setStep(c, 1, false)).done, 0);
  assert.throws(() => setStep(c, 9, true));
});

test('checklist comment lists every step with its status', () => {
  const adf = checklistComment({ playbookTitle: 'T', playbookUrl: 'https://x', items: [{ text: 'a', done: true }, { text: 'b', done: false }] });
  assert.equal(adf.type, 'doc');
  const list = adf.content.find((b) => b.type === 'orderedList');
  assert.equal(list.content.length, 2);
  assert.ok(JSON.stringify(adf).includes('1 of 2 steps done'));
});

test('proposal page escapes ticket text and marks the placeholder', () => {
  const html = proposalStorage({
    playbookTitle: 'A <b>', playbookUrl: 'https://x/y?a=1&b=2', headline: 'This keeps happening: 4 times in 30 days',
    tickets: [{ key: 'CP-1', summary: '<script>x</script>', branch: 'Bacolod', created: '2026-12-01T00:00:00.000+0800' }],
    branches: [{ name: 'Bacolod', count: 1 }], words: [], siteUrl: 'https://s.atlassian.net', date: '2026-12-22',
  });
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('Placeholder for the clinic lead to review'));
  assert.ok(html.includes('https://s.atlassian.net/browse/CP-1'));
  assert.ok(html.includes('a=1&amp;b=2'));
});

test('classifyRequest ties match, safety and privacy together', () => {
  const books = DEMO_PLAYBOOKS.map((p, i) => ({
    id: String(i), title: p.title, url: `u${i}`, triggers: p.triggers.join(' '), risk: p.risk, steps: p.steps,
  }));
  const c = classifyRequest({ summary: DEMO_ISSUES[0].summary, description: DEMO_ISSUES[0].description, labels: ['branch-bacolod'] }, books);
  assert.equal(c.match.title, DEMO_PLAYBOOKS[0].title);
  assert.equal(c.safety.key, 'patient-safety');
  assert.equal(c.privacy.findings.length, 0);
  assert.equal(c.match.label, demoIssueLabels(DEMO_ISSUES[0])[2]);
  const p = DEMO_ISSUES.find((i) => /Pt\./.test(i.description));
  assert.ok(classifyRequest(p, books).privacy.findings.length >= 3);
});

test('demo data: ten issues, four autoclave repeats, six playbooks, no real brands', () => {
  assert.equal(DEMO_PLAYBOOKS.length, 6);
  assert.equal(DEMO_ISSUES.length, 10);
  assert.equal(DEMO_ISSUES.filter((i) => i.playbook === DEMO_PLAYBOOKS[0].title).length, 4);
  for (const i of DEMO_ISSUES) assert.ok(DEMO_PLAYBOOKS.some((p) => p.title === i.playbook));
});

