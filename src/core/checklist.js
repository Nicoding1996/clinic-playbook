// Checklist state: one record per ticket, keyed checklist:<issueKey> in KVS.
// A record holds step text, done flags and timestamps only. It never holds ticket text
// or who ticked a step, so the app stores no personal data.

export function newChecklist(playbook) {
  return {
    playbookId: playbook.id,
    playbookTitle: playbook.title,
    items: playbook.steps.map((text) => ({ text, done: false, at: null })),
  };
}

/** Keep stored progress while the playbook is unchanged, otherwise start again. */
export function reconcileChecklist(stored, playbook) {
  if (
    stored &&
    stored.playbookId === playbook.id &&
    stored.items.length === playbook.steps.length &&
    stored.items.every((it, i) => it.text === playbook.steps[i])
  ) {
    return stored;
  }
  return newChecklist(playbook);
}

export function setStep(checklist, index, done, now = new Date()) {
  if (!Number.isInteger(index) || index < 0 || index >= checklist.items.length) {
    throw new Error('That step does not exist on this checklist.');
  }
  const items = checklist.items.map((it, i) => {
    if (i !== index) return it;
    const { by, ...rest } = it; // drop the author field older records may still carry
    return { ...rest, done: Boolean(done), at: done ? now.toISOString() : null };
  });
  return { ...checklist, items };
}

export function progress(checklist) {
  const total = checklist.items.length;
  const done = checklist.items.filter((i) => i.done).length;
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}
