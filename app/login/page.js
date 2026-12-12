'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = (values) => {
    const profile = login(values);
    if (profile.role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/account');
    }
  };

  const handleQuickDemo = (type) => {
    if (type === 'admin') {
      login({ email: 'admin@maisonvera.com', password: 'password123' });
      router.push('/admin');
    } else {
      login({ email: 'elena.rostova@example.com', password: 'password123' });
      router.push('/account');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-22">
      <div className="bg-white rounded-3xl border border-[#E6E1D9] p-8 sm:p-10 shadow-xs">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Maison Véra Members
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212] mt-1">
            Welcome Back
          </h1>
          <p className="text-xs text-[#66625B] mt-1.5">
            Sign in to access your private orders, wishlist, and saved addresses.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="elena.rostova@example.com"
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
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#66625B]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-[#B8502E] hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password', {
                  required: 'Password is required.',
                  minLength: { value: 6, message: 'Minimum 6 characters required.' },
                })}
                className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#66625B] hover:text-[#121212] cursor-pointer"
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
            className="w-full py-3.5 rounded-full bg-[#121212] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
          >
            Sign In <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Instant Demo Access */}
        <div className="mt-6 pt-6 border-t border-[#F3EFEA] space-y-2.5">
          <p className="text-[11px] uppercase tracking-wider text-[#66625B] text-center font-semibold">
            One-Click Demo Access
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleQuickDemo('client')}
              className="py-2.5 px-3 rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFEA] border border-[#E6E1D9] text-xs font-semibold text-[#121212] cursor-pointer transition-colors"
            >
              VIP Client Demo
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('admin')}
              className="py-2.5 px-3 rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFEA] border border-[#E6E1D9] text-xs font-semibold text-[#B8502E] cursor-pointer transition-colors"
            >
              Admin Studio Demo
            </button>
          </div>
        </div>

        <p className="text-xs text-center text-[#66625B] mt-6">
          New to Maison Véra?{' '}
          <Link href="/register" className="text-[#121212] font-semibold underline">
            Create an Account
          </Link>
        </p>
      </div>

      <p className="text-[11px] text-center text-[#66625B] mt-4 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Protected by Maison Véra Identity
      </p>
    </div>
  );
}
