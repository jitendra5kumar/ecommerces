import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = body?.email?.trim();

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address.' },
        { status: 400 }
      );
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
