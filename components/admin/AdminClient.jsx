'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingCart,
  Users,
  TicketPercent,
  Boxes,
  Settings,
  ArrowUpRight,
  Plus,
  Pencil,
  Trash2,
  Search,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  X,
  Menu,
  Store,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { SALES_ANALYTICS, BRANDS } from '@/constants/data';
import { formatPrice } from '@/utils/formatters';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
  { id: 'products', label: 'Products (CRUD)', icon: Package },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'coupons', label: 'Coupons', icon: TicketPercent },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export function AdminClient() {
  const {
    products,
    categories,
    orders,
    customers,
    coupons,
    settings,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateOrderStatus,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    updateSettings,
    showToast,
  } = useStore();

  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters & Modals
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [orderFilter, setOrderFilter] = useState('All');
  const [customerSearch, setCustomerSearch] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState('all'); // 'all' | 'low' | 'out'
  const [chartMetric, setChartMetric] = useState('revenue'); // 'revenue' | 'orders'

  // KPI Metrics
  const liveOrdersRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [orders]
  );
  const annualRevenue = useMemo(
    () => SALES_ANALYTICS.reduce((s, m) => s + m.revenue, 0) + liveOrdersRevenue,
    [liveOrdersRevenue]
  );
  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 10),
    [products]
  );

  const categoryBreakdown = useMemo(() => {
    return categories.map((cat) => {
      const count = products.filter((p) => p.category === cat.slug).length;
      const pct = products.length ? Math.round((count / products.length) * 100) : 0;
      return { ...cat, count, pct };
    });
  }, [categories, products]);

  // Product Form
  const productForm = useForm();
  const openCreateProduct = () => {
    setEditingProduct(null);
    productForm.reset({
      name: '',
      brand: 'Maison Véra',
      category: categories[0]?.slug || 'apparel',
      price: 14999,
      originalPrice: '',
      stock: 25,
      sku: `MV-${Math.floor(1000 + Math.random() * 9000)}`,
      badge: 'New Arrival',
      imageUrl:
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1200&q=85',
      description: '',
      isFeatured: true,
      isBestSeller: false,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    productForm.reset({
      name: prod.name,
      brand: prod.brand,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice || '',
      stock: prod.stock,
      sku: prod.sku,
      badge: prod.badge || '',
      imageUrl: prod.images?.[0] || '',
      description: prod.description || prod.shortDescription || '',
      isFeatured: Boolean(prod.isFeatured),
      isBestSeller: Boolean(prod.isBestSeller),
    });
    setProductModalOpen(true);
  };

  const onSaveProduct = (values) => {
    const payload = {
      name: values.name,
      brand: values.brand,
      category: values.category,
      price: Number(values.price),
      originalPrice: values.originalPrice ? Number(values.originalPrice) : null,
      stock: Number(values.stock),
      sku: values.sku,
      badge: values.badge,
      description: values.description,
      shortDescription: values.description?.slice(0, 120),
      isFeatured: Boolean(values.isFeatured),
      isBestSeller: Boolean(values.isBestSeller),
      images: values.imageUrl
        ? [values.imageUrl, ...(editingProduct?.images?.slice(1) || [])]
        : editingProduct?.images,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      addProduct(payload);
    }
    setProductModalOpen(false);
  };

  // Category Form
  const categoryForm = useForm();
  const openCreateCategory = () => {
    setEditingCategory(null);
    categoryForm.reset({
      name: '',
      tagline: '',
      description: '',
      image:
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85',
    });
    setCategoryModalOpen(true);
  };

  const openEditCategory = (cat) => {
    setEditingCategory(cat);
    categoryForm.reset({
      name: cat.name,
      tagline: cat.tagline,
      description: cat.description,
      image: cat.image,
    });
    setCategoryModalOpen(true);
  };

  const onSaveCategory = (values) => {
    if (editingCategory) {
      updateCategory(editingCategory.id, values);
    } else {
      addCategory(values);
    }
    setCategoryModalOpen(false);
  };

  // Coupon Form
  const couponForm = useForm({
    defaultValues: {
      code: '',
      type: 'percentage',
      value: 15,
      minOrder: 2999,
      description: '',
      expiresAt: '2027-12-31',
    },
  });

  const onAddCoupon = (values) => {
    if (!values.code.trim()) return;
    addCoupon(values);
    couponForm.reset();
  };

  // Settings Form
  const settingsForm = useForm({
    values: settings,
  });

  const maxChartVal = Math.max(
    ...SALES_ANALYTICS.map((d) => (chartMetric === 'revenue' ? d.revenue : d.orders))
  );

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku?.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders = orders.filter((o) =>
    orderFilter === 'All' ? true : o.status === orderFilter
  );

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const filteredInventory = products.filter((p) => {
    if (inventoryFilter === 'out') return p.stock <= 0;
    if (inventoryFilter === 'low') return p.stock > 0 && p.stock <= 10;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#121212] flex">
      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] w-64 sm:w-72 bg-[#121212] text-[#FAF8F5] flex flex-col justify-between p-5 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#B8502E] text-white flex items-center justify-center font-editorial font-bold text-lg">
                V
              </span>
              <div>
                <p className="font-editorial text-lg font-bold tracking-[0.14em] leading-none">
                  MAISON VÉRA
                </p>
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/50 mt-0.5">
                  Admin Studio
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/70 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-6 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B8502E] text-white'
                      : 'text-white/70 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-5 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Store className="w-4 h-4 text-[#E69A7E]" /> Live Storefront
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6E1D9] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-[#EFECE6]"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-editorial text-2xl font-semibold text-[#121212]">
              {NAV_ITEMS.find((i) => i.id === activeSection)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveSection('products');
                openCreateProduct();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#121212] text-white text-xs font-semibold hover:bg-[#B8502E] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> New Product
            </button>
            <Link
              href="/shop"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#66625B] hover:text-[#121212]"
            >
              Preview Catalog <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-8 space-y-8 max-w-7xl w-full mx-auto">
          {/* =================================================================
              1. DASHBOARD OVERVIEW & ANALYTICS
          ================================================================= */}
          {activeSection === 'overview' && (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {[
                  {
                    label: 'Total Annual Revenue',
                    value: formatPrice(annualRevenue),
                    change: '+18.4% vs last year',
                    icon: DollarSign,
                    accent: 'bg-emerald-100 text-emerald-800',
                  },
                  {
                    label: 'Total Orders',
                    value: (2400 + orders.length).toLocaleString(),
                    change: `${orders.length} recent active orders`,
                    icon: ShoppingCart,
                    accent: 'bg-blue-100 text-blue-800',
                  },
                  {
                    label: 'Registered Customers',
                    value: (1840 + customers.length).toLocaleString(),
                    change: '+12.1% member growth',
                    icon: Users,
                    accent: 'bg-amber-100 text-amber-800',
                  },
                  {
                    label: 'Catalog Products',
                    value: products.length,
                    change: `${lowStockProducts.length} low/out-of-stock alerts`,
                    icon: Package,
                    accent: 'bg-[#B8502E]/15 text-[#B8502E]',
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#66625B]">
                          {kpi.label}
                        </span>
                        <span className={`p-2.5 rounded-xl ${kpi.accent}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="font-editorial text-3xl sm:text-4xl font-bold text-[#121212]">
                        {kpi.value}
                      </p>
                      <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" /> {kpi.change}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Sales Analytics Chart + Category Distribution */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
                        Monthly Sales Performance (2026)
                      </h2>
                      <p className="text-xs text-[#66625B]">
                        Interactive revenue and order volume trajectory across global regions
                      </p>
                    </div>
                    <div className="inline-flex rounded-full bg-[#FAF8F5] border border-[#E6E1D9] p-1">
                      <button
                        type="button"
                        onClick={() => setChartMetric('revenue')}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          chartMetric === 'revenue'
                            ? 'bg-[#121212] text-white'
                            : 'text-[#66625B]'
                        }`}
                      >
                        Revenue (₹)
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMetric('orders')}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          chartMetric === 'orders'
                            ? 'bg-[#121212] text-white'
                            : 'text-[#66625B]'
                        }`}
                      >
                        Order Volume
                      </button>
                    </div>
                  </div>

                  {/* Responsive Bar Chart */}
                  <div className="h-64 flex items-end justify-between gap-2 sm:gap-4 pt-6 border-b border-[#E6E1D9] pb-3">
                    {SALES_ANALYTICS.map((item) => {
                      const val = chartMetric === 'revenue' ? item.revenue : item.orders;
                      const heightPct = Math.max(12, Math.round((val / maxChartVal) * 100));
                      return (
                        <div
                          key={item.month}
                          className="flex-1 flex flex-col items-center justify-end h-full group relative"
                        >
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 bg-[#121212] text-white text-[10px] font-semibold px-2 py-1 rounded whitespace-nowrap pointer-events-none z-10">
                            {chartMetric === 'revenue'
                              ? formatPrice(item.revenue)
                              : `${item.orders} orders`}
                          </div>
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full max-w-9 rounded-t-xl bg-[#121212] group-hover:bg-[#B8502E] transition-all duration-300"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between gap-2 pt-2.5 text-[11px] text-[#66625B] font-medium">
                    {SALES_ANALYTICS.map((item) => (
                      <span key={item.month} className="flex-1 text-center">
                        {item.month}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Category Mix */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-5">
                  <div>
                    <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
                      Catalog Mix
                    </h2>
                    <p className="text-xs text-[#66625B]">Share of active SKUs by department</p>
                  </div>

                  <div className="space-y-4">
                    {categoryBreakdown.map((cat) => (
                      <div key={cat.id} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-[#121212] truncate">{cat.name}</span>
                          <span className="text-[#66625B]">
                            {cat.count} SKUs ({cat.pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F3EFEA] overflow-hidden">
                          <div
                            className="h-full bg-[#B8502E] rounded-full"
                            style={{ width: `${Math.max(8, cat.pct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders + Low Stock Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6E1D9] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-editorial text-xl font-semibold">Recent Client Orders</h3>
                    <button
                      type="button"
                      onClick={() => setActiveSection('orders')}
                      className="text-xs font-semibold text-[#B8502E] hover:underline cursor-pointer"
                    >
                      Manage All →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-[#E6E1D9] text-[#66625B] uppercase">
                          <th className="py-2.5">Order</th>
                          <th className="py-2.5">Client</th>
                          <th className="py-2.5">Status</th>
                          <th className="py-2.5 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F3EFEA]">
                        {orders.slice(0, 5).map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 font-bold">{ord.id}</td>
                            <td className="py-3">{ord.customerName}</td>
                            <td className="py-3">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E6E1D9] font-semibold">
                                {ord.status}
                              </span>
                            </td>
                            <td className="py-3 text-right font-semibold">
                              {formatPrice(ord.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E6E1D9] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-editorial text-xl font-semibold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" /> Inventory Alerts
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveSection('inventory')}
                      className="text-xs font-semibold text-[#B8502E] hover:underline cursor-pointer"
                    >
                      Replenish →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6E1D9] text-xs"
                      >
                        <div className="min-w-0 pr-3">
                          <p className="font-semibold text-[#121212] truncate">{p.name}</p>
                          <p className="text-[#66625B]">SKU: {p.sku}</p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold shrink-0 ${
                            p.stock <= 0
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.stock <= 0 ? 'Sold Out' : `${p.stock} left`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* =================================================================
              2. PRODUCT MANAGEMENT (FULL CRUD)
          ================================================================= */}
          {activeSection === 'products' && (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#66625B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search by product name, brand, or SKU..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FAF8F5] border border-[#E6E1D9] text-xs sm:text-sm outline-none focus:border-[#121212]"
                  />
                </div>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B8502E] cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E6E1D9] text-xs text-[#66625B] uppercase">
                      <th className="py-3">Product</th>
                      <th className="py-3">Category</th>
                      <th className="py-3">Price</th>
                      <th className="py-3">Stock</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFEA]">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-[#FAF8F5]/60">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-14 rounded-xl overflow-hidden bg-[#F3EFEA] shrink-0">
                              <Image
                                src={prod.images?.[0]}
                                alt={prod.name}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#121212] truncate max-w-xs">
                                {prod.name}
                              </p>
                              <p className="text-xs text-[#66625B]">
                                {prod.brand} • {prod.sku}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 text-xs text-[#66625B]">{prod.categoryName}</td>
                        <td className="py-3.5 font-semibold">
                          {formatPrice(prod.price)}
                          {prod.originalPrice > prod.price && (
                            <span className="block text-xs text-[#8C867C] line-through font-normal">
                              {formatPrice(prod.originalPrice)}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              prod.stock <= 0
                                ? 'bg-red-100 text-red-700'
                                : prod.stock <= 10
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {prod.stock} units
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProduct(prod)}
                              className="p-2 rounded-xl border border-[#E6E1D9] hover:border-[#121212] text-[#121212] cursor-pointer"
                              title="Edit product"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(prod.id)}
                              className="p-2 rounded-xl border border-[#E6E1D9] hover:border-red-500 text-red-600 cursor-pointer"
                              title="Delete product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================
              3. CATEGORY MANAGEMENT (CRUD)
          ================================================================= */}
          {activeSection === 'categories' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#66625B]">
                  Organize storefront departments and featured navigation cards.
                </p>
                <button
                  type="button"
                  onClick={openCreateCategory}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Category
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {categoryBreakdown.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-white rounded-3xl border border-[#E6E1D9] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-40 bg-[#F3EFEA]">
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="400px"
                          className="object-cover"
                        />
                      </div>
                      <div className="p-5">
                        <span className="text-[11px] uppercase tracking-widest text-[#B8502E] font-semibold">
                          {cat.count} Products
                        </span>
                        <h3 className="font-editorial text-2xl font-semibold mt-0.5">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-[#66625B] mt-1">{cat.tagline}</p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[#F3EFEA] flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        className="inline-flex items-center gap-1 font-semibold text-[#121212] hover:text-[#B8502E] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.id)}
                        className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =================================================================
              4. ORDER MANAGEMENT
          ================================================================= */}
          {activeSection === 'orders' && (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                        orderFilter === st
                          ? 'bg-[#121212] text-white'
                          : 'bg-[#FAF8F5] border border-[#E6E1D9] text-[#121212]'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E6E1D9] text-xs text-[#66625B] uppercase">
                      <th className="py-3">Order ID</th>
                      <th className="py-3">Client</th>
                      <th className="py-3">Date</th>
                      <th className="py-3">Items</th>
                      <th className="py-3">Total</th>
                      <th className="py-3">Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFEA]">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-4 font-bold">{ord.id}</td>
                        <td className="py-4">
                          <p className="font-semibold text-[#121212]">{ord.customerName}</p>
                          <p className="text-xs text-[#66625B]">{ord.customerEmail}</p>
                        </td>
                        <td className="py-4 text-xs text-[#66625B]">{ord.date}</td>
                        <td className="py-4 text-xs">
                          {ord.items.reduce((s, i) => s + i.quantity, 0)} pcs
                        </td>
                        <td className="py-4 font-bold">{formatPrice(ord.total)}</td>
                        <td className="py-4">
                          <select
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                            className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-xs font-semibold outline-none cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================
              5. CUSTOMER MANAGEMENT
          ================================================================= */}
          {activeSection === 'customers' && (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-5">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-[#66625B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search clients by name or email..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FAF8F5] border border-[#E6E1D9] text-xs sm:text-sm outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E6E1D9] text-xs text-[#66625B] uppercase">
                      <th className="py-3">Client</th>
                      <th className="py-3">Tier</th>
                      <th className="py-3">Location</th>
                      <th className="py-3">Orders</th>
                      <th className="py-3 text-right">Lifetime Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFEA]">
                    {filteredCustomers.map((cust) => (
                      <tr key={cust.id}>
                        <td className="py-4">
                          <p className="font-semibold text-[#121212]">{cust.name}</p>
                          <p className="text-xs text-[#66625B]">{cust.email}</p>
                        </td>
                        <td className="py-4">
                          <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E6E1D9] text-xs font-semibold">
                            {cust.tier}
                          </span>
                        </td>
                        <td className="py-4 text-xs text-[#66625B]">{cust.location}</td>
                        <td className="py-4 font-medium">{cust.ordersCount}</td>
                        <td className="py-4 text-right font-bold">
                          {formatPrice(cust.totalSpent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================
              6. COUPON MANAGEMENT
          ================================================================= */}
          {activeSection === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-semibold">Active Promotional Codes</h2>
                <div className="space-y-3">
                  {coupons.map((cpn) => (
                    <div
                      key={cpn.id}
                      className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6E1D9] flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm px-2.5 py-1 rounded bg-[#121212] text-white">
                            {cpn.code}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              cpn.active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-neutral-200 text-neutral-600'
                            }`}
                          >
                            {cpn.active ? 'Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="text-xs text-[#121212] font-medium mt-1.5">
                          {cpn.description}
                        </p>
                        <p className="text-[11px] text-[#66625B]">
                          Min order: {formatPrice(cpn.minOrder)} • Redeemed {cpn.usageCount} times
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCoupon(cpn.id)}
                          className="px-3.5 py-1.5 rounded-full border border-[#E6E1D9] bg-white text-xs font-semibold cursor-pointer hover:border-[#121212]"
                        >
                          {cpn.active ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCoupon(cpn.id)}
                          className="p-2 rounded-full text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Delete coupon"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={couponForm.handleSubmit(onAddCoupon)}
                className="lg:col-span-5 bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-4"
              >
                <h2 className="font-editorial text-2xl font-semibold">Create Promo Code</h2>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Code *
                  </label>
                  <input
                    placeholder="SPRING25"
                    {...couponForm.register('code', { required: true })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm uppercase outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                      Discount Type
                    </label>
                    <select
                      {...couponForm.register('type')}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                      <option value="shipping">Free Shipping</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                      Value
                    </label>
                    <input
                      type="number"
                      {...couponForm.register('value', { required: true })}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Minimum Order (₹)
                  </label>
                  <input
                    type="number"
                    {...couponForm.register('minOrder')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Description
                  </label>
                  <input
                    placeholder="25% off Spring capsule orders"
                    {...couponForm.register('description', { required: true })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#B8502E] cursor-pointer"
                >
                  Publish Promo Code
                </button>
              </form>
            </div>
          )}

          {/* =================================================================
              7. INVENTORY MANAGEMENT
          ================================================================= */}
          {activeSection === 'inventory' && (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {[
                    { id: 'all', label: `All SKUs (${products.length})` },
                    {
                      id: 'low',
                      label: `Low Stock (${products.filter((p) => p.stock > 0 && p.stock <= 10).length})`,
                    },
                    {
                      id: 'out',
                      label: `Sold Out (${products.filter((p) => p.stock <= 0).length})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setInventoryFilter(tab.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                        inventoryFilter === tab.id
                          ? 'bg-[#121212] text-white'
                          : 'bg-[#FAF8F5] border border-[#E6E1D9]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E6E1D9] text-xs text-[#66625B] uppercase">
                      <th className="py-3">SKU</th>
                      <th className="py-3">Product</th>
                      <th className="py-3">Current Stock</th>
                      <th className="py-3 text-right">Quick Replenish</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFEA]">
                    {filteredInventory.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3.5 font-mono text-xs text-[#66625B]">{p.sku}</td>
                        <td className="py-3.5 font-semibold">{p.name}</td>
                        <td className="py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              p.stock <= 0
                                ? 'bg-red-100 text-red-700'
                                : p.stock <= 10
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {p.stock} units
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })
                              }
                              className="px-2.5 py-1 rounded-lg border border-[#E6E1D9] hover:border-[#121212] text-xs font-semibold cursor-pointer"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              onClick={() => updateProduct(p.id, { stock: p.stock + 5 })}
                              className="px-2.5 py-1 rounded-lg border border-[#E6E1D9] hover:border-[#121212] text-xs font-semibold cursor-pointer"
                            >
                              +5
                            </button>
                            <button
                              type="button"
                              onClick={() => updateProduct(p.id, { stock: p.stock + 25 })}
                              className="px-3 py-1 rounded-lg bg-[#121212] text-white text-xs font-semibold hover:bg-[#B8502E] cursor-pointer"
                            >
                              +25 Restock
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================
              8. WEBSITE SETTINGS
          ================================================================= */}
          {activeSection === 'settings' && (
            <form
              onSubmit={settingsForm.handleSubmit((vals) =>
                updateSettings({
                  ...vals,
                  freeShippingThreshold: Number(vals.freeShippingThreshold),
                  standardShippingFee: Number(vals.standardShippingFee),
                  expressShippingFee: Number(vals.expressShippingFee),
                })
              )}
              className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 max-w-3xl space-y-6"
            >
              <div>
                <h2 className="font-editorial text-2xl font-semibold">
                  Global Storefront Configuration
                </h2>
                <p className="text-xs text-[#66625B] mt-0.5">
                  Updates synchronize live across the header, announcement bar, and checkout
                  calculations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Brand Name
                  </label>
                  <input
                    {...settingsForm.register('storeName')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Concierge Support Email
                  </label>
                  <input
                    {...settingsForm.register('supportEmail')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Top Announcement Bar Text
                  </label>
                  <input
                    {...settingsForm.register('announcementText')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    {...settingsForm.register('freeShippingThreshold')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Standard Shipping Fee (₹)
                  </label>
                  <input
                    type="number"
                    {...settingsForm.register('standardShippingFee')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F3EFEA]">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#B8502E] cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Save Configuration
                </button>

                <button
                  type="button"
                  onClick={() => {
                    localStorage.clear();
                    showToast('Local demo state reset. Reloading...', 'info');
                    setTimeout(() => window.location.reload(), 700);
                  }}
                  className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  Reset Store to Factory Demo Data
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Product Create/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-[#E6E1D9] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E1D9]">
              <h3 className="font-editorial text-2xl font-semibold">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#F3EFEA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={productForm.handleSubmit(onSaveProduct)}
              className="mt-5 space-y-4 text-sm"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                  Product Name *
                </label>
                <input
                  {...productForm.register('name', { required: true })}
                  placeholder="Sculpted Wool Trench Coat"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Brand
                  </label>
                  <select
                    {...productForm.register('brand')}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                  >
                    {BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Category
                  </label>
                  <select
                    {...productForm.register('category')}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    {...productForm.register('price', { required: true })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Compare At (₹)
                  </label>
                  <input
                    type="number"
                    {...productForm.register('originalPrice')}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    {...productForm.register('stock', { required: true })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    SKU
                  </label>
                  <input
                    {...productForm.register('sku')}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                    Badge Label
                  </label>
                  <input
                    {...productForm.register('badge')}
                    placeholder="New Arrival"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                  Primary Image URL (Unsplash)
                </label>
                <input
                  {...productForm.register('imageUrl')}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  {...productForm.register('description')}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    {...productForm.register('isFeatured')}
                    className="accent-[#121212]"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    {...productForm.register('isBestSeller')}
                    className="accent-[#121212]"
                  />
                  Best Seller Badge
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-[#F3EFEA]">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-[#E6E1D9] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B8502E] cursor-pointer"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Create/Edit Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#E6E1D9] shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E1D9]">
              <h3 className="font-editorial text-2xl font-semibold">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#F3EFEA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={categoryForm.handleSubmit(onSaveCategory)}
              className="mt-5 space-y-4 text-sm"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                  Category Name *
                </label>
                <input
                  {...categoryForm.register('name', { required: true })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                  Short Tagline
                </label>
                <input
                  {...categoryForm.register('tagline')}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                  Cover Image URL
                </label>
                <input
                  {...categoryForm.register('image')}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  {...categoryForm.register('description')}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-[#E6E1D9] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
