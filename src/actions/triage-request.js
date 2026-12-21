import { run, analyzeIssue, brief } from './common.js';

export function triageRequest(payload) {
  return run(async () => {
    const issueKey = payload?.issueKey || payload?.context?.jira?.issueKey;
    return brief(await analyzeIssue(issueKey, { writeLabel: false, withChecklist: false }));
  });
}

