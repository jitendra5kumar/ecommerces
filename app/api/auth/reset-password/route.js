import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword } from '@/utils/password';
import { fail, serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';

export async function POST(request) {
  const limited = await rateLimit(request, 'reset', { limit: 10, windowSeconds: 900 });
  if (limited) return limited;
  try {
    const body = await request.json();
    const token = text(body?.token, 128);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 200) {
      return fail(400, 'Password must be at least 8 characters.');
    }
    await connectDB();
    const user = await User.findOneAndUpdate(
      {
        resetTokenHash: crypto.createHash('sha256').update(token).digest('hex'),
        resetTokenExpires: { $gt: new Date() },
      },
      {
        $set: { passwordHash: hashPassword(password) },
        $unset: { resetTokenHash: 1, resetTokenExpires: 1 },
      }
    );
    if (!user) return fail(400, 'This reset link is invalid or has expired. Please request a new one.');
    return NextResponse.json({ success: true });
  } catch (err) {
    return serverError(err);
  }
}
