import { run } from './common.js';
import { draftPlaybookUpdate } from '../services/clinic.js';

export function draftUpdate(payload) {
  return run(async () => {
    const issueKey = payload?.issueKey || payload?.context?.jira?.issueKey;
    const d = await draftPlaybookUpdate(issueKey);
    return {
      pageTitle: d.title,
      pageUrl: d.url,
      message: d.reused
        ? 'A draft for this playbook was already created in the last 24 hours. Here is that page.'
        : 'Draft created. The clinic lead reviews it before anything changes in the live playbook.',
    };
  });
}
