'use client';

import React from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { BRANDS } from '@/constants/data';
import { formatPrice } from '@/utils/formatters';

export function FilterSidebar({
  categories = [],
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
      <div className="flex items-center justify-between pb-4 border-b border-[#E6E1D9]">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#121212]">
            Refine Selection
          </h2>
          <p className="text-xs text-[#66625B] mt-0.5">{totalMatches} pieces displayed</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#B8502E] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#121212] mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, category: 'all' }))}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer flex items-center justify-between ${
              filters.category === 'all'
                ? 'bg-[#121212] text-white font-medium'
                : 'text-[#121212] hover:bg-[#F3EFEA]'
            }`}
          >
            <span>All Departments</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, category: cat.slug }))}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer flex items-center justify-between ${
                filters.category === cat.slug
                  ? 'bg-[#121212] text-white font-medium'
                  : 'text-[#121212] hover:bg-[#F3EFEA]'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="pt-5 border-t border-[#E6E1D9]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#121212]">
            Max Price
          </h3>
          <span className="text-xs font-semibold text-[#121212]">
            Up to {formatPrice(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={2000}
          max={40000}
          step={1000}
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))
          }
          aria-label="Maximum price filter"
          className="w-full accent-[#121212] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#66625B] mt-1">
          <span>₹2,000</span>
          <span>₹20,000</span>
          <span>₹40,000+</span>
        </div>
      </div>

      {/* Brand Filter */}
      <div className="pt-5 border-t border-[#E6E1D9]">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#121212] mb-3">
          Atelier & Brand
        </h3>
        <div className="space-y-2">
          {BRANDS.map((brand) => {
            const checked = filters.brands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center gap-2.5 text-sm text-[#121212] cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBrand(brand)}
                  className="w-4 h-4 rounded accent-[#121212] cursor-pointer"
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Minimum Rating Filter */}
      <div className="pt-5 border-t border-[#E6E1D9]">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#121212] mb-3">
          Client Rating
        </h3>
        <div className="space-y-1.5">
          {[0, 4.5, 4.8].map((minRate) => (
            <button
              key={minRate}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, minRating: minRate }))}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                filters.minRating === minRate
                  ? 'bg-[#F3EFEA] border border-[#121212] text-[#121212]'
                  : 'hover:bg-[#F3EFEA] text-[#66625B]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {minRate === 0 ? (
                  'All Ratings'
                ) : (
                  <>
                    <Star className="w-3.5 h-3.5 fill-[#C59B27] text-[#C59B27]" />
                    {minRate}+ Stars & Up
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Availability Filter */}
      <div className="pt-5 border-t border-[#E6E1D9]">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#121212] mb-3">
          Availability
        </h3>
        <label className="flex items-center gap-2.5 text-sm text-[#121212] cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, inStockOnly: e.target.checked }))
            }
            className="w-4 h-4 rounded accent-[#121212] cursor-pointer"
          />
          <span>In-Stock Ready to Ship Only</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#121212] cursor-pointer mt-2.5">
          <input
            type="checkbox"
            checked={filters.onSaleOnly}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, onSaleOnly: e.target.checked }))
            }
            className="w-4 h-4 rounded accent-[#121212] cursor-pointer"
          />
          <span>Seasonal Archive Sale Only</span>
        </label>
      </div>
    </aside>
  );
}
