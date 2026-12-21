import { pickMatch } from './match.js';
import { computeSafety } from './safety.js';
import { detectIdentifiers, describeFindings, FIX_HINT } from './privacy.js';
import { parseRisk, parseSteps, parseTriggers, parseListSection } from './steps.js';
import { recurrenceLabel } from './recurrence.js';

/** Turn a Confluence content result (with body.storage and metadata.labels expanded) into a playbook. */
export function playbookFromContent(content, baseUrl = '') {
  const storage = content?.body?.storage?.value || '';
  const labels = (content?.metadata?.labels?.results || []).map((l) => l.name);
  const webui = content?._links?.webui || '';
  return {
    id: String(content.id),
    title: content.title,
    url: webui ? `${baseUrl}${webui}` : baseUrl,
    labels,
    risk: parseRisk(labels),
    triggers: parseTriggers(storage),
    steps: parseSteps(storage),
    whoToCall: parseListSection(storage, 'Who to call'),
    notes: parseListSection(storage, 'Notes'),
  };
}

/**
 * Everything we can say about a request without calling any API.
 * @param issue {summary, description, labels}
 * @param playbooks parsed playbooks
 * @param settings {extraKeywords}
 */
export function classifyRequest(issue, playbooks, settings = {}) {
  const request = { summary: issue.summary || '', description: issue.description || '', labels: (issue.labels || []).filter((l) => !/^(cp-|branch-)/i.test(l)) };
  const { best, alternatives } = pickMatch(request, playbooks);
  const text = `${request.summary}\n${request.description}`;
  const safety = computeSafety({ text, risk: best?.playbook.risk || null, extraKeywords: settings.extraKeywords });
  const findings = detectIdentifiers(request.summary, request.description);
  return {
    match: best
      ? { ...best.playbook, score: best.score, why: best.matched, label: recurrenceLabel(best.playbook.title) }
      : null,
    alternatives: alternatives.map((a) => ({ id: a.playbook.id, title: a.playbook.title, url: a.playbook.url, score: a.score })),
    safety,
    privacy: { findings, details: describeFindings(findings), fixHint: FIX_HINT },
  };
}
