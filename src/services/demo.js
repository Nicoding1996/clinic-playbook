import { AppError } from './http.js';
import { loadSettings } from './settings.js';
import * as jiraApi from './jira.js';
import * as wiki from './confluence.js';
import * as store from './store.js';
import { DEMO_PLAYBOOKS, DEMO_ISSUES, PLAYBOOK_LABEL, demoIssueLabels } from '../core/demo.js';
import { playbookStorage } from '../core/storage.js';
import { docFromText } from '../core/adf.js';

// The demo is loaded in two calls (pages, then tickets) because a Forge resolver call
// is limited to 25 seconds. Each call creates its items in parallel and can be repeated safely.

function pickIssueType(types) {
  const order = [/maintenance/i, /^task$/i, /^service request$/i, /^request$/i, /^incident$/i];
  for (const re of order) {
    const hit = types.find((t) => re.test(t.name));
    if (hit) return hit;
  }
  return types[0];
}

async function ensurePlaybook(spaceKey, p) {
  const found = await wiki.findPageByTitle(spaceKey, p.title);
  if (found) return { title: p.title, url: found.url, status: 'existing' };
  const page = await wiki.createPage({
    spaceKey,
    title: p.title,
    storage: playbookStorage(p),
    labels: [PLAYBOOK_LABEL, `risk-${p.risk}`],
  });
  return { title: p.title, url: page.url, status: 'created' };
}

/** Step 1: playbook pages in the configured space. */
export async function loadDemoPlaybooks() {
  const settings = await loadSettings();
  if (!settings.spaceKey) throw new AppError('Choose the Confluence space and save the settings first.');
  await wiki.getSpace(settings.spaceKey);
  const playbooks = await Promise.all(DEMO_PLAYBOOKS.map((p) => ensurePlaybook(settings.spaceKey, p)));
  return { spaceKey: settings.spaceKey, playbooks };
}

/** Step 2: demo tickets in the configured project. */
export async function loadDemoIssues() {
  const settings = await loadSettings();
  if (!settings.projectKey) {
    return { projectKey: '', issues: [], skipped: 'No Jira project key is saved, so demo tickets were not created.' };
  }
  const types = await jiraApi.getProjectIssueTypes(settings.projectKey);
  if (!types.length) throw new AppError(`Project ${settings.projectKey} has no issue types the app can use.`);
  const type = pickIssueType(types);

  const marker = (await store.getDemoMarker()) || { summaries: [] };
  const found = await jiraApi.searchDemoIssues(settings.projectKey);
  const existing = new Set([...marker.summaries, ...found.map((i) => i.summary)]);
  const siteUrl = (await wiki.getSpace(settings.spaceKey).then((s) => (s?._links?.base || '').replace(/\/wiki\/?$/, '')).catch(() => ''));

  const created = new Set(marker.summaries);
  const issues = await Promise.all(
    DEMO_ISSUES.map(async (issue) => {
      if (existing.has(issue.summary)) return { summary: issue.summary, status: 'existing' };
      const key = await jiraApi.createIssue({
        projectKey: settings.projectKey,
        issueTypeId: type.id,
        summary: issue.summary,
        description: docFromText(issue.description),
        labels: demoIssueLabels(issue),
      });
      created.add(issue.summary);
      return { key, summary: issue.summary, status: 'created', url: siteUrl ? `${siteUrl}/browse/${key}` : '' };
    }),
  ).finally(() => store.saveDemoMarker({ at: new Date().toISOString(), summaries: [...created] }));
  return { projectKey: settings.projectKey, issues, skipped: null };
}
