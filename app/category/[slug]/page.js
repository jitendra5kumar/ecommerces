import { notFound, permanentRedirect } from 'next/navigation';
import { ShopClient } from '@/components/shop/ShopClient';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { findCategory, getCatalog } from '@/lib/catalog';
import { metaDescription, pageMetadata } from '@/lib/site';
import { categoryPath } from '@/utils/formatters';

const pageOf = (value) => (/^[1-9]\d{0,3}$/.test(value || '') ? Number(value) : 1);

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const { page, q, sort } = await searchParams;
  const { categories, products } = await getCatalog();
  const category = findCategory(categories, slug);
  if (!category) return { title: 'Category not found', robots: { index: false } };
  const n = pageOf(page);
  const count = products.filter((p) => p.category === category.slug).length;
  const path = categoryPath(category);
  return pageMetadata({
    title: n > 1 ? `${category.name}, page ${n}` : category.name,
    description: metaDescription(
      category.description ||
        `Shop ${category.name} at Maison Véra. ${count} ${count === 1 ? 'piece' : 'pieces'} with fabric details, measurements and cash on delivery.`
    ),
    path: n > 1 ? `${path}?page=${n}` : path,
    image: category.image || undefined,
    noindex: Boolean(q || sort) || count === 0,
  });
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const { page } = await searchParams;
  const { categories, ok } = await getCatalog();
  if (!ok) throw new Error('Catalogue unavailable');
  const category = findCategory(categories, slug);
  if (!category) notFound();
  const path = categoryPath(category);
  if (path !== `/category/${slug}`) permanentRedirect(path);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <Breadcrumbs
        items={[
          { name: 'Shop', href: '/shop' },
          { name: category.name, href: path },
        ]}
      />
      <ShopClient key={category.id} categorySlug={category.slug} page={pageOf(page)} />
    </div>
  );
}
