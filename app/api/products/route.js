import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { slugify } from '@/utils/formatters';
import { requireAdmin, serverError } from '@/lib/http';
import { refreshCatalog } from '@/lib/catalog';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const q = searchParams.get('q');

  try {
    await connectDB();

    const filter = {};
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (q) {
      const regex = new RegExp(q.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { brand: regex },
        { categoryName: regex },
        { sku: regex },
      ];
    }

    const docs = await Product.find(filter).sort({ createdAt: -1 });
    const products = docs.map((doc) => doc.toJSON());

    return NextResponse.json({
      success: true,
      dbConnected: true,
      count: products.length,
      products,
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();

    if (!body?.name || body.price === undefined) {
      return NextResponse.json(
        { success: false, message: 'Product name and price are required.' },
        { status: 400 }
      );
    }

    await connectDB();

    let baseSlug = slugify(body.slug || body.name);
    if (!baseSlug) baseSlug = `product-${Date.now()}`;

    const existingSlug = await Product.findOne({ slug: baseSlug });
    const finalSlug = existingSlug
      ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`
      : baseSlug;

    let categorySlug = body.category || 'general';
    let categoryName = body.categoryName || '';

    if (!categoryName && categorySlug) {
      const matchedCategory = await Category.findOne({ slug: categorySlug });
      categoryName = matchedCategory?.name || categorySlug;
    }

    const created = await Product.create({
      slug: finalSlug,
      name: body.name.trim(),
      brand: (body.brand || 'Maison Véra').trim(),
      category: categorySlug,
      categoryName: categoryName || 'General',
      price: Number(body.price) || 0,
      originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
      stock: Math.max(0, Number(body.stock) || 0),
      sku: body.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      isFeatured: Boolean(body.isFeatured),
      isBestSeller: Boolean(body.isBestSeller),
      isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : true,
      badge: body.badge || '',
      shortDescription:
        body.shortDescription || (body.description ? body.description.slice(0, 120) : ''),
      description: body.description || '',
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images.filter(Boolean)
          : [],
      colors: Array.isArray(body.colors) ? body.colors : [],
      sizes: Array.isArray(body.sizes) ? body.sizes : [],
      specifications: Array.isArray(body.specifications) ? body.specifications : [],
    });

    refreshCatalog();
    return NextResponse.json(
      {
        success: true,
        dbConnected: true,
        product: created.toJSON(),
      },
      { status: 201 }
    );
  } catch (err) {
    return serverError(err);
  }
}
