import { kvs } from '@forge/kvs';
import { DEFAULT_SETTINGS, normalizeSettings, validateSettings } from '../core/settings.js';

export async function loadSettings() {
  const stored = await kvs.get('settings');
  return { ...DEFAULT_SETTINGS, ...(stored || {}) };
}

export async function saveSettings(input) {
  const s = normalizeSettings(input);
  const problem = validateSettings(s);
  if (problem) return { ok: false, error: problem };
  await kvs.set('settings', s);
  return { ok: true, settings: s };
}
