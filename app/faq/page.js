import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { getCatalog } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
import { formatPrice } from '@/utils/formatters';

export const metadata = pageMetadata({
  title: 'Common questions',
  description: 'Answers about paying on delivery, delivery fees, sizes, returns and tracking a Maison Véra order.',
  path: '/faq',
});

export default async function FaqPage() {
  const { settings } = await getCatalog();
  const faqs = [
    ['How do I pay?', <>You pay by cash or card when your order arrives. We do not take card details on the website.</>],
    ['What does delivery cost?', <>{formatPrice(settings.standardShippingFee ?? 199)} for standard delivery, and free when you spend {formatPrice(settings.freeShippingThreshold ?? 2999)} or more. See <Link href="/shipping-policy">delivery</Link>.</>],
    ['Do I need an account to order?', <>No. An account lets you save addresses, see past orders and cancel before an order ships.</>],
    ['How do I choose a size?', <>Where the maker gives measurements, they are listed on the product page. Our <Link href="/journal/how-to-measure-for-a-kurti">measuring guide</Link> explains how to compare them with your own.</>],
    ['Does a saree come with a blouse piece?', <>It depends on the saree. Check the blouse details on the product page, or <Link href="/contact">ask us</Link> before you order.</>],
    ['Where is my order?', <>Enter your order number and email on the <Link href="/track-order">tracking page</Link>.</>],
    ['Can I return something?', <>Yes, within 30 days if it is unworn. See <Link href="/return-policy">returns and refunds</Link>.</>],
  ];
  return (
    <ContentPage title="Common questions" path="/faq">
      <div className="max-w-3xl border-t border-beige">
        {faqs.map(([question, answer]) => (
          <details key={question} className="group border-b border-beige">
            <summary className="py-5 cursor-pointer font-medium">{question}</summary>
            <div className="prose-page pb-3">
              <p>{answer}</p>
            </div>
          </details>
        ))}
      </div>
    </ContentPage>
  );
}
