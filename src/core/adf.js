// Atlassian Document Format helpers (Jira comments and descriptions).

const t = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text });
export const strong = (text) => t(text, [{ type: 'strong' }]);
export const plain = (text) => t(text);
export const link = (text, href) => t(text, [{ type: 'link', attrs: { href } }]);

export const paragraph = (...inline) => ({ type: 'paragraph', content: inline.length ? inline : [] });
export const heading = (text, level = 3) => ({ type: 'heading', attrs: { level }, content: [t(text)] });
export const listItem = (...inline) => ({ type: 'listItem', content: [paragraph(...inline)] });
export const orderedList = (items) => ({ type: 'orderedList', content: items });
export const bulletList = (items) => ({ type: 'bulletList', content: items });
export const doc = (...blocks) => ({ type: 'doc', version: 1, content: blocks });

/** Description for a demo issue: one paragraph per line of text. */
export function docFromText(text) {
  const blocks = String(text).split(/\n{2,}/).map((p) => paragraph(plain(p.trim()))).filter((p) => p.content.length);
  return doc(...(blocks.length ? blocks : [paragraph(plain('-'))]));
}

/** Plain text of an ADF document (or a plain string, which some fields return). */
export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.type === 'text') return node.text || '';
  if (node.type === 'hardBreak') return '\n';
  const sep = ['doc', 'bulletList', 'orderedList'].includes(node.type) ? '\n' : '';
  return (node.content || []).map(adfToText).join(sep);
}

/** Comment that records checklist progress on the ticket. */
export function checklistComment({ playbookTitle, playbookUrl, items }) {
  const done = items.filter((i) => i.done).length;
  return doc(
    heading('Clinic Playbook checklist', 3),
    paragraph(plain('Playbook: '), playbookUrl ? link(playbookTitle, playbookUrl) : plain(playbookTitle)),
    paragraph(strong(`${done} of ${items.length} steps done`)),
    orderedList(items.map((i) => listItem(strong(i.done ? 'Done: ' : 'Open: '), plain(i.text)))),
  );
}
