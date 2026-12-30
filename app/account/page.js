'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { StoreImage } from '@/components/ui/StoreImage';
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
  Eye,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';
import { ProductCard } from '@/components/product/ProductCard';

export default function AccountPage() {
  const {
    user,
    authReady,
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
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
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

  if (!authReady) return <div className="min-h-[60vh]" />;

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-beige p-8 sm:p-12 space-y-5">
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-charcoal">
            Your account
          </h1>
          <p className="text-sm text-muted max-w-md mx-auto">
            Sign in to view your order history, manage your addresses and update your
            details.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-7 py-3.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest hover:bg-charcoal-soft"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-7 py-3.5 border border-beige bg-ivory text-charcoal text-xs font-semibold uppercase tracking-widest hover:border-charcoal"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const userOrders = orders;

  const onSaveProfile = (data) => {
    updateProfile({ name: data.name, phone: data.phone });
  };

  const onAddAddress = async (data) => {
    if (!(await addAddress(data))) return;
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
      <div className="bg-charcoal text-ivory p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/15 flex items-center justify-center font-editorial text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-gold font-semibold">
              {user.tier || 'Member'}
            </span>
            <h1 className="font-editorial text-2xl sm:text-4xl font-semibold">
              {user.name}
            </h1>
            <p className="text-xs text-white/70 mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user?.role === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/12 hover:bg-white/20 text-xs font-semibold transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gold-deep hover:bg-charcoal text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Dashboard Layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="bg-white border border-beige p-3 space-y-1">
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
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-charcoal text-white'
                      : 'text-charcoal hover:bg-ivory'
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
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal">
                Order History
              </h2>

              {userOrders.length === 0 ? (
                <div className="bg-white border border-beige p-12 text-center">
                  <p className="text-sm text-muted">
                    You haven’t placed any orders yet. Explore our latest collection!
                  </p>
                  <Link
                    href="/shop"
                    className="mt-5 inline-block px-6 py-3 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest"
                  >
                    Shop Now
                  </Link>
                </div>
              ) : (
                <div className="bg-white border border-beige p-6 overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead>
                      <tr className="border-b border-beige text-xs text-muted uppercase whitespace-nowrap">
                        <th className="py-3 pr-4">Order ID</th>
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4">Items</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 pr-4 text-right">Total</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand">
                      {userOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-ivory/70 transition-colors whitespace-nowrap"
                        >
                          <td className="py-3.5 pr-4 font-mono font-bold text-charcoal">
                            {order.id}
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-muted">{order.date}</td>
                          <td className="py-3.5 pr-4 text-xs font-medium text-charcoal">
                            {order.items.reduce((s, i) => s + i.quantity, 0)} pcs
                          </td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusBadge(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4 text-right font-bold text-charcoal">
                            {formatPrice(order.total)}
                          </td>
                          <td className="py-3.5 text-right">
                            <Link
                              href={`/account/orders/${order.id}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-charcoal hover:bg-gold-deep text-white text-xs font-semibold transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white border border-beige p-6 sm:p-8">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal mb-6">
                Personal Details
              </h2>

              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-5 max-w-lg"
              >
                <div>
                  <label htmlFor="f-name" className="field-label">
                    Full Name
                  </label>
                  <input
              id="f-name"
              autoComplete="name"
                    type="text"
                    {...profileForm.register('name', { required: true })}
                    className="field"
                  />
                </div>

                <div>
                  <label htmlFor="f-email" className="field-label">
                    Email Address
                  </label>
                  <input
              id="f-email"
              autoComplete="email"
                    type="email"
                    readOnly
                    {...profileForm.register('email')}
                    className="field"
                  />
                </div>

                <div>
                  <label htmlFor="f-phone" className="field-label">
                    Phone Number
                  </label>
                  <input
              id="f-phone"
              autoComplete="tel"
                    type="tel"
                    {...profileForm.register('phone')}
                    className="field"
                  />
                </div>

                <button
                  type="submit"
                  className="px-7 py-3.5 bg-charcoal hover:bg-charcoal-soft text-white text-xs font-semibold uppercase tracking-widest cursor-pointer"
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
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal">
                  Saved addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setAddingAddress((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add New Address
                </button>
              </div>

              {addingAddress && (
                <form
                  onSubmit={addressForm.handleSubmit(onAddAddress)}
                  className="bg-white border border-beige p-6 space-y-4"
                >
                  <h3 className="font-editorial text-xl font-semibold">New Delivery Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      aria-label="Label, such as Home"
                      placeholder="Label, such as Home *"
                      {...addressForm.register('label', { required: true })}
                      className="field"
                    />
                    <input
                      aria-label="Recipient Full Name"
                      placeholder="Recipient Full Name *"
                      {...addressForm.register('fullName', { required: true })}
                      className="field"
                    />
                    <input
                      aria-label="Street Address"
                      placeholder="Street Address *"
                      {...addressForm.register('street', { required: true })}
                      className="sm:col-span-2 field"
                    />
                    <input
                      aria-label="City"
                      placeholder="City *"
                      {...addressForm.register('city', { required: true })}
                      className="field"
                    />
                    <input
                      aria-label="State / Region"
                      placeholder="State / Region *"
                      {...addressForm.register('state', { required: true })}
                      className="field"
                    />
                    <input
                      aria-label="Postal Code"
                      placeholder="Postal Code *"
                      {...addressForm.register('postalCode', { required: true })}
                      className="field"
                    />
                    <input
                      aria-label="Phone Number"
                      placeholder="Phone Number"
                      {...addressForm.register('phone')}
                      className="field"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      {...addressForm.register('isDefault')}
                      className="accent-charcoal"
                    />
                    Use as my default address
                  </label>
                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingAddress(false)}
                      className="px-5 py-2.5 border border-beige text-xs font-semibold cursor-pointer"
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
                    className="bg-white border border-beige p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-base text-charcoal">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-800 px-2.5 py-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted mt-2">{addr.fullName}</p>
                      <p className="text-xs text-muted mt-0.5">{addr.street}</p>
                      <p className="text-xs text-muted">
                        {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                      </p>
                      {addr.phone && (
                        <p className="text-xs text-muted mt-1">{addr.phone}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-sand text-xs">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="font-semibold text-charcoal hover:text-gold-deep cursor-pointer"
                        >
                          Make Default
                        </button>
                      ) : (
                        <span className="text-muted">Default address</span>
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
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal">
                Wishlist ({savedProducts.length})
              </h2>
              {savedProducts.length === 0 ? (
                <div className="bg-white border border-beige p-12 text-center">
                  <p className="text-sm text-muted">No saved wishlist items yet.</p>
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
