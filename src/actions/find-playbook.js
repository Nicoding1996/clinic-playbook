import { run, loadPlaybooks, classifyRequest } from './common.js';

export function findPlaybook(payload) {
  return run(async () => {
    const problem = String(payload?.problem || '').trim();
    if (!problem) return { error: 'Describe the problem first, for example "autoclave stopped mid-cycle".' };
    const { playbooks } = await loadPlaybooks();
    const c = classifyRequest({ summary: problem, description: '', labels: [] }, playbooks);
    if (!c.match) {
      return { found: false, message: 'No playbook in the configured space matches that description.', available: playbooks.map((p) => p.title) };
    }
    return {
      found: true,
      safetyLevel: c.safety.label,
      playbook: { title: c.match.title, url: c.match.url, whyMatched: c.match.why, steps: c.match.steps, whoToCall: c.match.whoToCall },
      otherPlaybooks: c.alternatives.map((a) => ({ title: a.title, url: a.url })),
      privacyNote: c.privacy.findings.length ? `The description appears to contain patient identifiers (${c.privacy.findings.map((f) => f.label.toLowerCase()).join(', ')}). They were ignored. ${c.privacy.fixHint}` : undefined,
    };
  });
}
