import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Coupon from '@/models/Coupon';

export async function GET() {
  try {
    await connectDB();
    const docs = await Coupon.find({}).sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      coupons: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return NextResponse.json({
      success: false,
      dbConnected: false,
      dbError: err.message,
      coupons: [],
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.code?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Coupon code is required.' },
        { status: 400 }
      );
    }

    await connectDB();
    const code = body.code.trim().toUpperCase();

    const existing = await Coupon.findOne({ code });
    if (existing) {
      return NextResponse.json(
        { success: false, message: `Coupon code ${code} already exists.` },
        { status: 400 }
      );
    }

    const created = await Coupon.create({
      code,
      type: body.type || 'percentage',
      value: Number(body.value) || 10,
      minOrder: Number(body.minOrder) || 0,
      description: body.description || 'Promotional discount',
      active: body.active !== undefined ? Boolean(body.active) : true,
      usageCount: 0,
      expiresAt: body.expiresAt || '2027-12-31',
    });

    return NextResponse.json(
      { success: true, dbConnected: true, coupon: created.toJSON() },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
