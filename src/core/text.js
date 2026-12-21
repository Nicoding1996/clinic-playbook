// Small text helpers shared by the pure core modules.

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'not', 'are', 'was', 'were', 'has', 'have', 'had', 'but', 'from',
  'this', 'that', 'there', 'then', 'when', 'what', 'will', 'would', 'can', 'could', 'should',
  'our', 'out', 'off', 'all', 'any', 'its', 'into', 'over', 'under', 'about', 'after', 'before',
  'please', 'need', 'needs', 'again', 'still', 'also', 'just', 'one', 'two', 'now', 'today',
  'issue', 'request', 'ticket', 'help', 'branch', 'clinic',
]);

export function stem(word) {
  let w = word.toLowerCase();
  if (w.length > 4 && w.endsWith('ies')) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  return w;
}

/** Lower-cased, stemmed word tokens without stop words. */
export function tokenize(text) {
  if (!text) return [];
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t))
    .map(stem);
}

export function stripTags(html) {
  return decodeEntities(String(html || '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export function decodeEntities(s) {
  return String(s)
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&rsquo;/g, '\u2019')
    .replace(/&amp;/g, '&');
}

export function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function slugify(text, maxLength = 50) {
  const words = String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !['or', 'a', 'an', 'the', 'at', 'in', 'on', 'of', 'to', 'during', 'shows', 'will', 'not'].includes(w));
  let slug = words.join('-');
  if (slug.length > maxLength) slug = slug.slice(0, maxLength).replace(/-[^-]*$/, '') || slug.slice(0, maxLength);
  return slug.replace(/^-+|-+$/g, '');
}

export function joinNatural(items) {
  const list = items.filter(Boolean);
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

export function titleCase(s) {
  return String(s)
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

