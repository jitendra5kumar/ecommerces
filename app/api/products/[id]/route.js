import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { fail, requireAdmin, serverError } from '@/lib/http';
import { refreshCatalog } from '@/lib/catalog';

function buildIdOrSlugQuery(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    return { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] };
  }
  return { $or: [{ slug: idOrSlug }, { sku: idOrSlug }] };
}

export async function GET(_request, { params }) {
  try {
    const resolved = await params;
    await connectDB();

    const doc = await Product.findOne(buildIdOrSlugQuery(resolved.id));
    if (!doc) {
      return NextResponse.json(
        { success: false, message: 'Product not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      product: doc.toJSON(),
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const resolved = await params;
    const updates = await request.json();

    await connectDB();

    const cleanUpdates = { ...updates };
    delete cleanUpdates._id;
    delete cleanUpdates.id;
    // Reviews only ever come from verified buyers.
    delete cleanUpdates.reviews;
    delete cleanUpdates.rating;
    delete cleanUpdates.reviewsCount;

    if (cleanUpdates.price !== undefined) {
      cleanUpdates.price = Number(cleanUpdates.price);
    }
    if (cleanUpdates.originalPrice !== undefined) {
      cleanUpdates.originalPrice = cleanUpdates.originalPrice
        ? Number(cleanUpdates.originalPrice)
        : null;
    }
    if (cleanUpdates.stock !== undefined) {
      cleanUpdates.stock = Math.max(0, Number(cleanUpdates.stock));
    }
    if (cleanUpdates.category) {
      const catDoc = await Category.findOne({ slug: cleanUpdates.category });
      if (catDoc) {
        cleanUpdates.categoryName = catDoc.name;
      }
    }

    // Relative changes are atomic, so they cannot undo stock taken by an order a moment ago.
    const stockChange = Math.trunc(Number(cleanUpdates.stockChange) || 0);
    delete cleanUpdates.stockChange;
    if (stockChange) {
      const changed = await Product.updateOne(
        {
          $and: [
            buildIdOrSlugQuery(resolved.id),
            ...(stockChange < 0 ? [{ stock: { $gte: -stockChange } }] : []),
          ],
        },
        { $inc: { stock: stockChange } }
      );
      if (!changed.matchedCount) return fail(409, 'There is not enough stock to remove.');
    }

    const updatedDoc = await Product.findOneAndUpdate(
      buildIdOrSlugQuery(resolved.id),
      { $set: cleanUpdates },
      { new: true, runValidators: true }
    );

    if (!updatedDoc) {
      return NextResponse.json(
        { success: false, message: 'Product not found.' },
        { status: 404 }
      );
    }

    refreshCatalog();
    return NextResponse.json({
      success: true,
      dbConnected: true,
      product: updatedDoc.toJSON(),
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

    const deleted = await Product.findOneAndDelete(buildIdOrSlugQuery(resolved.id));
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Product not found.' },
        { status: 404 }
      );
    }

    refreshCatalog();
    return NextResponse.json({
      success: true,
      dbConnected: true,
      deletedId: deleted._id.toString(),
    });
  } catch (err) {
    return serverError(err);
  }
}
