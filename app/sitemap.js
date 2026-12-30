import { GUIDES } from '@/constants/guides';
import { getCatalog } from '@/lib/catalog';
import { absoluteUrl } from '@/lib/site';
import { categoryPath } from '@/utils/formatters';

export const revalidate = 3600;

export default async function sitemap() {
  const { products, categories, ok } = await getCatalog();
  if (!ok) throw new Error('Catalogue unavailable'); // keep serving the last good sitemap
  const stocked = new Set(products.map((p) => p.category));
  return [
    ...['/', '/shop', '/journal', '/about', '/contact', '/faq', '/shipping-policy', '/return-policy', '/privacy-policy', '/track-order'].map(
      (path) => ({ url: absoluteUrl(path) })
    ),
    ...categories
      .filter((c) => stocked.has(c.slug))
      .map((c) => ({ url: absoluteUrl(categoryPath(c)), lastModified: c.updatedAt })),
    ...products.map((p) => ({
      url: absoluteUrl(`/product/${p.slug}`),
      lastModified: p.updatedAt,
      images: p.images.slice(0, 5).map((src) => src.replace(/&/g, '&amp;')),
    })),
    ...GUIDES.map((g) => ({ url: absoluteUrl(`/journal/${g.slug}`), lastModified: g.published })),
  ];
}
