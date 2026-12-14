'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { DEFAULT_SETTINGS } from '@/constants/data';
import { calculateCouponDiscount } from '@/utils/formatters';
import {
  productService,
  categoryService,
  orderService,
  couponService,
  customerService,
  settingService,
  authService,
  seedService,
} from '@/services/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);

  // MongoDB Connection & Sync Status
  const [dbConnected, setDbConnected] = useState(false);
  const [dbSyncing, setDbSyncing] = useState(true);
  const [dbError, setDbError] = useState(null);

  // 100% Dynamic Database Entities (Fetched strictly from MongoDB)
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Client Session State
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);

  // UI Overlays
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Toast Notifications
  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Load ALL Store Entities Dynamically from MongoDB
  const refreshFromDB = useCallback(
    async (showNotification = false) => {
      setDbSyncing(true);
      try {
        const [prodRes, catRes, ordRes, cpnRes, custRes, setRes] = await Promise.all([
          productService.getAll().catch((e) => ({ dbConnected: false, dbError: e.message })),
          categoryService.getAll().catch(() => ({ dbConnected: false })),
          orderService.getAll().catch(() => ({ dbConnected: false })),
          couponService.getAll().catch(() => ({ dbConnected: false })),
          customerService.getAll().catch(() => ({ dbConnected: false })),
          settingService.get().catch(() => ({ dbConnected: false })),
        ]);

        if (prodRes?.dbConnected) {
          setDbConnected(true);
          setDbError(null);
          setProducts(Array.isArray(prodRes.products) ? prodRes.products : []);
          setCategories(Array.isArray(catRes?.categories) ? catRes.categories : []);
          setOrders(Array.isArray(ordRes?.orders) ? ordRes.orders : []);
          setCoupons(Array.isArray(cpnRes?.coupons) ? cpnRes.coupons : []);
          setCustomers(Array.isArray(custRes?.customers) ? custRes.customers : []);
          if (setRes?.settings) {
            setSettings((prev) => ({ ...prev, ...setRes.settings }));
          }
          if (showNotification) {
            showToast('Synced all data live from MongoDB.');
          }
        } else {
          setDbConnected(false);
          setDbError(prodRes?.dbError || 'MongoDB offline');
          if (showNotification) {
            showToast(
              'MongoDB is not connected — please configure MONGODB_URI in .env.local.',
              'error'
            );
          }
        }
      } catch (err) {
        setDbConnected(false);
        setDbError(err?.message || 'Unable to connect to MongoDB');
      } finally {
        setDbSyncing(false);
        setHydrated(true);
      }
    },
    [showToast]
  );

  // Hydrate browser-only session state (cart, guest wishlist, logged-in user pointer) + fetch DB
  useEffect(() => {
    let savedUserObj = null;
    try {
      const savedCart = localStorage.getItem('mv_cart_session');
      const savedWishlist = localStorage.getItem('mv_wishlist_session');
      const savedCoupon = localStorage.getItem('mv_coupon_session');
      const savedUser = localStorage.getItem('mv_user_session');

      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      if (savedCoupon) setAppliedCouponCode(savedCoupon);
      if (savedUser) {
        savedUserObj = JSON.parse(savedUser);
        setUser(savedUserObj);
        if (Array.isArray(savedUserObj.addresses)) {
          setAddresses(savedUserObj.addresses);
        }
        if (Array.isArray(savedUserObj.wishlist) && savedUserObj.wishlist.length > 0) {
          setWishlist(savedUserObj.wishlist);
        }
      }
    } catch (err) {
      console.error('Session hydration warning:', err);
    }

    refreshFromDB(false);

    // The signed httpOnly cookie is the source of truth for who is logged in.
    authService
      .me()
      .then((res) => {
        if (res?.success && res.user) {
          setUser(res.user);
          setAddresses(res.user.addresses || []);
          if (Array.isArray(res.user.wishlist) && res.user.wishlist.length > 0) {
            setWishlist(res.user.wishlist);
          }
        } else {
          setUser(null);
        }
      })
      .catch(() => {
        setUser(null);
      });
  }, [refreshFromDB]);

  // Persist ONLY client cart & active session pointer in localStorage
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_cart_session', JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_wishlist_session', JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('mv_coupon_session', appliedCouponCode);
  }, [appliedCouponCode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (user) {
      localStorage.setItem('mv_user_session', JSON.stringify(user));
    } else {
      localStorage.removeItem('mv_user_session');
    }
  }, [user, hydrated]);

  // Dynamic Brand List derived directly from MongoDB Products
  const dynamicBrands = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.brand?.trim()) set.add(p.brand.trim());
    });
    return Array.from(set).sort();
  }, [products]);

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
    if (shippingMethod === 'express') return Number(settings.expressShippingFee) || 499;
    if (cartSubtotal >= (Number(settings.freeShippingThreshold) || 2999)) return 0;
    return Number(settings.standardShippingFee) || 199;
  }, [cart.length, cartSubtotal, shippingMethod, settings]);

  const appliedCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    return (
      coupons.find(
        (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active
      ) || null
    );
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
        return { success: false, message: `Promo code "${code}" is invalid or inactive.` };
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

  // Wishlist Actions (Synced to User document in MongoDB if logged in)
  const toggleWishlist = useCallback(
    async (productId) => {
      let nextList = [];
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('Removed from saved wishlist.', 'info');
          nextList = prev.filter((id) => id !== productId);
        } else {
          showToast('Saved to your wishlist.');
          nextList = [...prev, productId];
        }
        return nextList;
      });

      if (user?.id) {
        try {
          const res = await authService.updateUser(user.id, { wishlist: nextList });
          if (res?.user) setUser(res.user);
        } catch {
          // Keeps client wishlist
        }
      }
    },
    [user, showToast]
  );

  const isInWishlist = useCallback(
    (productId) => wishlist.includes(productId),
    [wishlist]
  );

  // MongoDB Authentication & Profile
  const login = useCallback(
    async ({ email, password }) => {
      const res = await authService.login({ email, password });
      if (res?.success && res.user) {
        setUser(res.user);
        setAddresses(res.user.addresses || []);
        if (Array.isArray(res.user.wishlist) && res.user.wishlist.length > 0) {
          setWishlist(res.user.wishlist);
        }
        // Reload session-scoped collections (orders, customers) with the new httpOnly cookie
        refreshFromDB(false);
        showToast(`Welcome back, ${res.user.name.split(' ')[0]}!`);
        return res.user;
      }
      throw new Error(res?.message || 'Invalid login credentials.');
    },
    [refreshFromDB, showToast]
  );

  const register = useCallback(
    async ({ name, email, phone, password }) => {
      const res = await authService.register({ name, email, phone, password });
      if (res?.success && res.user) {
        setDbConnected(true);
        setUser(res.user);
        setAddresses(res.user.addresses || []);
        // Refresh customers table so Admin immediately sees the new member
        customerService
          .getAll()
          .then((cRes) => {
            if (cRes?.customers) setCustomers(cRes.customers);
          })
          .catch(() => {});
        showToast(`Account created! Welcome, ${res.user.name.split(' ')[0]}.`);
        return res.user;
      }
      throw new Error(res?.message || 'Failed to register account.');
    },
    [showToast]
  );

  const logout = useCallback(() => {
    authService.logout().catch(() => {});
    setUser(null);
    setAddresses([]);
    setOrders([]);
    setCustomers([]);
    showToast('You have signed out safely.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user?.id) return;
      const res = await authService.updateUser(user.id, updates);
      if (res?.success && res.user) {
        setUser(res.user);
        showToast('Profile saved to database.');
      }
    },
    [user, showToast]
  );

  // Saved Addresses CRUD (Persisted to MongoDB User document)
  const syncAddressesToDB = useCallback(
    async (nextAddresses) => {
      setAddresses(nextAddresses);
      if (user?.id) {
        try {
          const res = await authService.updateUser(user.id, { addresses: nextAddresses });
          if (res?.user) setUser(res.user);
        } catch (err) {
          showToast(err?.response?.data?.message || 'Failed to save address to DB.', 'error');
        }
      }
    },
    [user, showToast]
  );

  const addAddress = useCallback(
    async (addr) => {
      const newAddr = { ...addr, id: `addr-${Date.now()}` };
      const base = newAddr.isDefault
        ? addresses.map((a) => ({ ...a, isDefault: false }))
        : addresses;
      const next = [newAddr, ...base];
      await syncAddressesToDB(next);
      showToast('Saved shipping address to database.');
    },
    [addresses, syncAddressesToDB, showToast]
  );

  const removeAddress = useCallback(
    async (id) => {
      const next = addresses.filter((a) => a.id !== id);
      await syncAddressesToDB(next);
      showToast('Address deleted.', 'info');
    },
    [addresses, syncAddressesToDB, showToast]
  );

  const setDefaultAddress = useCallback(
    async (id) => {
      const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
      await syncAddressesToDB(next);
      showToast('Updated default shipping address.');
    },
    [addresses, syncAddressesToDB, showToast]
  );

  // Place Order (Persisted 100% in MongoDB -> Orders, Products Stock, Coupons, Customers)
  const placeOrder = useCallback(
    async (checkoutData) => {
      const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
      const shippingFormatted = `${checkoutData.address}, ${checkoutData.city}, ${checkoutData.state} ${checkoutData.postalCode}, ${checkoutData.country}`;
      const billingFormatted = checkoutData.sameAsShipping
        ? shippingFormatted
        : `${checkoutData.billingAddress}, ${checkoutData.billingCity} ${checkoutData.billingPostalCode}, ${checkoutData.country}`;

      const now = new Date();
      const placedAt = now.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const orderPayload = {
        id: orderId,
        customerName: `${checkoutData.firstName} ${checkoutData.lastName}`.trim(),
        customerEmail: checkoutData.email,
        customerPhone: checkoutData.phone || '',
        date: now.toISOString().split('T')[0],
        placedAt,
        status: 'Processing',
        deliveryMethod:
          shippingMethod === 'express'
            ? 'DHL Express Air (1–2 Days)'
            : 'Standard Courier (3–5 Days)',
        paymentMethod: checkoutData.paymentLabel || checkoutData.paymentMethod,
        subtotal: cartSubtotal,
        shipping: shippingCost,
        discount: discountAmount,
        couponCode: appliedCoupon?.code || null,
        total: cartTotal,
        shippingAddress: shippingFormatted,
        billingAddress: billingFormatted,
        addressDetails: {
          street: checkoutData.address,
          city: checkoutData.city,
          state: checkoutData.state,
          postalCode: checkoutData.postalCode,
          country: checkoutData.country,
        },
        items: cart.map((item) => ({
          productId: item.id,
          slug: item.slug,
          brand: item.brand,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          image: item.image,
        })),
      };

      const res = await orderService.createOrder(orderPayload);
      if (!res?.success || !res.order) {
        throw new Error(res?.message || 'Failed to save order to MongoDB.');
      }

      setDbConnected(true);
      clearCart();
      // Refresh products, orders, customers, coupons from MongoDB so stock & KPIs stay 100% accurate
      await refreshFromDB(false);
      showToast(`Order ${res.order.id} saved to MongoDB!`);
      return res.order;
    },
    [
      cart,
      cartSubtotal,
      shippingCost,
      discountAmount,
      cartTotal,
      appliedCoupon,
      shippingMethod,
      clearCart,
      refreshFromDB,
      showToast,
    ]
  );

  // Add Customer Review on Product Details Page (Saved to MongoDB)
  const addProductReview = useCallback(
    async (productId, reviewInput) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;

      try {
        const res = await productService.addReview(productId, {
          author: reviewInput.author || user?.name || 'Verified Client',
          rating: Number(reviewInput.rating) || 5,
          title: reviewInput.title,
          comment: reviewInput.comment,
        });
        if (res?.success && res.product) {
          setProducts((prev) => prev.map((p) => (p.id === productId ? res.product : p)));
          showToast('Thank you! Your review has been saved.');
        }
      } catch (err) {
        showToast(err?.response?.data?.message || 'Could not save your review.', 'error');
      }
    },
    [products, user, showToast]
  );

  // =========================================================================
  // 100% MONGODB ADMIN CRUD OPERATIONS
  // =========================================================================
  const addProduct = useCallback(
    async (productData) => {
      setDbSyncing(true);
      try {
        const categoryObj = categories.find((c) => c.slug === productData.category);
        const payload = {
          ...productData,
          categoryName: categoryObj?.name || productData.categoryName || productData.category,
        };
        const res = await productService.create(payload);
        if (res?.success && res.product) {
          setDbConnected(true);
          setProducts((prev) => [res.product, ...prev]);
          showToast(`Product "${res.product.name}" saved to MongoDB!`);
          return res.product;
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not create product.',
          'error'
        );
        throw err;
      } finally {
        setDbSyncing(false);
      }
    },
    [categories, showToast]
  );

  const updateProduct = useCallback(
    async (id, updates) => {
      setDbSyncing(true);
      try {
        const res = await productService.update(id, updates);
        if (res?.success && res.product) {
          setDbConnected(true);
          setProducts((prev) =>
            prev.map((p) => (p.id === id || p.slug === res.product.slug ? res.product : p))
          );
          showToast('Product updated in MongoDB.');
          return res.product;
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not update product.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    async (id) => {
      setDbSyncing(true);
      try {
        const res = await productService.remove(id);
        if (res?.success) {
          setProducts((prev) => prev.filter((p) => p.id !== id));
          showToast('Product deleted from MongoDB.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not delete product.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const addCategory = useCallback(
    async (catInput) => {
      setDbSyncing(true);
      try {
        const res = await categoryService.create(catInput);
        if (res?.success && res.category) {
          setDbConnected(true);
          setCategories((prev) => [...prev, res.category]);
          showToast(`Category "${res.category.name}" saved to MongoDB!`);
          return res.category;
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not create category.',
          'error'
        );
        throw err;
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const updateCategory = useCallback(
    async (id, updates) => {
      setDbSyncing(true);
      try {
        const res = await categoryService.update(id, updates);
        if (res?.success && res.category) {
          setCategories((prev) => prev.map((c) => (c.id === id ? res.category : c)));
          if (updates.name) {
            setProducts((prev) =>
              prev.map((p) =>
                p.category === res.category.slug
                  ? { ...p, categoryName: res.category.name }
                  : p
              )
            );
          }
          showToast('Category updated in MongoDB.');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not update category.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    async (id) => {
      setDbSyncing(true);
      try {
        const res = await categoryService.remove(id);
        if (res?.success) {
          setCategories((prev) => prev.filter((c) => c.id !== id));
          showToast('Category deleted from MongoDB.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not delete category.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId, status) => {
      setDbSyncing(true);
      try {
        const res = await orderService.updateStatus(orderId, status);
        if (res?.success && res.order) {
          setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
          showToast(`Order ${orderId} updated to ${status} in MongoDB.`);
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not update order.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const deleteOrder = useCallback(
    async (orderId) => {
      setDbSyncing(true);
      try {
        const res = await orderService.remove(orderId);
        if (res?.success) {
          setOrders((prev) => prev.filter((o) => o.id !== orderId));
          showToast(`Order ${orderId} deleted from MongoDB.`, 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not delete order.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const addCoupon = useCallback(
    async (couponData) => {
      setDbSyncing(true);
      try {
        const res = await couponService.create(couponData);
        if (res?.success && res.coupon) {
          setCoupons((prev) => [res.coupon, ...prev]);
          showToast(`Coupon ${res.coupon.code} saved to MongoDB!`);
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not create coupon.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const toggleCoupon = useCallback(
    async (id) => {
      const target = coupons.find((c) => c.id === id);
      if (!target) return;
      setDbSyncing(true);
      try {
        const res = await couponService.update(id, { active: !target.active });
        if (res?.success && res.coupon) {
          setCoupons((prev) => prev.map((c) => (c.id === id ? res.coupon : c)));
          showToast(`Coupon ${res.coupon.code} updated in MongoDB.`);
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not update coupon.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [coupons, showToast]
  );

  const deleteCoupon = useCallback(
    async (id) => {
      setDbSyncing(true);
      try {
        const res = await couponService.remove(id);
        if (res?.success) {
          setCoupons((prev) => prev.filter((c) => c.id !== id));
          showToast('Coupon deleted from MongoDB.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not delete coupon.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const deleteCustomer = useCallback(
    async (id) => {
      setDbSyncing(true);
      try {
        const res = await customerService.remove(id);
        if (res?.success) {
          setCustomers((prev) => prev.filter((c) => c.id !== id));
          showToast('Customer deleted from MongoDB.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not delete customer.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const updateSettings = useCallback(
    async (nextSettings) => {
      setDbSyncing(true);
      try {
        const res = await settingService.update(nextSettings);
        if (res?.success && res.settings) {
          setSettings((prev) => ({ ...prev, ...res.settings }));
          showToast('Store settings saved to MongoDB!');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'MongoDB error: could not save settings.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const seedProductsToDB = useCallback(async () => {
    setDbSyncing(true);
    try {
      const res = await seedService.seedAll();
      if (res?.success) {
        setDbConnected(true);
        setDbError(null);
        setCategories(res.categories || []);
        setProducts(res.products || []);
        setCoupons(res.coupons || []);
        setOrders(res.orders || []);
        setCustomers(res.customers || []);
        if (res.settings) setSettings((prev) => ({ ...prev, ...res.settings }));
        showToast(
          `Seeded MongoDB! (${res.categories?.length || 0} categories, ${
            res.products?.length || 0
          } products, ${res.coupons?.length || 0} coupons)`
        );
      }
    } catch (err) {
      setDbConnected(false);
      showToast(
        err?.response?.data?.message ||
          'Cannot connect to MongoDB. Configure MONGODB_URI in .env.local.',
        'error'
      );
    } finally {
      setDbSyncing(false);
    }
  }, [showToast]);

  const value = useMemo(
    () => ({
      hydrated,
      dbConnected,
      dbSyncing,
      dbError,
      refreshFromDB,
      seedProductsToDB,
      products,
      categories,
      dynamicBrands,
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
      // Admin MongoDB CRUD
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
      dbConnected,
      dbSyncing,
      dbError,
      refreshFromDB,
      seedProductsToDB,
      products,
      categories,
      dynamicBrands,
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
      deleteOrder,
      addCoupon,
      toggleCoupon,
      deleteCoupon,
      deleteCustomer,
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
