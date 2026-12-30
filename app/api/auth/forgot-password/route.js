import { NextResponse, after } from 'next/server';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { fail, isEmail, serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';
import { isEmailConfigured, sendPasswordReset } from '@/lib/email';

export async function POST(request) {
  if (!isEmailConfigured()) {
    return fail(503, 'Password reset by email is not available yet. Please contact us for help.');
  }
  const limited = await rateLimit(request, 'forgot', { limit: 5, windowSeconds: 900 });
  if (limited) return limited;
  try {
    const email = text((await request.json())?.email, 254).toLowerCase();
    if (!isEmail(email)) return fail(400, 'Enter a valid email address.');
    // The work happens after the reply, so neither text nor timing reveals who has an account.
    after(async () => {
      try {
        await connectDB();
        const token = crypto.randomBytes(32).toString('hex');
        const user = await User.findOneAndUpdate(
          { email },
          {
            $set: {
              resetTokenHash: crypto.createHash('sha256').update(token).digest('hex'),
              resetTokenExpires: new Date(Date.now() + 30 * 60 * 1000),
            },
          }
        );
        if (user) await sendPasswordReset(email, token);
      } catch (err) {
        console.error('[forgot-password]', err.message);
      }
    });
    return NextResponse.json({
      success: true,
      message: 'If an account uses that email, a reset link is on its way.',
    });
  } catch (err) {
    return serverError(err);
  }
}
