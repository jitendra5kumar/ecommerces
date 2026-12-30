import { ContentPage } from '@/components/content/ContentPage';
import { TrackOrder } from '@/components/content/TrackOrder';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Track an order',
  description: 'See where your Maison Véra order is with your order number and email. No account needed.',
  path: '/track-order',
});

export default function TrackOrderPage() {
  return (
    <ContentPage title="Track an order" path="/track-order" intro="Enter your order number and the email you used. No account needed.">
      <TrackOrder />
    </ContentPage>
  );
}
