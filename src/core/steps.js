import { decodeEntities, stripTags } from './text.js';

const HEADING_RE = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;

/** Returns the storage-format html between the named heading and the next heading. */
export function extractSection(storage, name) {
  const html = String(storage || '');
  const wanted = name.toLowerCase();
  const headings = [];
  for (const m of html.matchAll(new RegExp(HEADING_RE.source, 'gi'))) {
    headings.push({ text: stripTags(m[2]).toLowerCase(), start: m.index, end: m.index + m[0].length });
  }
  const i = headings.findIndex((h) => h.text === wanted);
  if (i === -1) return null;
  const end = i + 1 < headings.length ? headings[i + 1].start : html.length;
  return html.slice(headings[i].end, end);
}

/** Top-level items of the first ordered or unordered list in the html. Nested lists are folded into their parent item. */
export function firstListItems(html, listTag = 'ol') {
  const src = String(html || '');
  const tagRe = /<(\/?)(ol|ul|li)\b[^>]*>/gi;
  let depth = 0;
  let itemStart = -1;
  const items = [];
  let started = false;
  for (const m of src.matchAll(tagRe)) {
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (!started) {
      if (!closing && tag === listTag) {
        started = true;
        depth = 1;
      }
      continue;
    }
    if (tag === 'ol' || tag === 'ul') {
      depth += closing ? -1 : 1;
      if (depth === 0) break;
    } else if (depth === 1 && !closing) {
      itemStart = m.index + m[0].length;
    } else if (depth === 1 && closing && itemStart >= 0) {
      items.push(stripTags(src.slice(itemStart, m.index)));
      itemStart = -1;
    }
  }
  return items.filter(Boolean);
}

/** Steps: first <ol> under the "Steps" heading. Falls back to the first <ol> on the page. */
export function parseSteps(storage) {
  const section = extractSection(storage, 'Steps');
  const fromSection = section ? firstListItems(section, 'ol') : [];
  return fromSection.length ? fromSection : firstListItems(storage, 'ol');
}

/** Plain text of the Triggers section (list items and paragraphs). */
export function parseTriggers(storage) {
  const section = extractSection(storage, 'Triggers');
  return section ? stripTags(section) : '';
}

/** Plain-text items of a bullet list under a heading (Who to call, Notes). */
export function parseListSection(storage, name) {
  const section = extractSection(storage, name);
  if (!section) return [];
  const items = firstListItems(section, 'ul');
  return items.length ? items : [stripTags(section)].filter(Boolean);
}

/** Risk level from page labels: risk-high / risk-medium / risk-low. */
export function parseRisk(labels) {
  const names = (labels || []).map((l) => String(l).toLowerCase());
  for (const level of ['high', 'medium', 'low']) {
    if (names.includes(`risk-${level}`)) return level;
  }
  return null;
}

export { decodeEntities };
