'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowRight, Sparkles } from 'lucide-react';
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
      <div className="bg-white rounded-3xl border border-[#E6E1D9] p-8 sm:p-10 shadow-xs">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Private Membership
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212] mt-1">
            Create Your Account
          </h1>
          <p className="text-xs text-[#66625B] mt-1.5">
            Enjoy complimentary order tracking, saved addresses, and early archive access.
          </p>
        </div>

        {authError && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              placeholder="Camille Beauchamp"
              {...register('name', { required: 'Please enter your full name.' })}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              placeholder="camille@example.com"
              {...register('email', {
                required: 'Email address is required.',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
              })}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
            />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="+1 (212) 555-0190"
              {...register('phone')}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
              Password *
            </label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              {...register('password', {
                required: 'Please create a password.',
                minLength: { value: 6, message: 'Password must be at least 6 characters.' },
              })}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
              Confirm Password *
            </label>
            <input
              type="password"
              placeholder="Re-enter password"
              {...register('confirmPassword', {
                required: 'Please confirm your password.',
                validate: (val) => val === pwd || 'Passwords do not match.',
              })}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-600 mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-full bg-[#121212] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
          >
            Create Account <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-xs text-center text-[#66625B] mt-6">
          Already a member?{' '}
          <Link href="/login" className="text-[#121212] font-semibold underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
