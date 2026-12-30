import { NextResponse } from 'next/server';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Order from '@/models/Order';
import { getSession } from '@/lib/session';
import { fail, serverError, text } from '@/lib/http';
import { refreshCatalog } from '@/lib/catalog';

/** Only someone whose order for this product was delivered can review it, once. */
export async function POST(request, { params }) {
  const session = await getSession(request);
  if (session?.role !== 'customer') return fail(401, 'Please sign in to write a review.');
  try {
    const { id } = await params;
    const body = await request.json();
    const rating = Number(body?.rating);
    const title = text(body?.title, 120);
    const comment = text(body?.comment, 2000);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail(400, 'Choose 1 to 5 stars.');
    if (!title || !comment) return fail(400, 'Review title and comment are required.');
    if (!mongoose.isValidObjectId(id)) return fail(404, 'Product not found.');

    await connectDB();
    const userId = String(session.uid);
    const bought = await Order.exists({ userId, status: 'Delivered', 'items.productId': id });
    if (!bought) return fail(403, 'Reviews open once your order for this piece is delivered.');

    const product = await Product.findOneAndUpdate(
      { _id: id, 'reviews.userId': { $ne: userId } },
      {
        $push: {
          reviews: {
            $position: 0,
            $each: [
              {
                id: crypto.randomUUID(),
                userId,
                author: text(session.name, 80) || 'Customer',
                rating,
                date: new Date().toISOString().split('T')[0],
                verified: true,
                title,
                comment,
              },
            ],
          },
        },
      },
      { new: true }
    );
    if (!product) {
      return (await Product.exists({ _id: id }))
        ? fail(409, 'You have already reviewed this piece.')
        : fail(404, 'Product not found.');
    }
    refreshCatalog();
    return NextResponse.json({ success: true, product: product.toJSON() }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
