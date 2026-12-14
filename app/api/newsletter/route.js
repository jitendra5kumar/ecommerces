import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Subscriber from '@/models/Subscriber';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = body?.email?.trim()?.toLowerCase();

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    // Persist subscriber in MongoDB whenever database connection is active
    try {
      await connectDB();
      await Subscriber.findOneAndUpdate(
        { email },
        { email },
        { upsert: true, new: true }
      );
    } catch {
      // Continues gracefully if MongoDB URI is not yet active
    }

    return NextResponse.json({
      success: true,
      message: 'Welcome to the Maison Véra Private List. Enjoy 10% off with code WELCOME10.',
      email,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Unable to process subscription right now.' },
      { status: 500 }
    );
  }
}
