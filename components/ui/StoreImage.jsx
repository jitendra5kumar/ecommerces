'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { OPTIMIZED_IMAGE_HOSTS } from '@/constants/imageHosts.mjs';

function canOptimise(src) {
  if (src.startsWith('/')) return true;
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && OPTIMIZED_IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

/** Fills its (relative, sized) parent. A missing or broken URL shows a quiet monogram instead. */
export function StoreImage({ src, alt, className = 'object-cover', ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex items-center justify-center bg-sand font-editorial text-3xl text-gold"
      >
        V
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized={!canOptimise(src)}
      onError={() => setFailedSrc(src)}
      className={className}
      {...props}
    />
  );
}
