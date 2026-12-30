import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { verifyPassword } from '@/utils/password';
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';
import { serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';

function safeStringEqual(a = '', b = '') {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) {
    // still do a comparison to keep timing roughly constant
    crypto.timingSafeEqual(ab, ab);
    return false;
  }
  return crypto.timingSafeEqual(ab, bb);
}

export async function POST(request) {
  const limited = await rateLimit(request, 'login', { limit: 10, windowSeconds: 900 });
  if (limited) return limited;
  try {
    const body = await request.json();
    const email = text(body?.email, 254);
    const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase();
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';

    // 1. Admin account (credentials from environment, works even if DB is offline)
    if (adminEmail && normalizedEmail === adminEmail) {
      if (!adminPassword || !safeStringEqual(password, adminPassword)) {
        return NextResponse.json(
          { success: false, message: 'Invalid email or password.' },
          { status: 401 }
        );
      }
      const adminUser = {
        id: 'admin',
        name: 'Store Administrator',
        email: adminEmail,
        role: 'admin',
        tier: 'Founder / Admin',
        phone: '',
        wishlist: [],
        addresses: [],
      };
      const token = await createSessionToken({
        uid: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: 'admin',
      });
      const res = NextResponse.json({ success: true, user: adminUser });
      res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
      return res;
    }

    // 2. Regular customers from MongoDB
    await connectDB();
    const userDoc = await User.findOne({ email: normalizedEmail });
    if (!userDoc || !verifyPassword(password, userDoc.passwordHash)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const user = userDoc.toJSON();
    const token = await createSessionToken({
      uid: user.id,
      email: user.email,
      name: user.name,
      role: 'customer',
    });
    const res = NextResponse.json({
      success: true,
      dbConnected: true,
      user: { ...user, role: 'customer' },
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    return serverError(err);
  }
}
