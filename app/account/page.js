'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import {
  User,
  Package,
  MapPin,
  Heart,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';
import { ProductCard } from '@/components/product/ProductCard';

export default function AccountPage() {
  const {
    user,
    login,
    logout,
    updateProfile,
    orders,
    addresses,
    addAddress,
    removeAddress,
    setDefaultAddress,
    products,
    wishlist,
  } = useStore();

  const [activeTab, setActiveTab] = useState('orders');
  const [addingAddress, setAddingAddress] = useState(false);

  const profileForm = useForm({
    values: {
      name: user?.name || 'Elena Rostova',
      email: user?.email || 'elena.rostova@example.com',
      phone: user?.phone || '+91 98201 44190',
    },
  });

  const addressForm = useForm({
    defaultValues: {
      label: '',
      fullName: user?.name || '',
      phone: user?.phone || '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      isDefault: false,
    },
  });

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  // If user is not signed in yet, present a sleek instant sign-in / guest preview prompt
  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-8 sm:p-12 space-y-5">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Client Suite
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212]">
            Access Your Private Account
          </h1>
          <p className="text-sm text-[#66625B] max-w-md mx-auto">
            Sign in to view your order history, manage delivery residences, or update your
            membership profile.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#2A2A2A]"
            >
              Sign In
            </Link>
            <button
              type="button"
              onClick={() =>
                login({ email: 'elena.rostova@example.com', password: 'password123' })
              }
              className="px-7 py-3.5 rounded-full border border-[#E6E1D9] bg-[#FAF8F5] text-[#121212] text-xs font-semibold uppercase tracking-widest hover:border-[#121212] cursor-pointer"
            >
              Continue as VIP Demo Client
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userOrders = orders.filter(
    (o) =>
      o.customerEmail?.toLowerCase() === user.email?.toLowerCase() ||
      user.email === 'elena.rostova@example.com'
  );

  const onSaveProfile = (data) => {
    updateProfile(data);
  };

  const onAddAddress = (data) => {
    addAddress(data);
    addressForm.reset();
    setAddingAddress(false);
  };

  const statusBadge = (status) => {
    const map = {
      Delivered: 'bg-emerald-100 text-emerald-800',
      Shipped: 'bg-blue-100 text-blue-800',
      Processing: 'bg-amber-100 text-amber-800',
      Pending: 'bg-neutral-100 text-neutral-700',
      Cancelled: 'bg-red-100 text-red-700',
    };
    return map[status] || 'bg-neutral-100 text-neutral-800';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header Banner */}
      <div className="bg-[#121212] text-[#FAF8F5] rounded-3xl p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center font-editorial text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#E69A7E] font-semibold">
              {user.tier || 'VIP Member'}
            </span>
            <h1 className="font-editorial text-2xl sm:text-4xl font-semibold">
              {user.name}
            </h1>
            <p className="text-xs text-white/70 mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#B8502E] hover:bg-[#993F22] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Dashboard Layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="bg-white rounded-3xl border border-[#E6E1D9] p-3 space-y-1">
            {[
              { id: 'orders', label: `My Orders (${userOrders.length})`, icon: Package },
              { id: 'profile', label: 'Profile Settings', icon: User },
              { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
              { id: 'wishlist', label: `Saved Wishlist (${savedProducts.length})`, icon: Heart },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#121212] text-white'
                      : 'text-[#121212] hover:bg-[#FAF8F5]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9">
          {/* MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#121212]">
                Order History
              </h2>

              {userOrders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E6E1D9] p-12 text-center">
                  <p className="text-sm text-[#66625B]">
                    You haven’t placed any orders yet. Explore our latest collection!
                  </p>
                  <Link
                    href="/shop"
                    className="mt-5 inline-block px-6 py-3 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest"
                  >
                    Shop Now
                  </Link>
                </div>
              ) : (
                userOrders.map((order) => (
                  <article
                    key={order.id}
                    className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F3EFEA]">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-sm text-[#121212]">{order.id}</span>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusBadge(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#66625B] mt-1">
                          Placed on {order.date} • {order.paymentMethod}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-[#66625B]">Order Total</p>
                        <p className="text-lg font-bold text-[#121212]">
                          {formatPrice(order.total)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-4">
                          {it.image && (
                            <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-[#F3EFEA] shrink-0">
                              <Image
                                src={it.image}
                                alt={it.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#121212] truncate">
                              {it.name}
                            </p>
                            <p className="text-xs text-[#66625B]">
                              Qty: {it.quantity} • {it.selectedColor} • {it.selectedSize}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-[#121212]">
                            {formatPrice(it.price * it.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-[#66625B] pt-3 border-t border-[#F3EFEA]">
                      <strong>Shipping to:</strong> {order.shippingAddress}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#121212] mb-6">
                Personal Details
              </h2>

              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-5 max-w-lg"
              >
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...profileForm.register('name', { required: true })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...profileForm.register('email', { required: true })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    {...profileForm.register('phone')}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-7 py-3.5 rounded-full bg-[#121212] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-widest cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </form>
            </div>
          )}

          {/* SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#121212]">
                  Saved Residences
                </h2>
                <button
                  type="button"
                  onClick={() => setAddingAddress((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add New Address
                </button>
              </div>

              {addingAddress && (
                <form
                  onSubmit={addressForm.handleSubmit(onAddAddress)}
                  className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-4"
                >
                  <h3 className="font-editorial text-xl font-semibold">New Delivery Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      placeholder="Label (e.g. Paris Apartment) *"
                      {...addressForm.register('label', { required: true })}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                    <input
                      placeholder="Recipient Full Name *"
                      {...addressForm.register('fullName', { required: true })}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                    <input
                      placeholder="Street Address *"
                      {...addressForm.register('street', { required: true })}
                      className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                    <input
                      placeholder="City *"
                      {...addressForm.register('city', { required: true })}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                    <input
                      placeholder="State / Region *"
                      {...addressForm.register('state', { required: true })}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                    <input
                      placeholder="Postal Code *"
                      {...addressForm.register('postalCode', { required: true })}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                    <input
                      placeholder="Phone Number"
                      {...addressForm.register('phone')}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[#121212] cursor-pointer">
                    <input
                      type="checkbox"
                      {...addressForm.register('isDefault')}
                      className="accent-[#121212]"
                    />
                    Set as primary shipping residence
                  </label>
                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingAddress(false)}
                      className="px-5 py-2.5 rounded-full border border-[#E6E1D9] text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white rounded-3xl border border-[#E6E1D9] p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-base text-[#121212]">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#4E4B45] mt-2">{addr.fullName}</p>
                      <p className="text-xs text-[#66625B] mt-0.5">{addr.street}</p>
                      <p className="text-xs text-[#66625B]">
                        {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                      </p>
                      {addr.phone && (
                        <p className="text-xs text-[#66625B] mt-1">{addr.phone}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F3EFEA] text-xs">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="font-semibold text-[#121212] hover:text-[#B8502E] cursor-pointer"
                        >
                          Make Default
                        </button>
                      ) : (
                        <span className="text-[#8C867C]">Primary Destination</span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeAddress(addr.id)}
                        className="inline-flex items-center gap-1 text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#121212]">
                Saved Shortlist ({savedProducts.length})
              </h2>
              {savedProducts.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E6E1D9] p-12 text-center">
                  <p className="text-sm text-[#66625B]">No saved wishlist items yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {savedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
