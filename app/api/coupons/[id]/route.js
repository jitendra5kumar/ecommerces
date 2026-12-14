import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Coupon from '@/models/Coupon';

function buildCouponQuery(idOrCode) {
  if (mongoose.Types.ObjectId.isValid(idOrCode)) {
    return { $or: [{ _id: idOrCode }, { code: idOrCode.toUpperCase() }] };
  }
  return { code: idOrCode.toUpperCase() };
}

export async function PUT(request, { params }) {
  try {
    const resolved = await params;
    const updates = await request.json();
    delete updates._id;
    delete updates.id;

    await connectDB();
    const updated = await Coupon.findOneAndUpdate(
      buildCouponQuery(resolved.id),
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, message: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      coupon: updated.toJSON(),
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const resolved = await params;
    await connectDB();
    await Coupon.findOneAndDelete(buildCouponQuery(resolved.id));
    return NextResponse.json({ success: true, dbConnected: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
