'use client';

import React from 'react';
import Link from 'next/link';

export default function ErrorPage({ reset }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-28 text-center">
      <h1 className="font-editorial text-4xl font-semibold">This page did not load</h1>
      <p className="mt-3 text-muted">The fault is ours. Your bag is safe. Please try again in a moment.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Go home
        </Link>
      </div>
    </div>
  );
}
