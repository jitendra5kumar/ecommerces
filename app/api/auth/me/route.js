import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getSession } from '@/lib/session';

export async function GET(request) {
  const session = await getSession(request);
  if (!session) {
    return NextResponse.json({ success: false, user: null }, { status: 401 });
  }

  if (session.role === 'admin') {
    return NextResponse.json({
      success: true,
      user: {
        id: 'admin',
        name: session.name || 'Store Administrator',
        email: session.email,
        role: 'admin',
        tier: 'Founder / Admin',
        phone: '',
        wishlist: [],
        addresses: [],
      },
    });
  }

  try {
    await connectDB();
    const doc = await User.findOne({ email: session.email });
    if (doc) {
      return NextResponse.json({
        success: true,
        user: { ...doc.toJSON(), role: 'customer' },
      });
    }
    return NextResponse.json({ success: false, user: null }, { status: 401 });
  } catch {
    // DB offline: fall back to what the signed session already proves
    return NextResponse.json({
      success: true,
      user: {
        id: session.uid,
        name: session.name,
        email: session.email,
        role: 'customer',
        tier: 'Member',
        wishlist: [],
        addresses: [],
      },
    });
  }
}

