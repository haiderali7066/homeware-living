'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LuArrowLeft as ArrowLeft,
  LuBoxes as Boxes,
  LuClipboardList as ClipboardList,
  LuCreditCard as CreditCard,
  LuLayoutDashboard as LayoutDashboard,
  LuLock as Lock,
  LuLogOut as LogOut,
  LuMenu as Menu,
  LuPencil as Pencil,
  LuPlus as Plus,
  LuSettings as Settings,
  LuSparkles as Sparkles,
  LuTags as Tags,
  LuTrash2 as Trash2,
  LuUpload as Upload,
  LuUsers as Users,
  LuX as X,
} from 'react-icons/lu';
import {
  BRANDS,
  BRAND_LOGO_DARK_PATH,
  BRAND_LOGO_PATH,
  PRODUCT_IMAGES,
  formatRs,
} from '@/lib/seed-data';
import type {
  Category,
  CustomerSummary,
  Inquiry,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  StoreSettings,
} from '@/lib/types';
import { useStore } from './StoreProvider';

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'payments'
  | 'homepage'
  | 'settings';

interface AuthStatus {
  configured: boolean;
  adminConfigured: boolean;
  managerConfigured: boolean;
  adminEnvControlled: boolean;
  managerEnvControlled: boolean;
  mongoConnected: boolean;
  cloudinaryConfigured: boolean;
  safepayConfigured: boolean;
}

