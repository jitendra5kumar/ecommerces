import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { fail, requireAdmin, serverError } from '@/lib/http';
import { refreshCatalog } from '@/lib/catalog';

function buildCategoryQuery(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    return { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] };
  }
  return { slug: idOrSlug };
}

export async function PUT(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const resolved = await params;
    const updates = await request.json();
    delete updates._id;
    delete updates.id;
    delete updates.slug; // products point at this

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

    refreshCatalog();
    return NextResponse.json({
      success: true,
      dbConnected: true,
      category: updated.toJSON(),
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
    const target = await Category.findOne(buildCategoryQuery(resolved.id));
    const inUse = target ? await Product.countDocuments({ category: target.slug }) : 0;
    if (inUse) {
      return fail(409, `Move the ${inUse} product(s) in this category first.`);
    }
    const deleted = await Category.findOneAndDelete(buildCategoryQuery(resolved.id));
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Category not found in MongoDB.' },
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
