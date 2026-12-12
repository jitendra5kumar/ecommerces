'use client';

import React from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-medium tracking-wide transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-obsidian/40';

  const variants = {
    primary:
      'bg-[#121212] text-[#FAF8F5] hover:bg-[#2A2A2A] active:scale-[0.99] shadow-xs',
    accent:
      'bg-[#B8502E] text-white hover:bg-[#993F22] active:scale-[0.99] shadow-xs',
    outline:
      'border border-[#121212] text-[#121212] bg-transparent hover:bg-[#121212] hover:text-[#FAF8F5]',
    secondary:
      'bg-[#F3EFEA] text-[#121212] border border-[#E6E1D9] hover:bg-[#E8E2D9]',
    ghost:
      'text-[#121212] hover:bg-[#F3EFEA]',
    white:
      'bg-white text-[#121212] hover:bg-[#F3EFEA] shadow-sm',
  };

  const sizes = {
    sm: 'text-xs px-3.5 py-2 rounded-full',
    md: 'text-sm px-6 py-3 rounded-full',
    lg: 'text-sm px-8 py-4 rounded-full',
    square: 'p-2.5 rounded-full',
  };

  const combined = `${baseStyles} ${variants[variant] || variants.primary} ${
    sizes[size] || sizes.md
  } ${fullWidth ? 'w-full' : ''} ${className}`;

  if (href) {
    return (
      <Link href={href} className={combined} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={combined}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
