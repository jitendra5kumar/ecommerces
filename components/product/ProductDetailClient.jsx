'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Heart, Minus, Plus, Share2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice, getDiscountPercentage, hasRating } from '@/utils/formatters';
import { trackEvent } from '@/lib/analytics';
import { Rating } from '@/components/ui/Rating';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductReviews } from '@/components/product/ProductReviews';

const RECENT_KEY = 'mv_recently_viewed';

export function ProductDetailClient({ product: initial, details, categoryHref }) {
  const router = useRouter();
  const { products, settings, addToCart, toggleWishlist, isInWishlist, showToast } = useStore();

  // Price and stock may have refreshed in the store since this page was rendered.
  const live = products.find((p) => p.id === initial.id);
  const product = { ...initial, ...live, reviews: initial.reviews };

  const [color, setColor] = useState(product.colors[0]?.name || 'Standard');
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '');
  const [sizeError, setSizeError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [recentIds, setRecentIds] = useState([]);

  useEffect(() => {
    trackEvent('view_item', { items: [initial] });
    let seen = [];
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_KEY));
      if (Array.isArray(saved)) seen = saved.filter((id) => id !== initial.id);
      localStorage.setItem(RECENT_KEY, JSON.stringify([initial.id, ...seen].slice(0, 12)));
    } catch {
      // Private browsing: simply no history
    }
    setRecentIds(seen.slice(0, 4));
  }, [initial]);

  const related = useMemo(
    () => products.filter((p) => p.category === initial.category && p.id !== initial.id).slice(0, 4),
    [products, initial]
  );
  const recent = recentIds.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  const soldOut = product.stock <= 0;
  const wishlisted = isInWishlist(product.id);
  const discount = getDiscountPercentage(product.price, product.originalPrice);
  const needsSize = product.sizes.length > 1;

  const add = (openDrawer) => {
    if (needsSize && !size) {
      setSizeError(true);
      document.getElementById('size-options')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return false;
    }
    addToCart(product, quantity, size || 'One Size', color, openDrawer);
    return true;
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast('Link copied.');
      }
    } catch (err) {
      if (err.name !== 'AbortError') showToast('The link could not be copied.', 'error');
    }
  };

  const extraSpecs = product.specifications.filter(
    (s) => !details.specs.some((d) => d.label.toLowerCase() === s.label.toLowerCase())
  );
  const specs = [...details.specs, ...extraSpecs];

  return (
    <>
      <div className="mt-6 grid lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <p className="text-sm text-muted">{product.brand}</p>
          <h1 className="mt-1.5 font-editorial text-3xl sm:text-[40px] leading-[1.1] font-semibold">
            {product.name}
          </h1>
          {hasRating(product) && (
            <a href="#reviews" className="mt-3 inline-block">
              <Rating value={product.rating} count={product.reviewsCount} showValue />
            </a>
          )}

          <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
            <span className="text-2xl font-semibold">{formatPrice(product.price)}</span>
            {discount > 0 && (
              <>
                <s className="text-muted">{formatPrice(product.originalPrice)}</s>
                <span className="text-sm text-gold-deep font-medium">{discount}% off</span>
              </>
            )}
          </p>
          <p className={`mt-2 text-sm ${soldOut ? 'text-red-700' : 'text-muted'}`}>
            {soldOut ? 'Sold out' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
          </p>

          {product.colors.length > 0 && (
            <fieldset className="mt-7">
              <legend className="text-sm mb-2.5">
                Colour: <span className="font-medium">{color}</span>
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={color === c.name}
                    onClick={() => setColor(c.name)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-11 h-11 rounded-full border border-charcoal/25 flex items-center justify-center cursor-pointer ${
                      color === c.name ? 'ring-1 ring-charcoal ring-offset-3 ring-offset-ivory' : ''
                    }`}
                  >
                    {color === c.name && <Check className="w-4 h-4 text-white mix-blend-difference" />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {product.sizes.length > 0 && (
            <fieldset id="size-options" className="mt-7">
              <legend className="text-sm mb-2.5">
                Size: <span className="font-medium">{size || 'choose one'}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    onClick={() => {
                      setSize(s);
                      setSizeError(false);
                    }}
                    className={`min-w-12 min-h-11 px-4 text-sm border cursor-pointer transition-colors ${
                      size === s ? 'bg-charcoal border-charcoal text-ivory' : 'bg-white border-beige hover:border-charcoal'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p role="alert" className="text-sm text-red-700 mt-2">
                {sizeError && 'Please choose a size.'}
              </p>
              {details.sizes.length > 0 && (
                <a href="#measurements" className="text-link">
                  See measurements
                </a>
              )}
            </fieldset>
          )}

          <div className="mt-7 flex gap-3">
            <div className="flex items-center border border-beige bg-white">
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="w-11 h-12 flex items-center justify-center disabled:opacity-35 cursor-pointer">
                <Minus className="w-4 h-4" />
              </button>
              <span aria-live="polite" className="w-7 text-center text-sm">
                {quantity}
              </span>
              <button type="button" aria-label="Increase quantity" disabled={quantity >= product.stock} onClick={() => setQuantity(quantity + 1)} className="w-11 h-12 flex items-center justify-center disabled:opacity-35 cursor-pointer">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button type="button" disabled={soldOut} onClick={() => add(true)} className="btn btn-primary flex-1 min-h-12">
              {soldOut ? 'Sold out' : 'Add to bag'}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-pressed={wishlisted}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className="w-12 h-12 shrink-0 border border-beige bg-white flex items-center justify-center hover:border-charcoal cursor-pointer"
            >
              <Heart className={`w-5 h-5 ${wishlisted ? 'fill-gold-deep text-gold-deep' : ''}`} />
            </button>
          </div>
          {!soldOut && (
            <button
              type="button"
              onClick={() => add(false) && router.push('/checkout')}
              className="btn btn-outline w-full min-h-12 mt-3"
            >
              Buy now
            </button>
          )}

          <dl className="mt-8 border-t border-beige divide-y divide-beige text-sm">
            <div className="py-3.5 grid grid-cols-[6rem_1fr] gap-3">
              <dt className="font-medium">Delivery</dt>
              <dd className="text-muted">
                {formatPrice(settings.standardShippingFee ?? 199)}, or free over{' '}
                {formatPrice(settings.freeShippingThreshold ?? 2999)}. Usually 3–5 days.{' '}
                <Link href="/shipping-policy" className="underline">
                  Details
                </Link>
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-[6rem_1fr] gap-3">
              <dt className="font-medium">Returns</dt>
              <dd className="text-muted">
                Within 30 days, unworn.{' '}
                <Link href="/return-policy" className="underline">
                  Details
                </Link>
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-[6rem_1fr] gap-3">
              <dt className="font-medium">Payment</dt>
              <dd className="text-muted">Cash or card on delivery.</dd>
            </div>
          </dl>
          <button type="button" onClick={share} className="mt-2 min-h-11 inline-flex items-center gap-2 text-sm cursor-pointer hover:text-gold-deep">
            <Share2 className="w-4 h-4" /> Share
          </button>
        </div>
      </div>

      <section className="mt-16 sm:mt-24 grid lg:grid-cols-12 gap-10 border-t border-beige pt-12">
        <div className="lg:col-span-5">
          <h2 className="font-editorial text-3xl font-semibold">About this piece</h2>
          {details.paragraphs.map((p) => (
            <p key={p} className="mt-4 text-[15px] leading-relaxed text-muted max-w-prose">
              {p}
            </p>
          ))}
          <p className="mt-4 text-sm text-muted">SKU {product.sku}</p>
        </div>
        <div className="lg:col-span-7 space-y-10">
          {specs.length > 0 && (
            <dl className="grid sm:grid-cols-2 gap-x-10">
              {specs.map((s) => (
                <div key={s.label} className="py-3 border-b border-beige flex justify-between gap-4 text-sm">
                  <dt className="text-muted">{s.label}</dt>
                  <dd className="text-right">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {details.sizes.length > 0 && (
            <div id="measurements" className="scroll-mt-28">
              <h3 className="font-editorial text-2xl font-semibold mb-3">Measurements</h3>
              <table className="w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Size</th>
                    <th>Measurements</th>
                  </tr>
                </thead>
                <tbody>
                  {details.sizes.map((s) => (
                    <tr key={s.size} className="border-b border-beige">
                      <th scope="row" className="py-3 pr-4 text-left font-medium whitespace-nowrap">
                        {s.size}
                      </th>
                      <td className="py-3 text-muted">{s.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-sm text-muted">
                Listed as given by the maker. Only the sizes shown above are in stock.
              </p>
            </div>
          )}
        </div>
      </section>

      <ProductReviews product={product} />

      {related.length > 0 && (
        <ProductRow title="More like this" products={related} href={categoryHref} />
      )}
      {recent.length > 0 && <ProductRow title="Recently viewed" products={recent} />}
    </>
  );
}

function ProductRow({ title, products, href }) {
  return (
    <section className="mt-16 sm:mt-24">
      <div className="flex items-end justify-between gap-4 mb-8">
        <h2 className="font-editorial text-3xl font-semibold">{title}</h2>
        {href && (
          <Link href={href} className="text-link">
            See all
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
