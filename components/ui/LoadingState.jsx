'use client';

import React from 'react';

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl border border-[#E6E1D9] overflow-hidden animate-pulse"
        >
          <div className="aspect-4/5 bg-[#EFECE6]" />
          <div className="p-4 space-y-2.5">
            <div className="h-3 bg-[#EFECE6] rounded w-1/3" />
            <div className="h-4 bg-[#EFECE6] rounded w-4/5" />
            <div className="h-4 bg-[#EFECE6] rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = 'Curating collection...' }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 py-16">
      <div className="w-10 h-10 rounded-full border-2 border-[#E6E1D9] border-t-[#121212] animate-spin" />
      <p className="text-xs uppercase tracking-[0.2em] text-[#66625B]">{label}</p>
    </div>
  );
}
