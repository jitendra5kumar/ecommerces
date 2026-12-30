import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Inquiry from '@/models/Inquiry';
import { isEmail, requireAdmin, serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    await connectDB();
    const docs = await Inquiry.find({}).sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      inquiries: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request) {
  const limited = await rateLimit(request, 'inquiry', { limit: 5, windowSeconds: 600 });
  if (limited) return limited;
  try {
    const body = await request.json();
    const name = text(body?.name, 120);
    const email = text(body?.email, 254).toLowerCase();
    const message = text(body?.message, 4000);
    if (!name || !isEmail(email) || !message) {
      return NextResponse.json(
        { success: false, message: 'Your name, a valid email and a message are required.' },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await Inquiry.create({ name, email, message });

    return NextResponse.json(
      { success: true, dbConnected: true, id: created.id },
      { status: 201 }
    );
  } catch (err) {
    return serverError(err);
  }
}
