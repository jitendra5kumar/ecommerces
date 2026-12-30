'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/product/ProductCard';
import { CategoryCard } from '@/components/product/CategoryCard';
import { Newsletter } from '@/components/home/Newsletter';
import { StoreImage } from '@/components/ui/StoreImage';
import { ProductGridSkeleton } from '@/components/ui/LoadingState';
import { Rating } from '@/components/ui/Rating';
import { categoryPath, formatPrice } from '@/utils/formatters';

const GRID = 'grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6';
const WRAP = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';

function SectionHead({ title, href, linkLabel }) {
  return (
    <div className="flex items-end justify-between gap-6 mb-8 sm:mb-10">
      <h2 className="font-editorial text-3xl sm:text-[42px] leading-tight font-semibold">{title}</h2>
      {href && (
        <Link href={href} className="text-link shrink-0 pb-1.5">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function HomeClient({ reviews = [], guides = [] }) {
  const { products, categories, coupons, settings, dbSyncing, showToast } = useStore();
  const [tab, setTab] = useState('all');

  const counts = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  const loading = dbSyncing && products.length === 0;
  const featured = products
    .filter((p) => (tab === 'all' ? p.isFeatured : p.category === tab))
    .slice(0, 8);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newest = products.slice(0, 4);

  // The hero shows pieces that are actually on sale here, unless the admin sets an image.
  const heroPieces = categories
    .map((c) => {
      const own = products.filter((p) => p.category === c.slug && p.stock > 0 && p.images?.[0]);
      return own.find((p) => p.isBestSeller) || own[0];
    })
    .filter(Boolean)
    .slice(0, 2);
  const [leadPiece, secondPiece] = heroPieces;
  const offer = coupons.find((c) => c.code === settings.promoCode) || coupons[0];

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(offer.code);
      showToast(`Code ${offer.code} copied.`);
    } catch {
      showToast(`Your code is ${offer.code}.`, 'info');
    }
  };

  return (
    <>
      <section className={`${WRAP} pt-8 sm:pt-12 pb-16 sm:pb-24`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-5 lg:pb-14 order-2 lg:order-1">
            {settings.heroEyebrow && <p className="text-sm text-gold-deep mb-4">{settings.heroEyebrow}</p>}
            <h1 className="font-editorial text-[44px] sm:text-6xl xl:text-7xl leading-[1.02] font-semibold tracking-[-0.01em]">
              {settings.heroTitle || 'Sarees, kurtis and easy layers'}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-md">
              {settings.heroSubtitle ||
                'Printed cottons, embellished georgettes and everyday menswear. Pay when it reaches your door.'}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href="/shop" className="btn btn-primary min-h-12 px-8">
                Shop the collection
              </Link>
              {categories[0] && (
                <Link href={categoryPath(categories[0])} className="text-link">
                  See {categories[0].name.toLowerCase()}
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2 grid grid-cols-5 gap-3 sm:gap-5 items-end">
            <div
              className={`relative overflow-hidden bg-sand aspect-4/5 ${
                secondPiece && !settings.heroImage ? 'col-span-3' : 'col-span-5 lg:aspect-square'
              }`}
            >
              <StoreImage
                src={settings.heroImage || categories[0]?.image || leadPiece?.images[0]}
                alt={settings.heroImage ? '' : leadPiece?.categoryName || 'The collection'}
                priority
                sizes="(max-width: 1024px) 60vw, 440px"
                className="object-cover object-top"
              />
            </div>
            {secondPiece && !settings.heroImage && (
              <Link href={`/product/${secondPiece.slug}`} className="col-span-2 group">
                <span className="relative block overflow-hidden bg-sand aspect-3/4">
                  <StoreImage
                    src={secondPiece.images[0]}
                    alt={secondPiece.name}
                    priority
                    sizes="(max-width: 1024px) 40vw, 290px"
                    className="object-cover object-top"
                  />
                </span>
                <span className="mt-3 block text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-gold-deep">
                  {secondPiece.name}
                </span>
                <span className="block text-xs sm:text-sm font-semibold mt-1">
                  {formatPrice(secondPiece.price)}
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className={`${WRAP} pb-20 sm:pb-28`}>
          <SectionHead title="Shop by category" href="/shop" linkLabel="View everything" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-10">
            {categories
              .filter((c) => c.featured !== false)
              .map((cat) => (
                <CategoryCard key={cat.id} category={cat} productCount={counts[cat.slug] || 0} />
              ))}
          </div>
        </section>
      )}

      <section className="bg-white py-20 sm:py-28">
        <div className={WRAP}>
          <SectionHead title="Featured pieces" />
          {categories.length > 1 && (
            <div role="group" aria-label="Filter featured pieces" className="flex gap-6 overflow-x-auto no-scrollbar mb-8 border-b border-beige">
              {[{ slug: 'all', name: 'All' }, ...categories].map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={tab === c.slug}
                  onClick={() => setTab(c.slug)}
                  className={`min-h-11 text-sm whitespace-nowrap border-b-2 -mb-px cursor-pointer ${
                    tab === c.slug ? 'border-charcoal font-medium' : 'border-transparent text-muted hover:text-charcoal'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : featured.length ? (
            <div className={GRID}>
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted py-10">
              Nothing to show here yet. <Link href="/shop" className="text-link">Browse the shop</Link>
            </p>
          )}
        </div>
      </section>

      {offer && (
        <section className="bg-charcoal text-ivory">
          <div className={`${WRAP} py-14 sm:py-20 grid lg:grid-cols-2 gap-8 items-center`}>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold leading-tight">
              {(offer.code === settings.promoCode && settings.promoTitle) || offer.description}
            </h2>
            <div className="lg:justify-self-end">
              <p className="text-sm text-ivory/75">
                Enter the code in your bag or at checkout.
                {offer.expiresAt &&
                  ` Valid until ${new Date(`${offer.expiresAt.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" onClick={copyCode} className="btn border border-ivory/40 hover:bg-ivory hover:text-charcoal">
                  Copy {offer.code}
                </button>
                <Link href="/shop" className="btn btn-light">
                  Start shopping
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {newest.length > 0 && (
        <section className={`${WRAP} py-20 sm:py-28`}>
          <SectionHead title="New arrivals" href="/shop?sort=newest" linkLabel="See all new pieces" />
          <div className={GRID}>
            {newest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className={`${WRAP} pb-20 sm:pb-28`}>
          <SectionHead title="Best sellers" href="/shop?sort=popular" linkLabel="See best sellers" />
          <div className={GRID}>
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="bg-sand">
        <div className={`${WRAP} py-20 sm:py-24 grid lg:grid-cols-12 gap-10`}>
          <div className="lg:col-span-6">
            <h2 className="font-editorial text-3xl sm:text-[42px] leading-tight font-semibold">
              Clothes you will reach for again
            </h2>
            <p className="mt-5 text-muted leading-relaxed max-w-lg">
              Maison Véra brings together sarees, kurtis and menswear for weddings, workdays and
              everything between. We list the fabric, the measurements and the full price, so you know
              what is coming before it arrives.
            </p>
            <Link href="/about" className="text-link inline-block mt-6">
              About Maison Véra
            </Link>
          </div>
          <dl className="lg:col-span-5 lg:col-start-8 divide-y divide-charcoal/15 border-y border-charcoal/15">
            {[
              [
                'Delivery',
                `Free over ${formatPrice(settings.freeShippingThreshold ?? 2999)}, otherwise ${formatPrice(settings.standardShippingFee ?? 199)}.`,
                '/shipping-policy',
              ],
              ['Payment', 'Pay by cash or card when your order arrives.', '/faq'],
              ['Returns', 'Send unworn pieces back within 30 days.', '/return-policy'],
              ['Tracking', 'Check your order any time, no account needed.', '/track-order'],
            ].map(([term, detail, href]) => (
              <div key={term} className="py-4 grid grid-cols-[6.5rem_1fr] gap-4 text-sm">
                <dt className="font-medium">
                  <Link href={href} className="underline underline-offset-4 decoration-gold">
                    {term}
                  </Link>
                </dt>
                <dd className="text-muted">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className={`${WRAP} pt-20 sm:pt-28`}>
          <SectionHead title="From verified buyers" />
          <div className="grid md:grid-cols-3 gap-10">
            {reviews.map((r) => (
              <figure key={r.id}>
                <Rating value={r.rating} size="xs" />
                <blockquote className="mt-3 font-editorial text-xl leading-snug">“{r.comment}”</blockquote>
                <figcaption className="mt-4 text-sm text-muted">
                  {r.author}, on{' '}
                  <Link href={`/product/${r.productSlug}`} className="underline">
                    {r.productName}
                  </Link>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {guides.length > 0 && (
        <section className={`${WRAP} py-20 sm:py-28`}>
          <SectionHead title="The journal" href="/journal" linkLabel="Read all guides" />
          <ul className="grid md:grid-cols-3 gap-x-10 gap-y-8">
            {guides.map((g) => (
              <li key={g.slug} className="border-t border-charcoal pt-5">
                <h3 className="font-editorial text-2xl leading-snug font-semibold">
                  <Link href={`/journal/${g.slug}`} className="hover:text-gold-deep">
                    {g.title}
                  </Link>
                </h3>
                <p className="mt-3 text-sm text-muted leading-relaxed">{g.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Newsletter />
    </>
  );
}
