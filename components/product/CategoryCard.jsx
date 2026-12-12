'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

export function CategoryCard({ category, productCount }) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="group relative block rounded-2xl overflow-hidden aspect-4/5 bg-[#121212]"
    >
      <Image
        src={category.image}
        alt={category.name}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-108"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4 text-white">
        <div>
          {typeof productCount === 'number' && (
            <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-white/75 mb-1.5">
              {productCount} {productCount === 1 ? 'Piece' : 'Pieces'}
            </span>
          )}
          <h3 className="text-xl sm:text-2xl font-editorial font-semibold leading-tight">
            {category.name}
          </h3>
          <p className="text-xs text-white/80 mt-1 line-clamp-1">{category.tagline}</p>
        </div>

        <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-[#121212] transition-all duration-300">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
