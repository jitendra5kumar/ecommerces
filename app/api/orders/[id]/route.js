import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';

function buildOrderQuery(idOrNumber) {
  if (mongoose.Types.ObjectId.isValid(idOrNumber)) {
    return { $or: [{ _id: idOrNumber }, { orderNumber: idOrNumber }] };
  }
  return { orderNumber: idOrNumber };
}

export async function GET(_request, { params }) {
  try {
    const resolved = await params;
    await connectDB();
    const doc = await Order.findOne(buildOrderQuery(resolved.id));
    if (!doc) {
      return NextResponse.json({ success: false, message: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, dbConnected: true, order: doc.toJSON() });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const resolved = await params;
    const body = await request.json();
    await connectDB();

    const updated = await Order.findOneAndUpdate(
      buildOrderQuery(resolved.id),
      { $set: { status: body.status } },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, message: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      order: updated.toJSON(),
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
    await Order.findOneAndDelete(buildOrderQuery(resolved.id));
    return NextResponse.json({ success: true, dbConnected: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
