// Application logic shared by the issue panel resolver and the Rovo actions.

import { AppError } from './http.js';
import { loadSettings } from './settings.js';
import * as jiraApi from './jira.js';
import * as wiki from './confluence.js';
import * as store from './store.js';
import { classifyRequest } from '../core/analyze.js';
import { summarizeRecurrence, commonWords } from '../core/recurrence.js';
import { reconcileChecklist, progress } from '../core/checklist.js';
import { proposalStorage } from '../core/storage.js';
import { detectIdentifiers } from '../core/privacy.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const ISSUE_KEY = /^[A-Z][A-Z0-9_]+-\d+$/;

export function requireIssueKey(value) {
  const key = String(value || '').trim().toUpperCase();
  if (!ISSUE_KEY.test(key)) throw new AppError('That does not look like a Jira issue key. Use a key such as CLINIC-12.');
  return key;
}

async function requireSettings() {
  const settings = await loadSettings();
  if (!settings.spaceKey) {
    throw new AppError('Clinic Playbook is not set up yet. A Jira admin can choose the playbook space under Apps, Clinic Playbook settings.');
  }
  return settings;
}

/** Playbooks in the configured space. */
export async function loadPlaybooks() {
  const settings = await requireSettings();
  const { base, playbooks } = await wiki.findPlaybooks(settings.spaceKey);
  return { settings, base, playbooks };
}

function publicIssue(i) {
  return { key: i.key, summary: i.summary, branch: i.branch, created: i.created };
}

async function recurrenceFor(label, issue, settings) {
  const found = await jiraApi.searchByLabel(label, settings.windowDays);
  // Search results can lag a moment behind a label that was just added.
  const list = found.some((i) => i.key === issue.key) ? found : [issue, ...found];
  return summarizeRecurrence(list.map(publicIssue), { threshold: settings.threshold, windowDays: settings.windowDays });
}

/**
 * Full analysis of one ticket.
 * @param opts.writeLabel add the cp-<playbook> label to the ticket
 * @param opts.withChecklist load or create the checklist record for the ticket
 */
export async function analyzeIssue(issueKeyInput, { writeLabel = true, withChecklist = true } = {}) {
  const issueKey = requireIssueKey(issueKeyInput);
  const { settings, base, playbooks } = await loadPlaybooks();
  const issue = await jiraApi.getIssue(issueKey);
  const warnings = [];

  const result = {
    issue: { key: issue.key, summary: issue.summary, branch: issue.branch },
    settings: { spaceKey: settings.spaceKey, threshold: settings.threshold, windowDays: settings.windowDays },
    playbookCount: playbooks.length,
    siteUrl: wiki.siteUrlFrom(base),
    warnings,
  };

  const c = classifyRequest(issue, playbooks, settings);
  Object.assign(result, { safety: c.safety, privacy: c.privacy, alternatives: c.alternatives, match: null, recurrence: null, checklist: null });
  if (!c.match) return result;

  const { match } = c;
  result.match = {
    id: match.id, title: match.title, url: match.url, score: match.score, why: match.why,
    risk: match.risk, steps: match.steps, whoToCall: match.whoToCall, label: match.label,
  };

  if (writeLabel && !issue.labels.includes(match.label)) {
    try {
      await jiraApi.addLabel(issue.key, match.label);
      issue.labels.push(match.label);
    } catch (err) {
      warnings.push(`The recurrence label could not be added to this ticket. ${err.message}`);
    }
  }
  try {
    result.recurrence = await recurrenceFor(match.label, issue, settings);
  } catch (err) {
    warnings.push(`Related tickets could not be counted. ${err.message}`);
  }

  if (withChecklist) {
    const stored = await store.getChecklist(issue.key);
    const record = reconcileChecklist(stored, match);
    if (record !== stored) await store.saveChecklist(issue.key, record);
    result.checklist = { items: record.items, ...progress(record) };
  }
  return result;
}

/** Draft a Confluence page proposing a playbook update from the related tickets. */
export async function draftPlaybookUpdate(issueKeyInput, now = new Date()) {
  const analysis = await analyzeIssue(issueKeyInput, { writeLabel: false, withChecklist: false });
  if (!analysis.match) throw new AppError('No playbook matches this ticket, so there is nothing to update. Link the ticket to a playbook first.');
  if (!analysis.recurrence) throw new AppError('Related tickets could not be read, so the draft cannot be built right now. Try again in a moment.');

  const { match, recurrence, settings } = analysis;
  const previous = await store.getDraft(match.id);
  if (previous && now.getTime() - new Date(previous.at).getTime() < DAY_MS) {
    // Reuse a recent draft only while it still exists: the clinic lead may have deleted it.
    const stillThere = await wiki.findPageByTitle(settings.spaceKey, previous.title).catch(() => null);
    if (stillThere) return { ...previous, url: stillThere.url || previous.url, reused: true };
  }

  const date = now.toISOString().slice(0, 10);
  const title = `Proposed update: ${match.title} (${date})`;
  const existing = await wiki.findPageByTitle(settings.spaceKey, title);
  if (existing) {
    const record = { url: existing.url, title: existing.title, at: now.toISOString() };
    await store.saveDraft(match.id, record);
    return { ...record, reused: true };
  }

  // Ticket summaries that contain patient identifiers are not copied into Confluence.
  const tickets = recurrence.issues.map((t) => ({
    ...t,
    summary: detectIdentifiers(t.summary).length ? 'Summary withheld: it contains patient identifiers' : t.summary,
  }));
  const storage = proposalStorage({
    playbookTitle: match.title,
    playbookUrl: match.url,
    headline: recurrence.headline,
    tickets,
    branches: recurrence.branches,
    words: commonWords(tickets, 5, [match.title]),
    siteUrl: analysis.siteUrl,
    date,
  });
  const page = await wiki.createPage({
    spaceKey: settings.spaceKey,
    title,
    storage,
    parentId: match.id,
    labels: ['playbook-update-draft'],
  });
  const record = { url: page.url, title: page.title, at: now.toISOString() };
  await store.saveDraft(match.id, record);
  return { ...record, reused: false };
}
