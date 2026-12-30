import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import RateLimit from '@/models/RateLimit';
import { fail } from '@/lib/http';

/**
 * Fixed-window limit stored in MongoDB, so it holds across serverless instances.
 * Returns a 429 response when exceeded, otherwise null. Fails open if the database is down.
 */
export async function rateLimit(request, name, { limit, windowSeconds, key = '' }) {
  const ip =
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'unknown';
  const window = Math.floor(Date.now() / 1000 / windowSeconds);
  // Hashed so no IP addresses or emails are stored.
  const id = crypto.createHash('sha256').update(`${name}|${key || ip}|${window}`).digest('hex');
  try {
    await connectDB();
    const doc = await RateLimit.findOneAndUpdate(
      { _id: id },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((window + 1) * windowSeconds * 1000) },
      },
      { upsert: true, new: true }
    );
    if (doc.count > limit) {
      return fail(429, 'Too many attempts. Please wait a few minutes and try again.');
    }
  } catch (err) {
    console.error('[rate-limit]', err.message);
  }
  return null;
}
