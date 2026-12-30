import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import { getSession } from '@/lib/session';
import { fail, serverError } from '@/lib/http';
import { releaseStock } from '@/lib/stock';
import { refreshCatalog } from '@/lib/catalog';

/** Signed-in customers can cancel their own order until it ships. */
export async function POST(request, { params }) {
  const session = await getSession(request);
  if (!session) return fail(401, 'Please sign in to cancel an order.');
  try {
    const { id } = await params;
    await connectDB();
    const own = { orderNumber: String(id), userId: String(session.uid) };
    const before = await Order.findOneAndUpdate(
      { ...own, status: { $in: ['Pending', 'Processing'] } },
      {
        $set: { status: 'Cancelled', stockReserved: false },
        $push: { statusHistory: { status: 'Cancelled', at: new Date() } },
      }
    );
    if (!before) {
      const exists = await Order.exists(own);
      return exists
        ? fail(409, 'This order can no longer be cancelled online. Please contact us.')
        : fail(404, 'Order not found.');
    }
    if (before.stockReserved) await releaseStock(before.items);
    refreshCatalog();
    const order = await Order.findById(before._id);
    return NextResponse.json({ success: true, order: order.toJSON() });
  } catch (err) {
    return serverError(err);
  }
}
