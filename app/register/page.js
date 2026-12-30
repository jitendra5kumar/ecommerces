'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser } = useStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const [authError, setAuthError] = useState('');
  const pwd = watch('password');

  const onSubmit = async (values) => {
    setAuthError('');
    try {
      await registerUser(values);
      router.push('/account');
    } catch (err) {
      setAuthError(
        err?.response?.data?.message || err?.message || 'Unable to register account.'
      );
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-white border border-beige p-8 sm:p-10 shadow-xs">
        <div className="text-center mb-8">
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-charcoal mt-1">
            Create Your Account
          </h1>
          <p className="text-xs text-muted mt-1.5">
            Save addresses, keep a wishlist and see every order in one place.
          </p>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="f-name" className="field-label">
              Full Name *
            </label>
            <input
              id="f-name"
              autoComplete="name"
              type="text"
              
              {...register('name', { required: 'Please enter your full name.' })}
              className="field"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="f-email" className="field-label">
              Email Address *
            </label>
            <input
              id="f-email"
              autoComplete="email"
              type="email"
              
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
            <label htmlFor="f-phone" className="field-label">
              Phone Number
            </label>
            <input
              id="f-phone"
              autoComplete="tel"
              type="tel"
              
              {...register('phone')}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="f-password" className="field-label">
              Password *
            </label>
            <input
              id="f-password"
              autoComplete="new-password"
              type="password"
              placeholder="At least 8 characters"
              {...register('password', {
                required: 'Please create a password.',
                minLength: { value: 8, message: 'Password must be at least 8 characters.' },
              })}
              className="field"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="f-confirmPassword" className="field-label">
              Confirm Password *
            </label>
            <input
              id="f-confirmPassword"
              autoComplete="new-password"
              type="password"
              placeholder="Re-enter password"
              {...register('confirmPassword', {
                required: 'Please confirm your password.',
                validate: (val) => val === pwd || 'Passwords do not match.',
              })}
              className="field"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-600 mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-charcoal hover:bg-charcoal-soft text-white text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
          >
            Create Account <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-xs text-center text-muted mt-6">
          Already a member?{' '}
          <Link href="/login" className="text-charcoal font-semibold underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
