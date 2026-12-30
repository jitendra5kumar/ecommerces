import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { GUIDES } from '@/constants/guides';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'The journal',
  description: 'Practical guides to saree fabrics, kurti sizes, fit and care from Maison Véra.',
  path: '/journal',
});

export default function JournalPage() {
  return (
    <ContentPage title="The journal" path="/journal" intro="Practical guides to fabric, fit and care.">
      <ul className="max-w-3xl">
        {GUIDES.map((g) => (
          <li key={g.slug} className="border-t border-charcoal py-7">
            <h2 className="font-editorial text-3xl font-semibold">
              <Link href={`/journal/${g.slug}`} className="hover:text-gold-deep">
                {g.title}
              </Link>
            </h2>
            <p className="mt-2 text-muted">{g.description}</p>
          </li>
        ))}
      </ul>
    </ContentPage>
  );
}
