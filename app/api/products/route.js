import { NextResponse } from 'next/server';
import { INITIAL_PRODUCTS, CATEGORIES } from '@/constants/data';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const q = searchParams.get('q');

  let results = [...INITIAL_PRODUCTS];

  if (category && category !== 'all') {
    results = results.filter((item) => item.category === category);
  }

  if (q) {
    const query = q.toLowerCase();
    results = results.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.brand.toLowerCase().includes(query) ||
        item.categoryName.toLowerCase().includes(query)
    );
  }

  return NextResponse.json({
    success: true,
    count: results.length,
    categories: CATEGORIES,
    products: results,
  });
}
