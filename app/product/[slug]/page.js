import { notFound } from 'next/navigation';
import { ProductDetailClient } from '@/components/product/ProductDetailClient';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { JsonLd } from '@/components/content/JsonLd';
import { getCatalog, getProductBySlug } from '@/lib/catalog';
import { absoluteUrl, metaDescription, pageMetadata } from '@/lib/site';
import { categoryPath, formatPrice, hasRating } from '@/utils/formatters';
import { parseDescription } from '@/utils/productText';

export const revalidate = 60;

// Pages are built on first visit and cached; an empty list opts into that instead of per-request SSR.
export function generateStaticParams() {
  return [];
}

function summarise(product, details) {
  const facts = details.specs
    .filter((s) => /fabric|pattern|sleeve|occasion/i.test(s.label))
    .slice(0, 3)
    .map((s) => `${s.label}: ${s.value}`)
    .join(', ');
  return metaDescription(
    `${product.name} at ${formatPrice(product.price)}. ${facts ? `${facts}. ` : ''}Pay on delivery at Maison Véra.`
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) return { title: 'Product not found', robots: { index: false } };
  return pageMetadata({
    title: metaDescription(product.name, 60),
    description: summarise(product, parseDescription(product.description, product.supplierName)),
    path: `/product/${product.slug}`,
    image: product.images[0],
  });
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const { product, ok } = await getProductBySlug(slug);
  if (!product) {
    // A database outage is a temporary error, not a deleted product.
    if (!ok) throw new Error('Catalogue unavailable');
    notFound();
  }
  const { categories } = await getCatalog();
  const category = categories.find((c) => c.slug === product.category);
  const details = parseDescription(product.description, product.supplierName);
  const url = absoluteUrl(`/product/${product.slug}`);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <JsonLd
        data={{
          '@type': 'Product',
          '@id': `${url}#product`,
          name: product.name,
          description: summarise(product, details),
          image: product.images,
          sku: product.sku,
          brand: { '@type': 'Brand', name: product.brand },
          url,
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'INR',
            price: product.price,
            itemCondition: 'https://schema.org/NewCondition',
            availability: `https://schema.org/${product.stock > 0 ? 'InStock' : 'OutOfStock'}`,
          },
          ...(hasRating(product)
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: product.rating,
                  reviewCount: product.reviewsCount,
                },
              }
            : {}),
        }}
      />
      <Breadcrumbs
        items={[
          { name: 'Shop', href: '/shop' },
          ...(category ? [{ name: category.name, href: categoryPath(category) }] : []),
          { name: product.name, href: `/product/${product.slug}` },
        ]}
      />
      <ProductDetailClient
        key={product.id}
        product={product}
        details={details}
        categoryHref={category ? categoryPath(category) : '/shop'}
      />
    </div>
  );
}
