import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import { ProductDetailClient } from '@/components/product/ProductDetailClient';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const slug = resolved?.slug;

  let match = null;
  try {
    await connectDB();
    const doc = await Product.findOne({ slug });
    if (doc) match = doc.toJSON();
  } catch {
    // Database connection not active yet
  }

  if (!match) {
    return {
      title: 'Product Details',
      description: 'Explore handcrafted luxury apparel, footwear, and objects at Maison Véra.',
    };
  }

  return {
    title: `${match.name} — ${match.brand}`,
    description: match.shortDescription || match.description,
    openGraph: {
      title: `${match.name} | MAISON VÉRA`,
      description: match.shortDescription || match.description,
      images: match.images?.[0] ? [{ url: match.images[0] }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const resolved = await params;
  return <ProductDetailClient slug={resolved.slug} />;
}
