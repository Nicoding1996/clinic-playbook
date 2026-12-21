import api, { route } from '@forge/api';

/** An error whose message is safe and useful to show to the person using the app. */
export class AppError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}

export function friendlyMessage(product, status, what, detail) {
  if (status === 401 || status === 403) {
    return `Clinic Playbook does not have permission to ${what} in ${product}. Ask a site admin to approve the app's access, or check that the space or project allows it.`;
  }
  if (status === 404) return `${product} could not find what the app asked for while trying to ${what}. Check the space key and project key in Clinic Playbook settings.`;
  if (status === 429) return `${product} is busy right now. Wait a moment and try again.`;
  const extra = detail ? ` (${String(detail).slice(0, 160)})` : '';
  return `${product} returned an error (${status}) while trying to ${what}${extra}.`;
}

async function call(product, requester, path, options, what) {
  let res;
  try {
    res = await requester(path, options);
  } catch (err) {
    throw new AppError(`Clinic Playbook could not reach ${product} to ${what}. Try again in a moment.`);
  }
  if (!res.ok) {
    let detail = '';
    try {
      const text = await res.text();
      const body = JSON.parse(text);
      detail = body.message || (body.errorMessages || []).join(' ') || Object.values(body.errors || {}).join(' ');
    } catch {
      /* the error body is optional */
    }
    throw new AppError(friendlyMessage(product, res.status, what, detail), res.status);
  }
  if (res.status === 204) return null;
  return res.json();
}

const JSON_HEADERS = { Accept: 'application/json', 'Content-Type': 'application/json' };

export function jira(path, what, { method = 'GET', body } = {}) {
  return call('Jira', (p, o) => api.asApp().requestJira(p, o), path, { method, headers: JSON_HEADERS, body: body ? JSON.stringify(body) : undefined }, what);
}

export function confluence(path, what, { method = 'GET', body } = {}) {
  return call('Confluence', (p, o) => api.asApp().requestConfluence(p, o), path, { method, headers: JSON_HEADERS, body: body ? JSON.stringify(body) : undefined }, what);
}

export { route };
