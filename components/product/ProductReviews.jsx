'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useStore } from '@/context/StoreContext';
import { Rating } from '@/components/ui/Rating';
import { hasRating } from '@/utils/formatters';

export function ProductReviews({ product }) {
  const { user, orders, addProductReview } = useStore();
  const [reviews, setReviews] = useState(product.reviews || []);
  const [stars, setStars] = useState(0);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  const bought = orders.some(
    (o) => o.status === 'Delivered' && o.items.some((i) => i.productId === product.id)
  );
  const [done, setDone] = useState(false);

  const onSubmit = async (values) => {
    if (!stars) {
      setError('rating', { message: 'Choose 1 to 5 stars.' });
      return;
    }
    const updated = await addProductReview(product.id, { ...values, rating: stars });
    if (updated) {
      setReviews(updated.reviews);
      setDone(true);
    }
  };

  return (
    <section id="reviews" className="mt-16 sm:mt-24 border-t border-beige pt-12 scroll-mt-24 grid lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5">
        <h2 className="font-editorial text-3xl font-semibold">Reviews</h2>
        {hasRating(product) && (
          <div className="mt-3">
            <Rating value={product.rating} count={product.reviewsCount} showValue />
          </div>
        )}
        <p className="mt-3 text-sm text-muted max-w-sm">
          Only customers whose order has been delivered can leave a review.
          {!user && (
            <>
              {' '}
              <Link href={`/login?next=/product/${product.slug}`} className="underline">
                Sign in
              </Link>{' '}
              if that is you.
            </>
          )}
        </p>
      </div>
      <div className="lg:col-span-7">
        {reviews.length === 0 && <p className="text-sm">No reviews yet.</p>}
        <ul className="divide-y divide-beige">
          {reviews.map((r) => (
            <li key={r.id} className="py-6 first:pt-0">
              <Rating value={r.rating} size="xs" />
              <h3 className="mt-2 font-medium">{r.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{r.comment}</p>
              <p className="mt-2 text-xs text-muted">
                {r.author}
                {r.verified && ', verified buyer'}, {r.date}
              </p>
            </li>
          ))}
        </ul>
        {bought && !done && (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 bg-white border border-beige p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold">Write a review</h3>
            <div>
              <Rating value={stars} size="md" interactive onChange={setStars} />
              <p role="alert" className="text-sm text-red-700">{!stars && errors.rating?.message}</p>
            </div>
            <div>
              <label htmlFor="review-title" className="field-label">Headline</label>
              <input id="review-title" maxLength={120} {...register('title', { required: 'Please add a headline.' })} className="field" />
              <p role="alert" className="text-sm text-red-700">{errors.title?.message}</p>
            </div>
            <div>
              <label htmlFor="review-comment" className="field-label">Your review</label>
              <textarea id="review-comment" rows={4} maxLength={2000} {...register('comment', { required: 'Please write a few words.' })} className="field" />
              <p role="alert" className="text-sm text-red-700">{errors.comment?.message}</p>
            </div>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary">
              {isSubmitting ? 'Publishing…' : 'Publish review'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
