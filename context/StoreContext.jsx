'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  INITIAL_PRODUCTS,
  CATEGORIES as INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  DEFAULT_SETTINGS,
} from '@/constants/data';
import { calculateCouponDiscount, slugify } from '@/utils/formatters';

const StoreContext = createContext(null);

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Primary Residence',
    fullName: 'Elena Rostova',
    phone: '+91 98201 44190',
    street: '14 Altamount Road, Apt 4B',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400026',
    country: 'India',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Design Studio',
    fullName: 'Elena Rostova',
    phone: '+91 98201 44180',
    street: '42 Lavelle Road, Floor 3',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    country: 'India',
    isDefault: false,
  },
];

export function StoreProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);

  // Core Store Entities
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Shopper State
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(['prod-1', 'prod-4']);
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState('standard'); // 'standard' | 'express'
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState(DEFAULT_ADDRESSES);

  // UI Overlays
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('mv_cart_v2');
      const savedWishlist = localStorage.getItem('mv_wishlist_v2');
      const savedCoupon = localStorage.getItem('mv_coupon_v2');
      const savedUser = localStorage.getItem('mv_user_v2');
      const savedAddresses = localStorage.getItem('mv_addresses_v2');
      const savedProducts = localStorage.getItem('mv_products_v2');
      const savedCategories = localStorage.getItem('mv_categories_v2');
      const savedOrders = localStorage.getItem('mv_orders_v2');
      const savedCoupons = localStorage.getItem('mv_coupons_v2');
      const savedCustomers = localStorage.getItem('mv_customers_v2');
      const savedSettings = localStorage.getItem('mv_settings_v2');

      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      if (savedCoupon) setAppliedCouponCode(savedCoupon);
      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedAddresses) setAddresses(JSON.parse(savedAddresses));
      if (savedProducts) setProducts(JSON.parse(savedProducts));
      if (savedCategories) setCategories(JSON.parse(savedCategories));
      if (savedOrders) setOrders(JSON.parse(savedOrders));
      if (savedCoupons) setCoupons(JSON.parse(savedCoupons));
      if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
      if (savedSettings) setSettings(JSON.parse(savedSettings));
    } catch (err) {
      console.error('Failed to hydrate Maison Véra store:', err);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_cart_v2', JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_wishlist_v2', JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_coupon_v2', appliedCouponCode);
  }, [appliedCouponCode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (user) {
      localStorage.setItem('mv_user_v2', JSON.stringify(user));
    } else {
      localStorage.removeItem('mv_user_v2');
    }
  }, [user, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_addresses_v2', JSON.stringify(addresses));
  }, [addresses, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_products_v2', JSON.stringify(products));
  }, [products, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_categories_v2', JSON.stringify(categories));
  }, [categories, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_orders_v2', JSON.stringify(orders));
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_coupons_v2', JSON.stringify(coupons));
  }, [coupons, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_customers_v2', JSON.stringify(customers));
  }, [customers, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_settings_v2', JSON.stringify(settings));
  }, [settings, hydrated]);

  // Toast Notifications
  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Cart Actions
  const addToCart = useCallback(
    (product, quantity = 1, selectedSize = null, selectedColor = null, openDrawer = true) => {
      if (!product || product.stock <= 0) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }
      const size = selectedSize || product.sizes?.[0] || 'One Size';
      const color = selectedColor || product.colors?.[0]?.name || 'Standard';
      const cartKey = `${product.id}__${size}__${color}`;

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.cartKey === cartKey);
        if (existingIndex > -1) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock, updated[existingIndex].quantity + quantity);
          updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            cartKey,
            id: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            price: product.price,
            originalPrice: product.originalPrice,
            image: product.images?.[0] || '',
            stock: product.stock,
            selectedSize: size,
            selectedColor: color,
            quantity: Math.min(product.stock, quantity),
          },
        ];
      });

      showToast(`Added "${product.name}" to your bag.`);
      if (openDrawer) setIsCartOpen(true);
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (cartKey) => {
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      showToast('Item removed from bag.', 'info');
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((cartKey, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: Math.min(item.stock || 99, nextQuantity) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode('');
  }, []);

  // Cart Calculations
  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const baseShippingCost = useMemo(() => {
    if (cart.length === 0) return 0;
    if (shippingMethod === 'express') return settings.expressShippingFee || 499;
    if (cartSubtotal >= (settings.freeShippingThreshold || 2999)) return 0;
    return settings.standardShippingFee || 199;
  }, [cart.length, cartSubtotal, shippingMethod, settings]);

  const appliedCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    return coupons.find(
      (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active
    ) || null;
  }, [appliedCouponCode, coupons]);

  const couponResult = useMemo(() => {
    if (!appliedCoupon) return { discountAmount: 0, freeShipping: false, error: null };
    return calculateCouponDiscount(appliedCoupon, cartSubtotal, baseShippingCost);
  }, [appliedCoupon, cartSubtotal, baseShippingCost]);

  const shippingCost = couponResult.freeShipping ? 0 : baseShippingCost;
  const discountAmount = couponResult.freeShipping ? 0 : couponResult.discountAmount;
  const cartTotal = Math.max(0, cartSubtotal - discountAmount + shippingCost);

  const applyCoupon = useCallback(
    (rawCode) => {
      const code = (rawCode || '').trim().toUpperCase();
      if (!code) {
        return { success: false, message: 'Please enter a promo code.' };
      }
      const match = coupons.find((c) => c.code.toUpperCase() === code && c.active);
      if (!match) {
        return { success: false, message: `Promo code "${code}" is invalid or expired.` };
      }
      const check = calculateCouponDiscount(match, cartSubtotal, baseShippingCost);
      if (check.error) {
        return { success: false, message: check.error };
      }
      setAppliedCouponCode(match.code);
      showToast(`Promo code ${match.code} applied!`);
      return { success: true, message: `${match.code} applied — ${match.description}` };
    },
    [coupons, cartSubtotal, baseShippingCost, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode('');
    showToast('Promo code removed.', 'info');
  }, [showToast]);

  // Wishlist Actions
  const toggleWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('Removed from saved wishlist.', 'info');
          return prev.filter((id) => id !== productId);
        } else {
          showToast('Saved to your wishlist.');
          return [...prev, productId];
        }
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback(
    (productId) => wishlist.includes(productId),
    [wishlist]
  );

  // Auth & Profile Actions
  const login = useCallback(
    ({ email, password }) => {
      const normalized = email.trim().toLowerCase();
      const isAdmin = normalized.includes('admin') || normalized === 'concierge@maisonvera.com';
      const existingCustomer = customers.find((c) => c.email.toLowerCase() === normalized);

      const profile = {
        id: existingCustomer?.id || `usr-${Date.now()}`,
        name: existingCustomer?.name || (isAdmin ? 'Alexandre Véra (Admin)' : normalized.split('@')[0].replace(/[._]/g, ' ')),
        email: normalized,
        phone: existingCustomer?.phone || '+91 98201 44190',
        role: isAdmin ? 'admin' : 'customer',
        tier: existingCustomer?.tier || (isAdmin ? 'Founder / Admin' : 'VIP Noir'),
        joinedDate: existingCustomer?.joinedDate || '2026-01-15',
      };
      setUser(profile);
      showToast(`Welcome back, ${profile.name.split(' ')[0]}!`);
      return profile;
    },
    [customers, showToast]
  );

  const register = useCallback(
    ({ name, email, phone }) => {
      const normalized = email.trim().toLowerCase();
      const newCustomer = {
        id: `cust-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        phone: phone || '+91 98201 00100',
        tier: 'Member',
        ordersCount: 0,
        totalSpent: 0,
        joinedDate: new Date().toISOString().split('T')[0],
        location: 'India',
        status: 'Active',
      };
      setCustomers((prev) => [newCustomer, ...prev]);

      const profile = {
        id: newCustomer.id,
        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        role: 'customer',
        tier: 'Member',
        joinedDate: newCustomer.joinedDate,
      };
      setUser(profile);
      showToast(`Account created! Welcome to Maison Véra, ${profile.name.split(' ')[0]}.`);
      return profile;
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    showToast('You have signed out safely.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates) => {
      setUser((prev) => (prev ? { ...prev, ...updates } : prev));
      showToast('Profile details updated.');
    },
    [showToast]
  );

  // Addresses CRUD
  const addAddress = useCallback(
    (addr) => {
      const newAddr = {
        ...addr,
        id: `addr-${Date.now()}`,
      };
      setAddresses((prev) => {
        const base = newAddr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
        return [newAddr, ...base];
      });
      showToast('Saved new shipping address.');
    },
    [showToast]
  );

  const removeAddress = useCallback(
    (id) => {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed.', 'info');
    },
    [showToast]
  );

  const setDefaultAddress = useCallback(
    (id) => {
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
      showToast('Updated default shipping address.');
    },
    [showToast]
  );

  // Place Order (Checkout -> Admin & Account Order History)
  const placeOrder = useCallback(
    (checkoutData) => {
      const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
      const newOrder = {
        id: orderId,
        customerName: `${checkoutData.firstName} ${checkoutData.lastName}`.trim(),
        customerEmail: checkoutData.email,
        date: new Date().toISOString().split('T')[0],
        status: 'Processing',
        paymentMethod: checkoutData.paymentLabel || checkoutData.paymentMethod,
        subtotal: cartSubtotal,
        shipping: shippingCost,
        discount: discountAmount,
        couponCode: appliedCoupon?.code || null,
        total: cartTotal,
        shippingAddress: `${checkoutData.address}, ${checkoutData.city}, ${checkoutData.state} ${checkoutData.postalCode}, ${checkoutData.country}`,
        items: cart.map((item) => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          image: item.image,
        })),
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Decrement product inventory
      setProducts((prev) =>
        prev.map((prod) => {
          const orderedQty = cart
            .filter((c) => c.id === prod.id)
            .reduce((sum, c) => sum + c.quantity, 0);
          if (!orderedQty) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - orderedQty) };
        })
      );

      // Increment coupon usage
      if (appliedCoupon) {
        setCoupons((prev) =>
          prev.map((c) =>
            c.id === appliedCoupon.id ? { ...c, usageCount: (c.usageCount || 0) + 1 } : c
          )
        );
      }

      clearCart();
      showToast(`Order ${orderId} confirmed!`);
      return newOrder;
    },
    [cart, cartSubtotal, shippingCost, discountAmount, cartTotal, appliedCoupon, clearCart, showToast]
  );

  // Add Customer Review on Product Details Page
  const addProductReview = useCallback(
    (productId, reviewInput) => {
      const newReview = {
        id: `rev-${Date.now()}`,
        author: reviewInput.author || user?.name || 'Verified Client',
        rating: Number(reviewInput.rating) || 5,
        date: new Date().toISOString().split('T')[0],
        verified: true,
        title: reviewInput.title,
        comment: reviewInput.comment,
      };

      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const updatedReviews = [newReview, ...(p.reviews || [])];
          const nextCount = (p.reviewsCount || 0) + 1;
          const nextRating = Number(
            ((p.rating * (p.reviewsCount || 1) + newReview.rating) / nextCount).toFixed(1)
          );
          return {
            ...p,
            reviews: updatedReviews,
            reviewsCount: nextCount,
            rating: Math.min(5, nextRating),
          };
        })
      );
      showToast('Thank you! Your review has been published.');
    },
    [user, showToast]
  );

  // Admin CRUD Operations
  const addProduct = useCallback(
    (productData) => {
      const categoryObj = categories.find((c) => c.slug === productData.category);
      const newProduct = {
        id: `prod-${Date.now()}`,
        slug: slugify(productData.name) + '-' + Math.floor(100 + Math.random() * 900),
        name: productData.name,
        brand: productData.brand || 'Maison Véra',
        category: productData.category || 'apparel',
        categoryName: categoryObj?.name || 'Tailored Apparel',
        price: Number(productData.price) || 4999,
        originalPrice: productData.originalPrice ? Number(productData.originalPrice) : null,
        rating: 5.0,
        reviewsCount: 1,
        stock: Number(productData.stock) ?? 20,
        sku: productData.sku || `MV-${Math.floor(1000 + Math.random() * 9000)}`,
        isFeatured: Boolean(productData.isFeatured),
        isBestSeller: Boolean(productData.isBestSeller),
        isNewArrival: true,
        badge: productData.badge || 'New Arrival',
        shortDescription: productData.shortDescription || productData.description?.slice(0, 110) || '',
        description: productData.description || '',
        images: productData.images?.length
          ? productData.images
          : ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1200&q=85'],
        colors: productData.colors?.length
          ? productData.colors
          : [{ name: 'Obsidian', hex: '#141414' }],
        sizes: productData.sizes?.length ? productData.sizes : ['S', 'M', 'L'],
        specifications: productData.specifications || [
          { label: 'Craftsmanship', value: 'Artisan Small-Batch Production' },
        ],
        reviews: [],
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`Product "${newProduct.name}" created.`);
      return newProduct;
    },
    [categories, showToast]
  );

  const updateProduct = useCallback(
    (id, updates) => {
      const categoryObj = updates.category
        ? categories.find((c) => c.slug === updates.category)
        : null;
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                price: updates.price !== undefined ? Number(updates.price) : p.price,
                originalPrice:
                  updates.originalPrice !== undefined
                    ? updates.originalPrice
                      ? Number(updates.originalPrice)
                      : null
                    : p.originalPrice,
                stock: updates.stock !== undefined ? Number(updates.stock) : p.stock,
                categoryName: categoryObj ? categoryObj.name : p.categoryName,
              }
            : p
        )
      );
      showToast('Product updated successfully.');
    },
    [categories, showToast]
  );

  const deleteProduct = useCallback(
    (id) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Product deleted from catalog.', 'info');
    },
    [showToast]
  );

  const addCategory = useCallback(
    (catInput) => {
      const slug = slugify(catInput.name);
      const newCat = {
        id: `cat-${Date.now()}`,
        slug,
        name: catInput.name,
        tagline: catInput.tagline || 'Curated collection',
        description: catInput.description || '',
        image:
          catInput.image ||
          'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85',
        featured: true,
      };
      setCategories((prev) => [...prev, newCat]);
      showToast(`Category "${newCat.name}" added.`);
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (id, updates) => {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      showToast('Category updated.');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category deleted.', 'info');
    },
    [showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId, status) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showToast(`Order ${orderId} marked as ${status}.`);
    },
    [showToast]
  );

  const addCoupon = useCallback(
    (couponData) => {
      const newCoupon = {
        id: `cpn-${Date.now()}`,
        code: couponData.code.trim().toUpperCase(),
        type: couponData.type || 'percentage',
        value: Number(couponData.value) || 10,
        minOrder: Number(couponData.minOrder) || 0,
        description: couponData.description || 'Promotional discount',
        active: true,
        usageCount: 0,
        expiresAt: couponData.expiresAt || '2027-12-31',
      };
      setCoupons((prev) => [newCoupon, ...prev]);
      showToast(`Coupon ${newCoupon.code} created.`);
    },
    [showToast]
  );

  const toggleCoupon = useCallback(
    (id) => {
      setCoupons((prev) =>
        prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
      );
      showToast('Coupon status updated.');
    },
    [showToast]
  );

  const deleteCoupon = useCallback(
    (id) => {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      showToast('Coupon removed.', 'info');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (nextSettings) => {
      setSettings((prev) => ({ ...prev, ...nextSettings }));
      showToast('Store settings saved.');
    },
    [showToast]
  );

  const value = useMemo(
    () => ({
      hydrated,
      products,
      categories,
      coupons,
      orders,
      customers,
      settings,
      cart,
      cartCount,
      cartSubtotal,
      shippingCost,
      baseShippingCost,
      discountAmount,
      cartTotal,
      appliedCoupon,
      shippingMethod,
      setShippingMethod,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
      wishlist,
      toggleWishlist,
      isInWishlist,
      user,
      login,
      register,
      logout,
      updateProfile,
      addresses,
      addAddress,
      removeAddress,
      setDefaultAddress,
      placeOrder,
      addProductReview,
      // Admin actions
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
      // UI modals & toasts
      isCartOpen,
      setIsCartOpen,
      isSearchOpen,
      setIsSearchOpen,
      quickViewProduct,
      setQuickViewProduct,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      hydrated,
      products,
      categories,
      coupons,
      orders,
      customers,
      settings,
      cart,
      cartCount,
      cartSubtotal,
      shippingCost,
      baseShippingCost,
      discountAmount,
      cartTotal,
      appliedCoupon,
      shippingMethod,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
      wishlist,
      toggleWishlist,
      isInWishlist,
      user,
      login,
      register,
      logout,
      updateProfile,
      addresses,
      addAddress,
      removeAddress,
      setDefaultAddress,
      placeOrder,
      addProductReview,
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
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
