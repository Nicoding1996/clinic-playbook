import { AppError } from './http.js';
import * as store from './store.js';
import * as jiraApi from './jira.js';
import * as wiki from './confluence.js';
import { requireIssueKey } from './clinic.js';
import { setStep, progress } from '../core/checklist.js';
import { checklistComment } from '../core/adf.js';

async function requireRecord(issueKey) {
  const record = await store.getChecklist(issueKey);
  if (!record) throw new AppError('This ticket has no checklist yet. Reopen the panel to load the playbook.');
  return record;
}

export async function toggleStep(issueKeyInput, index, done) {
  const issueKey = requireIssueKey(issueKeyInput);
  const next = setStep(await requireRecord(issueKey), Number(index), Boolean(done));
  await store.saveChecklist(issueKey, next);
  return { items: next.items, ...progress(next) };
}

export async function postChecklist(issueKeyInput) {
  const issueKey = requireIssueKey(issueKeyInput);
  const record = await requireRecord(issueKey);
  let playbookUrl = '';
  try {
    playbookUrl = (await wiki.getPlaybook(record.playbookId)).url;
  } catch {
    /* the comment is still useful without the link */
  }
  await jiraApi.postComment(issueKey, checklistComment({ playbookTitle: record.playbookTitle, playbookUrl, items: record.items }));
  return { posted: true, ...progress(record) };
}
