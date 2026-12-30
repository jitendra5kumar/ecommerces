import { unstable_cache, revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Setting from '@/models/Setting';
import Coupon from '@/models/Coupon';
import { DEFAULT_SETTINGS } from '@/constants/data';
import { publicCategory, publicProduct, publicSettings } from '@/lib/storefront';
import { categoryPath, isCouponLive } from '@/utils/formatters';

const TAG = 'catalog';
const REVALIDATE_SECONDS = 60;
const plain = (doc) => JSON.parse(JSON.stringify(doc.toJSON()));

// Failures throw inside the cached function so an outage is never cached as an empty shop.
const loadCatalog = unstable_cache(
  async () => {
    await connectDB();
    const [products, categories, settings, coupons] = await Promise.all([
      Product.find({}).sort({ createdAt: -1 }),
      Category.find({}).sort({ createdAt: 1 }),
      Setting.findOne({ key: 'global' }),
      Coupon.find({ active: true }).sort({ createdAt: -1 }),
    ]);
    return {
      products: products.map((d) => publicProduct(plain(d))),
      categories: categories.map((d) => publicCategory(plain(d))),
      settings: publicSettings(settings ? plain(settings) : DEFAULT_SETTINGS),
      coupons: coupons.map((d) => publicCoupon(plain(d))),
    };
  },
  ['catalog-v1'],
  { tags: [TAG], revalidate: REVALIDATE_SECONDS }
);

export function publicCoupon({ id, code, type, value, minOrder, description, active, expiresAt }) {
  return { id, code, type, value, minOrder, description, active, expiresAt };
}

export async function getCatalog() {
  try {
    const catalog = await loadCatalog();
    return {
      ...catalog,
      coupons: catalog.coupons.filter((c) => isCouponLive(c)),
      ok: true,
    };
  } catch (err) {
    console.error('[catalog] load failed:', err.message);
    return {
      products: [],
      categories: [],
      coupons: [],
      settings: publicSettings(DEFAULT_SETTINGS),
      ok: false,
    };
  }
}

/** What listing pages and the store context need: no long descriptions, specs or review bodies. */
export function toCardProduct(product) {
  const { description, shortDescription, specifications, reviews, supplierName, ...card } = product;
  const ageDays = (Date.now() - Date.parse(product.createdAt)) / 86_400_000;
  return { ...card, isRecent: ageDays < 30 };
}

export async function getProductBySlug(slug) {
  const { products, ok } = await getCatalog();
  return { product: products.find((p) => p.slug === slug) || null, ok };
}

/** Accepts the public slug (from the name) or the stored slug, so old links keep resolving. */
export function findCategory(categories, slug) {
  return (
    categories.find((c) => categoryPath(c) === `/category/${slug}`) ||
    categories.find((c) => c.slug === slug) ||
    null
  );
}

export function refreshCatalog() {
  revalidateTag(TAG);
}
