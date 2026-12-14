import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Inquiry from '@/models/Inquiry';

export async function GET() {
  try {
    await connectDB();
    const docs = await Inquiry.find({}).sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      inquiries: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return NextResponse.json({
      success: false,
      dbConnected: false,
      dbError: err.message,
      inquiries: [],
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.name?.trim() || !body?.email?.trim() || !body?.message?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await Inquiry.create({
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      message: body.message.trim(),
    });

    return NextResponse.json(
      { success: true, dbConnected: true, inquiry: created.toJSON() },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
