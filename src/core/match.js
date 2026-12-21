import { tokenize } from './text.js';

// Words that clinic staff use interchangeably. The first entry is the canonical form.
// Entries are listed in their stemmed form (see stem in text.js).
const SYNONYM_GROUPS = [
  ['sterilizer', 'autoclave', 'sterilization', 'sterilisation', 'sterilize', 'sterilise', 'steam'],
  ['fridge', 'refrigerator', 'freezer', 'coldchain', 'cold'],
  ['refractor', 'autorefractor', 'refractometer', 'autorefractometer', 'calibrate', 'calibration'],
  ['outage', 'brownout', 'blackout', 'power', 'electricity', 'generator', 'ups'],
  ['stockout', 'shortage', 'depleted', 'stock', 'supply', 'unavailable'],
  ['complaint', 'complain', 'grievance', 'upset', 'angry', 'dissatisfied'],
];

const CANONICAL = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const word of group) CANONICAL.set(word, group[0]);
}

export function canonical(token) {
  return CANONICAL.get(token) || token;
}

const MIN_SCORE = 12;

function canonSet(text) {
  return new Set(tokenize(text).map(canonical));
}

/**
 * Score one playbook against the request text.
 * Words found in the playbook title count most, then words in its Triggers section.
 * Words in the request summary count double compared with the description.
 */
export function scorePlaybook({ summary = '', description = '', labels = [] }, playbook) {
  const summarySet = canonSet(`${summary} ${labels.join(' ')}`);
  const descSet = canonSet(description);
  const titleSet = canonSet(playbook.title);
  const triggerSet = canonSet(playbook.triggers);
  const originals = new Map();
  for (const t of tokenize(`${summary} ${description}`)) {
    if (!originals.has(canonical(t))) originals.set(canonical(t), t);
  }

  let raw = 0;
  const matched = [];
  const seen = new Set([...summarySet, ...descSet]);
  for (const word of seen) {
    const weight = (titleSet.has(word) ? 3 : 0) + (triggerSet.has(word) ? 2 : 0);
    if (!weight) continue;
    raw += weight * (summarySet.has(word) ? 2 : 1);
    matched.push(originals.get(word) || word);
  }
  const score = Math.round((100 * raw) / (raw + 8));
  return { score, matched };
}

/** Rank playbooks, best first. Returns [] entries with score 0 removed. */
export function rankPlaybooks(request, playbooks) {
  return playbooks
    .map((playbook) => ({ playbook, ...scorePlaybook(request, playbook) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.playbook.title.localeCompare(b.playbook.title));
}

/** Pick the best match (if it clears the minimum score) and up to two alternatives. */
export function pickMatch(request, playbooks) {
  const ranked = rankPlaybooks(request, playbooks);
  if (!ranked.length || ranked[0].score < MIN_SCORE) return { best: null, alternatives: ranked.slice(0, 2).filter((r) => r.score >= MIN_SCORE) };
  // Only offer alternatives that are a real second guess, not every page that shares a word.
  const floor = Math.max(MIN_SCORE, ranked[0].score * 0.5);
  return { best: ranked[0], alternatives: ranked.slice(1, 3).filter((r) => r.score >= floor) };
}

