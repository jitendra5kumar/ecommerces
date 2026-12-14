'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, X, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function AnnouncementBar() {
  const { settings, showToast } = useStore();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const handleCopyCode = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('VERA20');
    }
    showToast('Copied promo code VERA20 to clipboard!');
  };

  return (
    <div className="bg-[#121212] text-[#FAF8F5] text-xs border-b border-white/10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-8 sm:h-9 flex items-center justify-between gap-2 sm:gap-4">
        <div className="hidden lg:flex items-center gap-1.5 text-white/75 text-[11px] whitespace-nowrap shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27] shrink-0" />
          <span>Easy 30-Day Returns</span>
        </div>

        <div className="flex-1 min-w-0 flex items-center justify-center gap-2 text-center">
          <Sparkles className="w-3.5 h-3.5 text-[#C59B27] shrink-0 hidden sm:inline" />
          <p className="text-[11px] sm:text-xs tracking-wide font-medium truncate whitespace-nowrap">
            {settings?.announcementText ||
              'WINTER ATELIER SALE — Flat 20% Off Orders ₹4,999+ with Code VERA20 • Free Shipping Over ₹2,999'}
          </p>
          <button
            type="button"
            onClick={handleCopyCode}
            className="hidden md:inline-flex items-center px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[10px] font-semibold uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Copy VERA20
          </button>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/admin"
            className="hidden lg:inline-block text-[11px] text-white/75 hover:text-white underline underline-offset-4 whitespace-nowrap"
          >
            Admin Studio
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Close announcement"
            className="text-white/60 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
