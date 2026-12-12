'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Mail,
  Phone,
  Instagram,
  Globe,
  ShieldCheck,
  CreditCard,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function Footer() {
  const { categories, settings, showToast } = useStore();

  return (
    <footer className="bg-[#121212] text-[#FAF8F5] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          {/* Column 1: Brand About */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#FAF8F5] text-[#121212] flex items-center justify-center font-editorial font-bold text-lg">
                V
              </span>
              <span className="font-editorial text-2xl font-bold tracking-[0.16em]">
                {settings?.storeName || 'MAISON VÉRA'}
              </span>
            </Link>
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Architectural silhouettes, Italian leathercraft, precision horology, and tactile
              home objects designed for permanence and understated luxury.
            </p>

            <div className="space-y-2 pt-2 text-xs text-white/75">
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#B8502E] shrink-0" />
                <span>Mumbai • New Delhi • Bengaluru • Paris</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B8502E] shrink-0" />
                <span>{settings?.supportEmail || 'concierge@maisonvera.com'}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B8502E] shrink-0" />
                <span>{settings?.supportPhone || '+91 1800-555-VERA'} (Mon–Sat, 10am–8pm IST)</span>
              </p>
            </div>
          </div>

          {/* Column 2: Collections */}
          <div className="lg:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/50 font-semibold mb-4">
              Departments
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  Shop Entire Catalog
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Links & Account */}
          <div className="lg:col-span-2">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/50 font-semibold mb-4">
              Client Account
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  My Profile & Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white transition-colors">
                  Express Checkout
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Member Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-[#E69A7E] hover:text-white inline-flex items-center gap-1 font-medium transition-colors"
                >
                  Admin Studio <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Policies & Concierge */}
          <div className="lg:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/50 font-semibold mb-4">
              House Policies & Care
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Our Heritage & Sustainability
                </Link>
              </li>
              <li>
                <Link href="/about#shipping" className="hover:text-white transition-colors">
                  Global Shipping & Duties
                </Link>
              </li>
              <li>
                <Link href="/about#returns" className="hover:text-white transition-colors">
                  30-Day Complimentary Returns
                </Link>
              </li>
              <li>
                <Link href="/about#privacy" className="hover:text-white transition-colors">
                  Privacy Policy & Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/about#contact" className="hover:text-white transition-colors">
                  Private Styling & Contact
                </Link>
              </li>
            </ul>

            <div className="flex items-center gap-2.5 mt-6">
              {[
                { label: 'Instagram', handle: '@maisonvera.official' },
                { label: 'Pinterest', handle: 'Maison Véra Atelier' },
                { label: 'Editorial', handle: 'Maison Véra Journal' },
              ].map((social) => (
                <button
                  key={social.label}
                  type="button"
                  onClick={() =>
                    showToast(`Opening ${social.label} (${social.handle})`, 'info')
                  }
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white/85 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  {social.label === 'Instagram' ? (
                    <Instagram className="w-3.5 h-3.5" />
                  ) : (
                    <Globe className="w-3.5 h-3.5" />
                  )}
                  <span>{social.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal & Payment Badges */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>© {new Date().getFullYear()} Maison Véra International. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 256-Bit SSL Encrypted
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10">
              <CreditCard className="w-3.5 h-3.5 text-white/80" /> UPI • Visa • Mastercard • RuPay • Amex
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
