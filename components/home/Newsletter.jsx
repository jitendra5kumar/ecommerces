'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Mail, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function Newsletter() {
  const { showToast } = useStore();
  const [subscribedMessage, setSubscribedMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const { data } = await axios.post('/api/newsletter', { email: values.email });
      setSubscribedMessage(data.message);
      showToast('Subscribed! Code WELCOME10 unlocked.');
      reset();
    } catch (err) {
      const msg =
        err?.response?.data?.message || 'Unable to subscribe right now. Please try again.';
      showToast(msg, 'error');
    }
  };

  return (
    <section className="py-16 sm:py-22 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto rounded-3xl bg-[#121212] text-[#FAF8F5] p-8 sm:p-14 lg:p-16 relative overflow-hidden">
        {/* Subtle decorative radial glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#B8502E]/25 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#E69A7E] font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> The Maison Véra Private List
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold leading-tight">
              Receive 10% off your first acquisition & early access to capsule drops.
            </h2>
            <p className="text-sm sm:text-base text-white/70 max-w-xl leading-relaxed">
              Join 85,000+ architects, stylists, and collectors receiving seasonal lookbooks,
              private archive invitations, and editorial dispatches. Zero spam, unsubscribe anytime.
            </p>
          </div>

          <div className="lg:col-span-5">
            {subscribedMessage ? (
              <div className="bg-white/10 border border-emerald-400/30 rounded-2xl p-6 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>You’re on the Private List</span>
                </div>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  {subscribedMessage}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
                <div className="relative flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-white/50 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="Enter your email address"
                      aria-label="Email address for newsletter"
                      {...register('email', {
                        required: 'Please enter your email address.',
                        pattern: {
                          value: /^\S+@\S+\.\S+$/,
                          message: 'Please enter a valid email format.',
                        },
                      })}
                      className="w-full pl-11 pr-4 py-4 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-7 py-4 rounded-full bg-[#B8502E] hover:bg-[#993F22] text-white text-xs font-semibold uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    {isSubmitting ? 'Joining...' : 'Subscribe'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {errors.email && (
                  <p className="text-xs text-red-400 pl-3">{errors.email.message}</p>
                )}
                <p className="text-[11px] text-white/50 pl-3">
                  By subscribing, you agree to our Privacy Policy and instant welcome code{' '}
                  <strong className="text-white/80">WELCOME10</strong>.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
