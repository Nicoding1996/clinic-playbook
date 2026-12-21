import Resolver from '@forge/resolver';
import { safely } from '../services/safe.js';
import { analyzeIssue, draftPlaybookUpdate } from '../services/clinic.js';
import { toggleStep, postChecklist } from '../services/checklist.js';
import { loadDemoPlaybooks, loadDemoIssues } from '../services/demo.js';
import { loadSettings, saveSettings } from '../services/settings.js';

const resolver = new Resolver();

const keyFrom = ({ payload, context }) => payload?.issueKey || context?.extension?.issue?.key;

resolver.define('analyzeIssue', (req) => safely(() => analyzeIssue(keyFrom(req))));

resolver.define('toggleStep', (req) =>
  safely(() => toggleStep(keyFrom(req), req.payload?.index, req.payload?.done)),
);

resolver.define('postChecklist', (req) => safely(() => postChecklist(keyFrom(req))));

resolver.define('draftUpdate', (req) => safely(() => draftPlaybookUpdate(keyFrom(req))));

resolver.define('getSettings', () => safely(() => loadSettings()));

resolver.define('saveSettings', async (req) => {
  const saved = await saveSettings(req.payload || {});
  return saved.ok ? { ok: true, data: saved.settings } : { ok: false, error: saved.error };
});

resolver.define('loadDemoPlaybooks', () => safely(() => loadDemoPlaybooks()));

resolver.define('loadDemoIssues', () => safely(() => loadDemoIssues()));

export const handler = resolver.getDefinitions();
