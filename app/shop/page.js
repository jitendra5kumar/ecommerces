import { notFound, permanentRedirect } from 'next/navigation';
import { ShopClient } from '@/components/shop/ShopClient';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { findCategory, getCatalog } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
import { categoryPath } from '@/utils/formatters';

const pageOf = (value) => (/^[1-9]\d{0,3}$/.test(value || '') ? Number(value) : 1);

export async function generateMetadata({ searchParams }) {
  const { page, q, sort } = await searchParams;
  const n = pageOf(page);
  return pageMetadata({
    title: n > 1 ? `Shop all, page ${n}` : 'Shop all sarees, kurtis and menswear',
    description:
      'Browse the full Maison Véra collection of sarees, kurtis and menswear. Filter by category, price and availability.',
    path: n > 1 ? `/shop?page=${n}` : '/shop',
    noindex: Boolean(q || sort), // same products in another order
  });
}

export default async function ShopPage({ searchParams }) {
  const { category, page } = await searchParams;
  if (category && category !== 'all') {
    const { categories, ok } = await getCatalog();
    const match = findCategory(categories, category);
    if (match) permanentRedirect(categoryPath(match));
    if (ok) notFound();
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <Breadcrumbs items={[{ name: 'Shop', href: '/shop' }]} />
      <ShopClient page={pageOf(page)} />
    </div>
  );
}
