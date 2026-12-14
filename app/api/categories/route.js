import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';
import { slugify } from '@/utils/formatters';

export async function GET() {
  try {
    await connectDB();
    const docs = await Category.find({}).sort({ createdAt: 1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      categories: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return NextResponse.json({
      success: false,
      dbConnected: false,
      dbError: err.message,
      categories: [],
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.name?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Category name is required.' },
        { status: 400 }
      );
    }

    await connectDB();

    const baseSlug = slugify(body.slug || body.name) || `category-${Date.now()}`;
    const existing = await Category.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

    const created = await Category.create({
      slug,
      name: body.name.trim(),
      tagline: body.tagline || '',
      description: body.description || '',
      image:
        body.image ||
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85',
      featured: body.featured !== undefined ? Boolean(body.featured) : true,
    });

    return NextResponse.json(
      { success: true, dbConnected: true, category: created.toJSON() },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
