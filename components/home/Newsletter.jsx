'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { newsletterService } from '@/services/api';
import { trackEvent } from '@/lib/analytics';

export function Newsletter() {
  const [result, setResult] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ email }) => {
    try {
      const data = await newsletterService.subscribe(email);
      setResult({ ok: true, message: data.message });
      trackEvent('newsletter_signup');
    } catch (err) {
      setResult({
        ok: false,
        message: err?.response?.data?.message || 'We could not add you right now. Please try again.',
      });
    }
  };

  return (
    <section className="border-t border-beige bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-2 gap-8 items-start">
        <div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold">Hear about new pieces first</h2>
          <p className="mt-3 text-sm text-muted">New arrivals and offers by email. Leave whenever you like.</p>
        </div>
        {result?.ok ? (
          <p role="status" className="text-base lg:pt-3">
            {result.message}
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <label htmlFor="newsletter-email" className="field-label">
              Email address
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                {...register('email', {
                  required: 'Please enter your email address.',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Please check that email address.' },
                })}
                className="field flex-1"
              />
              <button type="submit" disabled={isSubmitting} className="btn btn-primary min-h-12">
                {isSubmitting ? 'Joining…' : 'Subscribe'}
              </button>
            </div>
            <p role="alert" className="text-sm text-red-700 mt-2">
              {errors.email?.message || (result && !result.ok && result.message)}
            </p>
            <p className="text-xs text-muted mt-2">
              See our <Link href="/privacy-policy" className="underline">privacy policy</Link>.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
