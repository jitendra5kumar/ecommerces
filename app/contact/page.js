import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { ContactForm } from '@/components/content/ContactForm';
import { getCatalog } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Contact us',
  description: 'Ask about an order, a size or a return. Send Maison Véra a message and we will reply by email.',
  path: '/contact',
});

export default async function ContactPage() {
  const { settings } = await getCatalog();
  return (
    <ContentPage title="Contact us" path="/contact" intro="Ask about an order, a size or a return. We reply by email.">
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <div className="lg:col-span-4 lg:col-start-9 text-sm space-y-3">
          {settings.supportEmail && <p><a className="text-link" href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a></p>}
          {settings.supportPhone && <p><a className="text-link" href={`tel:${settings.supportPhone.replace(/[^+\d]/g, '')}`}>{settings.supportPhone}</a></p>}
          <p className="text-muted">You may find the answer sooner here:</p>
          <p><Link className="text-link" href="/track-order">Track an order</Link></p>
          <p><Link className="text-link" href="/return-policy">Return something</Link></p>
          <p><Link className="text-link" href="/faq">Common questions</Link></p>
        </div>
      </div>
    </ContentPage>
  );
}
