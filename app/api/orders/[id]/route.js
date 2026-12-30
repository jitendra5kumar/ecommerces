import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import { fail, requireAdmin, serverError, text } from '@/lib/http';
import { releaseStock, reserveStock } from '@/lib/stock';
import { refreshCatalog } from '@/lib/catalog';

const STATUSES = Order.schema.path('status').enumValues;

function buildOrderQuery(idOrNumber) {
  if (mongoose.isValidObjectId(idOrNumber)) {
    return { $or: [{ _id: idOrNumber }, { orderNumber: idOrNumber }] };
  }
  return { orderNumber: idOrNumber };
}

export async function GET(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await params;
    await connectDB();
    const doc = await Order.findOne(buildOrderQuery(id));
    if (!doc) return fail(404, 'Order not found');
    return NextResponse.json({ success: true, dbConnected: true, order: doc.toJSON() });
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();
    const current = await Order.findOne(buildOrderQuery(id));
    if (!current) return fail(404, 'Order not found');

    const set = {};
    if (body.trackingCarrier !== undefined) set.trackingCarrier = text(body.trackingCarrier, 60);
    if (body.trackingNumber !== undefined) set.trackingNumber = text(body.trackingNumber, 80);

    const update = { $set: set };
    let release = false;
    if (body.status !== undefined && body.status !== current.status) {
      if (!STATUSES.includes(body.status)) return fail(400, 'Unknown order status.');
      set.status = body.status;
      update.$push = { statusHistory: { status: body.status, at: new Date() } };

      if (body.status === 'Cancelled') {
        release = current.stockReserved;
        set.stockReserved = false;
      } else if (current.status === 'Cancelled' && !current.stockReserved) {
        const soldOut = await reserveStock(current.items);
        if (soldOut) return fail(409, `Cannot reopen: ${soldOut.name} is out of stock.`);
        set.stockReserved = true;
      }
      if (body.status === 'Delivered' && current.paymentStatus === 'Due on delivery') {
        set.paymentStatus = 'Paid';
      }
    }

    // Matching on the status we read stops two people changing the same order at once.
    const updated = await Order.findOneAndUpdate(
      { _id: current._id, status: current.status },
      update,
      { new: true, runValidators: true }
    );
    if (!updated) {
      if (set.stockReserved === true) await releaseStock(current.items);
      return fail(409, 'This order was just changed by someone else. Please refresh.');
    }
    if (release) await releaseStock(current.items);
    refreshCatalog();
    return NextResponse.json({ success: true, dbConnected: true, order: updated.toJSON() });
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await params;
    await connectDB();
    const deleted = await Order.findOneAndDelete(buildOrderQuery(id));
    if (!deleted) return fail(404, 'Order not found');
    // Stock only comes back if the goods never left.
    if (deleted.stockReserved && ['Pending', 'Processing'].includes(deleted.status)) {
      await releaseStock(deleted.items);
      refreshCatalog();
    }
    return NextResponse.json({ success: true, dbConnected: true });
  } catch (err) {
    return serverError(err);
  }
}
