'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/product/ProductCard';

export default function WishlistPage() {
  const { products, wishlist, addToCart } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAddAllToBag = () => {
    savedProducts.forEach((p) => {
      if (p.stock > 0 && p.sizes.length < 2) addToCart(p, 1, null, null, false);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-beige">
        <div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-charcoal mt-1">
            Wishlist ({savedProducts.length})
          </h1>
        </div>
        {savedProducts.some((p) => p.stock > 0 && p.sizes.length < 2) && (
          <button
            type="button"
            onClick={handleAddAllToBag}
            className="inline-flex items-center gap-2 px-6 py-3 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest hover:bg-gold-deep transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ShoppingBag className="w-4 h-4" /> Add one-size pieces to bag
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white border border-beige p-14 text-center max-w-xl mx-auto my-12">
          <div className="w-14 h-14 rounded-full bg-sand flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6 text-gold-deep" />
          </div>
          <h2 className="font-editorial text-3xl font-semibold">Nothing saved yet</h2>
          <p className="text-sm text-muted mt-2">
            Tap the heart on any piece to keep it here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 px-7 py-3.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest"
          >
            Explore Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
