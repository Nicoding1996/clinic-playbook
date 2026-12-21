import { escapeXml } from './text.js';

const RANK = { facilities: 0, clinical: 1, 'patient-safety': 2 };

export const SAFETY_LEVELS = {
  'patient-safety': { key: 'patient-safety', label: 'Patient safety', appearance: 'removed' },
  clinical: { key: 'clinical', label: 'Clinical operations', appearance: 'moved' },
  facilities: { key: 'facilities', label: 'Facilities', appearance: 'default' },
};

// Phrases that always raise the level to patient safety.
const HIGH = [
  'injury', 'injured', 'injure', 'burn', 'burned', 'burnt', 'bleeding', 'blood loss', 'fall', 'falls', 'fell', 'fallen',
  'vaccine temperature', 'cold chain breach', 'needlestick', 'needle stick', 'unresponsive', 'fainted', 'collapsed',
  'allergic reaction', 'wrong patient', 'wrong medication', 'wrong dose', 'seizure', 'chest pain', 'not breathing',
  'sterilization failure', 'sterilisation failure',
];

// Phrases that raise the level to clinical operations.
const MEDIUM = [
  'patient', 'patients', 'procedure', 'surgery', 'exam', 'consultation', 'medication', 'vaccine', 'sterile',
  'sterilization', 'sterilisation', 'autoclave', 'instrument', 'instruments', 'diagnosis',
];

function phraseRegex(phrase) {
  const body = escapeRegex(phrase.trim()).replace(/\s+/g, '\\s+');
  return new RegExp(`(?<![a-z0-9])${body}(?![a-z0-9])`, 'i');
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hits(text, phrases) {
  return phrases.filter((p) => phraseRegex(p).test(text));
}

/** Highest level implied by the page's risk label. */
export function levelFromRisk(risk) {
  if (risk === 'high') return 'patient-safety';
  if (risk === 'medium') return 'clinical';
  return 'facilities';
}

/**
 * Safety level = the higher of the playbook's declared risk and what the request text says.
 * extraKeywords come from settings and always count as patient safety.
 */
export function computeSafety({ text = '', risk = null, extraKeywords = [] }) {
  const extra = (extraKeywords || []).map((k) => String(k).trim()).filter(Boolean);
  const highHits = hits(text, [...HIGH, ...extra]);
  const mediumHits = hits(text, MEDIUM);

  let level = levelFromRisk(risk);
  const reasons = [];
  if (risk) reasons.push(`The playbook is marked ${risk} risk`);
  if (highHits.length) {
    if (RANK['patient-safety'] > RANK[level]) level = 'patient-safety';
    reasons.push(`Request mentions ${highHits.slice(0, 4).join(', ')}`);
  } else if (mediumHits.length) {
    if (RANK.clinical > RANK[level]) level = 'clinical';
    reasons.push(`Request mentions ${mediumHits.slice(0, 4).join(', ')}`);
  }
  return { ...SAFETY_LEVELS[level], reasons };
}
