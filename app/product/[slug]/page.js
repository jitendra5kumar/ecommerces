import { INITIAL_PRODUCTS } from '@/constants/data';
import { ProductDetailClient } from '@/components/product/ProductDetailClient';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const slug = resolved?.slug;
  const match = INITIAL_PRODUCTS.find((p) => p.slug === slug);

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
