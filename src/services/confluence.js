import { route, confluence, AppError } from './http.js';
import { playbookFromContent } from '../core/analyze.js';
import { PLAYBOOK_LABEL } from '../core/demo.js';

// Confluence REST v2 for spaces and pages. Apps get 410 Gone from the retired v1
// space and content endpoints, so v1 is only used for adding labels, which v2 does not offer.

export function siteUrlFrom(wikiBase) {
  return String(wikiBase || '').replace(/\/wiki\/?$/, '');
}

/** Shape a v2 page like the v1 content object that playbookFromContent reads. */
function toContent(page, labels) {
  return {
    id: page.id,
    title: page.title,
    body: { storage: { value: page?.body?.storage?.value || '' } },
    metadata: { labels: { results: labels || [] } },
    _links: { webui: page?._links?.webui || '' },
  };
}

async function fetchSpace(spaceKey) {
  const data = await confluence(route`/wiki/api/v2/spaces?keys=${spaceKey}&limit=1`, `open the space ${spaceKey}`);
  const space = (data?.results || [])[0];
  if (!space) {
    throw new AppError(`Confluence has no space with the key ${spaceKey}. Check the space key in Clinic Playbook settings.`, 404);
  }
  return { ...space, _links: { ...(space._links || {}), base: data?._links?.base || space?._links?.base || '' } };
}

// One lookup per space key per function instance; parallel callers share the same request.
const spaceCache = new Map();

export function getSpace(spaceKey) {
  const key = String(spaceKey || '').toUpperCase();
  if (!spaceCache.has(key)) {
    spaceCache.set(key, fetchSpace(spaceKey).catch((err) => {
      spaceCache.delete(key);
      throw err;
    }));
  }
  return spaceCache.get(key);
}

async function labelsOf(pageId) {
  const data = await confluence(route`/wiki/api/v2/pages/${pageId}/labels?limit=50`, 'read the page labels');
  return (data?.results || []).map((l) => ({ name: l.name, prefix: l.prefix }));
}

/** Pages labelled clinic-playbook in the configured space. */
export async function findPlaybooks(spaceKey) {
  const space = await getSpace(spaceKey);
  const base = space._links.base;
  const data = await confluence(
    route`/wiki/api/v2/spaces/${space.id}/pages?body-format=storage&status=current&limit=100`,
    `list the pages in ${spaceKey}`,
  );
  const pages = data?.results || [];
  const withLabels = await Promise.all(pages.map(async (p) => ({ page: p, labels: await labelsOf(p.id).catch(() => []) })));
  const all = withLabels.map(({ page, labels }) => playbookFromContent(toContent(page, labels), base));
  const labelled = all.filter((p) => p.labels.includes(PLAYBOOK_LABEL));
  // If labels could not be read, fall back to pages that look like playbooks (they have steps).
  const playbooks = labelled.length ? labelled : all.filter((p) => p.steps.length && !/^Proposed update:/i.test(p.title));
  return { base, playbooks };
}

export async function getPlaybook(id) {
  const page = await confluence(route`/wiki/api/v2/pages/${id}?body-format=storage&include-labels=true`, 'read the playbook page');
  const labels = (page?.labels?.results || []).map((l) => ({ name: l.name, prefix: l.prefix }));
  return playbookFromContent(toContent(page, labels), page?._links?.base || '');
}

export async function findPageByTitle(spaceKey, title) {
  const space = await getSpace(spaceKey);
  const data = await confluence(
    route`/wiki/api/v2/pages?space-id=${space.id}&title=${title}&body-format=storage&status=current&limit=1`,
    `look for the page "${title}"`,
  );
  const hit = (data?.results || [])[0];
  return hit ? playbookFromContent(toContent(hit, []), space._links.base) : null;
}

async function addLabels(pageId, labels) {
  if (!labels.length) return;
  try {
    await confluence(route`/wiki/rest/api/content/${pageId}/label`, 'label the page', {
      method: 'POST',
      body: labels.map((name) => ({ prefix: 'global', name })),
    });
  } catch (err) {
    // Labels help matching but are not required: findPlaybooks falls back to pages with steps.
    console.warn(`Could not label page ${pageId}: ${err.message}`);
  }
}

export async function createPage({ spaceKey, title, storage, parentId, labels = [] }) {
  const space = await getSpace(spaceKey);
  const body = {
    spaceId: String(space.id),
    status: 'current',
    title,
    body: { representation: 'storage', value: storage },
  };
  if (parentId) body.parentId = String(parentId);
  const page = await confluence(route`/wiki/api/v2/pages`, `create the page "${title}"`, { method: 'POST', body });
  await addLabels(page.id, labels);
  const base = page?._links?.base || space._links.base;
  return { id: String(page.id), title: page.title, url: `${base}${page?._links?.webui || ''}`, base };
}
