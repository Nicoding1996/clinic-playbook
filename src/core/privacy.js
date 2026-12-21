// Detects likely patient identifiers in free text.
// The functions return masked samples and counts only. Raw values are never returned or stored.

export const FIX_HINT =
  'Remove the identifiers from the summary and description, then refer to the patient by room, bay or visit number. Keep the details in the clinical record.';

const MONTHS = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const DATE = `(?:\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}\\s+${MONTHS}\\.?,?\\s+\\d{4}|${MONTHS}\\.?\\s+\\d{1,2},?\\s+\\d{4})`;

const NOT_NAMES = new Set([
  'complaint', 'complaints', 'safety', 'record', 'records', 'room', 'waiting', 'care', 'flow', 'experience', 'name', 'names',
  'chart', 'charts', 'file', 'files', 'portal', 'privacy', 'feedback', 'transfer', 'queue', 'satisfaction', 'education', 'consent',
]);

const PATTERNS = [
  {
    type: 'mobile',
    label: 'Mobile number',
    re: /(?<![\d])(?:\+?63|0)[\s-]?9\d{2}[\s-]?\d{3}[\s-]?\d{4}(?![\d])/g,
    mask: (m) => {
      const digits = m.replace(/\D/g, '');
      return `${m.trim().startsWith('+') ? '+' : ''}${'*'.repeat(Math.max(digits.length - 2, 0))}${digits.slice(-2)}`;
    },
  },
  {
    type: 'dob',
    label: 'Date of birth',
    re: new RegExp(`\\b(?:dob|d\\.o\\.b\\.?|date\\s+of\\s+birth|birth\\s?date|birthday|born(?:\\s+on)?)\\b[\\s:.-]{0,4}${DATE}`, 'gi'),
    mask: () => '**/**/****',
  },
  {
    type: 'mrn',
    label: 'Patient or record number',
    re: /\b(?:MRN|PID|HN|patient\s+(?:id|no\.?|number))\s*[:#-]?\s*[A-Z]{0,3}-?\d{4,}\b/gi,
    mask: (m) => {
      const prefix = m.match(/^[A-Za-z ]+?(?=\s*[:#-]?\s*[A-Za-z]{0,3}-?\d)/);
      const digits = (m.match(/\d+/) || [''])[0];
      return `${prefix ? prefix[0].trim().toUpperCase() : 'ID'}-${'*'.repeat(Math.max(digits.length - 2, 0))}${digits.slice(-2)}`;
    },
  },
  {
    type: 'name',
    label: 'Patient name',
    re: /\b(?:[Pp]atient|PATIENT|[Pp]t)\b\.?:?\s+((?:[A-Z][a-z]+)(?:\s+(?:[A-Z][a-z]+|de|del|dela|de\s+la)){0,3})/g,
    group: 1,
    mask: (m) => m.split(/\s+/).map((w) => `${w[0]}${'*'.repeat(Math.max(w.length - 1, 2))}`).join(' '),
    accept: (value) => !NOT_NAMES.has(value.split(/\s+/)[0].toLowerCase()),
  },
];

/**
 * @returns {{type:string,label:string,count:number,samples:string[]}[]} findings with masked samples only.
 */
export function detectIdentifiers(...texts) {
  const text = texts.filter(Boolean).join('\n');
  const findings = [];
  for (const p of PATTERNS) {
    const samples = [];
    for (const m of text.matchAll(p.re)) {
      const value = p.group ? m[p.group] : m[0];
      if (p.accept && !p.accept(value)) continue;
      samples.push(p.mask(value));
    }
    if (samples.length) findings.push({ type: p.type, label: p.label, count: samples.length, samples: samples.slice(0, 2) });
  }
  return findings;
}

export function describeFindings(findings) {
  return findings.map((f) => `${f.label}${f.count > 1 ? ` (${f.count})` : ''}: ${f.samples.join(', ')}`);
}
