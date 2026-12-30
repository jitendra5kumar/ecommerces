import React from 'react';
import Link from 'next/link';
import { StoreImage } from '@/components/ui/StoreImage';
import { categoryPath } from '@/utils/formatters';

export function CategoryCard({ category, productCount }) {
  return (
    <Link href={categoryPath(category)} className="group block">
      <div className="relative aspect-4/5 overflow-hidden bg-sand">
        <StoreImage
          src={category.image}
          alt=""
          sizes="(max-width: 640px) 100vw, 33vw"
          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-editorial text-2xl font-semibold group-hover:text-gold-deep transition-colors">
          {category.name}
        </h3>
        <span className="text-xs text-muted whitespace-nowrap">
          {productCount} {productCount === 1 ? 'piece' : 'pieces'}
        </span>
      </div>
      {category.tagline && <p className="mt-1 text-sm text-muted">{category.tagline}</p>}
    </Link>
  );
}
