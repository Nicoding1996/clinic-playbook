import { joinNatural, slugify, tokenize, titleCase } from './text.js';

export const LABEL_PREFIX = 'cp-';

export function recurrenceLabel(playbookTitle) {
  return `${LABEL_PREFIX}${slugify(playbookTitle)}`;
}

/** Branch from a custom "Branch" field value, else from a label such as branch-bacolod. */
export function branchOf({ labels = [], branchField = null }) {
  if (branchField && String(branchField).trim()) return String(branchField).trim();
  const l = labels.find((x) => /^branch-/i.test(x));
  return l ? titleCase(l.replace(/^branch-/i, '')) : null;
}

/**
 * Summarize related tickets.
 * @param issues {key, summary, branch, created}[]
 */
export function summarizeRecurrence(issues, { threshold = 3, windowDays = 30 } = {}) {
  const counts = new Map();
  for (const i of issues) {
    if (i.branch) counts.set(i.branch, (counts.get(i.branch) || 0) + 1);
  }
  const branches = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
  const count = issues.length;
  const isRecurring = count >= threshold;
  const where = branches.length ? ` across ${joinNatural(branches.map((b) => b.name))}` : '';
  const headline = `This keeps happening: ${count} ${count === 1 ? 'time' : 'times'} in ${windowDays} days${where}`;
  return { count, windowDays, threshold, isRecurring, branches, headline, issues };
}

/** Most common meaningful words across ticket summaries (for the draft update page). */
export function commonWords(issues, limit = 5, ignore = []) {
  const skip = new Set(ignore.flatMap((t) => tokenize(t)));
  const freq = new Map();
  for (const i of issues) {
    for (const w of new Set(tokenize(i.summary))) {
      if (!skip.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
    }
  }
  return [...freq.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}
