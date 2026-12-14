import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Customer from '@/models/Customer';
import { hashPassword } from '@/utils/password';
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, phone, password } = body || {};

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and password are required.' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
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
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      phone: phone || '',
      role: 'customer',
      tier: 'Member',
      wishlist: [],
      addresses: [],
    });

    await Customer.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $setOnInsert: {
          name: name.trim(),
          email: normalizedEmail,
          phone: phone || '',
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
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
