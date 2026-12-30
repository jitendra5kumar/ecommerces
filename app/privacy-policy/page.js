import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Privacy policy',
  description: 'What information Maison Véra collects, why, and the choices you have.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <ContentPage title="Privacy policy" path="/privacy-policy" intro="What we collect, why we need it, and the choices you have.">
      <div className="prose-page">
        <h2>What we collect</h2>
        <ul>
          <li>Orders: your name, email, phone number, addresses and what you bought.</li>
          <li>Accounts: your name, email, saved addresses and wishlist. Passwords are stored only in scrambled form that we cannot read.</li>
          <li>Messages and newsletter: the email address and message you send us.</li>
        </ul>
        <p>We do not collect or store card details on this website.</p>
        <h2>How we use it</h2>
        <p>To deliver orders, answer you, prevent misuse of the site and, if you ask for it, send the newsletter. Your delivery details are shared with the courier who brings your parcel. We do not sell personal information.</p>
        <h2>Cookies and browser storage</h2>
        <p>One essential cookie keeps you signed in. Your bag, wishlist and recently viewed pieces are saved in your own browser. Analytics tools load only if you accept them.</p>
        <h2>Your choices</h2>
        <p>You can edit your details in <Link href="/account">your account</Link>. To see, correct or delete the information we hold, or to leave the newsletter, <Link href="/contact">contact us</Link>. We may need to keep some order records for tax purposes.</p>
      </div>
    </ContentPage>
  );
}
