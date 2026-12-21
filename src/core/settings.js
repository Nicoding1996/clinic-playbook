export const DEFAULT_SETTINGS = {
  spaceKey: '',
  projectKey: '',
  threshold: 3,
  windowDays: 30,
  extraKeywords: [],
};

export function normalizeSettings(input = {}) {
  const spaceKey = String(input.spaceKey || '').trim();
  const projectKey = String(input.projectKey || '').trim().toUpperCase();
  const threshold = Math.round(Number(input.threshold ?? DEFAULT_SETTINGS.threshold));
  const windowDays = Math.round(Number(input.windowDays ?? DEFAULT_SETTINGS.windowDays));
  const extraKeywords = (Array.isArray(input.extraKeywords)
    ? input.extraKeywords
    : String(input.extraKeywords || '').split(/[,\n]/)
  ).map((k) => String(k).trim().toLowerCase()).filter(Boolean).slice(0, 30);
  return { spaceKey, projectKey, threshold, windowDays, extraKeywords };
}

/** Returns an error message or null. */
export function validateSettings(s) {
  if (!/^[~A-Za-z0-9]{1,255}$/.test(s.spaceKey)) return 'Enter the Confluence space key, for example OPS. Letters and numbers only.';
  if (s.projectKey && !/^[A-Z][A-Z0-9_]{1,9}$/.test(s.projectKey)) return 'The Jira project key uses capital letters and numbers, for example CLINIC.';
  if (!Number.isInteger(s.threshold) || s.threshold < 2 || s.threshold > 20) return 'The recurrence threshold must be a whole number from 2 to 20.';
  if (!Number.isInteger(s.windowDays) || s.windowDays < 7 || s.windowDays > 365) return 'The recurrence window must be from 7 to 365 days.';
  return null;
}
