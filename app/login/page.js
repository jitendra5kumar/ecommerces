'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useStore();
  const [showPassword, setShowPassword] = useState(false);

  const [authError, setAuthError] = useState('');
  const [adminNotice, setAdminNotice] = useState(false);

  useEffect(() => {
    setAdminNotice(new URLSearchParams(window.location.search).get('admin') === '1');
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setAuthError('');
    try {
      const profile = await login(values);
      const params = new URLSearchParams(window.location.search);
      const next = params.get('next');
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;

      if (profile.role === 'admin') {
        router.push(safeNext && safeNext.startsWith('/admin') ? safeNext : '/admin');
      } else if (safeNext && !safeNext.startsWith('/admin')) {
        router.push(safeNext);
      } else {
        router.push('/account');
      }
    } catch (err) {
      setAuthError(
        err?.response?.data?.message || err?.message || 'Unable to sign in. Check credentials.'
      );
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-22">
      <div className="bg-white border border-beige p-8 sm:p-10 shadow-xs">
        <div className="text-center mb-8">
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-charcoal mt-1">
            Sign in
          </h1>
          <p className="text-xs text-muted mt-1.5">
            See your orders, wishlist and saved addresses.
          </p>
        </div>

        {adminNotice && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
            Admin area — please sign in with the administrator account to continue.
          </div>
        )}

        {authError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="f-email" className="field-label">
              Email Address
            </label>
            <input
              id="f-email"
              autoComplete="email"
              type="email"
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email address is required.',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
              })}
              className="field"
            />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="f-password" className="text-xs font-semibold uppercase tracking-wider text-muted">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-gold-deep hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
              id="f-password"
              autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password', {
                  required: 'Password is required.',
                })}
                className="w-full pl-4 pr-11 py-3 bg-ivory border border-beige text-sm outline-none focus:border-charcoal"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-charcoal hover:bg-charcoal-soft text-white text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
          >
            Sign In <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-xs text-center text-muted mt-6 pt-6 border-t border-sand">
          New to Maison Véra?{' '}
          <Link href="/register" className="text-charcoal font-semibold underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
