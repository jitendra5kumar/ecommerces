import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export const fail = (status, message, extra = {}) =>
  NextResponse.json({ success: false, message, ...extra }, { status });

/** Logs the real error on the server and returns a message that is safe to show. */
export function serverError(err, message = 'Something went wrong. Please try again.') {
  if (err?.name === 'ValidationError' || err?.name === 'CastError' || err instanceof SyntaxError) {
    return fail(400, 'Some of the details sent were not valid.');
  }
  console.error('[api]', err);
  return fail(500, message, { dbConnected: false });
}

/** Second lock behind middleware.js: returns a response to send, or null when the caller is admin. */
export async function requireAdmin(request) {
  const session = await getSession(request);
  if (session?.role === 'admin') return null;
  return fail(session ? 403 : 401, session ? 'Admin access required.' : 'Please sign in as admin.');
}

export const isEmail = (value) =>
  typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const text = (value, max = 200) =>
  (typeof value === 'string' || typeof value === 'number' ? String(value) : '').trim().slice(0, max);
