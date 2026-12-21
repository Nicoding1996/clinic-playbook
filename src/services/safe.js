import { AppError } from './http.js';

/** Runs fn and turns any failure into a readable message. Callers never see a stack trace. */
export async function safely(fn) {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    if (err instanceof AppError) return { ok: false, error: err.message };
    console.error('Unexpected error', err && err.message);
    return { ok: false, error: 'Something went wrong inside Clinic Playbook. Try again, and tell your admin if it keeps happening.' };
  }
}
