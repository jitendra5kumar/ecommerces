'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { categoryPath } from '@/utils/formatters';

const HELP = [
  ['Track an order', '/track-order'],
  ['Delivery', '/shipping-policy'],
  ['Returns', '/return-policy'],
  ['Questions', '/faq'],
  ['Contact', '/contact'],
];
const HOUSE = [
  ['About', '/about'],
  ['Journal', '/journal'],
  ['Your account', '/account'],
  ['Wishlist', '/wishlist'],
  ['Privacy', '/privacy-policy'],
];

function Column({ title, links }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-medium text-ivory/60 mb-3">{title}</h2>
      <ul>
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="inline-block py-1.5 text-sm hover:text-gold transition-colors">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const { categories, settings } = useStore();
  return (
    <footer className="bg-charcoal text-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-2 lg:col-span-5">
            <Link href="/" className="font-editorial text-2xl font-semibold tracking-[0.14em]">
              {settings.storeName || 'MAISON VÉRA'}
            </Link>
            <p className="mt-4 text-sm text-ivory/70 max-w-xs leading-relaxed">
              Sarees, kurtis and menswear, delivered to your door.
            </p>
            <div className="mt-5 text-sm space-y-1.5">
              {settings.supportEmail && (
                <a href={`mailto:${settings.supportEmail}`} className="block hover:text-gold">
                  {settings.supportEmail}
                </a>
              )}
              {settings.supportPhone && (
                <a href={`tel:${settings.supportPhone.replace(/[^+\d]/g, '')}`} className="block hover:text-gold">
                  {settings.supportPhone}
                </a>
              )}
            </div>
          </div>
          <div className="lg:col-span-3">
            <Column
              title="Shop"
              links={[['Everything', '/shop'], ...categories.map((c) => [c.name, categoryPath(c)])]}
            />
          </div>
          <div className="lg:col-span-2">
            <Column title="Help" links={HELP} />
          </div>
          <div className="lg:col-span-2">
            <Column title="Maison Véra" links={HOUSE} />
          </div>
        </div>
        <div className="mt-14 pt-6 border-t border-ivory/15 flex flex-wrap justify-between gap-3 text-xs text-ivory/60">
          <p>© {new Date().getFullYear()} Maison Véra</p>
          <p>Cash or card on delivery. Prices in INR.</p>
        </div>
      </div>
    </footer>
  );
}
