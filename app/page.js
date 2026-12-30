import { HomeClient } from '@/components/home/HomeClient';
import { getCatalog } from '@/lib/catalog';
import { GUIDES } from '@/constants/guides';

export const metadata = { alternates: { canonical: '/' } };

export default async function HomePage() {
  const { products } = await getCatalog();
  const reviews = products
    .flatMap((p) => p.reviews.map((r) => ({ ...r, productName: p.name, productSlug: p.slug })))
    .filter((r) => r.verified)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  const guides = GUIDES.slice(0, 3).map(({ slug, title, description }) => ({ slug, title, description }));
  return <HomeClient reviews={reviews} guides={guides} />;
}
