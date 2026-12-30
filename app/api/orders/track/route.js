import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import { fail, serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';

/** Guest tracking: needs both the order number and its email, and never returns address or phone. */
export async function POST(request) {
  const limited = await rateLimit(request, 'track', { limit: 15, windowSeconds: 600 });
  if (limited) return limited;
  try {
    const body = await request.json();
    const orderNumber = text(body.orderNumber, 40).toUpperCase();
    const email = text(body.email, 254).toLowerCase();
    if (!orderNumber || !email) return fail(400, 'Enter your order number and email.');
    await connectDB();
    const o = await Order.findOne({ orderNumber, customerEmail: email });
    if (!o) return fail(404, 'We could not find an order with those details.');
    return NextResponse.json({
      success: true,
      order: {
        id: o.orderNumber,
        status: o.status,
        placedAt: o.placedAt || o.date,
        deliveryMethod: o.deliveryMethod,
        trackingCarrier: o.trackingCarrier,
        trackingNumber: o.trackingNumber,
        statusHistory: o.statusHistory,
        total: o.total,
        items: o.items.map(({ name, quantity, selectedSize, selectedColor }) => ({
          name,
          quantity,
          selectedSize,
          selectedColor,
        })),
      },
    });
  } catch (err) {
    return serverError(err);
  }
}
