'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authService } from '@/services/api';

export default function ForgotPasswordPage() {
  const [error, setError] = useState('');
  const [sentEmail, setSentEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setError('');
    try {
      await authService.forgotPassword(values.email);
      setSentEmail(values.email);
    } catch (err) {
      setError(err?.response?.data?.message || 'We could not send the link. Please try again.');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="bg-white border border-beige p-8 sm:p-10 shadow-xs">
        {sentEmail ? (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="font-editorial text-3xl font-semibold text-charcoal">
              Check Your Inbox
            </h1>
            <p className="text-sm text-muted leading-relaxed">
              If <strong className="text-charcoal">{sentEmail}</strong> has an account, a reset link is on its way. It works for 30 minutes.
            </p>
            <div className="pt-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest"
              >
                Return to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-charcoal mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>

            <h1 className="font-editorial text-3xl font-semibold text-charcoal">
              Reset Password
            </h1>
            <p className="text-xs text-muted mt-1.5 mb-6 leading-relaxed">
              Enter the email associated with your Maison Véra membership and we will send a
              one-time recovery link.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="f-email" className="field-label">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
              id="f-email"
              autoComplete="email"
                    type="email"
                    placeholder="name@example.com"
                    {...register('email', {
                      required: 'Please enter your email address.',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email.' },
                    })}
                    className="w-full pl-11 pr-4 py-3 bg-ivory border border-beige text-sm outline-none focus:border-charcoal"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}{' '}
                  <Link href="/contact" className="underline">
                    Contact us
                  </Link>
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-charcoal hover:bg-charcoal-soft text-white text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer"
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
