import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { getCatalog } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
import { categoryPath } from '@/utils/formatters';

export const metadata = pageMetadata({
  title: 'About Maison Véra',
  description: 'Maison Véra is an online shop for sarees, kurtis and menswear, with clear details and payment on delivery.',
  path: '/about',
});

export default async function AboutPage() {
  const { categories } = await getCatalog();
  return (
    <ContentPage title="About Maison Véra" path="/about" intro="An online shop for sarees, kurtis and menswear, for occasions and for ordinary days.">
      <div className="prose-page">
        <h2>How we sell</h2>
        <p>A photograph only tells you so much. We also list the fabric, the measurements where the maker provides them, and the full price with delivery before you order.</p>
        <p>You pay when the parcel reaches you. Reviews can only be written by customers whose order has been delivered, so a product with no reviews simply has none yet.</p>
        {categories.length > 0 && (
          <>
            <h2>What you will find</h2>
            <ul>
              {categories.map((c) => (
                <li key={c.id}><Link href={categoryPath(c)}>{c.name}</Link></li>
              ))}
            </ul>
          </>
        )}
        <h2>Good to know</h2>
        <ul>
          <li><Link href="/shipping-policy">Delivery fees and times</Link></li>
          <li><Link href="/return-policy">Returns and refunds</Link></li>
          <li><Link href="/privacy-policy">Privacy</Link></li>
          <li><Link href="/contact">Contact us</Link></li>
        </ul>
      </div>
    </ContentPage>
  );
}
