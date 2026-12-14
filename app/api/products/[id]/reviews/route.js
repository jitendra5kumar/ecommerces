import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';

export async function POST(request, { params }) {
  try {
    const resolved = await params;
    const body = await request.json();

    const rating = Math.min(5, Math.max(1, Number(body?.rating) || 5));
    const title = String(body?.title || '').trim().slice(0, 120);
    const comment = String(body?.comment || '').trim().slice(0, 2000);
    const author = String(body?.author || 'Verified Client').trim().slice(0, 80);

    if (!title || !comment) {
      return NextResponse.json(
        { success: false, message: 'Review title and comment are required.' },
        { status: 400 }
      );
    }

    await connectDB();
    const query = mongoose.Types.ObjectId.isValid(resolved.id)
      ? { $or: [{ _id: resolved.id }, { slug: resolved.id }] }
      : { slug: resolved.id };
    const product = await Product.findOne(query);
    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found.' }, { status: 404 });
    }

    const review = {
      id: `rev-${Date.now()}`,
      author,
      rating,
      date: new Date().toISOString().split('T')[0],
      verified: true,
      title,
      comment,
    };

    const prevCount = product.reviewsCount || 0;
    const nextCount = prevCount + 1;
    const nextRating =
      prevCount === 0
        ? rating
        : Number((((product.rating || 0) * prevCount + rating) / nextCount).toFixed(1));

    product.reviews = [review, ...(product.reviews || [])];
    product.reviewsCount = nextCount;
    product.rating = Math.min(5, nextRating);
    await product.save();

    return NextResponse.json({ success: true, product: product.toJSON() }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

