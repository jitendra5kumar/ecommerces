'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { StoreImage } from '@/components/ui/StoreImage';
import { Rating } from '@/components/ui/Rating';
import { useStore } from '@/context/StoreContext';
import { formatPrice, getDiscountPercentage, hasRating } from '@/utils/formatters';

function badgeFor(product) {
  if (product.stock <= 0) return 'Sold out';
  const discount = getDiscountPercentage(product.price, product.originalPrice);
  if (discount > 0) return `${discount}% off`;
  if (product.isBestSeller) return 'Best seller';
  if (product.isRecent) return 'New';
  return null;
}

export function ProductCard({ product, viewMode = 'grid', priority = false }) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const wishlisted = isInWishlist(product.id);
  const soldOut = product.stock <= 0;
  const badge = badgeFor(product);
  const href = `/product/${product.slug}`;
  const isList = viewMode === 'list';
  const needsChoice = product.sizes?.length > 1 || product.colors?.length > 1;

  const handleAdd = () => {
    if (needsChoice) setQuickViewProduct(product);
    else addToCart(product, 1);
  };

  return (
    <article className={`group relative ${isList ? 'flex gap-5 sm:gap-8 border-b border-beige pb-5' : ''}`}>
      <div
        className={`relative aspect-3/4 overflow-hidden bg-sand ${isList ? 'w-32 sm:w-52 shrink-0' : ''}`}
      >
        <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <StoreImage
            src={product.images?.[0]}
            alt=""
            priority={priority}
            sizes={isList ? '210px' : '(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 300px'}
            className="object-cover object-top"
          />
          {product.images?.[1] && !isList && (
            <span className="absolute inset-0 hidden pointer-fine:block opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <StoreImage
                src={product.images[1]}
                alt=""
                sizes="(max-width: 768px) 50vw, 300px"
                className="object-cover object-top"
              />
            </span>
          )}
        </Link>
        {badge && (
          <span className="absolute top-0 left-0 bg-ivory px-2.5 py-1.5 text-[11px] font-medium text-charcoal">
            {badge}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wishlisted}
          aria-label={`${wishlisted ? 'Remove' : 'Save'} ${product.name} ${wishlisted ? 'from' : 'to'} wishlist`}
          className="absolute top-1 right-1 w-11 h-11 flex items-center justify-center text-charcoal cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-ivory/90 flex items-center justify-center">
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-gold-deep text-gold-deep' : ''}`} />
          </span>
        </button>
        {!isList && (
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="absolute inset-x-0 bottom-0 h-11 bg-ivory/95 text-xs font-medium hidden pointer-fine:flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
          >
            <Eye className="w-4 h-4" /> Quick view
          </button>
        )}
      </div>

      <div className={isList ? 'flex-1 min-w-0 py-2' : 'pt-3.5'}>
        <p className="text-xs text-muted truncate">{product.categoryName}</p>
        <h3 className="mt-1 text-sm sm:text-[15px] leading-snug font-medium">
          <Link href={href} className="line-clamp-2 hover:text-gold-deep transition-colors">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold">{formatPrice(product.price)}</span>
          {product.originalPrice > product.price && (
            <s className="text-xs text-muted">{formatPrice(product.originalPrice)}</s>
          )}
        </p>
        {hasRating(product) && (
          <div className="mt-1.5">
            <Rating value={product.rating} count={product.reviewsCount} size="xs" />
          </div>
        )}
        <button
          type="button"
          disabled={soldOut}
          onClick={handleAdd}
          aria-label={`${soldOut ? 'Sold out' : needsChoice ? 'Choose options for' : 'Add to bag'}: ${product.name}`}
          className="mt-2 min-h-11 inline-flex items-center gap-2 text-xs font-medium underline underline-offset-4 decoration-gold hover:text-gold-deep disabled:no-underline disabled:text-muted disabled:cursor-not-allowed cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          {soldOut ? 'Sold out' : needsChoice ? 'Choose options' : 'Add to bag'}
        </button>
      </div>
    </article>
  );
}
