import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Coupon from '@/models/Coupon';
import { requireAdmin, serverError } from '@/lib/http';
import { refreshCatalog } from '@/lib/catalog';

function buildCouponQuery(idOrCode) {
  if (mongoose.Types.ObjectId.isValid(idOrCode)) {
    return { $or: [{ _id: idOrCode }, { code: idOrCode.toUpperCase() }] };
  }
  return { code: idOrCode.toUpperCase() };
}

export async function PUT(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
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

    refreshCatalog();
    return NextResponse.json({
      success: true,
      dbConnected: true,
      coupon: updated.toJSON(),
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const resolved = await params;
    await connectDB();
    await Coupon.findOneAndDelete(buildCouponQuery(resolved.id));
    refreshCatalog();
    return NextResponse.json({ success: true, dbConnected: true });
  } catch (err) {
    return serverError(err);
  }
}
