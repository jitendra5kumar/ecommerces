import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContentPage } from '@/components/content/ContentPage';
import { ProductCard } from '@/components/product/ProductCard';
import { GUIDES } from '@/constants/guides';
import { getCatalog, toCardProduct } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
import { categoryPath } from '@/utils/formatters';

export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }) {
  const guide = await find(params);
  return pageMetadata({ title: guide.title, description: guide.description, path: `/journal/${guide.slug}` });
}

async function find(params) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();
  return guide;
}

export default async function GuidePage({ params }) {
  const guide = await find(params);
  const { products, categories } = await getCatalog();
  const category = categories.find((c) => c.name.toLowerCase().includes(guide.category));
  const pieces = category ? products.filter((p) => p.category === category.slug).slice(0, 4) : [];

  return (
    <ContentPage
      title={guide.title}
      intro={guide.description}
      path={`/journal/${guide.slug}`}
      parents={[{ name: 'Journal', href: '/journal' }]}
    >
      <article className="prose-page">
        {guide.sections.map((s) => (
          <section key={s.heading || 'intro'}>
            {s.heading && <h2>{s.heading}</h2>}
            {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
            {s.list && (
              <ul>
                {s.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
      {pieces.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-editorial text-3xl font-semibold">From the shop</h2>
            <Link href={categoryPath(category)} className="text-link">
              See all
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {pieces.map((p) => (
              <ProductCard key={p.id} product={toCardProduct(p)} />
            ))}
          </div>
        </section>
      )}
    </ContentPage>
  );
}
