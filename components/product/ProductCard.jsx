'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag, Eye, ArrowUpRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice, getDiscountPercentage } from '@/utils/formatters';
import { Rating } from '@/components/ui/Rating';

export function ProductCard({ product, viewMode = 'grid' }) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const [hovered, setHovered] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const discountPct = getDiscountPercentage(product.price, product.originalPrice);
  const isOutOfStock = product.stock <= 0;
  const primaryImage = product.images?.[0];
  const secondaryImage = product.images?.[1] || primaryImage;

  if (viewMode === 'list') {
    return (
      <article className="group bg-white rounded-2xl border border-[#E6E1D9] hover:border-[#121212]/30 transition-all duration-300 overflow-hidden flex flex-col sm:flex-row">
        <div className="relative w-full sm:w-64 aspect-4/5 sm:aspect-square shrink-0 bg-[#F3EFEA] overflow-hidden">
          <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 260px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </Link>
          {isOutOfStock ? (
            <span className="absolute top-3 left-3 bg-[#121212] text-white text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full">
              Sold Out
            </span>
          ) : discountPct > 0 ? (
            <span className="absolute top-3 left-3 bg-[#B8502E] text-white text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full">
              -{discountPct}%
            </span>
          ) : product.badge ? (
            <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-[#121212] text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full">
              {product.badge}
            </span>
          ) : null}
        </div>

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#66625B] font-medium">
                {product.brand} • {product.categoryName}
              </span>
              <Rating value={product.rating} count={product.reviewsCount} size="xs" showValue />
            </div>

            <Link
              href={`/product/${product.slug}`}
              className="text-lg sm:text-xl font-editorial font-semibold text-[#121212] hover:text-[#B8502E] transition-colors line-clamp-1"
            >
              {product.name}
            </Link>

            <p className="text-sm text-[#66625B] mt-2 line-clamp-2 leading-relaxed">
              {product.shortDescription || product.description}
            </p>

            {product.colors?.length > 0 && (
              <div className="flex items-center gap-1.5 mt-3">
                {product.colors.map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="w-3.5 h-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <span className="text-xs text-[#66625B] ml-1">
                  {product.colors.length} {product.colors.length === 1 ? 'shade' : 'shades'}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#F3EFEA]">
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg font-semibold text-[#121212]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-[#8C867C] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span
                className={`text-xs font-medium ml-2 ${
                  isOutOfStock
                    ? 'text-red-600'
                    : product.stock <= 10
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {isOutOfStock
                  ? 'Out of stock'
                  : product.stock <= 10
                  ? `Only ${product.stock} left`
                  : 'In stock'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`p-2.5 rounded-full border transition-colors cursor-pointer ${
                  wishlisted
                    ? 'bg-[#B8502E]/10 border-[#B8502E] text-[#B8502E]'
                    : 'border-[#E6E1D9] text-[#121212] hover:bg-[#F3EFEA]'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#B8502E]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setQuickViewProduct(product)}
                aria-label="Quick view"
                className="p-2.5 rounded-full border border-[#E6E1D9] text-[#121212] hover:bg-[#F3EFEA] transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(product, 1)}
                className="inline-flex items-center gap-2 bg-[#121212] text-[#FAF8F5] hover:bg-[#2B2B2B] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium uppercase tracking-wider px-5 py-2.5 rounded-full transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                {isOutOfStock ? 'Sold Out' : 'Add to Bag'}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group bg-white rounded-2xl border border-[#E6E1D9]/90 hover:border-[#121212]/25 hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Image Container */}
      <div className="relative aspect-4/5 bg-[#F3EFEA] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          <Image
            src={hovered ? secondaryImage : primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {isOutOfStock ? (
            <span className="bg-[#121212] text-white text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full">
              Sold Out
            </span>
          ) : discountPct > 0 ? (
            <span className="bg-[#B8502E] text-white text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-xs">
              -{discountPct}%
            </span>
          ) : product.badge ? (
            <span className="bg-white/95 backdrop-blur-xs text-[#121212] text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-xs">
              {product.badge}
            </span>
          ) : null}
        </div>

        {/* Floating Action Icons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-xs ${
              wishlisted
                ? 'bg-[#B8502E] text-white'
                : 'bg-white/90 text-[#121212] hover:bg-[#121212] hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 rounded-full bg-white/90 text-[#121212] hover:bg-[#121212] hover:text-white flex items-center justify-center backdrop-blur-md transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer shadow-xs"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Add Bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-0 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, 1)}
            className="w-full py-2.5 px-4 rounded-full bg-[#121212]/95 hover:bg-[#121212] text-[#FAF8F5] disabled:bg-neutral-500/80 disabled:cursor-not-allowed text-xs font-medium uppercase tracking-widest flex items-center justify-center gap-2 backdrop-blur-md shadow-md cursor-pointer transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {isOutOfStock ? 'Out of Stock' : 'Quick Add'}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[11px] uppercase tracking-[0.15em] text-[#66625B] font-medium truncate">
              {product.brand}
            </p>
            <Rating value={product.rating} count={product.reviewsCount} size="xs" />
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="text-sm sm:text-[15px] font-medium text-[#121212] group-hover:text-[#B8502E] transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-semibold text-[#121212]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-[#8C867C] line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="flex items-center -space-x-1">
              {product.colors.slice(0, 3).map((color) => (
                <span
                  key={color.name}
                  title={color.name}
                  className="w-3.5 h-3.5 rounded-full border border-white ring-1 ring-black/15"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
