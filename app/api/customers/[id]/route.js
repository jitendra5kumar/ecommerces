import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Customer from '@/models/Customer';

function buildCustomerQuery(idOrEmail) {
  if (mongoose.Types.ObjectId.isValid(idOrEmail)) {
    return { _id: idOrEmail };
  }
  return { email: idOrEmail.toLowerCase() };
}

export async function PUT(request, { params }) {
  try {
    const resolved = await params;
    const updates = await request.json();
    delete updates._id;
    delete updates.id;

    await connectDB();
    const updated = await Customer.findOneAndUpdate(
      buildCustomerQuery(resolved.id),
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, message: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      customer: updated.toJSON(),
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
    await Customer.findOneAndDelete(buildCustomerQuery(resolved.id));
    return NextResponse.json({ success: true, dbConnected: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
