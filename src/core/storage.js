import { escapeXml } from './text.js';

// Confluence storage-format builders.

const e = escapeXml;
const ol = (items) => `<ol>${items.map((i) => `<li><p>${e(i)}</p></li>`).join('')}</ol>`;
const ul = (items) => `<ul>${items.map((i) => `<li><p>${e(i)}</p></li>`).join('')}</ul>`;

/** A playbook page: Triggers / Steps / Who to call / Notes. */
export function playbookStorage({ intro, triggers, steps, whoToCall, notes }) {
  return [
    intro ? `<p>${e(intro)}</p>` : '',
    '<h2>Triggers</h2>',
    ul(triggers),
    '<h2>Steps</h2>',
    ol(steps),
    '<h2>Who to call</h2>',
    ul(whoToCall),
    '<h2>Notes</h2>',
    ul(notes),
  ].join('');
}

function ticketRows(tickets, baseUrl) {
  const head = '<tr><th>Ticket</th><th>Summary</th><th>Branch</th><th>Raised</th></tr>';
  const rows = tickets
    .map((t) => {
      const key = baseUrl ? `<a href="${e(`${baseUrl}/browse/${t.key}`)}">${e(t.key)}</a>` : e(t.key);
      return `<tr><td>${key}</td><td>${e(t.summary || '')}</td><td>${e(t.branch || 'Not set')}</td><td>${e((t.created || '').slice(0, 10))}</td></tr>`;
    })
    .join('');
  return `<table><tbody>${head}${rows}</tbody></table>`;
}

/**
 * Proposed update page. The suggested step is a clearly marked placeholder: nothing here
 * changes the live playbook until the clinic lead edits and merges it.
 */
export function proposalStorage({ playbookTitle, playbookUrl, headline, tickets, branches, words, siteUrl, date }) {
  const patterns = [];
  if (branches.length) patterns.push(`Branches affected: ${branches.map((b) => `${b.name} (${b.count})`).join(', ')}.`);
  if (words.length) patterns.push(`Words that repeat in the tickets: ${words.map((w) => `${w.word} (${w.count})`).join(', ')}.`);
  if (!patterns.length) patterns.push('No clear pattern in branch or wording yet.');
  return [
    `<p><strong>Status:</strong> Draft for clinic lead review, created ${e(date)}. The live playbook has not been changed.</p>`,
    `<p>Original playbook: <a href="${e(playbookUrl)}">${e(playbookTitle)}</a></p>`,
    '<h2>What keeps happening</h2>',
    `<p>${e(headline)}.</p>`,
    '<h2>Linked tickets</h2>',
    ticketRows(tickets, siteUrl),
    '<h2>Patterns noticed</h2>',
    ul(patterns),
    '<h2>Suggested new step</h2>',
    '<p><em>Placeholder for the clinic lead to review. Replace this text with a step that would have prevented the repeats, then copy it into the playbook.</em></p>',
    ol(['[Describe the new step here]']),
    '<h2>Review</h2>',
    ul(['Reviewer: ', 'Decision: accept, change or decline', 'Date reviewed: ']),
  ].join('');
}
