'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_SETTINGS, SEED_CATEGORIES } from '@/lib/seed-data';
import type { Category, Product, StaffUser, StoreSettings } from '@/lib/types';

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  originalPrice: number;
  image: string;
  quantity: number;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  settings: StoreSettings;
  categories: Category[];
  refreshStorefront: () => Promise<void>;
  staffUser: StaffUser | null;
  staffToken: string | null;
  setStaffSession: (token: string | null, user: StaffUser | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_STORAGE_KEY = 'hwl_cart_v1';

export function StoreProvider({
  children,
  initialSettings,
  initialCategories,
}: {
  children: React.ReactNode;
  initialSettings?: StoreSettings;
  initialCategories?: Category[];
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(
    initialSettings ?? DEFAULT_SETTINGS
  );
  const [categories, setCategories] = useState<Category[]>(
    initialCategories ?? SEED_CATEGORIES
  );
  // Staff token is held strictly in React memory (never persisted in localStorage/sessionStorage)
  const [staffToken, setStaffToken] = useState<string | null>(null);
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setCart(parsed);
          }
        }
      } catch {
        // ignore invalid storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const refreshStorefront = useCallback(async () => {
    try {
      const [settingsRes, catRes] = await Promise.all([
        fetch('/api/settings', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
      ]);
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        if (data.settings) setSettings(data.settings);
      }
      if (catRes.ok) {
        const data = await catRes.json();
        if (Array.isArray(data.categories)) setCategories(data.categories);
      }
    } catch {
      // keep existing state
    }
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (!product.inStock) {
        showToast('This item is currently out of stock.');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          return prev.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: Math.min(50, i.quantity + quantity) }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            originalPrice: product.originalPrice,
            image:
              product.images[0]?.url || '/images/products/prod_ceramic_mug.jpg',
            quantity: Math.max(1, Math.min(50, quantity)),
          },
        ];
      });
      showToast(`Added "${product.name}" to your bag`);
      setCartOpen(true);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(50, quantity) }
          : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const setStaffSession = useCallback(
    (token: string | null, user: StaffUser | null) => {
      setStaffToken(token);
      setStaffUser(user);
    },
    []
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      setCartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      settings,
      categories,
      refreshStorefront,
      staffUser,
      staffToken,
      setStaffSession,
      toastMessage,
      showToast,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      settings,
      categories,
      refreshStorefront,
      staffUser,
      staffToken,
      setStaffSession,
      toastMessage,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
