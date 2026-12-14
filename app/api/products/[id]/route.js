import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';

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
        { success: false, message: 'Product not found in MongoDB.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      product: doc.toJSON(),
    });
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
    const updates = await request.json();

    await connectDB();

    const cleanUpdates = { ...updates };
    delete cleanUpdates._id;
    delete cleanUpdates.id;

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

    const updatedDoc = await Product.findOneAndUpdate(
      buildIdOrSlugQuery(resolved.id),
      { $set: cleanUpdates },
      { new: true, runValidators: true }
    );

    if (!updatedDoc) {
      return NextResponse.json(
        { success: false, message: 'Product not found in MongoDB.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      product: updatedDoc.toJSON(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        dbConnected: false,
        message: err.message || 'Failed to update product in MongoDB.',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const resolved = await params;
    await connectDB();

    const deleted = await Product.findOneAndDelete(buildIdOrSlugQuery(resolved.id));
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Product not found in MongoDB.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      deletedId: deleted._id.toString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        dbConnected: false,
        message: err.message || 'Failed to delete product from MongoDB.',
      },
      { status: 500 }
    );
  }
}
