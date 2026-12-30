import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Subscriber from '@/models/Subscriber';
import { fail, isEmail, requireAdmin, serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    await connectDB();
    const docs = await Subscriber.find({}).sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      subscribers: docs.map((d) => ({ id: d.id, email: d.email, createdAt: d.createdAt })),
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request) {
  const limited = await rateLimit(request, 'newsletter', { limit: 5, windowSeconds: 600 });
  if (limited) return limited;
  try {
    const email = text((await request.json())?.email, 254).toLowerCase();
    if (!isEmail(email)) return fail(400, 'Please provide a valid email address.');
    await connectDB();
    await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
    return NextResponse.json({ success: true, message: 'Thank you. You are on the list.' });
  } catch (err) {
    return serverError(err, 'We could not add you right now. Please try again.');
  }
}
