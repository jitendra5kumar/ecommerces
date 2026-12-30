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
      <div className="flex items-center gap-0.5" role={interactive ? 'group' : 'img'}
        aria-label={interactive ? 'Your rating' : `Rated ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const icon = (
            <Star
              aria-hidden="true"
              className={`${iconClass} ${
                star <= Math.round(value) ? 'fill-gold text-gold' : 'fill-transparent text-muted'
              }`}
            />
          );
          return interactive ? (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              aria-pressed={star === value}
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
              className="p-2 cursor-pointer"
            >
              {icon}
            </button>
          ) : (
            <span key={star}>{icon}</span>
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-semibold text-charcoal">{Number(value).toFixed(1)}</span>
      )}
      {typeof count === 'number' && (
        <span className="text-xs text-muted">({count})</span>
      )}
    </div>
  );
}
