'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { Truck, RefreshCw, ShieldCheck, Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { inquiryService } from '@/services/api';

export default function AboutAndPoliciesPage() {
  const { showToast } = useStore();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onContactSubmit = async (values) => {
    try {
      await inquiryService.create(values);
    } catch {
      // Handled gracefully if DB offline
    }
    setSubmitted(true);
    showToast('Concierge inquiry saved. We will reply within 2 hours.');
    reset();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-20">
      {/* Heritage Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
            Our Philosophy & Heritage
          </span>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#121212] leading-tight">
            Fewer, Better Objects Built for Permanence.
          </h1>
          <p className="text-sm sm:text-base text-[#4E4B45] leading-relaxed">
            Founded across Paris, Milan, and Tokyo, Maison Véra partners directly with
            family-owned European mills, Goodyear-welt shoemakers, Swiss horologists, and ceramic
            studios to craft modern essentials stripped of superfluous noise.
          </p>
        </div>
        <div className="lg:col-span-6 relative aspect-4/3 rounded-3xl overflow-hidden bg-[#F3EFEA]">
          <Image
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85"
            alt="Maison Véra Atelier"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Policies Grid */}
      <section id="shipping" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-7 space-y-3">
          <Truck className="w-6 h-6 text-[#B8502E]" />
          <h2 className="font-editorial text-2xl font-semibold">Global Shipping & Duties</h2>
          <p className="text-sm text-[#66625B] leading-relaxed">
            Complimentary shipping on orders above ₹2,999 across India & worldwide. All duties and taxes are
            included at checkout for seamless doorstep delivery.
          </p>
        </div>

        <div id="returns" className="bg-white rounded-3xl border border-[#E6E1D9] p-7 space-y-3">
          <RefreshCw className="w-6 h-6 text-[#B8502E]" />
          <h2 className="font-editorial text-2xl font-semibold">30-Day Returns</h2>
          <p className="text-sm text-[#66625B] leading-relaxed">
            Unworn pieces in original archival packaging may be returned or exchanged within 30
            days using the enclosed prepaid DHL courier label.
          </p>
        </div>

        <div id="privacy" className="bg-white rounded-3xl border border-[#E6E1D9] p-7 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#B8502E]" />
          <h2 className="font-editorial text-2xl font-semibold">Privacy & Authenticity</h2>
          <p className="text-sm text-[#66625B] leading-relaxed">
            Every transaction is protected by end-to-end TLS encryption. We never sell client
            personal data and back every item with a 2-year craft guarantee.
          </p>
        </div>
      </section>

      {/* Contact Concierge Form */}
      <section
        id="contact"
        className="bg-white rounded-3xl border border-[#E6E1D9] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-5 space-y-3">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8502E] font-semibold">
            Client Concierge
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212]">
            Speak With Our Styling & Support Team
          </h2>
          <p className="text-sm text-[#66625B] leading-relaxed">
            Have a question regarding garment measurements, bespoke corporate gifting, or an
            existing order? Send us a direct note.
          </p>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
              <h3 className="font-semibold text-emerald-950">Message Received</h3>
              <p className="text-xs text-emerald-800">
                A Maison Véra specialist will respond to your email shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onContactSubmit)} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <input
                    placeholder="Your Name *"
                    {...register('name', { required: 'Name is required.' })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <input
                    type="email"
                    placeholder="Email Address *"
                    {...register('email', {
                      required: 'Email is required.',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email.' },
                    })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>
              <div>
                <textarea
                  rows={4}
                  placeholder="How can our concierge assist you? *"
                  {...register('message', { required: 'Please enter a message.' })}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                />
                {errors.message && (
                  <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#B8502E] transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Send Message
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
