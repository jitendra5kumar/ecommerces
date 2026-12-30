'use client';

import React from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { categoryPath, formatPrice } from '@/utils/formatters';

export function FilterSidebar({
  categories = [],
  activeSlug = 'all',
  brands = [],
  priceCeiling = 50000,
  filters,
  setFilters,
  onReset,
  totalMatches,
}) {
  const toggleBrand = (brand) => {
    setFilters((prev) => {
      const exists = prev.brands.includes(brand);
      return {
        ...prev,
        brands: exists
          ? prev.brands.filter((b) => b !== brand)
          : [...prev.brands, brand],
      };
    });
  };

  return (
    <aside className="space-y-7">
      <div className="flex items-center justify-between pb-4 border-b border-beige">
        <div>
          <h2 className="text-sm font-semibold text-charcoal">
            Filter
          </h2>
          <p className="text-xs text-muted mt-0.5">{totalMatches} pieces</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-gold-deep hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Dynamic Category Filter from MongoDB */}
      <div>
        <h3 className="text-xs font-semibold text-charcoal mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          {[{ slug: 'all', name: 'Everything' }, ...categories].map((cat) => (
            <Link
              key={cat.slug}
              href={cat.slug === 'all' ? '/shop' : categoryPath(cat)}
              aria-current={activeSlug === cat.slug ? 'page' : undefined}
              className={`block py-2 text-sm ${
                activeSlug === cat.slug ? 'font-semibold' : 'text-muted hover:text-charcoal'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Dynamic Price Range Filter */}
      <div className="pt-5 border-t border-beige">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-charcoal">
            Price
          </h3>
          <span className="text-xs font-semibold text-charcoal">
            Up to {formatPrice(Math.min(filters.maxPrice, priceCeiling))}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={priceCeiling}
          step={100}
          value={Math.min(filters.maxPrice, priceCeiling)}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              maxPrice:
                Number(e.target.value) >= priceCeiling ? Infinity : Number(e.target.value),
            }))
          }
          aria-label="Maximum price filter"
          className="w-full accent-charcoal cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-muted mt-1">
          <span>{formatPrice(0)}</span>
          <span>{formatPrice(Math.round(priceCeiling / 2))}</span>
          <span>{formatPrice(priceCeiling)}</span>
        </div>
      </div>

      {/* Dynamic Brand Filter derived from MongoDB Products */}
      {brands.length > 1 && (
        <div className="pt-5 border-t border-beige">
          <h3 className="text-xs font-semibold text-charcoal mb-3">
            Brand
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const checked = filters.brands.includes(brand);
              return (
                <label
                  key={brand}
                  className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBrand(brand)}
                    className="w-4 h-4 rounded accent-charcoal cursor-pointer"
                  />
                  <span>{brand}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Availability Filter */}
      <div className="pt-5 border-t border-beige">
        <h3 className="text-xs font-semibold text-charcoal mb-3">
          Availability
        </h3>
        <label className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, inStockOnly: e.target.checked }))
            }
            className="w-4 h-4 rounded accent-charcoal cursor-pointer"
          />
          <span>In stock</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer mt-2.5">
          <input
            type="checkbox"
            checked={filters.onSaleOnly}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, onSaleOnly: e.target.checked }))
            }
            className="w-4 h-4 rounded accent-charcoal cursor-pointer"
          />
          <span>On sale</span>
        </label>
      </div>
    </aside>
  );
}
