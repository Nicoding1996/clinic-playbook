import { loadPlaybooks, analyzeIssue } from '../services/clinic.js';
import { classifyRequest } from '../core/analyze.js';
import { safely } from '../services/safe.js';

/** Rovo actions return a plain object. Errors come back as { error } so the agent can explain them. */
export async function run(fn) {
  const r = await safely(fn);
  return r.ok ? r.data : { error: r.error };
}

/** The slice of an analysis an agent needs. Never includes patient identifiers, only what kind was found. */
export function brief(a) {
  return {
    ticket: a.issue.key,
    branch: a.issue.branch,
    safetyLevel: a.safety.label,
    safetyReasons: a.safety.reasons,
    playbook: a.match
      ? { title: a.match.title, url: a.match.url, whyMatched: a.match.why, steps: a.match.steps, whoToCall: a.match.whoToCall }
      : null,
    otherPlaybooks: a.alternatives.map((x) => ({ title: x.title, url: x.url })),
    privacy: a.privacy.findings.length
      ? { found: a.privacy.findings.map((f) => `${f.label} (${f.count})`), advice: a.privacy.fixHint }
      : { found: [] },
    recurrence: a.recurrence
      ? { summary: a.recurrence.headline, count: a.recurrence.count, threshold: a.recurrence.threshold, recurring: a.recurrence.isRecurring, tickets: a.recurrence.issues.map((i) => i.key) }
      : null,
    warnings: a.warnings,
  };
}

export { loadPlaybooks, analyzeIssue, classifyRequest };
