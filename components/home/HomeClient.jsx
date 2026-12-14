'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Headphones,
  Instagram,
  Heart,
  Sparkles,
  Clock,
  Quote,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { TESTIMONIALS, INSTAGRAM_GALLERY } from '@/constants/data';
import { ProductCard } from '@/components/product/ProductCard';
import { CategoryCard } from '@/components/product/CategoryCard';
import { Rating } from '@/components/ui/Rating';
import { Newsletter } from '@/components/home/Newsletter';
import { Button } from '@/components/ui/Buttons';
import { ProductGridSkeleton } from '@/components/ui/LoadingState';
import { formatPrice } from '@/utils/formatters';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    eyebrow: 'Winter Atelier Collection 2026 / 27',
    title: 'Architectural Tailoring & Pure Cashmere.',
    subtitle:
      'Unlined double-faced Italian wool, Tuscan vegetable-tanned leather, and timeless silhouettes crafted in small batches.',
    ctaPrimary: { label: 'Shop New Collection', href: '/shop' },
    ctaSecondary: { label: 'Explore Tailoring', href: '/shop?category=apparel' },
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85',
    spotlightSlug: 'structured-cashmere-overcoat',
    spotlightLabel: 'Double-Faced Cashmere Overcoat',
    spotlightPrice: 28999,
  },
  {
    id: 'slide-2',
    eyebrow: 'Kinetix Lab × Maison Véra',
    title: 'Engineered Pace Meets Minimal Form.',
    subtitle:
      'Nitrogen-infused cushioning paired with breathable 3D recycled knit and hand-lasted Italian Nappa court silhouettes.',
    ctaPrimary: { label: 'Shop Footwear', href: '/shop?category=footwear' },
    ctaSecondary: { label: 'View Best Sellers', href: '/shop?sort=popular' },
    image:
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1800&q=85',
    spotlightSlug: 'aero-knit-carbon-runner',
    spotlightLabel: 'AeroKnit Carbon Stride Runner',
    spotlightPrice: 12999,
  },
  {
    id: 'slide-3',
    eyebrow: 'Forma Studio Living & Horology',
    title: 'Tactile Stone, Warm Brass & Precision.',
    subtitle:
      'Roman travertine table lighting, Swiss automatic chronographs, and Grasse botanical extraits designed for calm spaces.',
    ctaPrimary: { label: 'Explore Living Objects', href: '/shop?category=home-objects' },
    ctaSecondary: { label: 'Discover Watches', href: '/shop?category=watches' },
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85',
    spotlightSlug: 'halo-travertine-table-lamp',
    spotlightLabel: 'Halo Honed Travertine Lamp',
    spotlightPrice: 15999,
  },
];

const FEATURE_PILLARS = [
  {
    icon: Truck,
    title: 'Complimentary Global Express',
    description:
      'Free climate-neutral Express shipping on orders above ₹2,999 with real-time concierge tracking.',
  },
  {
    icon: ShieldCheck,
    title: 'Encrypted & Verified Checkout',
    description:
      '256-bit TLS encryption supporting Visa, Mastercard, American Express, Apple Pay, and PayPal.',
  },
  {
    icon: RefreshCw,
    title: 'Effortless 30-Day Returns',
    description:
      'Prepaid courier pickup from your doorstep with instant exchange or full original-method refund.',
  },
  {
    icon: Headphones,
    title: '24/7 Private Styling Concierge',
    description:
      'Speak directly with our Paris and New York garment specialists for sizing, gifting, and care advice.',
  },
];

