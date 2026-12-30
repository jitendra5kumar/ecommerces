import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Customer from '@/models/Customer';
import { requireAdmin, serverError } from '@/lib/http';

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    await connectDB();
    const docs = await Customer.find({}).sort({ totalSpent: -1, createdAt: -1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      customers: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    if (!body?.name?.trim() || !body?.email?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Customer name and email are required.' },
        { status: 400 }
      );
    }

    await connectDB();
    const normalizedEmail = body.email.trim().toLowerCase();

    const doc = await Customer.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $set: {
          name: body.name.trim(),
          email: normalizedEmail,
          phone: body.phone || '',
          address: body.address || '',
          location: body.location || 'India',
          tier: body.tier || 'Member',
          status: body.status || 'Active',
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(
      { success: true, dbConnected: true, customer: doc.toJSON() },
      { status: 201 }
    );
  } catch (err) {
    return serverError(err);
  }
}