export function AdminPanelClient() {
  const {
    staffToken,
    staffUser,
    setStaffSession,
    refreshStorefront,
    showToast,
  } = useStore();

  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('Store Admin');
  const [authPasscode, setAuthPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Manager account setup (Admin-only)
  const [mgrEmail, setMgrEmail] = useState('');
  const [mgrName, setMgrName] = useState('Store Manager');
  const [mgrPasscode, setMgrPasscode] = useState('');
  const [mgrSaving, setMgrSaving] = useState(false);
  const [mgrMessage, setMgrMessage] = useState('');
  const [mgrError, setMgrError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Product modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState('Dinnerware & Serveware');
  const [prodBrand, setProdBrand] = useState<string>(BRANDS[0]);
  const [prodPrice, setProdPrice] = useState('1499');
  const [prodOrigPrice, setProdOrigPrice] = useState('1999');
  const [prodStockCount, setProdStockCount] = useState('25');
  const [prodInStock, setProdInStock] = useState(true);
  const [prodExclusive, setProdExclusive] = useState(true);
  const [prodClearance, setProdClearance] = useState(false);
  const [prodNewArrival, setProdNewArrival] = useState(true);
  const [prodDescription, setProdDescription] = useState('');
  const [prodDimensions, setProdDimensions] = useState('');
  const [prodMaterial, setProdMaterial] = useState('');
  const [prodCare, setProdCare] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([
    PRODUCT_IMAGES.ceramicMug,
  ]);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category modal state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Package');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Search filter in admin
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((d) => setAuthStatus(d))
      .catch(() => {});
  }, []);

  const fetchAdminData = useCallback(async () => {
    if (!staffToken) return;
    setLoadingData(true);
    try {
      const headers = { Authorization: `Bearer ${staffToken}` };
      const [prodRes, catRes, ordRes, custRes, inqRes, setRes] =
        await Promise.all([
          fetch('/api/products', { cache: 'no-store' }),
          fetch('/api/categories', { cache: 'no-store' }),
          fetch('/api/orders', { headers, cache: 'no-store' }),
          fetch('/api/customers', { headers, cache: 'no-store' }),
          fetch('/api/inquiries', { headers, cache: 'no-store' }),
          fetch('/api/settings', { cache: 'no-store' }),
        ]);

      if (prodRes.ok) {
        const d = await prodRes.json();
        setProducts(d.products || []);
      }
      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories || []);
      }
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
      if (custRes.ok) {
        const d = await custRes.json();
        setCustomers(d.customers || []);
      }
      if (inqRes.ok) {
        const d = await inqRes.json();
        setInquiries(d.inquiries || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettings(d.settings || null);
      }
      if (staffUser?.role === 'admin') {
        const mgrRes = await fetch('/api/auth/manager', {
          headers,
          cache: 'no-store',
        });
        if (mgrRes.ok) {
          const d = await mgrRes.json();
          if (d.email) setMgrEmail(d.email);
          if (d.name) setMgrName(d.name);
        }
      }
    } finally {
      setLoadingData(false);
    }
  }, [staffToken, staffUser?.role]);

  useEffect(() => {
    if (!staffToken) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        void fetchAdminData();
      }
    });
    return () => {
      active = false;
    };
  }, [staffToken, fetchAdminData]);

  const isPortalConfigured = Boolean(authStatus?.configured);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const endpoint = isPortalConfigured
        ? '/api/auth/login'
        : '/api/auth/claim';
      const payload = isPortalConfigured
        ? {
            email: authEmail.trim(),
            passcode: authPasscode,
          }
        : {
            email: authEmail.trim(),
            name: authName.trim(),
            passcode: authPasscode,
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }

      setStaffSession(data.token, data.user);
      setAuthPasscode('');
      const stRes = await fetch('/api/auth/status');
      if (stRes.ok) setAuthStatus(await stRes.json());
    } catch {
      setAuthError('Network error during authentication.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveManagerAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setMgrSaving(true);
    setMgrMessage('');
    setMgrError('');
    try {
      const res = await fetch('/api/auth/manager', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({
          email: mgrEmail.trim(),
          name: mgrName.trim(),
          passcode: mgrPasscode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMgrError(data.error || 'Could not save Manager account.');
        return;
      }
      setMgrPasscode('');
      setMgrMessage(
        'Manager account saved. They can now sign in from the same portal.'
      );
      showToast('Manager account updated');
      const stRes = await fetch('/api/auth/status');
      if (stRes.ok) setAuthStatus(await stRes.json());
    } catch {
      setMgrError('Network error while saving Manager account.');
    } finally {
      setMgrSaving(false);
    }
  };

  const handleLogout = () => {
    setStaffSession(null, null);
    setOrders([]);
    setCustomers([]);
    setInquiries([]);
  };

  const openNewProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdSku(`HL-${Math.floor(100 + Math.random() * 899)}`);
    setProdCategory(categories[0]?.name || 'Dinnerware & Serveware');
    setProdBrand(BRANDS[0]);
    setProdPrice('1999');
    setProdOrigPrice('2499');
    setProdStockCount('20');
    setProdInStock(true);
    setProdExclusive(false);
    setProdClearance(false);
    setProdNewArrival(true);
    setProdDescription('');
    setProdDimensions('');
    setProdMaterial('');
    setProdCare('');
    setProdImages([PRODUCT_IMAGES.ceramicMug]);
    setProductModalOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdSku(p.sku);
    setProdCategory(p.category);
    setProdBrand(p.brand);
    setProdPrice(String(p.price));
    setProdOrigPrice(String(p.originalPrice));
    setProdStockCount(String(p.stockCount));
    setProdInStock(p.inStock);
    setProdExclusive(p.isExclusive);
    setProdClearance(p.isClearance);
    setProdNewArrival(p.isNewArrival);
    setProdDescription(p.description);
    setProdDimensions(p.dimensions);
    setProdMaterial(p.material);
    setProdCare(p.careInstructions);
    setProdImages(p.images.map((i) => i.url));
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !staffToken) return;
    setUploadingImg(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${staffToken}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Upload failed.');
        return;
      }
      setProdImages((prev) => [...prev, data.url]);
      showToast(
        data.provider === 'cloudinary'
          ? 'Uploaded & optimized via Cloudinary'
          : 'Image added to product gallery'
      );
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;

    const payload = {
      name: prodName.trim(),
      sku: prodSku.trim(),
      category: prodCategory,
      brand: prodBrand,
      price: Number(prodPrice),
      originalPrice: Number(prodOrigPrice),
      stockCount: Number(prodStockCount),
      inStock: prodInStock,
      isExclusive: prodExclusive,
      isClearance: prodClearance,
      isNewArrival: prodNewArrival,
      description: prodDescription.trim(),
      dimensions: prodDimensions.trim(),
      material: prodMaterial.trim(),
      careInstructions: prodCare.trim(),
      images: (prodImages.length > 0
        ? prodImages
        : [PRODUCT_IMAGES.ceramicMug]
      ).map((url) => ({ url, alt: prodName.trim() || 'Homeware product' })),
    };

    const url = editingProduct
      ? `/api/products/${encodeURIComponent(editingProduct.id)}`
      : '/api/products';
    const method = editingProduct ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not save product.');
      return;
    }

    setProductModalOpen(false);
    showToast(editingProduct ? 'Product updated.' : 'Product created.');
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!staffToken) return;
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    if (res.ok) {
      showToast('Product deleted.');
      await fetchAdminData();
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken || !catName.trim()) return;
    const url = editingCatId
      ? `/api/categories/${encodeURIComponent(editingCatId)}`
      : '/api/categories';
    const method = editingCatId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        name: catName.trim(),
        description: catDesc.trim(),
        iconName: catIcon,
        order: categories.length + 1,
      }),
    });

    if (res.ok) {
      setCatName('');
      setCatDesc('');
      setEditingCatId(null);
      showToast(editingCatId ? 'Category updated.' : 'Category created.');
      await fetchAdminData();
      await refreshStorefront();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!staffToken) return;
    const res = await fetch(`/api/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    if (res.ok) {
      showToast('Category deleted.');
      await fetchAdminData();
      await refreshStorefront();
    }
  };

  const handleUpdateOrder = async (
    orderNumber: string,
    updates: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    if (!staffToken) return;
    const res = await fetch(
      `/api/orders/${encodeURIComponent(orderNumber)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify(updates),
      }
    );
    if (res.ok) {
      showToast(`Order ${orderNumber} updated.`);
      await fetchAdminData();
    }
  };

  const handleSaveSettings = async (partial: Partial<StoreSettings>) => {
    if (!staffToken) return;
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify(partial),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Permission denied.');
      return;
    }
    setSettings(data.settings);
    await refreshStorefront();
    showToast('Store settings saved.');
  };

  const totalSales = useMemo(
    () =>
      orders
        .filter((o) => o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products;
    const q = productSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  if (!staffUser || !staffToken) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-surface px-4 py-12">
        <div className="w-full max-w-md rounded-lg border border-outline-variant bg-surface p-6 md:p-8 shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-on-surface-variant hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Store</span>
            </Link>
            <Image
              src={BRAND_LOGO_PATH}
              alt="Homeware & Living"
              width={96}
              height={60}
              className="h-10 w-auto rounded-[6px] border border-outline-variant/50 object-contain"
            />
          </div>

          {authStatus === null ? (
            <div className="py-6 text-center font-body text-[13px] text-on-surface-variant">
              Loading staff portal...
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-primary">
                  Staff &amp; Operations Portal
                </span>
                <h1 className="font-headline text-[28px] text-on-surface">
                  {isPortalConfigured
                    ? 'Sign in to Staff Portal'
                    : 'Initial Admin Setup'}
                </h1>
                <p className="font-body text-[13px] text-on-surface-variant">
                  {isPortalConfigured
                    ? 'Sign in with your Admin or Manager email and passcode. Your permissions are assigned automatically.'
                    : 'Create the first Admin account to secure the portal. Once claimed, login is protected with scrypt hashing and you can add a Manager inside Store Settings.'}
                </p>
              </div>

              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3.5">
                {!isPortalConfigured && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] font-semibold text-on-surface">
                      Admin Name
                    </span>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@homewareliving.com"
                    className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-on-surface">
                    {isPortalConfigured
                      ? 'Passcode'
                      : 'Create Passcode (min 6 characters)'}
                  </span>
                  <input
                    type="password"
                    required
                    autoComplete={
                      isPortalConfigured ? 'current-password' : 'new-password'
                    }
                    minLength={isPortalConfigured ? 1 : 6}
                    value={authPasscode}
                    onChange={(e) => setAuthPasscode(e.target.value)}
                    placeholder="••••••••"
                    className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-mono text-[14px] focus:border-primary focus:outline-none"
                  />
                </label>

                {authError && (
                  <p className="font-body text-[13px] text-error">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container transition-colors disabled:opacity-50"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {authSubmitting
                      ? 'Verifying...'
                      : isPortalConfigured
                      ? 'Sign In'
                      : 'Create Admin Account'}
                  </span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'products', label: 'Products', icon: <Boxes className="h-4 w-4" /> },
    { id: 'categories', label: 'Categories', icon: <Tags className="h-4 w-4" /> },
    { id: 'orders', label: 'Orders', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="h-4 w-4" /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'homepage', label: 'Homepage', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const isAdminRole = staffUser.role === 'admin';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface-container-low">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-inverse-surface text-on-inverse-surface px-4 py-3">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open admin menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary-container"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-display text-[17px]">Admin Panel</span>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary-container"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-0 z-50 flex' : 'hidden lg:flex'
        } lg:w-64 lg:shrink-0 flex-col bg-inverse-surface text-on-inverse-surface`}
      >
        {mobileNavOpen && (
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-secondary/60 lg:hidden"
          />
        )}
        <div className="relative z-10 flex h-full w-64 flex-col justify-between bg-inverse-surface p-4">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between px-2 pt-1">
              <Link
                href="/"
                aria-label="Homeware & Living"
                className="inline-flex items-center px-1 py-0.5"
              >
                <Image
                  src={BRAND_LOGO_DARK_PATH}
                  alt="Homeware & Living"
                  width={116}
                  height={77}
                  loading="lazy"
                  className="h-10 w-auto object-contain mix-blend-screen"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="lg:hidden p-1 text-outline"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Admin navigation" className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 font-label text-[13px] font-semibold transition-colors ${
                    activeTab === item.id
                      ? 'bg-primary text-on-primary'
                      : 'text-outline hover:bg-secondary-container hover:text-on-inverse-surface'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="border-t border-secondary-container pt-4 flex flex-col gap-3">
            <div className="px-2">
              <p className="font-title text-[13px] font-semibold text-on-inverse-surface">
                {staffUser.name}
              </p>
              <p className="font-mono text-[11px] text-outline uppercase">
                Role: {staffUser.role}
              </p>
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 rounded-md px-3 py-2 font-label text-[12px] text-outline hover:bg-secondary-container hover:text-on-inverse-surface"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>View Storefront</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 font-label text-[12px] text-primary-container hover:bg-secondary-container"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
        <div className="mx-auto max-w-6xl flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
            <div>
              <h1 className="font-headline text-[26px] md:text-[32px] text-on-surface capitalize">
                {activeTab === 'homepage' ? 'Homepage Management' : activeTab}
              </h1>
              <p className="font-body text-[13px] text-on-surface-variant">
                {loadingData
                  ? 'Syncing store records...'
                  : `${products.length} products · ${orders.length} orders · ${customers.length} customers`}
              </p>
            </div>
            {activeTab === 'products' && (
              <button
                type="button"
                onClick={openNewProductModal}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            )}
          </div>

          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold uppercase text-on-surface-variant">
                    Total Sales
                  </span>
                  <span className="font-display text-[26px] text-primary tabular-nums">
                    {formatRs(totalSales)}
                  </span>
                </div>
                <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold uppercase text-on-surface-variant">
                    Orders
                  </span>
                  <span className="font-display text-[26px] text-on-surface tabular-nums">
                    {orders.length}
                  </span>
                </div>
                <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold uppercase text-on-surface-variant">
                    Customers
                  </span>
                  <span className="font-display text-[26px] text-on-surface tabular-nums">
                    {customers.length}
                  </span>
                </div>
                <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold uppercase text-on-surface-variant">
                    Products
                  </span>
                  <span className="font-display text-[26px] text-on-surface tabular-nums">
                    {products.length}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-[20px] text-on-surface">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="cursor-pointer font-label text-[12px] font-semibold text-primary hover:underline"
                  >
                    Manage All ↗
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-body text-[13px]">
                    <thead className="border-b border-outline-variant text-on-surface-variant">
                      <tr>
                        <th className="py-2 pr-4">Order</th>
                        <th className="py-2 pr-4">Customer</th>
                        <th className="py-2 pr-4">Method</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {orders.slice(0, 6).map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-2.5 pr-4 font-mono text-[12px] font-semibold">
                            {ord.orderNumber}
                          </td>
                          <td className="py-2.5 pr-4">{ord.customerName}</td>
                          <td className="py-2.5 pr-4">
                            {ord.paymentMethod} ({ord.paymentStatus})
                          </td>
                          <td className="py-2.5 pr-4">{ord.orderStatus}</td>
                          <td className="py-2.5 text-right font-semibold tabular-nums">
                            {formatRs(ord.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="flex flex-col gap-4">
              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products by name, SKU, or category..."
                className="max-w-md rounded-[10px] border border-outline-variant bg-surface px-4 py-2 font-body text-[14px] focus:border-primary focus:outline-none"
              />
              <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                <table className="w-full text-left font-body text-[13px]">
                  <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3">Placement</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-sm border border-outline-variant">
                              <Image
                                src={
                                  p.images[0]?.url || PRODUCT_IMAGES.ceramicMug
                                }
                                alt={p.name}
                                fill
                                sizes="44px"
                                loading="lazy"
                                className="object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-on-surface">
                                {p.name}
                              </p>
                              <p className="font-mono text-[11px] text-on-surface-variant">
                                {p.sku} · {p.brand}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">{p.category}</td>
                        <td className="p-3 tabular-nums">
                          <span className="font-semibold text-primary">
                            {formatRs(p.price)}
                          </span>
                          <span className="block text-[11px] text-on-surface-variant line-through">
                            {formatRs(p.originalPrice)}
                          </span>
                        </td>
                        <td className="p-3 tabular-nums">
                          {p.inStock ? `${p.stockCount} in stock` : 'Out of stock'}
                        </td>
                        <td className="p-3 text-[12px] text-on-surface-variant">
                          {[
                            p.isExclusive && 'Exclusive',
                            p.isClearance && 'Clearance',
                            p.isNewArrival && 'New',
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Catalogue'}
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(p)}
                              aria-label={`Edit ${p.name}`}
                              className="cursor-pointer rounded-md border border-outline-variant p-1.5 hover:border-primary"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              aria-label={`Delete ${p.name}`}
                              className="cursor-pointer rounded-md border border-outline-variant p-1.5 text-error hover:border-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleSaveCategory}
                className="md:col-span-5 rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-3"
              >
                <h2 className="font-headline text-[20px]">
                  {editingCatId ? 'Edit Category' : 'Add Category'}
                </h2>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Category Name
                  </span>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Kitchen Organizers"
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Icon
                  </span>
                  <select
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                  >
                    <option value="Utensils">Dinnerware</option>
                    <option value="Coffee">Drinkware</option>
                    <option value="ChefHat">Cookware</option>
                    <option value="Package">Storage</option>
                    <option value="Lamp">Lighting</option>
                    <option value="Armchair">Living Accents</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Description
                  </span>
                  <textarea
                    rows={2}
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="cursor-pointer rounded-full bg-primary px-5 py-2 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container"
                  >
                    {editingCatId ? 'Update' : 'Create Category'}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setCatName('');
                        setCatDesc('');
                      }}
                      className="cursor-pointer rounded-full border border-outline-variant px-4 py-2 font-label text-[13px]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="md:col-span-7 rounded-lg border border-outline-variant bg-surface divide-y divide-outline-variant">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-4 p-4"
                  >
                    <div>
                      <p className="font-title text-[15px] font-semibold">
                        {cat.name}
                      </p>
                      <p className="font-body text-[12px] text-on-surface-variant">
                        {cat.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setCatName(cat.name);
                          setCatDesc(cat.description);
                          setCatIcon(cat.iconName);
                        }}
                        className="cursor-pointer rounded-md border border-outline-variant p-1.5 hover:border-primary"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="cursor-pointer rounded-md border border-outline-variant p-1.5 text-error hover:border-error"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
              <table className="w-full text-left font-body text-[13px]">
                <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                  <tr>
                    <th className="p-3">Order</th>
                    <th className="p-3">Customer &amp; Address</th>
                    <th className="p-3">Items</th>
                    <th className="p-3">Payment</th>
                    <th className="p-3">Fulfillment</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="p-3 align-top">
                        <span className="font-mono text-[12px] font-semibold">
                          {ord.orderNumber}
                        </span>
                        <span className="block text-[11px] text-on-surface-variant">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="p-3 align-top">
                        <p className="font-semibold">{ord.customerName}</p>
                        <p className="text-[12px] text-on-surface-variant">
                          {ord.customerPhone}
                        </p>
                        <p className="text-[12px] text-on-surface-variant">
                          {ord.address}, {ord.city}
                        </p>
                      </td>
                      <td className="p-3 align-top">
                        {ord.items.map((it) => (
                          <div key={it.productId} className="text-[12px]">
                            {it.name} × {it.quantity}
                          </div>
                        ))}
                      </td>
                      <td className="p-3 align-top">
                        <p className="text-[12px] font-semibold mb-1">
                          {ord.paymentMethod}
                        </p>
                        <select
                          value={ord.paymentStatus}
                          onChange={(e) =>
                            handleUpdateOrder(ord.orderNumber, {
                              paymentStatus: e.target.value as PaymentStatus,
                            })
                          }
                          className="rounded-md border border-outline-variant px-2 py-1 text-[12px]"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                          <option value="Failed">Failed</option>
                          <option value="Refunded">Refunded</option>
                        </select>
                      </td>
                      <td className="p-3 align-top">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) =>
                            handleUpdateOrder(ord.orderNumber, {
                              orderStatus: e.target.value as OrderStatus,
                            })
                          }
                          className="rounded-md border border-outline-variant px-2 py-1 text-[12px]"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="p-3 align-top text-right font-semibold tabular-nums">
                        {formatRs(ord.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CUSTOMERS & INQUIRIES */}
          {activeTab === 'customers' && (
            <div className="flex flex-col gap-6">
              <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                <table className="w-full text-left font-body text-[13px]">
                  <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                    <tr>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">City</th>
                      <th className="p-3">Orders</th>
                      <th className="p-3">Last Order</th>
                      <th className="p-3 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {customers.map((c) => (
                      <tr key={c.email}>
                        <td className="p-3">
                          <p className="font-semibold">{c.name}</p>
                          <p className="font-mono text-[11px] text-on-surface-variant">
                            {c.email}
                          </p>
                        </td>
                        <td className="p-3">{c.phone}</td>
                        <td className="p-3">{c.city}</td>
                        <td className="p-3 tabular-nums">{c.ordersCount}</td>
                        <td className="p-3 font-mono text-[12px]">
                          {c.lastOrderNumber}
                        </td>
                        <td className="p-3 text-right font-semibold tabular-nums">
                          {formatRs(c.totalSpent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-3">
                <h2 className="font-headline text-[20px]">
                  Customer Support Inquiries ({inquiries.length})
                </h2>
                <div className="divide-y divide-outline-variant">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="py-3 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-semibold">
                          {inq.fullName} ({inq.email})
                        </span>
                        <span className="font-mono text-[11px] text-on-surface-variant">
                          {inq.orderNumber || 'General'} · {inq.status}
                        </span>
                      </div>
                      <p className="font-body text-[13px] text-on-surface-variant">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PAYMENTS */}
          {activeTab === 'payments' && settings && (
            <div className="flex flex-col gap-6">
              {!isAdminRole && (
                <p className="rounded-md bg-sale-tint px-4 py-3 font-body text-[13px] text-on-sale-tint">
                  Manager role can inspect payment records, while Admin role is
                  required to toggle payment gateways.
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-outline-variant bg-surface p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-title text-[16px] font-semibold">
                      Cash on Delivery (COD)
                    </h3>
                    <p className="font-body text-[13px] text-on-surface-variant">
                      Collect cash upon parcel delivery nationwide.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!isAdminRole}
                    onClick={() =>
                      handleSaveSettings({ codEnabled: !settings.codEnabled })
                    }
                    className={`cursor-pointer rounded-full px-4 py-1.5 font-label text-[12px] font-semibold disabled:opacity-50 ${
                      settings.codEnabled
                        ? 'bg-success text-on-success'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {settings.codEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="rounded-lg border border-outline-variant bg-surface p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-title text-[16px] font-semibold">
                      SafePay Gateway ({settings.safepayMode})
                    </h3>
                    <p className="font-body text-[13px] text-on-surface-variant">
                      Online card payments with HMAC verification.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!isAdminRole}
                    onClick={() =>
                      handleSaveSettings({
                        safepayEnabled: !settings.safepayEnabled,
                      })
                    }
                    className={`cursor-pointer rounded-full px-4 py-1.5 font-label text-[12px] font-semibold disabled:opacity-50 ${
                      settings.safepayEnabled
                        ? 'bg-success text-on-success'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {settings.safepayEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                <table className="w-full text-left font-body text-[13px]">
                  <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                    <tr>
                      <th className="p-3">Order</th>
                      <th className="p-3">Method</th>
                      <th className="p-3">Tracker</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-3 font-mono text-[12px]">
                          {o.orderNumber}
                        </td>
                        <td className="p-3">{o.paymentMethod}</td>
                        <td className="p-3 font-mono text-[11px] text-on-surface-variant">
                          {o.safepayTracker || 'COD-Handover'}
                        </td>
                        <td className="p-3">{o.paymentStatus}</td>
                        <td className="p-3 text-right font-semibold tabular-nums">
                          {formatRs(o.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* HOMEPAGE MANAGEMENT */}
          {activeTab === 'homepage' && settings && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveSettings({
                  announcementText: settings.announcementText,
                  heroKicker: settings.heroKicker,
                  heroTitle: settings.heroTitle,
                  heroDiscountText: settings.heroDiscountText,
                  heroSubtitle: settings.heroSubtitle,
                });
              }}
              className="rounded-lg border border-outline-variant bg-surface p-6 max-w-2xl flex flex-col gap-4"
            >
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">
                  Top Announcement Banner
                </span>
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) =>
                    setSettings({ ...settings, announcementText: e.target.value })
                  }
                  className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">
                  Hero Kicker
                </span>
                <input
                  type="text"
                  value={settings.heroKicker}
                  onChange={(e) =>
                    setSettings({ ...settings, heroKicker: e.target.value })
                  }
                  className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Hero Headline
                  </span>
                  <input
                    type="text"
                    value={settings.heroTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, heroTitle: e.target.value })
                    }
                    className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Discount Highlight
                  </span>
                  <input
                    type="text"
                    value={settings.heroDiscountText}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        heroDiscountText: e.target.value,
                      })
                    }
                    className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">
                  Hero Subtitle
                </span>
                <textarea
                  rows={2}
                  value={settings.heroSubtitle}
                  onChange={(e) =>
                    setSettings({ ...settings, heroSubtitle: e.target.value })
                  }
                  className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px]"
                />
              </label>

              <button
                type="submit"
                className="w-fit cursor-pointer rounded-full bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container"
              >
                Publish Homepage Copy
              </button>
            </form>
          )}

          {/* STORE SETTINGS */}
          {activeTab === 'settings' && settings && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveSettings({
                  storeName: settings.storeName,
                  deliveryFee: Number(settings.deliveryFee),
                  freeDeliveryThreshold: Number(settings.freeDeliveryThreshold),
                  whatsappNumber: settings.whatsappNumber,
                  supportEmail: settings.supportEmail,
                  safepayMode: settings.safepayMode,
                });
              }}
              className="rounded-lg border border-outline-variant bg-surface p-6 max-w-2xl flex flex-col gap-4"
            >
              {!isAdminRole && (
                <p className="rounded-md bg-sale-tint px-4 py-3 font-body text-[13px] text-on-sale-tint">
                  Only Admin users can modify delivery charges and gateway
                  configuration.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Standard Delivery Fee (Rs.)
                  </span>
                  <input
                    type="number"
                    disabled={!isAdminRole}
                    value={settings.deliveryFee}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        deliveryFee: Number(e.target.value),
                      })
                    }
                    className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px] tabular-nums disabled:opacity-60"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Free Delivery Threshold (Rs.)
                  </span>
                  <input
                    type="number"
                    disabled={!isAdminRole}
                    value={settings.freeDeliveryThreshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        freeDeliveryThreshold: Number(e.target.value),
                      })
                    }
                    className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px] tabular-nums disabled:opacity-60"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    WhatsApp Number
                  </span>
                  <input
                    type="text"
                    disabled={!isAdminRole}
                    value={settings.whatsappNumber}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="rounded-[10px] border border-outline-variant px-4 py-2 font-mono text-[13px] disabled:opacity-60"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Support Email
                  </span>
                  <input
                    type="email"
                    disabled={!isAdminRole}
                    value={settings.supportEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, supportEmail: e.target.value })
                    }
                    className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px] disabled:opacity-60"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">
                  SafePay Environment
                </span>
                <select
                  disabled={!isAdminRole}
                  value={settings.safepayMode}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      safepayMode: e.target.value as 'sandbox' | 'production',
                    })
                  }
                  className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px] disabled:opacity-60"
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="production">Production</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={!isAdminRole}
                className="w-fit cursor-pointer rounded-full bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container disabled:opacity-50"
              >
                Save Store Settings
              </button>
            </form>
          )}

          {activeTab === 'settings' && isAdminRole && (
            <form
              onSubmit={handleSaveManagerAccount}
              className="mt-6 max-w-2xl rounded-lg border border-outline-variant bg-surface p-6 flex flex-col gap-4"
            >
              <div>
                <h2 className="font-title text-[18px] font-semibold text-on-surface">
                  Manager Account Access
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant">
                  Configure the Manager login for the same Staff Portal. Managers
                  can manage products, categories, and orders without changing
                  store or payment settings.
                </p>
              </div>

              {authStatus?.managerEnvControlled ? (
                <p className="rounded-md bg-cream-surface px-4 py-3 font-body text-[13px] text-on-surface-variant">
                  Manager access is currently controlled by the{' '}
                  <span className="font-mono">MANAGER_PASSCODE</span> environment
                  variable. Managers can sign in using that passcode at the same
                  portal.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[12px] font-semibold">
                        Manager Name
                      </span>
                      <input
                        type="text"
                        required
                        value={mgrName}
                        onChange={(e) => setMgrName(e.target.value)}
                        className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px]"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[12px] font-semibold">
                        Manager Email
                      </span>
                      <input
                        type="email"
                        required
                        value={mgrEmail}
                        onChange={(e) => setMgrEmail(e.target.value)}
                        placeholder="manager@homewareliving.com"
                        className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px]"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] font-semibold">
                      {authStatus?.managerConfigured
                        ? 'New Passcode (min 6 characters)'
                        : 'Manager Passcode (min 6 characters)'}
                    </span>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={mgrPasscode}
                      onChange={(e) => setMgrPasscode(e.target.value)}
                      placeholder="••••••••"
                      className="rounded-[10px] border border-outline-variant px-4 py-2 font-mono text-[14px]"
                    />
                  </label>

                  {mgrError && (
                    <p className="font-body text-[13px] text-error">{mgrError}</p>
                  )}
                  {mgrMessage && (
                    <p className="font-body text-[13px] text-success">
                      {mgrMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={mgrSaving}
                    className="w-fit cursor-pointer rounded-full bg-inverse-surface px-6 py-2.5 font-label text-[13px] font-semibold text-on-inverse-surface hover:bg-secondary-container disabled:opacity-50"
                  >
                    {mgrSaving
                      ? 'Saving...'
                      : authStatus?.managerConfigured
                      ? 'Update Manager Login'
                      : 'Create Manager Login'}
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </main>

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/70 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-lg border border-outline-variant bg-surface p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3 mb-4">
              <h2 className="font-headline text-[22px]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1 text-on-surface-variant hover:text-on-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Product Name
                  </span>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    SKU
                  </span>
                  <input
                    type="text"
                    required
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 font-mono text-[13px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Category
                  </span>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Brand
                  </span>
                  <select
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                  >
                    {BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Sale Price (Rs.)
                  </span>
                  <input
                    type="number"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px] tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Original Price
                  </span>
                  <input
                    type="number"
                    required
                    value={prodOrigPrice}
                    onChange={(e) => setProdOrigPrice(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px] tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Stock Qty
                  </span>
                  <input
                    type="number"
                    required
                    value={prodStockCount}
                    onChange={(e) => setProdStockCount(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px] tabular-nums"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">
                  Description
                </span>
                <textarea
                  rows={3}
                  required
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Dimensions
                  </span>
                  <input
                    type="text"
                    value={prodDimensions}
                    onChange={(e) => setProdDimensions(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Material
                  </span>
                  <input
                    type="text"
                    value={prodMaterial}
                    onChange={(e) => setProdMaterial(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[13px]"
                  />
                </label>
              </div>

              {/* Image Upload */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-[12px] font-semibold">
                  Product Images (Cloudinary Upload)
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {prodImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative h-16 w-16 overflow-hidden rounded-md border border-outline-variant"
                    >
                      <Image
                        src={url}
                        alt="Product preview"
                        fill
                        sizes="64px"
                        loading="lazy"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProdImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Remove image"
                        className="absolute top-0.5 right-0.5 rounded-full bg-inverse-surface/80 p-0.5 text-on-inverse-surface"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-outline px-4 py-3 font-label text-[12px] font-semibold text-on-surface hover:border-primary">
                    <Upload className="h-4 w-4 text-primary" />
                    <span>{uploadingImg ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-[13px]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodInStock}
                    onChange={(e) => setProdInStock(e.target.checked)}
                  />
                  <span>In Stock</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodExclusive}
                    onChange={(e) => setProdExclusive(e.target.checked)}
                  />
                  <span>Exclusive Section</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodClearance}
                    onChange={(e) => setProdClearance(e.target.checked)}
                  />
                  <span>Clearance Section</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodNewArrival}
                    onChange={(e) => setProdNewArrival(e.target.checked)}
                  />
                  <span>New Arrival</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="cursor-pointer rounded-full border border-outline-variant px-5 py-2 font-label text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-primary px-6 py-2 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
