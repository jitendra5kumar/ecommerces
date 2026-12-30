'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';

export function AnnouncementBar() {
  const { settings } = useStore();
  const message =
    settings.announcementText ||
    `Free delivery over ${formatPrice(settings.freeShippingThreshold ?? 2999)}. Pay on delivery.`;
  return (
    <div className="bg-charcoal text-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-9 py-2 flex items-center justify-center lg:justify-between gap-6 text-xs">
        <p className="text-center">{message}</p>
        <nav aria-label="Help" className="hidden lg:flex gap-6 text-ivory/80">
          <Link href="/track-order" className="hover:text-white">
            Track order
          </Link>
          <Link href="/contact" className="hover:text-white">
            Contact
          </Link>
        </nav>
      </div>
    </div>
  );
}
