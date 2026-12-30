import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { getCatalog } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
import { formatPrice } from '@/utils/formatters';

export const metadata = pageMetadata({
  title: 'Delivery',
  description: 'Delivery fees, delivery times and how to track a Maison Véra order.',
  path: '/shipping-policy',
});

export default async function ShippingPolicyPage() {
  const { settings } = await getCatalog();
  const free = formatPrice(settings.freeShippingThreshold ?? 2999);
  return (
    <ContentPage title="Delivery" path="/shipping-policy" intro="What delivery costs, how long it takes and how to follow your order.">
      <div className="prose-page">
        <h2>Fees and times</h2>
        <ul>
          <li>Standard courier: {formatPrice(settings.standardShippingFee ?? 199)}, or free when your order is {free} or more. Usually 3 to 5 business days.</li>
          <li>Express courier: {formatPrice(settings.expressShippingFee ?? 499)}. Usually 1 to 2 business days.</li>
        </ul>
        <p>The exact fee is shown in your bag and at checkout before you place the order. Delivery times are estimates and can be longer for remote areas, public holidays or severe weather.</p>
        <h2>Paying on delivery</h2>
        <p>You pay the courier by cash or card when the parcel arrives. Nothing is charged when you order.</p>
        <h2>Tracking</h2>
        <p>Use the <Link href="/track-order">order tracking page</Link> with your order number and email. You do not need an account.</p>
        <h2>Changing or cancelling</h2>
        <p>If you ordered while signed in, you can cancel from <Link href="/account">your account</Link> until the order ships. If you ordered as a guest, <Link href="/contact">contact us</Link> with your order number.</p>
        <h2>Orders outside India</h2>
        <p>International parcels may attract import duty or tax, charged by the destination country. Please <Link href="/contact">ask us</Link> before ordering if you are unsure.</p>
      </div>
    </ContentPage>
  );
}
