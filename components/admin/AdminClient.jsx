'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { StoreImage } from '@/components/ui/StoreImage';
import { useSearchParams, useRouter } from 'next/navigation';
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
  IndianRupee,
  AlertTriangle,
  X,
  Menu,
  Store,
  CheckCircle2,
  Eye,
  Database,
  RefreshCw,
  Download,
  Bell,
  BarChart3,
  Activity,
  Copy,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AdminInbox } from '@/components/admin/AdminInbox';
import { formatPrice, getDiscountPercentage } from '@/utils/formatters';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const NAV_GROUPS = [
  {
    title: 'Analytics',
    items: [{ id: 'overview', label: 'Executive Overview', icon: LayoutDashboard }],
  },
  {
    title: 'Catalog & Stock',
    items: [
      { id: 'products', label: 'Products', icon: Package, badgeKey: 'products' },
      { id: 'categories', label: 'Categories', icon: Layers, badgeKey: 'categories' },
      { id: 'inventory', label: 'Inventory Control', icon: Boxes, badgeKey: 'lowStock' },
    ],
  },
  {
    title: 'Sales & CRM',
    items: [
      { id: 'orders', label: 'Orders', icon: ShoppingCart, badgeKey: 'pendingOrders' },
      { id: 'customers', label: 'Customers', icon: Users, badgeKey: 'customers' },
      { id: 'coupons', label: 'Promotions', icon: TicketPercent, badgeKey: 'coupons' },
      { id: 'subscribers', label: 'Newsletter', icon: Mail },
      { id: 'inquiries', label: 'Messages', icon: MessageSquare },
    ],
  },
  {
    title: 'System',
    items: [{ id: 'settings', label: 'Store Settings', icon: Settings }],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function AdminClient() {
  const {
    products,
    categories,
    dynamicBrands,
    orders,
    customers,
    coupons,
    settings,
    user,
    logout,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateOrderStatus,
    deleteOrder,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    deleteCustomer,
    updateSettings,
    showToast,
    dbConnected,
    dbSyncing,
    refreshFromDB,
    seedProductsToDB,
  } = useStore();

  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ALL_NAV_ITEMS.some((n) => n.id === tab)) {
      setActiveSection(tab);
    }
  }, [searchParams]);

  // Chart & Period Controls
  const [periodRange, setPeriodRange] = useState('12M'); // '6M' | '12M'
  const [chartMetric, setChartMetric] = useState('revenue'); // 'revenue' | 'orders'
  const [chartStyle, setChartStyle] = useState('area'); // 'area' | 'bar'
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(null);

  // Filters & Modals
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [productStockFilter, setProductStockFilter] = useState('all'); // 'all' | 'in' | 'low' | 'out'
  const [editingProduct, setEditingProduct] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [orderFilter, setOrderFilter] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');

  const [customerSearch, setCustomerSearch] = useState('');
  const [customerTierFilter, setCustomerTierFilter] = useState('All');

  const [inventoryFilter, setInventoryFilter] = useState('all'); // 'all' | 'low' | 'out'
  const [inventorySearch, setInventorySearch] = useState('');

  // 100% Dynamic Metrics Computed Directly from MongoDB Collections
  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled'),
    [orders]
  );

  const liveOrdersRevenue = useMemo(
    () => validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [validOrders]
  );

  // The last 6 or 12 calendar months, ending with this one
  const chartSeries = useMemo(() => {
    const now = new Date();
    const length = periodRange === '6M' ? 6 : 12;
    const buckets = Array.from({ length }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (length - 1 - i), 1);
      return {
        key: `${d.getFullYear()}-${d.getMonth()}`,
        month: MONTH_NAMES[d.getMonth()],
        year: d.getFullYear(),
        revenue: 0,
        orders: 0,
      };
    });
    const byKey = new Map(buckets.map((b) => [b.key, b]));
    validOrders.forEach((ord) => {
      const d = new Date(ord.createdAt || ord.date);
      const bucket = byKey.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (!bucket) return;
      bucket.revenue += Number(ord.total) || 0;
      bucket.orders += 1;
    });
    return buckets;
  }, [periodRange, validOrders]);

  const peakMonthData = useMemo(() => {
    if (!chartSeries.length) return { month: '—', revenue: 0, orders: 0 };
    return chartSeries.reduce((best, cur) =>
      (chartMetric === 'revenue' ? cur.revenue : cur.orders) >
      (chartMetric === 'revenue' ? best.revenue : best.orders)
        ? cur
        : best
    );
  }, [chartSeries, chartMetric]);

  const annualRevenue = liveOrdersRevenue;

  const avgOrderValue = useMemo(() => {
    if (!validOrders.length) return 0;
    return Math.round(liveOrdersRevenue / validOrders.length);
  }, [validOrders.length, liveOrdersRevenue]);

  const inventoryValuation = useMemo(
    () => products.reduce((sum, p) => sum + (Number(p.price) || 0) * (Number(p.stock) || 0), 0),
    [products]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 10),
    [products]
  );

  const outOfStockCount = useMemo(
    () => products.filter((p) => p.stock <= 0).length,
    [products]
  );

  const activePendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length,
    [orders]
  );

  const deliveredRate = useMemo(() => {
    if (!orders.length) return 0;
    return Math.round(
      (orders.filter((o) => o.status === 'Delivered').length / orders.length) * 100
    );
  }, [orders]);

  const topProducts = useMemo(() => {
    const sold = new Map();
    validOrders.forEach((o) =>
      o.items?.forEach((i) => sold.set(i.productId, (sold.get(i.productId) || 0) + i.quantity))
    );
    return products
      .map((p) => ({ ...p, sold: sold.get(p.id) || 0 }))
      .filter((p) => p.sold > 0)
      .sort((x, y) => y.sold - x.sold)
      .slice(0, 5);
  }, [products, validOrders]);

  const categoryBreakdown = useMemo(() => {
    return categories.map((cat) => {
      const catProds = products.filter((p) => p.category === cat.slug);
      const count = catProds.length;
      const stockUnits = catProds.reduce((s, p) => s + (p.stock || 0), 0);
      const pct = products.length ? Math.round((count / products.length) * 100) : 0;
      return { ...cat, count, stockUnits, pct };
    });
  }, [categories, products]);

  const orderStatusBreakdown = useMemo(() => {
    const statuses = [
      { label: 'Delivered', color: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700' },
      { label: 'Shipped', color: 'bg-blue-500', pill: 'bg-blue-50 text-blue-700' },
      { label: 'Processing', color: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700' },
      { label: 'Pending', color: 'bg-slate-400', pill: 'bg-slate-100 text-slate-700' },
      { label: 'Cancelled', color: 'bg-rose-500', pill: 'bg-rose-50 text-rose-700' },
    ];
    return statuses.map((s) => {
      const count = orders.filter((o) => o.status === s.label).length;
      const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
      return { ...s, count, pct };
    });
  }, [orders]);

  const badgeCounts = {
    products: products.length,
    categories: categories.length,
    lowStock: lowStockProducts.length,
    pendingOrders: activePendingOrdersCount,
    customers: customers.length,
    coupons: coupons.filter((c) => c.active).length,
  };

  // Quotes every cell, and stops customer text such as "=HYPERLINK(...)" running as a formula.
  const downloadCSV = (name, headers, rows) => {
    const cell = (value) => {
      const raw = String(value ?? '');
      const safe = typeof value !== 'number' && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const csv = [headers, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
    const filename = `maison-vera-${name}-${new Date().toISOString().split('T')[0]}.csv`;
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`);
  };

  const handleExportCSV = (type = 'products') => {
    if (type === 'orders') {
      downloadCSV(
        'orders',
        ['Order ID', 'Customer', 'Email', 'Phone', 'Date', 'Status', 'Payment', 'Coupon', 'Discount INR', 'Delivery INR', 'Total INR', 'Shipping Address'],
        orders.map((o) => [o.id, o.customerName, o.customerEmail, o.customerPhone, o.date, o.status, o.paymentStatus, o.couponCode, o.discount || 0, o.shipping || 0, o.total, o.shippingAddress])
      );
    } else {
      downloadCSV(
        'products',
        ['SKU', 'Name', 'Brand', 'Category', 'Price INR', 'Stock', 'Rating', 'Featured'],
        products.map((p) => [p.sku, p.name, p.brand, p.categoryName, p.price, p.stock, p.reviewsCount ? p.rating : '', p.isFeatured ? 'Yes' : 'No'])
      );
    }
  };

  // Product Form (Full MongoDB Schema Support)
  const productForm = useForm();
  const watchedImageUrl = productForm.watch('imageUrl');

  const openCreateProduct = () => {
    setEditingProduct(null);
    productForm.reset({
      name: '',
      brand: 'Maison Véra',
      category: categories[0]?.slug || '',
      price: '',
      originalPrice: '',
      stock: 0,
      sku: `MV-${Math.floor(1000 + Math.random() * 9000)}`,
      badge: '',
      imageUrl: '',
      galleryUrls: '',
      sizesText: '',
      colorsText: '',
      specsText: '',
      shortDescription: '',
      description: '',
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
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
      galleryUrls: (prod.images?.slice(1) || []).join('\n'),
      sizesText: (prod.sizes || []).join(', '),
      colorsText: (prod.colors || [])
        .map((c) => `${c.name}:${c.hex || '#141414'}`)
        .join(', '),
      specsText: (prod.specifications || [])
        .map((s) => `${s.label}: ${s.value}`)
        .join('\n'),
      shortDescription: prod.shortDescription || '',
      description: prod.description || prod.shortDescription || '',
      isFeatured: Boolean(prod.isFeatured),
      isBestSeller: Boolean(prod.isBestSeller),
      isNewArrival: prod.isNewArrival !== undefined ? Boolean(prod.isNewArrival) : false,
    });
    setProductModalOpen(true);
  };

  const onSaveProduct = async (values) => {
    const extraImages = (values.galleryUrls || '')
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);

    const images = [values.imageUrl?.trim(), ...extraImages].filter(Boolean);

    const sizes = (values.sizesText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const colors = (values.colorsText || '')
      .split(',')
      .map((entry) => {
        const [rawName, rawHex] = entry.split(':');
        const name = (rawName || '').trim();
        if (!name) return null;
        return { name, hex: (rawHex || '#141414').trim() };
      })
      .filter(Boolean);

    const specifications = (values.specsText || '')
      .split('\n')
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx === -1) return null;
        const label = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        return label && value ? { label, value } : null;
      })
      .filter(Boolean);

    const payload = {
      name: values.name,
      brand: values.brand,
      category: values.category,
      price: Number(values.price),
      originalPrice: values.originalPrice ? Number(values.originalPrice) : null,
      stock: Number(values.stock),
      sku: values.sku,
      badge: values.badge,
      shortDescription:
        values.shortDescription?.trim() || values.description?.slice(0, 120) || '',
      description: values.description,
      isFeatured: Boolean(values.isFeatured),
      isBestSeller: Boolean(values.isBestSeller),
      isNewArrival: Boolean(values.isNewArrival),
      images: images.length ? images : editingProduct?.images,
      sizes: sizes.length ? sizes : ['One Size'],
      colors,
      specifications,
    };

    // An order may have changed the stock while this form was open, so only send it when edited.
    if (editingProduct && payload.stock === editingProduct.stock) delete payload.stock;

    const saved = editingProduct
      ? await updateProduct(editingProduct.id, payload)
      : await addProduct(payload).catch(() => null);
    if (saved) setProductModalOpen(false);
  };

  // Category Form
  const categoryForm = useForm();
  const openCreateCategory = () => {
    setEditingCategory(null);
    categoryForm.reset({
      name: '',
      tagline: '',
      description: '',
      image: '',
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
      value: 10,
      minOrder: 0,
      description: '',
      expiresAt: '',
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

  // Filtered Lists
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCategoryFilter !== 'all' && p.category !== productCategoryFilter) {
        return false;
      }
      if (productStockFilter === 'in' && p.stock <= 10) return false;
      if (productStockFilter === 'low' && (p.stock <= 0 || p.stock > 10)) return false;
      if (productStockFilter === 'out' && p.stock > 0) return false;

      const q = productSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q)
      );
    });
  }, [products, productCategoryFilter, productStockFilter, productSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = orderFilter === 'All' ? true : o.status === orderFilter;
      if (!matchesStatus) return false;
      const q = orderSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName?.toLowerCase().includes(q) ||
        o.customerEmail?.toLowerCase().includes(q) ||
        o.customerPhone?.toLowerCase().includes(q) ||
        o.shippingAddress?.toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (customerTierFilter !== 'All' && c.tier !== customerTierFilter) return false;
      const q = customerSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q)
      );
    });
  }, [customers, customerTierFilter, customerSearch]);

  const filteredInventory = useMemo(() => {
    return products.filter((p) => {
      if (inventoryFilter === 'out' && p.stock > 0) return false;
      if (inventoryFilter === 'low' && (p.stock <= 0 || p.stock > 10)) return false;
      const q = inventorySearch.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q)
      );
    });
  }, [products, inventoryFilter, inventorySearch]);

  const statusColorClass = (status) => {
    const map = {
      Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Shipped: 'bg-blue-50 text-blue-700 border-blue-200',
      Processing: 'bg-amber-50 text-amber-700 border-amber-200',
      Pending: 'bg-slate-100 text-slate-700 border-slate-200',
      Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  // SVG Area Chart Geometry
  const maxChartVal = Math.max(
    1,
    ...chartSeries.map((d) => (chartMetric === 'revenue' ? d.revenue : d.orders))
  );

  const svgPoints = useMemo(() => {
    const width = 720;
    const height = 210;
    const padX = 24;
    const padY = 22;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    return chartSeries.map((item, idx) => {
      const val = chartMetric === 'revenue' ? item.revenue : item.orders;
      const x =
        chartSeries.length > 1
          ? padX + (idx / (chartSeries.length - 1)) * usableW
          : width / 2;
      const y = padY + usableH - (val / maxChartVal) * usableH;
      return { x, y, item, val };
    });
  }, [chartSeries, chartMetric, maxChartVal]);

  const linePath = useMemo(() => {
    if (!svgPoints.length) return '';
    return svgPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
  }, [svgPoints]);

  const areaPath = useMemo(() => {
    if (!svgPoints.length) return '';
    const first = svgPoints[0];
    const last = svgPoints[svgPoints.length - 1];
    return `${linePath} L ${last.x} 195 L ${first.x} 195 Z`;
  }, [svgPoints, linePath]);

  const currentNavMeta = ALL_NAV_ITEMS.find((i) => i.id === activeSection);
  const totalAlerts = activePendingOrdersCount + lowStockProducts.length;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-[65] bg-black/50 backdrop-blur-2xs lg:hidden"
        />
      )}

      {/* =====================================================================
          EXECUTIVE SIDEBAR
      ===================================================================== */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] w-68 bg-[#0E1015] text-slate-100 flex flex-col justify-between transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 border-r border-white/8 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 overflow-y-auto space-y-6">
          {/* Brand Logo */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <Link href="/" className="flex items-center gap-3 group">
              <span className="w-9 h-9 rounded-xl bg-linear-to-br from-gold-deep to-[#913A1D] text-white flex items-center justify-center font-editorial font-bold text-xl shadow-md">
                V
              </span>
              <div>
                <p className="font-editorial text-lg font-bold tracking-[0.14em] text-white leading-none">
                  MAISON VÉRA
                </p>
                <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400 mt-1">
                  Enterprise Console
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Grouped Navigation */}
          <div className="space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <p className="px-3 mb-2 text-[10px] uppercase tracking-[0.18em] text-slate-500 font-bold">
                  {group.title}
                </p>
                <nav className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    const badgeVal = item.badgeKey ? badgeCounts[item.badgeKey] : null;
                    const isWarningBadge =
                      item.badgeKey === 'lowStock' && badgeVal > 0;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-white text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:bg-white/6 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`w-4 h-4 ${
                              active ? 'text-gold-deep' : 'text-slate-400'
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>

                        {badgeVal !== null && badgeVal !== undefined && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              active
                                ? 'bg-slate-900 text-white'
                                : isWarningBadge
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-white/8 text-slate-300'
                            }`}
                          >
                            {badgeVal}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Footer: MongoDB Health + Operator + Storefront */}
        <div className="p-4 border-t border-white/10 bg-[#0A0C10] space-y-3">
          {/* MongoDB Health Card */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/8 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  dbConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white truncate">
                  {dbConnected ? 'MongoDB Connected' : 'MongoDB Standby'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {dbConnected
                    ? `${products.length} products • ${categories.length} categories`
                    : 'Set MONGODB_URI in .env.local'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => refreshFromDB(true)}
              title="Sync with MongoDB"
              className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dbSyncing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Admin Identity & Live Storefront */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {(user?.name || 'Admin').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user?.name || 'Store Administrator'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">Super Admin</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/"
                title="Open Live Storefront"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gold-deep hover:bg-charcoal text-white text-[11px] font-semibold transition-colors"
              >
                Store <ArrowUpRight className="w-3 h-3" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push('/login');
                }}
                title="Sign Out of Admin"
                className="p-1.5 rounded-lg bg-white/8 hover:bg-rose-600/80 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* =====================================================================
          MAIN WORKSPACE
      ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Executive Command Bar */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-700"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
                  {currentNavMeta?.label || 'Dashboard'}
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    dbConnected
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-amber-50 border-amber-200 text-amber-700'
                  }`}
                >
                  <Database className="w-3 h-3" />
                  {dbConnected ? 'MongoDB Live' : 'MongoDB Offline'}
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-400 truncate">
                Maison Véra Operations • Real-time INR Commerce & Inventory Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* CSV Export */}
            <button
              type="button"
              onClick={() =>
                handleExportCSV(activeSection === 'orders' ? 'orders' : 'products')
              }
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200/80 flex items-center justify-center text-slate-700 cursor-pointer transition-colors"
              >
                <Bell className="w-4 h-4" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-gold-deep text-white text-[9px] font-bold flex items-center justify-center">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">
                      Operations Alerts ({totalAlerts})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                    {activePendingOrdersCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSection('orders');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-blue-50/70 hover:bg-blue-50 border border-blue-100 text-blue-900 cursor-pointer"
                      >
                        <p className="font-bold">
                          {activePendingOrdersCount} Active Orders Awaiting Fulfillment
                        </p>
                        <p className="text-[11px] text-blue-700 mt-0.5">
                          Click to review & dispatch orders →
                        </p>
                      </button>
                    )}

                    {lowStockProducts.slice(0, 4).map((lp) => (
                      <button
                        key={lp.id}
                        type="button"
                        onClick={() => {
                          setActiveSection('inventory');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-50 border border-amber-100 text-amber-900 cursor-pointer"
                      >
                        <p className="font-bold truncate">{lp.name}</p>
                        <p className="text-[11px] text-amber-700 mt-0.5">
                          {lp.stock <= 0 ? 'Out of stock (0 units)' : `Low stock: ${lp.stock} left`}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Add Product */}
            <button
              type="button"
              onClick={() => {
                setActiveSection('products');
                openCreateProduct();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Add Product
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Global MongoDB Database Status / Empty-DB Quick Seeder */}
          {!dbConnected ? (
            <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 text-amber-950 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>MongoDB Database Offline:</strong> Paste your MongoDB Atlas or local
                  connection string into <code>.env.local</code> (<code>MONGODB_URI=...</code>) so
                  all Products, Categories, Orders, Customers, Coupons, and Settings persist in
                  MongoDB.
                </span>
              </div>
              <button
                type="button"
                disabled={dbSyncing}
                onClick={() => refreshFromDB(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer hover:bg-gold-deep disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${dbSyncing ? 'animate-spin' : ''}`} />
                Connect MongoDB
              </button>
            </div>
          ) : products.length === 0 && categories.length === 0 ? (
            <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/90 text-emerald-950 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  <strong>MongoDB Connected (Empty Database):</strong> Create your own Categories
                  and Products from scratch, or click <strong>Seed Sample Data</strong> to populate
                  products marked [Demo]. This is off on the live store.
                </span>
              </div>
              <button
                type="button"
                disabled={dbSyncing}
                onClick={seedProductsToDB}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer hover:bg-gold-deep disabled:opacity-50"
              >
                Add demo data
              </button>
            </div>
          ) : null}

          {/* =================================================================
              1. EXECUTIVE OVERVIEW & ANALYTICS
          ================================================================= */}
          {activeSection === 'overview' && (
            <>
              {/* 4 Executive KPI Cards (100% Real MongoDB Data) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                {[
                  {
                    label: 'Order Value',
                    value: formatPrice(annualRevenue),
                    sub: `Avg Order Value: ${formatPrice(avgOrderValue)}`,
                    badge: `${validOrders.length} orders`,
                    icon: IndianRupee,
                    iconBg: 'bg-emerald-500/10 text-emerald-600',
                  },
                  {
                    label: 'Total Orders',
                    value: orders.length.toLocaleString(),
                    sub: `${deliveredRate}% delivered`,
                    badge: `${activePendingOrdersCount} Active`,
                    icon: ShoppingCart,
                    iconBg: 'bg-blue-500/10 text-blue-600',
                  },
                  {
                    label: 'Customers',
                    value: customers.length.toLocaleString(),
                    sub: `${customers.filter((c) => c.ordersCount > 1).length} have ordered more than once`,
                    badge: `${coupons.filter((c) => c.active).length} Promos`,
                    icon: Users,
                    iconBg: 'bg-violet-500/10 text-violet-600',
                  },
                  {
                    label: 'Catalog Inventory Value',
                    value: formatPrice(inventoryValuation),
                    sub: `${products.length} Products • ${categories.length} Categories`,
                    badge: `${products.length - outOfStockCount} In Stock`,
                    icon: Package,
                    iconBg: 'bg-gold/10 text-gold-deep',
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-sm transition-shadow flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500">
                          {kpi.label}
                        </span>
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.iconBg}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>

                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
                            {kpi.value}
                          </p>
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                            {kpi.badge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{kpi.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Revenue Analytics Chart + Order Pipeline */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Revenue & Volume Chart Card */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Revenue & Order Analytics
                      </h2>
                      <p className="text-xs text-slate-500">
                        Order value and number of orders by month, without cancelled orders
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Period Toggle */}
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                        {['6M', '12M'].map((rng) => (
                          <button
                            key={rng}
                            type="button"
                            onClick={() => setPeriodRange(rng)}
                            className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                              periodRange === rng
                                ? 'bg-white text-slate-900 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            {rng}
                          </button>
                        ))}
                      </div>

                      {/* Metric Toggle */}
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setChartMetric('revenue')}
                          className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                            chartMetric === 'revenue'
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          Revenue (₹)
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartMetric('orders')}
                          className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                            chartMetric === 'orders'
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          Orders
                        </button>
                      </div>

                      {/* Style Toggle */}
                      <div className="inline-flex rounded-xl bg-slate-100 p-1">
                        <button
                          type="button"
                          onClick={() => setChartStyle('area')}
                          title="Area Line Chart"
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            chartStyle === 'area'
                              ? 'bg-white text-slate-900 shadow-2xs'
                              : 'text-slate-500'
                          }`}
                        >
                          <Activity className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartStyle('bar')}
                          title="Bar Chart"
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            chartStyle === 'bar'
                              ? 'bg-white text-slate-900 shadow-2xs'
                              : 'text-slate-500'
                          }`}
                        >
                          <BarChart3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Chart Summary Strip */}
                  <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div>
                      <p className="text-slate-400 font-medium">Period Total</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {chartMetric === 'revenue'
                          ? formatPrice(chartSeries.reduce((s, d) => s + d.revenue, 0))
                          : `${chartSeries.reduce((s, d) => s + d.orders, 0).toLocaleString()} orders`}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Monthly Average</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {chartMetric === 'revenue'
                          ? formatPrice(
                              Math.round(
                                chartSeries.reduce((s, d) => s + d.revenue, 0) /
                                  chartSeries.length
                              )
                            )
                          : `${Math.round(
                              chartSeries.reduce((s, d) => s + d.orders, 0) / chartSeries.length
                            )} orders/mo`}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">
                        Peak Month ({peakMonthData.month})
                      </p>
                      <p className="text-sm font-bold text-emerald-700 mt-0.5">
                        {chartMetric === 'revenue'
                          ? formatPrice(peakMonthData.revenue)
                          : `${peakMonthData.orders} orders`}
                      </p>
                    </div>
                  </div>

                  {/* Visual Chart Area */}
                  {chartStyle === 'area' ? (
                    <div className="relative pt-2">
                      <svg
                        viewBox="0 0 720 220"
                        className="w-full h-56 overflow-visible"
                        aria-label="Sales analytics chart"
                      >
                        <defs>
                          <linearGradient id="mvAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#B8502E" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#B8502E" stopOpacity="0.01" />
                          </linearGradient>
                        </defs>

                        {/* Horizontal Grid Lines */}
                        {[35, 88, 141, 195].map((gy) => (
                          <line
                            key={gy}
                            x1="20"
                            y1={gy}
                            x2="700"
                            y2={gy}
                            stroke="#E2E8F0"
                            strokeDasharray="4 4"
                            strokeWidth="1"
                          />
                        ))}

                        {/* Gradient Fill & Stroke */}
                        <path d={areaPath} fill="url(#mvAreaGrad)" />
                        <path
                          d={linePath}
                          fill="none"
                          stroke="#B8502E"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Data Points & Labels */}
                        {svgPoints.map((pt, idx) => {
                          const isHovered = hoveredMonthIdx === idx;
                          return (
                            <g
                              key={pt.item.key}
                              onMouseEnter={() => setHoveredMonthIdx(idx)}
                              onMouseLeave={() => setHoveredMonthIdx(null)}
                              className="cursor-pointer"
                            >
                              {isHovered && (
                                <line
                                  x1={pt.x}
                                  y1={22}
                                  x2={pt.x}
                                  y2={195}
                                  stroke="#0F172A"
                                  strokeWidth="1"
                                  strokeDasharray="3 3"
                                />
                              )}
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={isHovered ? 6 : 4}
                                fill={isHovered ? '#0F172A' : '#FFFFFF'}
                                stroke="#B8502E"
                                strokeWidth="2.5"
                              />
                              <text
                                x={pt.x}
                                y={214}
                                textAnchor="middle"
                                className="fill-slate-400 text-[11px] font-semibold"
                              >
                                {pt.item.month}
                              </text>
                            </g>
                          );
                        })}
                      </svg>

                      {/* Floating Tooltip Info */}
                      {hoveredMonthIdx !== null && svgPoints[hoveredMonthIdx] && (
                        <div className="mt-2 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs inline-flex items-center gap-3">
                          <span className="font-bold text-gold">
                            {svgPoints[hoveredMonthIdx].item.month}{' '}
                            {svgPoints[hoveredMonthIdx].item.year}
                          </span>
                          <span>
                            Revenue:{' '}
                            <strong>
                              {formatPrice(svgPoints[hoveredMonthIdx].item.revenue)}
                            </strong>
                          </span>
                          <span>•</span>
                          <span>
                            Orders:{' '}
                            <strong>{svgPoints[hoveredMonthIdx].item.orders}</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div className="h-52 flex items-end justify-between gap-2 sm:gap-3 pt-6 border-b border-slate-100 pb-3">
                        {chartSeries.map((item) => {
                          const val = chartMetric === 'revenue' ? item.revenue : item.orders;
                          const heightPct = Math.round((val / maxChartVal) * 100);
                          return (
                            <div
                              key={item.key}
                              className="flex-1 flex flex-col items-center justify-end h-full group relative"
                            >
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 bg-slate-900 text-white text-[10px] font-semibold px-2 py-1 rounded-md whitespace-nowrap pointer-events-none z-10">
                                {chartMetric === 'revenue'
                                  ? formatPrice(item.revenue)
                                  : `${item.orders} orders`}
                              </div>
                              <div
                                style={{ height: `${heightPct}%` }}
                                className="w-full max-w-8 rounded-t-lg bg-slate-900 group-hover:bg-gold-deep transition-all duration-300"
                              />
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex justify-between gap-2 pt-2 text-[11px] text-slate-400 font-semibold">
                        {chartSeries.map((item) => (
                          <span key={item.key} className="flex-1 text-center">
                            {item.month}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Order Fulfillment Pipeline + Department Mix */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Order Fulfillment Pipeline */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">Order Pipeline</h2>
                        <p className="text-xs text-slate-500">Live fulfillment breakdown</p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                        {orders.length} Total
                      </span>
                    </div>

                    {/* Stacked Progress Bar */}
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
                      {orderStatusBreakdown.map((st) =>
                        st.pct > 0 ? (
                          <div
                            key={st.label}
                            style={{ width: `${st.pct}%` }}
                            className={`${st.color} h-full`}
                            title={`${st.label}: ${st.count}`}
                          />
                        ) : null
                      )}
                    </div>

                    <div className="space-y-2 pt-1">
                      {orderStatusBreakdown.map((st) => (
                        <div
                          key={st.label}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="flex items-center gap-2 text-slate-700 font-medium">
                            <span className={`w-2.5 h-2.5 rounded-full ${st.color}`} />
                            {st.label}
                          </span>
                          <span className="font-bold text-slate-900">
                            {st.count}{' '}
                            <span className="text-slate-400 font-normal">({st.pct}%)</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Department Mix */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Department Share</h2>
                      <p className="text-xs text-slate-500">Catalog distribution across categories</p>
                    </div>

                    <div className="space-y-3">
                      {categoryBreakdown.slice(0, 5).map((cat) => (
                        <div key={cat.id} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-800 truncate">
                              {cat.name}
                            </span>
                            <span className="text-slate-500 font-medium">
                              {cat.count} SKUs ({cat.pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-slate-900 rounded-full"
                              style={{ width: `${cat.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Single-Line Orders + Top Selling Products + Stock Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 7 cols: Recent Orders (Strictly 1-line) */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Recent Orders</h3>
                      <p className="text-xs text-slate-500">
                        Click View to inspect complete order & shipping address
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('orders')}
                      className="text-xs font-bold text-gold-deep hover:underline cursor-pointer"
                    >
                      View All Orders →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 uppercase font-bold whitespace-nowrap">
                          <th className="py-3 px-4">Order ID</th>
                          <th className="py-3 px-3">Customer</th>
                          <th className="py-3 px-3">Date</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3 text-right">Total</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-8 px-4 text-slate-500">
                              No orders yet.
                            </td>
                          </tr>
                        )}
                        {orders.slice(0, 6).map((ord) => (
                          <tr
                            key={ord.id}
                            className="hover:bg-slate-50/70 transition-colors whitespace-nowrap"
                          >
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                              {ord.id}
                            </td>
                            <td className="py-3.5 px-3 font-semibold text-slate-800">
                              {ord.customerName}
                            </td>
                            <td className="py-3.5 px-3 text-slate-500">{ord.date}</td>
                            <td className="py-3.5 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${statusColorClass(
                                  ord.status
                                )}`}
                              >
                                {ord.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 text-right font-bold text-slate-900">
                              {formatPrice(ord.total)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <Link
                                href={`/admin/orders/${ord.id}`}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-900 hover:bg-gold-deep text-white text-[11px] font-semibold transition-colors"
                              >
                                <Eye className="w-3 h-3" /> View
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right 5 cols: Best Selling Products & Low Stock Quick Replenish */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Top Performing Products */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900">Best Selling Products</h3>
                      <button
                        type="button"
                        onClick={() => setActiveSection('products')}
                        className="text-xs font-bold text-gold-deep hover:underline cursor-pointer"
                      >
                        Catalog →
                      </button>
                    </div>

                    <div className="space-y-3">
                      {topProducts.length === 0 && (
                        <p className="text-xs text-slate-500">Nothing has been sold yet.</p>
                      )}
                      {topProducts.slice(0, 4).map((prod, index) => (
                        <div
                          key={prod.id}
                          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <span className="w-5 text-xs font-bold text-slate-400">
                            0{index + 1}
                          </span>
                          <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <StoreImage
                              src={prod.images?.[0]}
                              alt={prod.name}
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {prod.name}
                            </p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                              {prod.sold} sold • {prod.stock} in stock
                            </p>
                          </div>
                          <span className="text-xs font-bold text-slate-900 whitespace-nowrap">
                            {formatPrice(prod.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Low Stock Action Card */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500" /> Stock Alerts (
                        {lowStockProducts.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveSection('inventory')}
                        className="text-xs font-bold text-gold-deep hover:underline cursor-pointer"
                      >
                        Manage →
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {lowStockProducts.slice(0, 3).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">{p.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {p.sku} •{' '}
                              <span
                                className={
                                  p.stock <= 0
                                    ? 'text-rose-600 font-semibold'
                                    : 'text-amber-700 font-semibold'
                                }
                              >
                                {p.stock <= 0 ? 'Out of Stock' : `${p.stock} left`}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateProduct(p.id, { stock: (p.stock || 0) + 15 })}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-gold-deep text-white text-[11px] font-semibold cursor-pointer shrink-0 transition-colors"
                          >
                            +15 Restock
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* =================================================================
              2. PRODUCT MANAGEMENT (ENTERPRISE MONGODB CATALOG)
          ================================================================= */}
          {activeSection === 'products' && (
            <div className="space-y-5">
              {/* Catalog KPI Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Total Catalog SKUs</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{products.length}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Healthy Stock (&gt;10)</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">
                    {products.filter((p) => p.stock > 10).length}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Low / Sold Out</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">
                    {lowStockProducts.length}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      ({outOfStockCount} sold out)
                    </span>
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Total Retail Value</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {formatPrice(inventoryValuation)}
                  </p>
                </div>
              </div>

              {/* MongoDB Status & Sync Banner */}
              <div
                className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
                  dbConnected
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50/90 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 shrink-0" />
                  {dbConnected ? (
                    <span>
                      <strong>MongoDB Database Connected:</strong> Every create, edit, stock
                      update, and delete syncs live with your MongoDB <code>products</code>{' '}
                      collection.
                    </span>
                  ) : (
                    <span>
                      <strong>MongoDB Standby Mode:</strong> Add your MongoDB Atlas or local URI
                      to <code>.env.local</code> (<code>MONGODB_URI=...</code>) and click{' '}
                      <strong>Sync MongoDB</strong>.
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={dbSyncing}
                    onClick={() => refreshFromDB(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:border-slate-900 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dbSyncing ? 'animate-spin' : ''}`} />
                    {dbConnected ? 'Refresh DB' : 'Reconnect'}
                  </button>
                </div>
              </div>

              {/* Main Product Table Container */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                {/* Filter & Action Toolbar */}
                <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search product title, SKU, or brand..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-slate-900 focus:bg-white transition-colors"
                      />
                    </div>

                    <select
                      value={productCategoryFilter}
                      onChange={(e) => setProductCategoryFilter(e.target.value)}
                      className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 outline-none focus:border-slate-900 cursor-pointer"
                    >
                      <option value="all">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.slug}>
                          {cat.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={productStockFilter}
                      onChange={(e) => setProductStockFilter(e.target.value)}
                      className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 outline-none focus:border-slate-900 cursor-pointer"
                    >
                      <option value="all">All Stock Levels</option>
                      <option value="in">Healthy Stock (&gt;10)</option>
                      <option value="low">Low Stock (1–10)</option>
                      <option value="out">Out of Stock (0)</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleExportCSV('products')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-400 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                    <button
                      type="button"
                      onClick={openCreateProduct}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" /> Add Product
                    </button>
                  </div>
                </div>

                {/* Data Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] text-slate-500 uppercase font-bold whitespace-nowrap">
                        <th className="py-3.5 px-5">Product</th>
                        <th className="py-3.5 px-3">SKU</th>
                        <th className="py-3.5 px-3">Category</th>
                        <th className="py-3.5 px-3">Price</th>
                        <th className="py-3.5 px-3">Inventory</th>
                        <th className="py-3.5 px-3">Featured</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((prod) => {
                        const disc = getDiscountPercentage(prod.price, prod.originalPrice);
                        return (
                          <tr
                            key={prod.id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-3.5">
                                <div className="relative w-11 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                                  <StoreImage
                                    src={prod.images?.[0]}
                                    alt={prod.name}
                                    sizes="44px"
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 truncate max-w-[240px]">
                                    {prod.name}
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-xs text-slate-500">{prod.brand}</span>
                                    {prod.isBestSeller && (
                                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                                        Best Seller
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                              {prod.sku}
                            </td>

                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                                {prod.categoryName}
                              </span>
                            </td>

                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <span className="font-bold text-slate-900">
                                {formatPrice(prod.price)}
                              </span>
                              {prod.originalPrice > prod.price && (
                                <div className="flex items-center gap-1 text-[11px]">
                                  <span className="text-slate-400 line-through">
                                    {formatPrice(prod.originalPrice)}
                                  </span>
                                  <span className="text-gold-deep font-bold">-{disc}%</span>
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                                  prod.stock <= 0
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : prod.stock <= 10
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}
                              >
                                {prod.stock <= 0 ? 'Out of Stock' : `${prod.stock} in stock`}
                              </span>
                            </td>

                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProduct(prod.id, { isFeatured: !prod.isFeatured })
                                }
                                aria-label="Toggle featured"
                                className={`w-10 h-5.5 rounded-full transition-colors p-0.5 cursor-pointer flex items-center ${
                                  prod.isFeatured
                                    ? 'bg-slate-900 justify-end'
                                    : 'bg-slate-200 justify-start'
                                }`}
                              >
                                <span className="w-4.5 h-4.5 rounded-full bg-white shadow-xs" />
                              </button>
                            </td>

                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  href={`/product/${prod.slug}`}
                                  target="_blank"
                                  className="p-2 rounded-lg border border-slate-200 hover:border-slate-400 text-slate-600 hover:text-slate-900"
                                  title="Preview on storefront"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => openEditProduct(prod)}
                                  className="p-2 rounded-lg border border-slate-200 hover:border-slate-900 text-slate-700 hover:text-slate-900 cursor-pointer"
                                  title="Edit product"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                if (window.confirm('Delete this product? This cannot be undone.')) deleteProduct(prod.id);
                              }}
                                  className="p-2 rounded-lg border border-slate-200 hover:border-rose-500 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Delete product"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              3. CATEGORY MANAGEMENT (CRUD)
          ================================================================= */}
          {activeSection === 'categories' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Storefront Departments ({categories.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage navigation mega-menu cards and product groupings
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateCategory}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Category
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {categoryBreakdown.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative h-40 bg-slate-100 overflow-hidden">
                        <StoreImage
                          src={cat.image}
                          alt={cat.name}
                          sizes="400px"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-xs text-white text-[11px] font-bold">
                          {cat.count} SKUs • {cat.stockUnits} units
                        </span>
                      </div>
                      <div className="p-5">
                        <h3 className="text-base font-bold text-slate-900">{cat.name}</h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {cat.tagline || cat.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        className="inline-flex items-center gap-1.5 font-semibold text-slate-800 hover:text-gold-deep cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                                if (window.confirm('Delete this category? This cannot be undone.')) deleteCategory(cat.id);
                              }}
                        className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline cursor-pointer"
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
              4. ORDER MANAGEMENT (SINGLE-LINE LIST -> DEDICATED DETAILS PAGE)
          ================================================================= */}
          {activeSection === 'orders' && (
            <div className="space-y-5">
              {/* Orders KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Total Orders</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{orders.length}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Awaiting Dispatch</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">
                    {activePendingOrdersCount}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Delivered / Shipped</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">
                    {
                      orders.filter(
                        (o) => o.status === 'Delivered' || o.status === 'Shipped'
                      ).length
                    }
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
                  <p className="text-xs text-slate-500 font-medium">Recent Order Value</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {formatPrice(liveOrdersRevenue)}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                {/* Search & Status Filters */}
                <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search order ID, client name, phone, city..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-slate-900 focus:bg-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                      (st) => {
                        const count =
                          st === 'All'
                            ? orders.length
                            : orders.filter((o) => o.status === st).length;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setOrderFilter(st)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                              orderFilter === st
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                            }`}
                          >
                            {st} ({count})
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Strictly Single-Line Orders Table */}
                {filteredOrders.length === 0 ? (
                  <div className="py-14 text-center">
                    <p className="text-sm text-slate-500">
                      No orders match your current search or status filter.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] text-slate-500 uppercase font-bold whitespace-nowrap">
                          <th className="py-3.5 px-5">Order ID</th>
                          <th className="py-3.5 px-3">Customer</th>
                          <th className="py-3.5 px-3">City</th>
                          <th className="py-3.5 px-3">Date</th>
                          <th className="py-3.5 px-3">Items</th>
                          <th className="py-3.5 px-3">Total</th>
                          <th className="py-3.5 px-3">Status</th>
                          <th className="py-3.5 px-5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredOrders.map((ord) => (
                          <tr
                            key={ord.id}
                            className="hover:bg-slate-50/70 transition-colors whitespace-nowrap"
                          >
                            <td className="py-3.5 px-5 font-mono font-bold text-slate-900">
                              {ord.id}
                            </td>
                            <td className="py-3.5 px-3 font-semibold text-slate-900">
                              {ord.customerName}
                            </td>
                            <td className="py-3.5 px-3 text-xs text-slate-500">
                              {ord.addressDetails?.city ||
                                ord.shippingAddress?.split(',').slice(-3, -2)[0]?.trim() ||
                                '—'}
                            </td>
                            <td className="py-3.5 px-3 text-xs text-slate-500">{ord.date}</td>
                            <td className="py-3.5 px-3 text-xs font-semibold text-slate-700">
                              {ord.items.reduce((s, i) => s + i.quantity, 0)} pcs
                            </td>
                            <td className="py-3.5 px-3 font-bold text-slate-900">
                              {formatPrice(ord.total)}
                            </td>
                            <td className="py-3.5 px-3">
                              <select
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900 cursor-pointer"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  href={`/admin/orders/${ord.id}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" /> View
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => {
                                if (window.confirm('Delete this order? This cannot be undone.')) deleteOrder(ord.id);
                              }}
                                  title="Delete order from MongoDB"
                                  className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-500 text-rose-600 hover:bg-rose-50 cursor-pointer"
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
                )}
              </div>
            </div>
          )}

          {/* =================================================================
              5. CUSTOMER CRM MANAGEMENT
          ================================================================= */}
          {activeSection === 'customers' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Search clients by name, email, or city..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-slate-900 focus:bg-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {['All', 'VIP Noir', 'Gold Atelier', 'Member'].map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setCustomerTierFilter(tier)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                          customerTierFilter === tier
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] text-slate-500 uppercase font-bold whitespace-nowrap">
                        <th className="py-3.5 px-5">Client</th>
                        <th className="py-3.5 px-3">Tier</th>
                        <th className="py-3.5 px-3">Delivery Address</th>
                        <th className="py-3.5 px-3">Orders</th>
                        <th className="py-3.5 px-3 text-right">Lifetime Spend</th>
                        <th className="py-3.5 px-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCustomers.map((cust) => (
                        <tr key={cust.id} className="hover:bg-slate-50/70">
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                {cust.name?.charAt(0)?.toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{cust.name}</p>
                                <p className="text-xs text-slate-500">
                                  {cust.email} {cust.phone ? `• ${cust.phone}` : ''}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-3 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                cust.tier === 'VIP Noir'
                                  ? 'bg-slate-900 text-white'
                                  : cust.tier === 'Gold Atelier'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {cust.tier}
                            </span>
                          </td>
                          <td className="py-4 px-3 max-w-xs">
                            <p className="text-xs text-slate-600 truncate">
                              {cust.address || cust.location}
                            </p>
                          </td>
                          <td className="py-4 px-3 font-semibold text-slate-800">
                            {cust.ordersCount}
                          </td>
                          <td className="py-4 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                            {formatPrice(cust.totalSpent)}
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm('Delete this customer? This cannot be undone.')) deleteCustomer(cust.id);
                              }}
                              title="Delete customer from MongoDB"
                              className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-500 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              6. COUPONS & PROMOTIONS MANAGEMENT
          ================================================================= */}
          {activeSection === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Promotional Campaigns</h2>
                    <p className="text-xs text-slate-500">
                      Manage active discount codes and minimum order rules
                    </p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700">
                    {coupons.filter((c) => c.active).length} Active
                  </span>
                </div>

                <div className="space-y-3">
                  {coupons.map((cpn) => (
                    <div
                      key={cpn.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-slate-900 text-white">
                            {cpn.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(cpn.code);
                              showToast(`Copied ${cpn.code}`);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                            title="Copy promo code"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              cpn.active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {cpn.active ? 'Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800">{cpn.description}</p>
                        <p className="text-[11px] text-slate-500">
                          Min order: {formatPrice(cpn.minOrder)} • Used {cpn.usageCount} times • Ends {cpn.expiresAt}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCoupon(cpn.id)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-slate-900 cursor-pointer"
                        >
                          {cpn.active ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                                if (window.confirm('Delete this coupon? This cannot be undone.')) deleteCoupon(cpn.id);
                              }}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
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
                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4"
              >
                <h2 className="text-base font-bold text-slate-900">Create New Promo Code</h2>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Coupon Code *
                  </label>
                  <input
                    placeholder="FESTIVE25"
                    {...couponForm.register('code', { required: true })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm uppercase font-mono outline-none focus:border-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Discount Type
                    </label>
                    <select
                      {...couponForm.register('type')}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                      <option value="shipping">Free Shipping</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Value</label>
                    <input
                      type="number"
                      {...couponForm.register('value', { required: true })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Minimum Order (₹)
                  </label>
                  <input
                    type="number"
                    {...couponForm.register('minOrder')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="coupon-expiry" className="block text-xs font-bold text-slate-600 mb-1">
                    Last Day It Works *
                  </label>
                  <input
                    id="coupon-expiry"
                    type="date"
                    {...couponForm.register('expiresAt', { required: true })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Campaign Summary *
                  </label>
                  <input
                    placeholder="25% off festive orders over ₹2,999"
                    {...couponForm.register('description', { required: true })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Publish Promo Code
                </button>
              </form>
            </div>
          )}

          {(activeSection === 'subscribers' || activeSection === 'inquiries') && (
            <AdminInbox view={activeSection} onExport={downloadCSV} />
          )}

          {/* =================================================================
              7. INVENTORY CONTROL
          ================================================================= */}
          {activeSection === 'inventory' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={inventorySearch}
                    onChange={(e) => setInventorySearch(e.target.value)}
                    placeholder="Filter by SKU or product name..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-slate-900"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: `All SKUs (${products.length})` },
                    {
                      id: 'low',
                      label: `Low Stock (${products.filter((p) => p.stock > 0 && p.stock <= 10).length})`,
                    },
                    {
                      id: 'out',
                      label: `Sold Out (${outOfStockCount})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setInventoryFilter(tab.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        inventoryFilter === tab.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] text-slate-500 uppercase font-bold whitespace-nowrap">
                      <th className="py-3.5 px-5">SKU</th>
                      <th className="py-3.5 px-3">Product</th>
                      <th className="py-3.5 px-3">Stock Health</th>
                      <th className="py-3.5 px-5 text-right">Adjust Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredInventory.map((p) => {
                      const barPct = Math.min(100, Math.round(((p.stock || 0) / 50) * 100));
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/70 whitespace-nowrap">
                          <td className="py-3.5 px-5 font-mono text-xs text-slate-500">
                            {p.sku}
                          </td>
                          <td className="py-3.5 px-3 font-bold text-slate-900">{p.name}</td>
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-3">
                              <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden hidden sm:block">
                                <div
                                  style={{ width: `${barPct}%` }}
                                  className={`h-full rounded-full ${
                                    p.stock <= 0
                                      ? 'bg-rose-500'
                                      : p.stock <= 10
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-500'
                                  }`}
                                />
                              </div>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                  p.stock <= 0
                                    ? 'bg-rose-50 text-rose-700'
                                    : p.stock <= 10
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {p.stock} units
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProduct(p.id, { stockChange: -1 })
                                }
                                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-900 text-xs font-semibold cursor-pointer"
                              >
                                -1
                              </button>
                              <button
                                type="button"
                                onClick={() => updateProduct(p.id, { stockChange: 5 })}
                                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-900 text-xs font-semibold cursor-pointer"
                              >
                                +5
                              </button>
                              <button
                                type="button"
                                onClick={() => updateProduct(p.id, { stockChange: 25 })}
                                className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold cursor-pointer transition-colors"
                              >
                                +25 Restock
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================
              8. STORE SETTINGS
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
              className="max-w-3xl space-y-6"
            >
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Brand Identity & Storefront Banner
                    </h2>
                    <p className="text-xs text-slate-500">
                      Shown in the announcement bar, homepage and footer
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Store Brand Name
                    </label>
                    <input
                      {...settingsForm.register('storeName')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Concierge Support Email
                    </label>
                    <input
                      {...settingsForm.register('supportEmail')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Top Announcement Bar Message
                    </label>
                    <input
                      {...settingsForm.register('announcementText')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Hero Eyebrow Tagline
                    </label>
                    <input
                      {...settingsForm.register('heroEyebrow')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Hero Cover Image URL
                    </label>
                    <input
                      {...settingsForm.register('heroImage')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Homepage Hero Main Title
                    </label>
                    <input
                      {...settingsForm.register('heroTitle')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Homepage Hero Subtitle
                    </label>
                    <input
                      {...settingsForm.register('heroSubtitle')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-supportPhone" className="block text-xs font-bold text-slate-600 mb-1.5">
                      Support Phone
                    </label>
                    <input
                      id="set-supportPhone"
                      {...settingsForm.register('supportPhone')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-promoCode" className="block text-xs font-bold text-slate-600 mb-1.5">
                      Homepage Offer Coupon (blank uses the newest active one)
                    </label>
                    <input
                      id="set-promoCode"
                      {...settingsForm.register('promoCode')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="set-promoTitle" className="block text-xs font-bold text-slate-600 mb-1.5">
                      Homepage Offer Title
                    </label>
                    <input
                      id="set-promoTitle"
                      {...settingsForm.register('promoTitle')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      INR Shipping & Threshold Rules
                    </h2>
                    <p className="text-xs text-slate-500">
                      Controls cart free-shipping progress bar and checkout shipping fees
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Free Shipping Over (₹)
                    </label>
                    <input
                      type="number"
                      {...settingsForm.register('freeShippingThreshold')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Standard Fee (₹)
                    </label>
                    <input
                      type="number"
                      {...settingsForm.register('standardShippingFee')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Express Courier Fee (₹)
                    </label>
                    <input
                      type="number"
                      {...settingsForm.register('expressShippingFee')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Save Store Configuration
                  </button>
                </div>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* =====================================================================
          PRODUCT CREATE / EDIT MODAL (WITH LIVE PREVIEW)
      ===================================================================== */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingProduct ? 'Edit Product in Catalog' : 'Add New Product'}
                </h3>
                <p className="text-xs text-slate-500">
                  Leave a field blank if you do not know it. Only add facts you can confirm.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={productForm.handleSubmit(onSaveProduct)}
              className="mt-5 space-y-4 text-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-9 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Product Title *
                    </label>
                    <input
                      {...productForm.register('name', { required: true })}
                      placeholder="Printed cotton saree"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Brand *
                      </label>
                      <input
                        list="dynamic-brands-datalist"
                        {...productForm.register('brand', { required: true })}
                        placeholder="e.g. Maison Véra, Nike, Zara"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900"
                      />
                      <datalist id="dynamic-brands-datalist">
                        {dynamicBrands.map((b) => (
                          <option key={b} value={b} />
                        ))}
                      </datalist>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-bold text-slate-600">
                          Category *
                        </label>
                        {categories.length === 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setProductModalOpen(false);
                              setActiveSection('categories');
                              openCreateCategory();
                            }}
                            className="text-[11px] font-bold text-gold-deep hover:underline cursor-pointer"
                          >
                            + New Category
                          </button>
                        )}
                      </div>
                      {categories.length > 0 ? (
                        <select
                          {...productForm.register('category', { required: true })}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.slug}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          {...productForm.register('category', { required: true })}
                          placeholder="e.g. apparel"
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Thumbnail Preview */}
                <div className="sm:col-span-3 flex justify-center">
                  <div className="w-24 h-28 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden relative">
                    {watchedImageUrl && watchedImageUrl.startsWith('http') ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={watchedImageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 text-center p-2">
                        Image Preview
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    {...productForm.register('price', { required: true })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Compare At (₹)
                  </label>
                  <input
                    type="number"
                    {...productForm.register('originalPrice')}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    {...productForm.register('stock', { required: true })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">SKU</label>
                  <input
                    {...productForm.register('sku')}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Primary Image URL *
                  </label>
                  <input
                    {...productForm.register('imageUrl', { required: true })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Badge Label
                  </label>
                  <input
                    {...productForm.register('badge')}
                    placeholder="New Arrival"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Additional Gallery Image URLs (one per line)
                </label>
                <textarea
                  rows={2}
                  {...productForm.register('galleryUrls')}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    {...productForm.register('sizesText')}
                    placeholder="XS, S, M, L, XL"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Colors (Name:#HEX, comma-separated)
                  </label>
                  <input
                    {...productForm.register('colorsText')}
                    placeholder="Camel Sand:#C19A6B, Noir:#141414"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Short Summary
                </label>
                <input
                  {...productForm.register('shortDescription')}
                  placeholder="Hand-finished double-faced wool-cashmere blend overcoat..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  {...productForm.register('description')}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Specifications (Label: Value per line)
                </label>
                <textarea
                  rows={2}
                  {...productForm.register('specsText')}
                  placeholder={'Fabric: Cotton\nLength: 5.5 m'}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    {...productForm.register('isFeatured')}
                    className="accent-slate-900"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    {...productForm.register('isBestSeller')}
                    className="accent-slate-900"
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    {...productForm.register('isNewArrival')}
                    className="accent-slate-900"
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dbSyncing}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {dbSyncing
                    ? 'Saving...'
                    : editingProduct
                    ? 'Update Product'
                    : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          CATEGORY CREATE / EDIT MODAL
      ===================================================================== */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={categoryForm.handleSubmit(onSaveCategory)}
              className="mt-5 space-y-4 text-sm"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Category Name *
                </label>
                <input
                  {...categoryForm.register('name', { required: true })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Short Tagline
                </label>
                <input
                  {...categoryForm.register('tagline')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Cover Image URL
                </label>
                <input
                  {...categoryForm.register('image')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  {...categoryForm.register('description')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-gold-deep text-white text-xs font-semibold cursor-pointer"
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
