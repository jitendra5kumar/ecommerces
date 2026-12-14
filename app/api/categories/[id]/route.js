import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';

function buildCategoryQuery(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    return { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] };
  }
  return { slug: idOrSlug };
}

export async function PUT(request, { params }) {
  try {
    const resolved = await params;
    const updates = await request.json();
    delete updates._id;
    delete updates.id;

    await connectDB();
    const updated = await Category.findOneAndUpdate(
      buildCategoryQuery(resolved.id),
      { $set: updates },
      { new: true }
    );
    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Category not found in MongoDB.' },
        { status: 404 }
      );
    }

    // Keep categoryName synchronized on all products in this category
    if (updates.name) {
      await Product.updateMany(
        { category: updated.slug },
        { $set: { categoryName: updated.name } }
      );
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      category: updated.toJSON(),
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
    const deleted = await Category.findOneAndDelete(buildCategoryQuery(resolved.id));
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Category not found in MongoDB.' },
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
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
