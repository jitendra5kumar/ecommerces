'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function ForgotPasswordPage() {
  const { showToast } = useStore();
  const [sentEmail, setSentEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (values) => {
    setSentEmail(values.email);
    showToast('Password reset link dispatched!');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="bg-white rounded-3xl border border-[#E6E1D9] p-8 sm:p-10 shadow-xs">
        {sentEmail ? (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="font-editorial text-3xl font-semibold text-[#121212]">
              Check Your Inbox
            </h1>
            <p className="text-sm text-[#66625B] leading-relaxed">
              We sent a secure password recovery link to{' '}
              <strong className="text-[#121212]">{sentEmail}</strong>. Follow the link within 30
              minutes to choose a new password.
            </p>
            <div className="pt-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest"
              >
                Return to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#66625B] hover:text-[#121212] mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>

            <h1 className="font-editorial text-3xl font-semibold text-[#121212]">
              Reset Password
            </h1>
            <p className="text-xs text-[#66625B] mt-1.5 mb-6 leading-relaxed">
              Enter the email associated with your Maison Véra membership and we will send a
              one-time recovery link.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#66625B] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    {...register('email', {
                      required: 'Please enter your email address.',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email.' },
                    })}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#121212] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer"
              >
                Send Recovery Link
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
