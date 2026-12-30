import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Customer from '@/models/Customer';
import { hashPassword } from '@/utils/password';
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';
import { isEmail, serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';

export async function POST(request) {
  const limited = await rateLimit(request, 'register', { limit: 5, windowSeconds: 900 });
  if (limited) return limited;
  try {
    const body = await request.json();
    const name = text(body?.name, 120);
    const email = text(body?.email, 254);
    const phone = text(body?.phone, 30);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!name || !isEmail(email) || !password) {
      return NextResponse.json(
        { success: false, message: 'Your name, a valid email and a password are required.' },
        { status: 400 }
      );
    }
    if (password.length < 8 || password.length > 200) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 8 characters.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase();
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (adminEmail && normalizedEmail === adminEmail) {
      return NextResponse.json(
        { success: false, message: 'This email is reserved.' },
        { status: 409 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    // Public registration can NEVER create an admin.
    const createdUser = await User.create({
      name: name,
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      phone,
      role: 'customer',
      tier: 'Member',
      wishlist: [],
      addresses: [],
    });

    await Customer.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $setOnInsert: {
          name: name,
          email: normalizedEmail,
          phone,
          location: 'India',
          tier: 'Member',
          ordersCount: 0,
          totalSpent: 0,
          joinedDate: new Date().toISOString().split('T')[0],
          status: 'Active',
        },
      },
      { upsert: true }
    );

    const user = createdUser.toJSON();
    const token = await createSessionToken({
      uid: user.id,
      email: user.email,
      name: user.name,
      role: 'customer',
    });
    const res = NextResponse.json(
      { success: true, dbConnected: true, user: { ...user, role: 'customer' } },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    return serverError(err);
  }
}
