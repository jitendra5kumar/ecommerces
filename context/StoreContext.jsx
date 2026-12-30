'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import { usePathname } from 'next/navigation';
import { calculateTotals } from '@/utils/formatters';
import { trackEvent } from '@/lib/analytics';
import {
  catalogService,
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

export function StoreProvider({ children, initialCatalog }) {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith('/admin'));
  const catalogReady = Boolean(initialCatalog?.ok);
  const [hydrated, setHydrated] = useState(false);

  // MongoDB Connection & Sync Status
  const [dbConnected, setDbConnected] = useState(catalogReady);
  const [dbSyncing, setDbSyncing] = useState(!catalogReady);
  const [dbError, setDbError] = useState(null);

  // Catalogue: rendered by the server from MongoDB, then kept fresh on the client
  const [products, setProducts] = useState(initialCatalog?.products || []);
  const [categories, setCategories] = useState(initialCatalog?.categories || []);
  const [coupons, setCoupons] = useState(initialCatalog?.coupons || []);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState(initialCatalog?.settings || {});

  // Client Session State
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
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

  const loadOrders = useCallback(async () => {
    try {
      const res = await orderService.getAll();
      setOrders(res?.orders || []);
    } catch {
      setOrders([]);
    }
  }, []);

  // Sets the signed-in customer and merges anything they saved while browsing as a guest
  const applyUser = useCallback(
    (nextUser, guestWishlist = []) => {
      setUser(nextUser);
      setAddresses(nextUser?.addresses || []);
      if (!nextUser) return;
      const saved = nextUser.wishlist || [];
      const merged = [...new Set([...saved, ...guestWishlist])];
      setWishlist(merged);
      if (nextUser.role !== 'admin') {
        if (merged.length > saved.length) {
          authService.updateUser(nextUser.id, { wishlist: merged }).catch(() => {});
        }
        loadOrders();
      }
    },
    [loadOrders]
  );

  // Shop refresh: one request for public data
  const refreshCatalog = useCallback(async () => {
    setDbSyncing(true);
    try {
      const res = await catalogService.get();
      setProducts(res.products);
      setCategories(res.categories);
      setCoupons(res.coupons);
      setSettings(res.settings);
      setDbConnected(true);
    } catch {
      setDbConnected(false);
    } finally {
      setDbSyncing(false);
    }
  }, []);

  // Admin refresh: every store entity from MongoDB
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
            showToast('Everything is up to date.');
          }
        } else {
          setDbConnected(false);
          setDbError(prodRes?.dbError || 'MongoDB offline');
          if (showNotification) {
            showToast('The database could not be reached.', 'error');
          }
        }
      } catch (err) {
        setDbConnected(false);
        setDbError(err?.message || 'Unable to connect to MongoDB');
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  // Restore the bag and wishlist, then ask the server who is signed in
  useEffect(() => {
    const read = (key, fallback) => {
      try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
      } catch {
        return fallback;
      }
    };
    const savedCart = read('mv_cart_session', []);
    const savedWishlist = read('mv_wishlist_session', []);
    if (Array.isArray(savedCart)) setCart(savedCart);
    if (Array.isArray(savedWishlist)) setWishlist(savedWishlist);
    setAppliedCouponCode(localStorage.getItem('mv_coupon_session') || '');
    localStorage.removeItem('mv_user_session'); // older versions kept profile data here
    setHydrated(true);

    authService
      .me()
      .then((res) => applyUser(res?.success ? res.user : null, savedWishlist))
      .catch(() => applyUser(null))
      .finally(() => setAuthReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The admin area works on full records. The shop starts from what the server rendered and only
  // refetches when that failed or when returning from the admin area.
  const wasAdminRef = useRef(false);
  useEffect(() => {
    if (isAdminRoute) {
      wasAdminRef.current = true;
      refreshFromDB(false);
    } else if (!catalogReady || wasAdminRef.current) {
      wasAdminRef.current = false;
      refreshCatalog();
    }
  }, [isAdminRoute, catalogReady, refreshFromDB, refreshCatalog]);

  // Prices and stock in a saved bag may be days old. Bring them up to date.
  useEffect(() => {
    if (!hydrated || !dbConnected) return;
    const byId = new Map(products.map((p) => [p.id, p]));
    setCart((prev) => {
      let changed = false;
      const next = prev.flatMap((item) => {
        const live = byId.get(item.id);
        if (!live || live.stock <= 0) {
          changed = true;
          return [];
        }
        const quantity = Math.min(item.quantity, live.stock);
        if (
          live.price === item.price &&
          live.stock === item.stock &&
          quantity === item.quantity &&
          live.name === item.name
        ) {
          return [item];
        }
        changed = true;
        return [
          {
            ...item,
            name: live.name,
            price: live.price,
            originalPrice: live.originalPrice,
            stock: live.stock,
            image: live.images?.[0] || '',
            quantity,
          },
        ];
      });
      return changed ? next : prev;
    });
  }, [hydrated, dbConnected, products]);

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

      trackEvent('add_to_cart', { items: [{ ...product, quantity }] });
      showToast(`Added “${product.name}” to your bag.`);
      if (openDrawer) setIsCartOpen(true);
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (cartKey) => {
      const removed = cart.find((item) => item.cartKey === cartKey);
      if (removed) trackEvent('remove_from_cart', { items: [removed] });
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      showToast('Item removed from bag.', 'info');
    },
    [cart, showToast]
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

  const appliedCoupon = useMemo(
    () => coupons.find((c) => c.code === appliedCouponCode.toUpperCase()) || null,
    [appliedCouponCode, coupons]
  );

  // Same function the orders API uses, so the preview always matches the final total
  const totals = useMemo(
    () => calculateTotals({ items: cart, settings, shippingMethod, coupon: appliedCoupon }),
    [cart, settings, shippingMethod, appliedCoupon]
  );
  const cartSubtotal = totals.subtotal;
  const baseShippingCost = totals.baseShipping;
  const shippingCost = totals.shipping;
  const discountAmount = totals.discount;
  const cartTotal = totals.total;
  const couponError = totals.couponError;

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
      const check = calculateTotals({ items: cart, settings, shippingMethod, coupon: match });
      if (check.couponError) {
        return { success: false, message: check.couponError };
      }
      setAppliedCouponCode(match.code);
      showToast(`Promo code ${match.code} applied!`);
      return { success: true, message: `${match.code} applied.` };
    },
    [coupons, cart, settings, shippingMethod, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode('');
    showToast('Promo code removed.', 'info');
  }, [showToast]);

  // Wishlist Actions (Synced to User document in MongoDB if logged in)
  const toggleWishlist = useCallback(
    async (productId) => {
      const saved = wishlist.includes(productId);
      const next = saved ? wishlist.filter((id) => id !== productId) : [...wishlist, productId];
      setWishlist(next);
      showToast(
        saved ? 'Removed from your wishlist.' : 'Saved to your wishlist.',
        saved ? 'info' : 'success'
      );
      if (user && user.role !== 'admin') {
        try {
          await authService.updateUser(user.id, { wishlist: next });
        } catch {
          showToast('Your wishlist could not be saved to your account.', 'error');
        }
      }
    },
    [wishlist, user, showToast]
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
        applyUser(res.user, wishlist);
        showToast(`Welcome back, ${res.user.name.split(' ')[0]}!`);
        return res.user;
      }
      throw new Error(res?.message || 'Invalid login credentials.');
    },
    [applyUser, wishlist, showToast]
  );

  const register = useCallback(
    async ({ name, email, phone, password }) => {
      const res = await authService.register({ name, email, phone, password });
      if (res?.success && res.user) {
        applyUser(res.user, wishlist);
        showToast(`Account created! Welcome, ${res.user.name.split(' ')[0]}.`);
        return res.user;
      }
      throw new Error(res?.message || 'Failed to register account.');
    },
    [applyUser, wishlist, showToast]
  );

  const logout = useCallback(() => {
    authService.logout().catch(() => {});
    setUser(null);
    setAddresses([]);
    setOrders([]);
    setCustomers([]);
    setWishlist([]); // shared computers: do not leave one customer's list for the next
    showToast('You have signed out safely.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user?.id) return;
      try {
        const res = await authService.updateUser(user.id, updates);
        setUser(res.user);
        showToast('Your details are saved.');
      } catch (err) {
        showToast(err?.response?.data?.message || 'Your details could not be saved.', 'error');
      }
    },
    [user, showToast]
  );

  // Saved Addresses CRUD (Persisted to MongoDB User document)
  const saveAddresses = useCallback(
    async (next, message) => {
      if (!user) return false;
      try {
        const res = await authService.updateUser(user.id, { addresses: next });
        setUser(res.user);
        setAddresses(res.user.addresses || []);
        showToast(message);
        return true;
      } catch (err) {
        showToast(err?.response?.data?.message || 'Your address could not be saved.', 'error');
        return false;
      }
    },
    [user, showToast]
  );

  const addAddress = useCallback(
    (addr) => {
      const isDefault = addr.isDefault || addresses.length === 0;
      const others = isDefault ? addresses.map((a) => ({ ...a, isDefault: false })) : addresses;
      return saveAddresses(
        [{ ...addr, isDefault, id: `addr-${Date.now()}` }, ...others],
        'Address saved.'
      );
    },
    [addresses, saveAddresses]
  );

  const removeAddress = useCallback(
    (id) => saveAddresses(addresses.filter((a) => a.id !== id), 'Address removed.'),
    [addresses, saveAddresses]
  );

  const setDefaultAddress = useCallback(
    (id) =>
      saveAddresses(
        addresses.map((a) => ({ ...a, isDefault: a.id === id })),
        'Default address updated.'
      ),
    [addresses, saveAddresses]
  );

  // Sends what the shopper chose. The server works out prices, stock and the total.
  const placeOrder = useCallback(
    async (form) => {
      const payload = {
        customerName: `${form.firstName} ${form.lastName}`.trim(),
        customerEmail: form.email,
        customerPhone: form.phone,
        addressDetails: {
          street: form.address,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
        billingAddress: form.sameAsShipping
          ? ''
          : `${form.billingAddress}, ${form.billingCity} ${form.billingPostalCode}, ${form.country}`,
        paymentMethod: form.paymentMethod,
        shippingMethod,
        couponCode: appliedCoupon && !couponError ? appliedCoupon.code : '',
        expectedTotal: cartTotal,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
        })),
      };

      try {
        const res = await orderService.createOrder(payload);
        trackEvent('purchase', {
          transactionId: res.order.id,
          value: res.order.total,
          shipping: res.order.shipping,
          coupon: res.order.couponCode,
          items: cart,
        });
        clearCart();
        if (user && user.role !== 'admin') loadOrders();
        refreshCatalog();
        return { order: res.order, emailed: res.emailed };
      } catch (err) {
        if (err?.response?.status === 409) refreshCatalog(); // show current prices and stock
        throw new Error(
          err?.response?.data?.message || 'Your order could not be placed. Please try again.'
        );
      }
    },
    [
      cart,
      cartTotal,
      appliedCoupon,
      couponError,
      shippingMethod,
      user,
      clearCart,
      loadOrders,
      refreshCatalog,
    ]
  );

  const cancelOrder = useCallback(
    async (orderId) => {
      try {
        const res = await orderService.cancel(orderId);
        setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
        showToast(`Order ${orderId} is cancelled.`);
      } catch (err) {
        showToast(err?.response?.data?.message || 'This order could not be cancelled.', 'error');
      }
    },
    [showToast]
  );

  // Returns the updated product, or null when the review was refused
  const addProductReview = useCallback(
    async (productId, review) => {
      try {
        const res = await productService.addReview(productId, review);
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? { ...p, rating: res.product.rating, reviewsCount: res.product.reviewsCount }
              : p
          )
        );
        showToast('Thank you. Your review is published.');
        return res.product;
      } catch (err) {
        showToast(err?.response?.data?.message || 'Could not save your review.', 'error');
        return null;
      }
    },
    [showToast]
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
          showToast(`Product "${res.product.name}" saved.`);
          return res.product;
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not create product.',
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
          showToast('Product updated.');
          return res.product;
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not update product.',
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
          showToast('Product deleted.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not delete product.',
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
          showToast(`Category "${res.category.name}" saved.`);
          return res.category;
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not create category.',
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
          showToast('Category updated.');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not update category.',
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
          showToast('Category deleted.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not delete category.',
          'error'
        );
      } finally {
        setDbSyncing(false);
      }
    },
    [showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId, status, tracking = {}) => {
      setDbSyncing(true);
      try {
        const res = await orderService.update(orderId, { status, ...tracking });
        if (res?.success && res.order) {
          setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
          showToast(`Order ${orderId} updated.`);
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not update order.',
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
          showToast(`Order ${orderId} deleted.`, 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not delete order.',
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
          showToast(`Coupon ${res.coupon.code} saved.`);
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not create coupon.',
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
          showToast(`Coupon ${res.coupon.code} updated.`);
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not update coupon.',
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
          showToast('Coupon deleted.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not delete coupon.',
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
          showToast('Customer deleted.', 'info');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not delete customer.',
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
          showToast('Store settings saved.');
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || 'Could not save settings.',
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
          `Demo data added (${res.categories?.length || 0} categories, ${
            res.products?.length || 0
          } products, ${res.coupons?.length || 0} coupons)`
        );
      }
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          'Demo data could not be added.',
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
      couponError,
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
      authReady,
      login,
      register,
      logout,
      updateProfile,
      addresses,
      addAddress,
      removeAddress,
      setDefaultAddress,
      placeOrder,
      cancelOrder,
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
      couponError,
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
      authReady,
      login,
      register,
      logout,
      updateProfile,
      addresses,
      addAddress,
      removeAddress,
      setDefaultAddress,
      placeOrder,
      cancelOrder,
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
