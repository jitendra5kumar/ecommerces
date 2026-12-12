'use client';

import React from 'react';
import { Star } from 'lucide-react';

export function Rating({
  value = 5,
  count,
  size = 'sm',
  interactive = false,
  onChange,
  showValue = false,
}) {
  const starSizes = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
  };

  const iconClass = starSizes[size] || starSizes.sm;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(value);
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(star)}
              className={`${
                interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'
              }`}
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={`${iconClass} ${
                  filled
                    ? 'fill-[#C59B27] text-[#C59B27]'
                    : 'fill-transparent text-[#D4CEC4]'
                }`}
              />
            </button>
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-semibold text-[#121212]">{Number(value).toFixed(1)}</span>
      )}
      {typeof count === 'number' && (
        <span className="text-xs text-[#66625B]">({count})</span>
      )}
    </div>
  );
}
