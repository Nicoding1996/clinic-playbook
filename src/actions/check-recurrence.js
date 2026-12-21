import { run, analyzeIssue, loadPlaybooks, classifyRequest } from './common.js';
import { searchByLabel } from '../services/jira.js';
import { summarizeRecurrence } from '../core/recurrence.js';

export function checkRecurrence(payload) {
  return run(async () => {
    const issueKey = payload?.issueKey || payload?.context?.jira?.issueKey;
    if (issueKey) {
      const a = await analyzeIssue(issueKey, { writeLabel: false, withChecklist: false });
      return a.recurrence
        ? { playbook: a.match.title, ...a.recurrence, issues: a.recurrence.issues.map((i) => ({ key: i.key, branch: i.branch })) }
        : { message: 'This ticket does not match a playbook, so there is nothing to count.' };
    }
    const title = String(payload?.playbookTitle || '').trim();
    if (!title) return { error: 'Give a ticket key or a playbook title.' };
    const { settings, playbooks } = await loadPlaybooks();
    const c = classifyRequest({ summary: title, description: '', labels: [] }, playbooks);
    if (!c.match) return { message: 'No playbook in the configured space matches that title.' };
    const issues = await searchByLabel(c.match.label, settings.windowDays);
    const r = summarizeRecurrence(issues, { threshold: settings.threshold, windowDays: settings.windowDays });
    return { playbook: c.match.title, ...r, issues: r.issues.map((i) => ({ key: i.key, branch: i.branch })) };
  });
}