export function HomeClient() {
  const {
    products,
    categories,
    coupons,
    settings,
    dbSyncing,
    hydrated,
    showToast,
  } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);
  const [featuredTab, setFeaturedTab] = useState('all');
  const [countdown, setCountdown] = useState({ days: 4, hours: 14, mins: 38, secs: 45 });

  // Build dynamic Hero Slides driven by MongoDB Settings, Categories & Featured Products
  const dynamicSlides = useMemo(() => {
    const firstSlide = {
      id: 'slide-1',
      eyebrow: settings?.heroEyebrow || HERO_SLIDES[0].eyebrow,
      title: settings?.heroTitle || HERO_SLIDES[0].title,
      subtitle: settings?.heroSubtitle || HERO_SLIDES[0].subtitle,
      ctaPrimary: { label: 'Shop Collection', href: '/shop' },
      ctaSecondary: categories[0]
        ? { label: `Explore ${categories[0].name}`, href: `/shop?category=${categories[0].slug}` }
        : HERO_SLIDES[0].ctaSecondary,
      image: settings?.heroImage || HERO_SLIDES[0].image,
      spotlightProduct: products[0] || null,
    };

    const catSlides = categories.slice(0, 2).map((cat, idx) => {
      const catProduct = products.find((p) => p.category === cat.slug) || products[idx + 1] || null;
      return {
        id: `slide-cat-${cat.id}`,
        eyebrow: `${settings?.storeName || 'MAISON VÉRA'} • ${cat.name}`,
        title: cat.tagline || cat.name,
        subtitle:
          cat.description ||
          `Explore curated ${cat.name.toLowerCase()} pieces crafted for enduring everyday style.`,
        ctaPrimary: { label: `Shop ${cat.name}`, href: `/shop?category=${cat.slug}` },
        ctaSecondary: { label: 'View Best Sellers', href: '/shop?sort=popular' },
        image: cat.image || HERO_SLIDES[(idx + 1) % HERO_SLIDES.length].image,
        spotlightProduct: catProduct,
      };
    });

    return catSlides.length > 0 ? [firstSlide, ...catSlides] : [firstSlide];
  }, [settings, categories, products]);

  // Auto-advance hero banner
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % dynamicSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [dynamicSlides.length]);

  // Live seasonal countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentSlide = dynamicSlides[activeSlide % dynamicSlides.length] || dynamicSlides[0];
  const activeCoupon = coupons.find((c) => c.active) || null;
  const promoCodeLabel = activeCoupon?.code || settings?.promoCode || 'VERA20';

  const categoryCounts = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  const featuredProducts = useMemo(() => {
    if (featuredTab !== 'all') {
      return products.filter((p) => p.category === featuredTab).slice(0, 8);
    }
    const flagged = products.filter((p) => p.isFeatured);
    return (flagged.length > 0 ? flagged : products).slice(0, 8);
  }, [products, featuredTab]);

  const bestSellers = useMemo(() => {
    const flagged = products.filter((p) => p.isBestSeller);
    return (flagged.length > 0 ? flagged : products).slice(0, 4);
  }, [products]);

  const newArrivals = useMemo(() => {
    const flagged = products.filter((p) => p.isNewArrival);
    return (flagged.length > 0 ? flagged : products).slice(0, 4);
  }, [products]);

  const isInitialLoading = !hydrated || (dbSyncing && products.length === 0 && categories.length === 0);

  return (
    <div className="overflow-hidden">
      {/* =====================================================================
          3. HERO SECTION — Editorial Full-Bleed Campaign Carousel
      ===================================================================== */}
      <section className="relative min-h-[82vh] sm:min-h-[86vh] bg-[#121212] text-[#FAF8F5] flex items-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <Image
              src={currentSlide.image}
              alt={currentSlide.title}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-linear-to-r from-[#121212]/90 via-[#121212]/55 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-t from-[#121212]/70 via-transparent to-black/20" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-6">
              <motion.span
                key={`eyebrow-${currentSlide.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#FAF8F5]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E69A7E]" />
                {currentSlide.eyebrow}
              </motion.span>

              <motion.h1
                key={`title-${currentSlide.id}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06 }}
                className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.06] tracking-tight max-w-3xl"
              >
                {currentSlide.title}
              </motion.h1>

              <motion.p
                key={`sub-${currentSlide.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="text-sm sm:text-lg text-white/80 max-w-xl leading-relaxed"
              >
                {currentSlide.subtitle}
              </motion.p>

              <motion.div
                key={`ctas-${currentSlide.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <Button href={currentSlide.ctaPrimary.href} variant="white" size="lg">
                  {currentSlide.ctaPrimary.label}
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  href={currentSlide.ctaSecondary.href}
                  size="lg"
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-md"
                >
                  {currentSlide.ctaSecondary.label}
                </Button>
              </motion.div>

              {/* Editorial Stats Strip */}
              <div className="pt-8 grid grid-cols-3 max-w-md gap-6 border-t border-white/15">
                <div>
                  <p className="font-editorial text-2xl sm:text-3xl font-semibold">4.9 ★</p>
                  <p className="text-[11px] uppercase tracking-wider text-white/65">
                    18k+ Verified Reviews
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-2xl sm:text-3xl font-semibold">48 hrs</p>
                  <p className="text-[11px] uppercase tracking-wider text-white/65">
                    Global Express Dispatch
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-2xl sm:text-3xl font-semibold">100%</p>
                  <p className="text-[11px] uppercase tracking-wider text-white/65">
                    Traceable Materials
                  </p>
                </div>
              </div>
            </div>

            {/* Spotlight Card + Carousel Controls */}
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-5">
              {currentSlide.spotlightProduct && (
                <Link
                  href={`/product/${currentSlide.spotlightProduct.slug}`}
                  className="group w-full sm:w-80 bg-white/12 hover:bg-white/18 backdrop-blur-xl border border-white/20 rounded-2xl p-4 transition-all flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#E69A7E] font-semibold">
                      Featured Piece
                    </span>
                    <p className="text-sm font-semibold text-white mt-0.5 group-hover:underline truncate">
                      {currentSlide.spotlightProduct.name}
                    </p>
                    <p className="text-xs text-white/75 mt-0.5">
                      {formatPrice(currentSlide.spotlightProduct.price)} — Explore Piece
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-white text-[#121212] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
              )}

              {dynamicSlides.length > 1 && (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev - 1 + dynamicSlides.length) % dynamicSlides.length
                      )
                    }
                    aria-label="Previous campaign slide"
                    className="w-10 h-10 rounded-full border border-white/25 bg-white/10 hover:bg-white hover:text-[#121212] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5 px-2">
                    {dynamicSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === activeSlide % dynamicSlides.length
                            ? 'w-8 bg-white'
                            : 'w-2 bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSlide((prev) => (prev + 1) % dynamicSlides.length)}
                    aria-label="Next campaign slide"
                    className="w-10 h-10 rounded-full border border-white/25 bg-white/10 hover:bg-white hover:text-[#121212] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. SHOP BY CATEGORIES — Architectural Department Cards
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
              Curated Departments
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#121212] hover:text-[#B8502E] transition-colors"
          >
            Browse Complete Archive <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E6E1D9] p-10 text-center">
            <p className="text-sm text-[#66625B]">
              No categories in MongoDB yet. Create categories or seed starter data in the{' '}
              <Link href="/admin?tab=categories" className="text-[#B8502E] font-semibold underline">
                Admin Dashboard
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                productCount={categoryCounts[cat.slug] || 0}
              />
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          5. FEATURED PRODUCTS — Filterable Signature Selection
      ===================================================================== */}
      <section className="bg-[#F3EFEA]/70 border-y border-[#E6E1D9] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
                Editor’s Selection
              </span>
              <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
                Featured Pieces
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: 'All Highlights' },
                ...categories.slice(0, 5).map((c) => ({ key: c.slug, label: c.name })),
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFeaturedTab(tab.key)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    featuredTab === tab.key
                      ? 'bg-[#121212] text-white shadow-xs'
                      : 'bg-white text-[#121212] border border-[#E6E1D9] hover:border-[#121212]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isInitialLoading ? (
            <ProductGridSkeleton count={4} />
          ) : featuredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-12 text-center">
              <p className="text-sm text-[#66625B]">
                No products found in MongoDB yet. Add products from{' '}
                <Link href="/admin?tab=products" className="text-[#B8502E] font-semibold underline">
                  Admin Studio
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          6. BEST SELLERS — Most Coveted Icons
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
              Most Coveted Worldwide
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
              Signature Best Sellers
            </h2>
          </div>
          <Link
            href="/shop?sort=popular"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#121212] hover:text-[#B8502E] transition-colors"
          >
            Shop All Best Sellers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* =====================================================================
          7. PROMOTIONAL BANNER — Seasonal Offer with Live Countdown
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded-3xl overflow-hidden bg-[#1D1A18] text-[#FAF8F5] grid grid-cols-1 lg:grid-cols-12 border border-[#E6E1D9]">
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B8502E] text-white text-[11px] uppercase tracking-[0.2em] font-semibold">
                <Clock className="w-3.5 h-3.5" /> Limited Seasonal Event
              </span>
              <h2 className="font-editorial text-3xl sm:text-5xl font-semibold leading-tight">
                {settings?.promoTitle ||
                  'The Winter Atelier Sale — Enjoy 20% Off Orders Over ₹4,999.'}
              </h2>
              <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
                {activeCoupon?.description
                  ? `${activeCoupon.description}. Apply code `
                  : 'Apply promotional code '}
                <strong className="text-white underline decoration-[#B8502E] underline-offset-4">
                  {promoCodeLabel}
                </strong>{' '}
                at bag or checkout.
              </p>
            </div>

            {/* Live Countdown Boxes */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hours', val: countdown.hours },
                { label: 'Mins', val: countdown.mins },
                { label: 'Secs', val: countdown.secs },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="w-16 sm:w-20 py-3 rounded-2xl bg-white/8 border border-white/15 text-center"
                >
                  <p className="font-editorial text-2xl sm:text-3xl font-bold text-white">
                    {String(unit.val).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] uppercase tracking-widest text-white/60">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button href="/shop" variant="accent" size="lg">
                Shop Seasonal Sale <ArrowRight className="w-4 h-4" />
              </Button>
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    navigator.clipboard.writeText(promoCodeLabel);
                  }
                  showToast(`Promo code ${promoCodeLabel} copied!`);
                }}
                className="px-6 py-4 rounded-full border border-white/25 hover:bg-white/10 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer"
              >
                Copy Code: {promoCodeLabel}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[320px] lg:min-h-full">
            <Image
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85"
              alt="Maison Véra Winter Atelier Sale"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. NEW ARRIVALS — Just Landed from the Studio
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
              Fresh From The Studio
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#121212] hover:text-[#B8502E] transition-colors"
          >
            Explore All New Releases <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* =====================================================================
          9. WHY CHOOSE US — House Standards & Service Pillars
      ===================================================================== */}
      <section className="bg-white border-y border-[#E6E1D9] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
              The Maison Véra Standard
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
              Crafted for Permanence, Delivered with Care
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-7 rounded-2xl bg-[#FAF8F5] border border-[#E6E1D9] hover:border-[#121212]/30 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#121212] text-[#FAF8F5] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#121212]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#66625B] mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. CUSTOMER TESTIMONIALS — Verified Collector Reviews
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
              Client Voices
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
              Trusted by Discerning Collectors
            </h2>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-[#E6E1D9]">
            <Rating value={5} size="sm" />
            <span className="text-xs font-semibold text-[#121212]">
              4.9 / 5 Average Satisfaction
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((review) => (
            <article
              key={review.id}
              className="bg-white rounded-3xl p-7 sm:p-8 border border-[#E6E1D9] flex flex-col justify-between gap-6 shadow-2xs"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Rating value={review.rating} size="sm" />
                  <Quote className="w-6 h-6 text-[#E6E1D9]" />
                </div>
                <p className="text-sm sm:text-[15px] text-[#121212] leading-relaxed">
                  “{review.quote}”
                </p>
              </div>

              <div className="pt-5 border-t border-[#F3EFEA] flex items-center gap-3.5">
                <div className="relative w-11 h-11 rounded-full overflow-hidden bg-[#F3EFEA] shrink-0">
                  <Image
                    src={review.avatar}
                    alt={review.name}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#121212] truncate">
                    {review.name}
                  </p>
                  <p className="text-xs text-[#66625B] truncate">{review.role}</p>
                  <p className="text-[11px] text-[#B8502E] font-medium truncate mt-0.5">
                    Purchased: {review.product}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =====================================================================
          11. NEWSLETTER SUBSCRIPTION — React Hook Form + Axios API
      ===================================================================== */}
      <Newsletter />

      {/* =====================================================================
          12. INSTAGRAM GALLERY — Lifestyle Visual Feed
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
              Visual Journal
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212] mt-1">
              #MaisonVera in the Wild
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#66625B]">
            <Instagram className="w-4 h-4 text-[#121212]" /> @maisonvera.official
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {INSTAGRAM_GALLERY.map((post) => (
            <Link
              key={post.id}
              href={`/shop?category=${post.category}`}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#121212]"
            >
              <Image
                src={post.image}
                alt={post.caption}
                fill
                sizes="(max-width: 768px) 50vw, 18vw"
                className="object-cover transition-transform duration-500 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between text-xs">
                  <Instagram className="w-4 h-4" />
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Heart className="w-3.5 h-3.5 fill-white" /> {post.likes}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] leading-snug line-clamp-2 text-white/90">
                    {post.caption}
                  </p>
                  <span className="inline-block text-[10px] uppercase tracking-widest font-semibold text-[#E69A7E] mt-1.5">
                    Shop Look →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
