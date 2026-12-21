import { route, jira } from './http.js';
import { adfToText } from '../core/adf.js';
import { branchOf } from '../core/recurrence.js';

const BRANCH_FIELD_NAME = /^branch$/i;

/** Finds the id of a custom field called "Branch", if the site has one. */
let branchFieldLookup = null;

export function findBranchFieldId() {
  // shortcut: cached for the life of the warm function instance; a newly added field shows up after the next cold start.
  branchFieldLookup ||= jira(route`/rest/api/3/field`, 'read the Jira field list')
    .then((fields) => fields.find((f) => f.custom && BRANCH_FIELD_NAME.test(f.name))?.id || null)
    .catch(() => {
      branchFieldLookup = null;
      return null;
    });
  return branchFieldLookup;
}

function fieldText(value) {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return fieldText(value[0]);
  return value.value || value.name || null;
}

function toIssue(raw, branchFieldId) {
  const f = raw.fields || {};
  const labels = f.labels || [];
  return {
    key: raw.key,
    summary: f.summary || '',
    description: adfToText(f.description),
    labels,
    created: f.created || '',
    branch: branchOf({ labels, branchField: branchFieldId ? fieldText(f[branchFieldId]) : null }),
  };
}

function fieldList(branchFieldId) {
  return ['summary', 'description', 'labels', 'created', ...(branchFieldId ? [branchFieldId] : [])];
}

export async function getIssue(key) {
  const branchFieldId = await findBranchFieldId();
  const fields = fieldList(branchFieldId).join(',');
  const raw = await jira(route`/rest/api/3/issue/${key}?fields=${fields}`, `read ticket ${key}`);
  return toIssue(raw, branchFieldId);
}

export async function addLabel(key, label) {
  await jira(route`/rest/api/3/issue/${key}`, `add a label to ticket ${key}`, {
    method: 'PUT',
    body: { update: { labels: [{ add: label }] } },
  });
}

async function search(jql, what) {
  const branchFieldId = await findBranchFieldId();
  const data = await jira(route`/rest/api/3/search/jql`, what, {
    method: 'POST',
    body: { jql, maxResults: 50, fields: fieldList(branchFieldId) },
  });
  return (data.issues || []).map((i) => toIssue(i, branchFieldId));
}

/** Tickets that carry the playbook's recurrence label inside the window. */
export function searchByLabel(label, windowDays) {
  const days = Math.max(1, Math.round(Number(windowDays) || 30));
  const safe = String(label).replace(/[^a-z0-9-]/gi, '');
  return search(`labels = "${safe}" AND created >= -${days}d ORDER BY created DESC`, 'look for related tickets');
}

export function searchDemoIssues(projectKey) {
  const safe = String(projectKey).replace(/[^A-Z0-9_]/gi, '');
  return search(`project = "${safe}" AND labels = "cp-demo" ORDER BY created ASC`, 'check for existing demo tickets');
}

export async function postComment(key, adfBody) {
  await jira(route`/rest/api/3/issue/${key}/comment`, `comment on ticket ${key}`, { method: 'POST', body: { body: adfBody } });
}

export async function getProjectIssueTypes(projectKey) {
  const p = await jira(route`/rest/api/3/project/${projectKey}`, `read project ${projectKey}`);
  return (p.issueTypes || []).filter((t) => !t.subtask);
}

export async function createIssue({ projectKey, issueTypeId, summary, description, labels }) {
  const created = await jira(route`/rest/api/3/issue`, `create a ticket in ${projectKey}`, {
    method: 'POST',
    body: { fields: { project: { key: projectKey }, issuetype: { id: issueTypeId }, summary, description, labels } },
  });
  return created.key;
}
