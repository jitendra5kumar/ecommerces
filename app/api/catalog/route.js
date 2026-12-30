import { NextResponse } from 'next/server';
import { getCatalog, toCardProduct } from '@/lib/catalog';
import { fail } from '@/lib/http';

export const dynamic = 'force-dynamic';

/** What the shop shows, in one request. Same shape the server passes to the first render. */
export async function GET() {
  const { ok, products, ...rest } = await getCatalog();
  if (!ok) return fail(503, 'The catalogue is not available right now.');
  return NextResponse.json({ success: true, ok, products: products.map(toCardProduct), ...rest });
}
