import { kvs } from '@forge/kvs';

// Everything the app keeps in Forge storage. None of it holds ticket text or patient data.
//   settings                 admin settings
//   checklist:<issueKey>     step text with done / by / at
//   draft:<playbookId>       { url, title, at } of the last proposed update page
//   demo:loaded              { at, summaries[] } created by "Load demo clinic"

export const getChecklist = (issueKey) => kvs.get(`checklist:${issueKey}`);
export const saveChecklist = (issueKey, record) => kvs.set(`checklist:${issueKey}`, record);

export const getDraft = (playbookId) => kvs.get(`draft:${playbookId}`);
export const saveDraft = (playbookId, record) => kvs.set(`draft:${playbookId}`, record);

export const getDemoMarker = () => kvs.get('demo:loaded');
export const saveDemoMarker = (record) => kvs.set('demo:loaded', record);
