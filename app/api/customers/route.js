import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Customer from '@/models/Customer';

export async function GET() {
  try {
    await connectDB();
    const docs = await Customer.find({}).sort({ totalSpent: -1, createdAt: -1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      customers: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return NextResponse.json({
      success: false,
      dbConnected: false,
      dbError: err.message,
      customers: [],
    });
  }
}

export async function POST(request) {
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
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
