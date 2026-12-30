import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Returns and refunds',
  description: 'Return unworn Maison Véra pieces within 30 days. How to start a return and how refunds work.',
  path: '/return-policy',
});

export default function ReturnPolicyPage() {
  return (
    <ContentPage title="Returns and refunds" path="/return-policy" intro="Unworn pieces can come back within 30 days of delivery.">
      <div className="prose-page">
        <h2>What you can return</h2>
        <p>Pieces should be unworn, unwashed and unaltered, with their tags and original packaging. If something arrived damaged or was not what you ordered, tell us as soon as you can and include a photo reference in your message.</p>
        <h2>How to start a return</h2>
        <ol>
          <li><Link href="/contact">Send us a message</Link> with your order number and the piece you want to return.</li>
          <li>We reply by email with the return instructions.</li>
          <li>Pack the piece securely and keep your proof of postage.</li>
        </ol>
        <h2>Refunds</h2>
        <p>Because orders are paid on delivery, we arrange the refund with you directly once the return has been received and checked. We will never ask for your card PIN, a one-time password or a UPI PIN.</p>
        <h2>Orders that have not shipped</h2>
        <p>You do not need a return. Cancel from <Link href="/account">your account</Link>, or <Link href="/contact">contact us</Link> if you ordered as a guest.</p>
      </div>
    </ContentPage>
  );
}
