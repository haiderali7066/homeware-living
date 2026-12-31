'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LuArrowLeft as ArrowLeft,
  LuBanknote as Banknote,
  LuBoxes as Boxes,
  LuClipboardList as ClipboardList,
  LuCreditCard as CreditCard,
  LuEye as Eye,
  LuEyeOff as EyeOff,
  LuLayoutDashboard as LayoutDashboard,
  LuLoaderCircle as LoaderCircle,
  LuLock as Lock,
  LuLogOut as LogOut,
  LuMenu as Menu,
  LuPencil as Pencil,
  LuPlus as Plus,
  LuRefreshCw as RefreshCw,
  LuSearch as Search,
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
  formatPaymentMethod,
  formatPaymentMethodShort,
  formatRs,
} from '@/lib/seed-data';
import type {
  Category,
  CustomerSummary,
  Inquiry,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  StoreSettings,
} from '@/lib/types';
import {
  CategoriesSkeleton,
  CustomersSkeleton,
  DashboardSkeleton,
  OrdersSkeleton,
  PaymentsSkeleton,
  ProductsTableSkeleton,
  SettingsFormSkeleton,
} from './AdminLoadingSkeletons';
import {
  AdminOrderDetailsView,
  getOrderStatusTone,
  getPaymentStatusTone,
} from './AdminOrderDetailsView';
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
  const [authPasscode, setAuthPasscode] = useState('');
  const [showAuthPasscode, setShowAuthPasscode] = useState(false);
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
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState('');
  const [updatingOrderNumber, setUpdatingOrderNumber] = useState<string | null>(
    null
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'All' | OrderStatus
  >('All');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState<
    'All' | PaymentMethod
  >('All');

  // Product modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState('Dinnerware & Serveware');
  const [prodBrand, setProdBrand] = useState<string>('');
  const [showQuickCategory, setShowQuickCategory] = useState(false);
  const [quickCategoryName, setQuickCategoryName] = useState('');
  const [savingQuickCategory, setSavingQuickCategory] = useState(false);
  const [showQuickBrand, setShowQuickBrand] = useState(false);
  const [quickBrandName, setQuickBrandName] = useState('');
  const [savingQuickBrand, setSavingQuickBrand] = useState(false);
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

  const staffRole = staffUser?.role;

  const fetchAdminData = useCallback(async () => {
    if (!staffToken) return;
    setLoadingData(true);
    setDataError('');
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
        const nextOrders: Order[] = d.orders || [];
        setOrders(nextOrders);
        setSelectedOrder((prev) =>
          prev
            ? nextOrders.find((o) => o.orderNumber === prev.orderNumber) || prev
            : null
        );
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
      if (
        !prodRes.ok ||
        !catRes.ok ||
        !ordRes.ok ||
        !custRes.ok ||
        !inqRes.ok ||
        !setRes.ok
      ) {
        setDataError('Some store records could not be loaded. Please retry.');
      }
      if (staffRole === 'admin') {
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
    } catch {
      setDataError('Unable to reach the server. Please check your connection.');
    } finally {
      setLoadingData(false);
    }
  }, [staffToken, staffRole]);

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

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail.trim(),
          passcode: authPasscode,
        }),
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
    setSelectedOrder(null);
    setDataError('');
  };

  const availableBrands = useMemo(() => {
    const map = new Map<string, string>();
    const add = (raw?: string) => {
      const clean = (raw || '').trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!map.has(key)) map.set(key, clean);
    };
    BRANDS.forEach(add);
    (settings?.customBrands || []).forEach(add);
    products.forEach((p) => add(p.brand));
    add(prodBrand);
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [settings?.customBrands, products, prodBrand]);

  const openNewProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdSku(`HL-${Math.floor(100 + Math.random() * 899)}`);
    setProdCategory(categories[0]?.name || 'Dinnerware & Serveware');
    setProdBrand('');
    setShowQuickCategory(false);
    setQuickCategoryName('');
    setShowQuickBrand(false);
    setQuickBrandName('');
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
    setProdBrand(p.brand || '');
    setShowQuickCategory(false);
    setQuickCategoryName('');
    setShowQuickBrand(false);
    setQuickBrandName('');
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

  const handleQuickCreateCategory = async () => {
    const cleanName = quickCategoryName.trim();
    if (!staffToken || cleanName.length < 2) {
      showToast('Enter a category name (at least 2 characters).');
      return;
    }
    const existing = categories.find(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      setProdCategory(existing.name);
      setQuickCategoryName('');
      setShowQuickCategory(false);
      showToast(`Selected existing category "${existing.name}".`);
      return;
    }

    setSavingQuickCategory(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({
          name: cleanName,
          iconName: 'Package',
          description: '',
          imageUrl: '',
          order: categories.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not create category.');
        return;
      }
      setCategories((prev) => [...prev, data.category]);
      setProdCategory(data.category.name);
      setQuickCategoryName('');
      setShowQuickCategory(false);
      showToast(`Category "${data.category.name}" created.`);
    } catch {
      showToast('Network error while creating category.');
    } finally {
      setSavingQuickCategory(false);
    }
  };

  const handleQuickCreateBrand = async () => {
    const cleanName = quickBrandName.trim();
    if (!staffToken || cleanName.length < 2) {
      showToast('Enter a brand name (at least 2 characters).');
      return;
    }
    const existing = availableBrands.find(
      (b) => b.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      setProdBrand(existing);
      setQuickBrandName('');
      setShowQuickBrand(false);
      showToast(`Selected existing brand "${existing}".`);
      return;
    }

    setSavingQuickBrand(true);
    try {
      const nextCustomBrands = [
        ...(settings?.customBrands || []),
        cleanName,
      ];
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({ customBrands: nextCustomBrands }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not save brand.');
        return;
      }
      if (data.settings) setSettings(data.settings);
      setProdBrand(cleanName);
      setQuickBrandName('');
      setShowQuickBrand(false);
      showToast(`Brand "${cleanName}" added.`);
    } catch {
      showToast('Network error while adding brand.');
    } finally {
      setSavingQuickBrand(false);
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
    setUpdatingOrderNumber(orderNumber);
    try {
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
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || `Could not update order #${orderNumber}.`);
        return;
      }
      const data = await res.json();
      const updatedOrder: Order | undefined = data.order;
      if (updatedOrder) {
        setOrders((prev) =>
          prev.map((o) =>
            o.orderNumber === orderNumber ? updatedOrder : o
          )
        );
        setSelectedOrder((prev) =>
          prev && prev.orderNumber === orderNumber ? updatedOrder : prev
        );
      } else {
        await fetchAdminData();
      }
      showToast(`Order #${orderNumber} updated.`);
    } catch {
      showToast('Network error while updating order.');
    } finally {
      setUpdatingOrderNumber(null);
    }
  };

  const handleSaveSettings = async (partial: Partial<StoreSettings>) => {
    if (!staffToken) return;
    setSavingSettings(true);
    try {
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
    } catch {
      showToast('Network error while saving settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const totalSales = useMemo(
    () =>
      orders
        .filter((o) => o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const orderStatusCounts = useMemo(() => {
    const counts: Record<'All' | OrderStatus, number> = {
      All: orders.length,
      Pending: 0,
      Processing: 0,
      Dispatched: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    for (const o of orders) {
      counts[o.orderStatus] = (counts[o.orderStatus] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.orderStatus !== orderStatusFilter) {
        return false;
      }
      if (
        orderPaymentFilter !== 'All' &&
        o.paymentMethod !== orderPaymentFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        (o.paymentReference || '').toLowerCase().includes(q) ||
        (o.safepayTracker || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter, orderPaymentFilter]);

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

          <div className="flex flex-col gap-1">
            <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-primary">
              Staff &amp; Operations Portal
            </span>
            <h1 className="font-headline text-[28px] text-on-surface">
              Sign in to Staff Portal
            </h1>
            <p className="font-body text-[13px] text-on-surface-variant">
              Sign in with your Admin or Manager email and passcode. Your
              permissions are assigned automatically.
            </p>
            {authStatus && !authStatus.configured && (
              <p className="mt-2 rounded-md bg-cream-surface px-3 py-2 font-body text-[12px] text-on-surface-variant">
                No staff account has been created yet. Run{' '}
                <span className="font-mono font-medium">
                  node scripts/create-admin.mjs
                </span>{' '}
                on the server or set{' '}
                <span className="font-mono font-medium">ADMIN_PASSCODE</span> in
                your environment variables.
              </p>
            )}
          </div>

          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3.5">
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
                Passcode
              </span>
              <div className="relative">
                <input
                  type={showAuthPasscode ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={authPasscode}
                  onChange={(e) => setAuthPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-[10px] border border-outline-variant bg-surface pl-4 pr-11 py-2.5 font-mono text-[14px] focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowAuthPasscode((prev) => !prev)}
                  aria-label={showAuthPasscode ? 'Hide passcode' : 'Show passcode'}
                  aria-pressed={showAuthPasscode}
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-on-surface-variant hover:text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  {showAuthPasscode ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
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
              <span>{authSubmitting ? 'Verifying...' : 'Sign In'}</span>
            </button>
          </form>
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
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface-container-low print:bg-white">
      {/* Mobile Top Bar */}
      <div className="print:hidden lg:hidden flex items-center justify-between bg-inverse-surface text-on-inverse-surface px-4 py-3">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open admin menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-secondary-container"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-title text-[15px] font-semibold tracking-wide">
          Admin Console
        </span>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-secondary-container"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`print:hidden ${
          mobileNavOpen ? 'fixed inset-0 z-50 flex' : 'hidden lg:flex'
        } lg:w-60 lg:shrink-0 flex-col bg-inverse-surface text-on-inverse-surface border-r border-secondary-container`}
      >
        {mobileNavOpen && (
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-secondary/60 lg:hidden"
          />
        )}
        <div className="relative z-10 flex h-full w-60 flex-col justify-between bg-inverse-surface p-4">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between px-2 pt-1 pb-2 border-b border-secondary-container">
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
                  className="h-9 w-auto object-contain mix-blend-screen"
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
                    setSelectedOrder(null);
                    setMobileNavOpen(false);
                  }}
                  className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 font-label text-[13px] font-medium transition-colors ${
                    activeTab === item.id
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'text-outline hover:bg-secondary-container hover:text-on-inverse-surface'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="border-t border-secondary-container pt-4 flex flex-col gap-2">
            <div className="px-2 pb-1">
              <p className="font-title text-[13px] font-semibold text-on-inverse-surface truncate">
                {staffUser.name}
              </p>
              <p className="font-mono text-[11px] text-outline uppercase">
                {staffUser.role}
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
      <main className="flex-1 p-4 md:p-7 overflow-x-hidden print:p-0">
        <div className="mx-auto max-w-6xl flex flex-col gap-5 print:max-w-none print:gap-0">
          {/* Header (hidden when viewing individual order details or printing) */}
          {!(activeTab === 'orders' && selectedOrder) && (
            <div className="print:hidden flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
              <div>
                <h1 className="font-headline text-[24px] md:text-[28px] text-on-surface capitalize leading-tight">
                  {activeTab === 'homepage'
                    ? 'Homepage Management'
                    : activeTab === 'orders'
                    ? 'Orders Management'
                    : activeTab === 'payments'
                    ? 'Payment Methods & Ledger'
                    : activeTab === 'settings'
                    ? 'Store Settings'
                    : activeTab}
                </h1>
                <p className="font-body text-[13px] text-on-surface-variant tabular-nums mt-0.5">
                  {loadingData
                    ? 'Loading store records...'
                    : `${products.length} products · ${orders.length} orders · ${customers.length} customers`}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void fetchAdminData()}
                  disabled={loadingData}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-outline-variant bg-surface px-3.5 py-2 font-label text-[12px] font-semibold text-on-surface hover:border-primary transition-colors disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      loadingData ? 'animate-spin' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>{loadingData ? 'Syncing...' : 'Refresh'}</span>
                </button>
                {activeTab === 'products' && (
                  <button
                    type="button"
                    onClick={openNewProductModal}
                    className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-primary px-4 py-2 font-label text-[12px] font-semibold text-on-primary hover:bg-primary-container"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Product</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {dataError && !loadingData && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error/30 bg-sale-tint px-4 py-3 text-[13px] font-body text-error"
            >
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => void fetchAdminData()}
                className="cursor-pointer whitespace-nowrap shrink-0 font-label text-[12px] font-semibold underline hover:text-primary"
              >
                Retry
              </button>
            </div>
          )}

          {/* DASHBOARD */}
          {activeTab === 'dashboard' &&
            (loadingData ? (
              <DashboardSkeleton />
            ) : (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Total Sales
                    </span>
                    <span className="font-display text-[26px] text-primary tabular-nums">
                      {formatRs(totalSales)}
                    </span>
                  </div>
                  <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Orders
                    </span>
                    <span className="font-display text-[26px] text-on-surface tabular-nums">
                      {orders.length}
                    </span>
                  </div>
                  <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Customers
                    </span>
                    <span className="font-display text-[26px] text-on-surface tabular-nums">
                      {customers.length}
                    </span>
                  </div>
                  <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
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
                      className="cursor-pointer whitespace-nowrap shrink-0 font-label text-[12px] font-semibold text-primary hover:underline"
                    >
                      Manage All →
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="py-8 text-center font-body text-[13px] text-on-surface-variant">
                      No orders have been placed yet. New customer orders will
                      appear here automatically.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px] text-left font-body text-[13px]">
                        <thead className="border-b border-outline-variant text-on-surface-variant">
                          <tr>
                            <th className="py-2 pr-4 font-label text-[11px] uppercase tracking-wider">
                              Order
                            </th>
                            <th className="py-2 pr-4 font-label text-[11px] uppercase tracking-wider">
                              Customer
                            </th>
                            <th className="py-2 pr-4 font-label text-[11px] uppercase tracking-wider">
                              Payment
                            </th>
                            <th className="py-2 pr-4 font-label text-[11px] uppercase tracking-wider">
                              Status
                            </th>
                            <th className="py-2 text-right font-label text-[11px] uppercase tracking-wider">
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant">
                          {orders.slice(0, 6).map((ord) => (
                            <tr
                              key={ord.id}
                              onClick={() => {
                                setSelectedOrder(ord);
                                setActiveTab('orders');
                              }}
                              className="cursor-pointer hover:bg-surface-container-low transition-colors"
                            >
                              <td className="py-2.5 pr-4 font-mono text-[12px] font-semibold text-primary">
                                #{ord.orderNumber}
                              </td>
                              <td className="py-2.5 pr-4 font-medium text-on-surface">
                                {ord.customerName}
                              </td>
                              <td className="py-2.5 pr-4 text-on-surface-variant">
                                {formatPaymentMethodShort(ord.paymentMethod)} ·{' '}
                                <span
                                  className={`font-medium ${getPaymentStatusTone(
                                    ord.paymentStatus
                                  )}`}
                                >
                                  {ord.paymentStatus}
                                </span>
                              </td>
                              <td
                                className={`py-2.5 pr-4 font-semibold ${getOrderStatusTone(
                                  ord.orderStatus
                                )}`}
                              >
                                {ord.orderStatus}
                              </td>
                              <td className="py-2.5 text-right font-semibold tabular-nums">
                                {formatRs(ord.total)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            ))}

          {/* PRODUCTS */}
          {activeTab === 'products' &&
            (loadingData ? (
              <ProductsTableSkeleton />
            ) : (
              <div className="flex flex-col gap-4">
                <div className="relative max-w-md">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products by name, SKU, or category..."
                    className="w-full rounded-[10px] border border-outline-variant bg-surface pl-10 pr-4 py-2 font-body text-[14px] focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                  {filteredProducts.length === 0 ? (
                    <div className="py-12 px-4 text-center flex flex-col items-center gap-2">
                      <p className="font-title text-[15px] font-semibold text-on-surface">
                        {products.length === 0
                          ? 'No products added yet'
                          : 'No matching products'}
                      </p>
                      <p className="font-body text-[13px] text-on-surface-variant">
                        {products.length === 0
                          ? 'Click Add Product above to publish your first item.'
                          : 'Try adjusting your search query.'}
                      </p>
                    </div>
                  ) : (
                    <table className="w-full min-w-[720px] text-left font-body text-[13px]">
                      <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                        <tr>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Product
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Category
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Price
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Stock
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Placement
                          </th>
                          <th className="p-3 text-right font-label text-[11px] uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {filteredProducts.map((p) => (
                          <tr
                            key={p.id}
                            className="hover:bg-surface-container-low/60 transition-colors"
                          >
                            <td className="p-3">
                              <div className="flex items-center gap-3">
                                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-sm border border-outline-variant">
                                  <Image
                                    src={
                                      p.images[0]?.url ||
                                      PRODUCT_IMAGES.ceramicMug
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
                                    {p.brand ? `${p.sku} · ${p.brand}` : p.sku}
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
                            <td
                              className={`p-3 tabular-nums ${
                                p.inStock ? 'text-on-surface' : 'text-error font-medium'
                              }`}
                            >
                              {p.inStock
                                ? `${p.stockCount} in stock`
                                : 'Out of stock'}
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
                  )}
                </div>
              </div>
            ))}

          {/* CATEGORIES */}
          {activeTab === 'categories' &&
            (loadingData ? (
              <CategoriesSkeleton />
            ) : (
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
                      className="cursor-pointer whitespace-nowrap shrink-0 rounded-full bg-primary px-5 py-2 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container"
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
                        className="cursor-pointer whitespace-nowrap shrink-0 rounded-full border border-outline-variant px-4 py-2 font-label text-[13px]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="md:col-span-7 rounded-lg border border-outline-variant bg-surface divide-y divide-outline-variant">
                  {categories.length === 0 ? (
                    <p className="p-8 text-center font-body text-[13px] text-on-surface-variant">
                      No categories created yet. Add one using the form.
                    </p>
                  ) : (
                    categories.map((cat) => (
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
                            aria-label={`Edit ${cat.name}`}
                            className="cursor-pointer rounded-md border border-outline-variant p-1.5 hover:border-primary"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            aria-label={`Delete ${cat.name}`}
                            className="cursor-pointer rounded-md border border-outline-variant p-1.5 text-error hover:border-error"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}

          {/* ORDERS MANAGEMENT & FULL ORDER DETAILS */}
          {activeTab === 'orders' &&
            (selectedOrder ? (
              <AdminOrderDetailsView
                key={selectedOrder.orderNumber}
                order={selectedOrder}
                settings={settings}
                updating={updatingOrderNumber === selectedOrder.orderNumber}
                onBack={() => setSelectedOrder(null)}
                onUpdate={(orderNumber, updates) =>
                  void handleUpdateOrder(orderNumber, updates)
                }
              />
            ) : loadingData ? (
              <OrdersSkeleton />
            ) : (
              <div className="flex flex-col gap-5">
                {/* Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-md border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Total Orders
                    </span>
                    <span className="font-display text-[24px] text-on-surface tabular-nums">
                      {orderStatusCounts.All}
                    </span>
                  </div>
                  <div className="rounded-md border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Awaiting Action
                    </span>
                    <span className="font-display text-[24px] text-warning tabular-nums">
                      {orderStatusCounts.Pending + orderStatusCounts.Processing}
                    </span>
                  </div>
                  <div className="rounded-md border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Completed
                    </span>
                    <span className="font-display text-[24px] text-success tabular-nums">
                      {orderStatusCounts.Delivered}
                    </span>
                  </div>
                  <div className="rounded-md border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Active Revenue
                    </span>
                    <span className="font-display text-[24px] text-primary tabular-nums">
                      {formatRs(totalSales)}
                    </span>
                  </div>
                </div>

                {/* Search, Payment Filter & Status Tabs */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search order #, name, phone, city, or reference ID..."
                        className="w-full rounded-md border border-outline-variant bg-surface pl-10 pr-4 py-2 font-body text-[13px] focus:border-primary focus:outline-none"
                      />
                    </div>
                    <select
                      aria-label="Filter by payment method"
                      value={orderPaymentFilter}
                      onChange={(e) =>
                        setOrderPaymentFilter(
                          e.target.value as 'All' | PaymentMethod
                        )
                      }
                      className="rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none sm:w-52"
                    >
                      <option value="All">All Payment Methods</option>
                      <option value="COD">Cash on Delivery</option>
                      <option value="Easypaisa">Easypaisa</option>
                      <option value="JazzCash">JazzCash</option>
                      <option value="BankTransfer">Bank Transfer</option>
                      <option value="SafePay">Card (SafePay)</option>
                    </select>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Filter orders by status"
                    className="flex items-center gap-1.5 overflow-x-auto pb-1"
                  >
                    {(
                      [
                        'All',
                        'Pending',
                        'Processing',
                        'Dispatched',
                        'Delivered',
                        'Cancelled',
                      ] as const
                    ).map((st) => {
                      const active = orderStatusFilter === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setOrderStatusFilter(st)}
                          className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md border px-3 py-1.5 font-label text-[12px] font-semibold transition-colors tabular-nums ${
                            active
                              ? 'border-inverse-surface bg-inverse-surface text-on-inverse-surface'
                              : 'border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-on-surface'
                          }`}
                        >
                          {st} ({orderStatusCounts[st]})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Standard Aligned Orders Table */}
                <div className="rounded-md border border-outline-variant bg-surface overflow-x-auto">
                  {filteredOrders.length === 0 ? (
                    <div className="py-12 px-4 text-center flex flex-col items-center gap-2">
                      <p className="font-title text-[15px] font-semibold text-on-surface">
                        {orders.length === 0
                          ? 'No orders yet'
                          : 'No orders match your filters'}
                      </p>
                      <p className="font-body text-[13px] text-on-surface-variant">
                        {orders.length === 0
                          ? 'Customer orders placed through checkout will appear here.'
                          : 'Try clearing your search or selecting a different filter.'}
                      </p>
                      {orders.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setOrderSearch('');
                            setOrderStatusFilter('All');
                            setOrderPaymentFilter('All');
                          }}
                          className="mt-1 cursor-pointer font-label text-[12px] font-semibold text-primary hover:underline"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  ) : (
                    <table className="w-full min-w-[880px] border-collapse text-left font-body text-[13px]">
                      <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                        <tr>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Order
                          </th>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Items
                          </th>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Payment
                          </th>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Fulfillment
                          </th>
                          <th className="px-4 py-3 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                            Total
                          </th>
                          <th className="px-4 py-3 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {filteredOrders.map((ord) => {
                          const isSaving =
                            updatingOrderNumber === ord.orderNumber;
                          const totalUnits = ord.items.reduce(
                            (sum, it) => sum + it.quantity,
                            0
                          );
                          const ref =
                            ord.paymentReference || ord.safepayTracker || '';
                          return (
                            <tr
                              key={ord.id}
                              className="hover:bg-surface-container-low/60 transition-colors"
                            >
                              <td className="px-4 py-3 align-middle whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(ord)}
                                  className="cursor-pointer font-mono text-[13px] font-semibold text-primary hover:underline tabular-nums"
                                >
                                  #{ord.orderNumber}
                                </button>
                                <span className="block text-[11px] text-on-surface-variant tabular-nums">
                                  {new Date(ord.createdAt).toLocaleDateString(
                                    'en-PK',
                                    {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    }
                                  )}
                                </span>
                              </td>
                              <td className="px-4 py-3 align-middle">
                                <p className="font-semibold text-on-surface">
                                  {ord.customerName}
                                </p>
                                <p className="text-[12px] text-on-surface-variant tabular-nums">
                                  {ord.city} · {ord.customerPhone}
                                </p>
                              </td>
                              <td className="px-4 py-3 align-middle whitespace-nowrap">
                                <span className="font-medium text-on-surface tabular-nums">
                                  {totalUnits}{' '}
                                  {totalUnits === 1 ? 'item' : 'items'}
                                </span>
                                <span className="block max-w-[160px] truncate text-[11px] text-on-surface-variant">
                                  {ord.items[0]?.name || ''}
                                </span>
                              </td>
                              <td className="px-4 py-3 align-middle">
                                <div className="flex flex-col gap-1">
                                  <span className="text-[12px] font-semibold text-on-surface whitespace-nowrap">
                                    {formatPaymentMethodShort(ord.paymentMethod)}
                                  </span>
                                  {ref && (
                                    <span className="font-mono text-[10px] text-on-surface-variant max-w-[150px] truncate">
                                      Ref: {ref}
                                    </span>
                                  )}
                                  <select
                                    aria-label={`Payment status for order ${ord.orderNumber}`}
                                    value={ord.paymentStatus}
                                    disabled={isSaving}
                                    onChange={(e) =>
                                      handleUpdateOrder(ord.orderNumber, {
                                        paymentStatus: e.target
                                          .value as PaymentStatus,
                                      })
                                    }
                                    className={`w-fit rounded-md border border-outline-variant bg-surface px-2 py-0.5 text-[11px] font-semibold focus:border-primary focus:outline-none disabled:opacity-60 ${getPaymentStatusTone(
                                      ord.paymentStatus
                                    )}`}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Paid">Paid</option>
                                    <option value="Failed">Failed</option>
                                    <option value="Refunded">Refunded</option>
                                  </select>
                                  {ord.paymentMethod === 'COD' &&
                                    ord.orderStatus === 'Delivered' &&
                                    ord.paymentStatus !== 'Paid' && (
                                      <button
                                        type="button"
                                        disabled={isSaving}
                                        title="Mark COD payment received from courier company"
                                        onClick={() =>
                                          handleUpdateOrder(ord.orderNumber, {
                                            paymentStatus: 'Paid',
                                          })
                                        }
                                        className="inline-flex w-fit cursor-pointer items-center gap-1 whitespace-nowrap rounded-md bg-success px-2 py-0.5 font-label text-[10px] font-semibold text-on-success hover:opacity-90 disabled:opacity-60"
                                      >
                                        <Banknote
                                          className="h-3 w-3 shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span>Payment Received</span>
                                      </button>
                                    )}
                                </div>
                              </td>
                              <td className="px-4 py-3 align-middle">
                                <div className="flex items-center gap-2">
                                  <select
                                    aria-label={`Fulfillment status for order ${ord.orderNumber}`}
                                    value={ord.orderStatus}
                                    disabled={isSaving}
                                    onChange={(e) =>
                                      handleUpdateOrder(ord.orderNumber, {
                                        orderStatus: e.target
                                          .value as OrderStatus,
                                      })
                                    }
                                    className={`rounded-md border border-outline-variant bg-surface px-2.5 py-1 text-[12px] font-semibold focus:border-primary focus:outline-none disabled:opacity-60 ${getOrderStatusTone(
                                      ord.orderStatus
                                    )}`}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Processing">
                                      Processing
                                    </option>
                                    <option value="Dispatched">
                                      Dispatched
                                    </option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                  {isSaving && (
                                    <LoaderCircle
                                      className="h-4 w-4 shrink-0 animate-spin text-primary"
                                      aria-label="Saving"
                                    />
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3 align-middle text-right font-semibold text-on-surface tabular-nums whitespace-nowrap">
                                {formatRs(ord.total)}
                              </td>
                              <td className="px-4 py-3 align-middle text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(ord)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-label text-[12px] font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors"
                                >
                                  <Eye
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>View</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ))}

          {/* CUSTOMERS & INQUIRIES */}
          {activeTab === 'customers' &&
            (loadingData ? (
              <CustomersSkeleton />
            ) : (
              <div className="flex flex-col gap-6">
                <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                  {customers.length === 0 ? (
                    <p className="py-10 text-center font-body text-[13px] text-on-surface-variant">
                      No customer records yet. Customer profiles are created
                      automatically from placed orders.
                    </p>
                  ) : (
                    <table className="w-full min-w-[640px] text-left font-body text-[13px]">
                      <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                        <tr>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Phone
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            City
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Orders
                          </th>
                          <th className="p-3 font-label text-[11px] uppercase tracking-wider">
                            Last Order
                          </th>
                          <th className="p-3 text-right font-label text-[11px] uppercase tracking-wider">
                            Total Spent
                          </th>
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
                            <td className="p-3 tabular-nums">{c.phone}</td>
                            <td className="p-3">{c.city}</td>
                            <td className="p-3 tabular-nums">
                              {c.ordersCount}
                            </td>
                            <td className="p-3 font-mono text-[12px]">
                              #{c.lastOrderNumber}
                            </td>
                            <td className="p-3 text-right font-semibold tabular-nums">
                              {formatRs(c.totalSpent)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-3">
                  <h2 className="font-headline text-[20px]">
                    Customer Support Inquiries ({inquiries.length})
                  </h2>
                  {inquiries.length === 0 ? (
                    <p className="py-4 font-body text-[13px] text-on-surface-variant">
                      No support inquiries submitted yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-outline-variant">
                      {inquiries.map((inq) => (
                        <div key={inq.id} className="py-3 flex flex-col gap-1">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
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
                  )}
                </div>
              </div>
            ))}

          {/* PAYMENTS & ADVANCE PAYMENT ACCOUNTS */}
          {activeTab === 'payments' &&
            (loadingData || !settings ? (
              <PaymentsSkeleton />
            ) : (
              <div className="flex flex-col gap-6">
                {!isAdminRole && (
                  <p className="rounded-md bg-sale-tint px-4 py-3 font-body text-[13px] text-on-sale-tint">
                    Manager role can inspect payment records, while Admin role
                    is required to change payment settings or account details.
                  </p>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSaveSettings({
                      codEnabled: settings.codEnabled,
                      safepayEnabled: settings.safepayEnabled,
                      easypaisaEnabled: settings.easypaisaEnabled,
                      easypaisaAccountTitle: settings.easypaisaAccountTitle,
                      easypaisaAccountNumber: settings.easypaisaAccountNumber,
                      jazzcashEnabled: settings.jazzcashEnabled,
                      jazzcashAccountTitle: settings.jazzcashAccountTitle,
                      jazzcashAccountNumber: settings.jazzcashAccountNumber,
                      bankTransferEnabled: settings.bankTransferEnabled,
                      bankName: settings.bankName,
                      bankAccountTitle: settings.bankAccountTitle,
                      bankAccountNumber: settings.bankAccountNumber,
                      bankIban: settings.bankIban,
                    });
                  }}
                  className="flex flex-col gap-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-md border border-outline-variant bg-surface p-5 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-title text-[15px] font-semibold">
                          Cash on Delivery (COD)
                        </h3>
                        <p className="font-body text-[12px] text-on-surface-variant">
                          Collect cash upon parcel delivery nationwide.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!isAdminRole || savingSettings}
                        onClick={() =>
                          setSettings({
                            ...settings,
                            codEnabled: !settings.codEnabled,
                          })
                        }
                        className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 font-label text-[12px] font-semibold disabled:opacity-50 ${
                          settings.codEnabled
                            ? 'bg-success text-on-success'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {settings.codEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>

                    <div className="rounded-md border border-outline-variant bg-surface p-5 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-title text-[15px] font-semibold">
                          Card Payment (SafePay · {settings.safepayMode})
                        </h3>
                        <p className="font-body text-[12px] text-on-surface-variant">
                          Online card payments through verified SafePay gateway.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!isAdminRole || savingSettings}
                        onClick={() =>
                          setSettings({
                            ...settings,
                            safepayEnabled: !settings.safepayEnabled,
                          })
                        }
                        className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 font-label text-[12px] font-semibold disabled:opacity-50 ${
                          settings.safepayEnabled
                            ? 'bg-success text-on-success'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {settings.safepayEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  </div>

                  {/* Manual Advance Payment Accounts */}
                  <div className="rounded-md border border-outline-variant bg-surface p-5 flex flex-col gap-5">
                    <div className="border-b border-outline-variant pb-3">
                      <h2 className="font-title text-[15px] font-semibold text-on-surface">
                        Advance Payment Accounts
                      </h2>
                      <p className="font-body text-[12px] text-on-surface-variant">
                        These account details appear to customers on checkout
                        when they choose Easypaisa, JazzCash, or Bank Transfer.
                      </p>
                    </div>

                    {/* Easypaisa */}
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="font-title text-[14px] font-semibold">
                          Easypaisa
                        </h3>
                        <button
                          type="button"
                          disabled={!isAdminRole}
                          onClick={() =>
                            setSettings({
                              ...settings,
                              easypaisaEnabled: !settings.easypaisaEnabled,
                            })
                          }
                          className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1 font-label text-[11px] font-semibold disabled:opacity-50 ${
                            settings.easypaisaEnabled
                              ? 'bg-success text-on-success'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {settings.easypaisaEnabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            Account Title
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.easypaisaAccountTitle}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                easypaisaAccountTitle: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 text-[13px] disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            Easypaisa Number
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.easypaisaAccountNumber}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                easypaisaAccountNumber: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 font-mono text-[13px] disabled:opacity-60"
                          />
                        </label>
                      </div>
                    </div>

                    <hr className="border-outline-variant" />

                    {/* JazzCash */}
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="font-title text-[14px] font-semibold">
                          JazzCash
                        </h3>
                        <button
                          type="button"
                          disabled={!isAdminRole}
                          onClick={() =>
                            setSettings({
                              ...settings,
                              jazzcashEnabled: !settings.jazzcashEnabled,
                            })
                          }
                          className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1 font-label text-[11px] font-semibold disabled:opacity-50 ${
                            settings.jazzcashEnabled
                              ? 'bg-success text-on-success'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {settings.jazzcashEnabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            Account Title
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.jazzcashAccountTitle}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                jazzcashAccountTitle: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 text-[13px] disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            JazzCash Number
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.jazzcashAccountNumber}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                jazzcashAccountNumber: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 font-mono text-[13px] disabled:opacity-60"
                          />
                        </label>
                      </div>
                    </div>

                    <hr className="border-outline-variant" />

                    {/* Bank Transfer */}
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="font-title text-[14px] font-semibold">
                          Bank Transfer
                        </h3>
                        <button
                          type="button"
                          disabled={!isAdminRole}
                          onClick={() =>
                            setSettings({
                              ...settings,
                              bankTransferEnabled: !settings.bankTransferEnabled,
                            })
                          }
                          className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1 font-label text-[11px] font-semibold disabled:opacity-50 ${
                            settings.bankTransferEnabled
                              ? 'bg-success text-on-success'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {settings.bankTransferEnabled
                            ? 'Enabled'
                            : 'Disabled'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            Bank Name
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.bankName}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                bankName: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 text-[13px] disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            Account Title
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.bankAccountTitle}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                bankAccountTitle: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 text-[13px] disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            Account Number
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.bankAccountNumber}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                bankAccountNumber: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 font-mono text-[13px] disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                            IBAN
                          </span>
                          <input
                            type="text"
                            disabled={!isAdminRole}
                            value={settings.bankIban}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                bankIban: e.target.value,
                              })
                            }
                            className="rounded-md border border-outline-variant px-3 py-2 font-mono text-[12px] disabled:opacity-60"
                          />
                        </label>
                      </div>
                    </div>

                    {isAdminRole && (
                      <div className="pt-2 border-t border-outline-variant">
                        <button
                          type="submit"
                          disabled={savingSettings}
                          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-primary px-5 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container disabled:opacity-60"
                        >
                          {savingSettings && (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          )}
                          <span>
                            {savingSettings
                              ? 'Saving...'
                              : 'Save Payment Settings'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </form>

                {/* Payment Ledger Table */}
                <div className="rounded-md border border-outline-variant bg-surface overflow-x-auto">
                  {orders.length === 0 ? (
                    <p className="py-10 text-center font-body text-[13px] text-on-surface-variant">
                      No payment transactions recorded yet.
                    </p>
                  ) : (
                    <table className="w-full min-w-[620px] border-collapse text-left font-body text-[13px]">
                      <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                        <tr>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Order
                          </th>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Method
                          </th>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Reference / Tracker
                          </th>
                          <th className="px-4 py-3 font-label text-[11px] font-semibold uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {orders.map((o) => (
                          <tr
                            key={o.id}
                            onClick={() => {
                              setSelectedOrder(o);
                              setActiveTab('orders');
                            }}
                            className="cursor-pointer hover:bg-surface-container-low/60 transition-colors"
                          >
                            <td className="px-4 py-3 font-mono text-[12px] font-semibold text-primary">
                              #{o.orderNumber}
                            </td>
                            <td className="px-4 py-3">
                              {formatPaymentMethod(o.paymentMethod)}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-on-surface-variant">
                              {o.paymentReference ||
                                o.safepayTracker ||
                                (o.paymentMethod === 'COD'
                                  ? 'Cash on Delivery'
                                  : '—')}
                            </td>
                            <td
                              className={`px-4 py-3 font-semibold ${getPaymentStatusTone(
                                o.paymentStatus
                              )}`}
                            >
                              {o.paymentStatus}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold tabular-nums">
                              {formatRs(o.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ))}

          {/* HOMEPAGE MANAGEMENT */}
          {activeTab === 'homepage' && (loadingData || !settings) && (
            <SettingsFormSkeleton fields={4} />
          )}
          {activeTab === 'homepage' && !loadingData && settings && (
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
                disabled={savingSettings}
                className="inline-flex w-fit cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container disabled:opacity-60"
              >
                {savingSettings && (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {savingSettings ? 'Publishing...' : 'Publish Homepage Copy'}
                </span>
              </button>
            </form>
          )}

          {/* STORE SETTINGS */}
          {activeTab === 'settings' && (loadingData || !settings) && (
            <SettingsFormSkeleton fields={4} />
          )}
          {activeTab === 'settings' && !loadingData && settings && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveSettings({
                  storeName: settings.storeName,
                  deliveryFee: Number(settings.deliveryFee),
                  freeDeliveryThreshold: Number(settings.freeDeliveryThreshold),
                  whatsappNumber: settings.whatsappNumber,
                  supportEmail: settings.supportEmail,
                  shipperAddress: settings.shipperAddress || '',
                  defaultCourierName: settings.defaultCourierName || '',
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Shipper Address (Printed on Labels)
                  </span>
                  <input
                    type="text"
                    disabled={!isAdminRole}
                    value={settings.shipperAddress || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipperAddress: e.target.value,
                      })
                    }
                    placeholder="e.g. Saddar, Karachi"
                    className="rounded-[10px] border border-outline-variant px-4 py-2 text-[14px] disabled:opacity-60"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">
                    Default Courier Name (Optional)
                  </span>
                  <input
                    type="text"
                    disabled={!isAdminRole}
                    value={settings.defaultCourierName || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        defaultCourierName: e.target.value,
                      })
                    }
                    placeholder="e.g. PostEx., TCS, Leopards"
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
                disabled={!isAdminRole || savingSettings}
                className="inline-flex w-fit cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container disabled:opacity-50"
              >
                {savingSettings && (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {savingSettings ? 'Saving...' : 'Save Store Settings'}
                </span>
              </button>
            </form>
          )}

          {activeTab === 'settings' && !loadingData && isAdminRole && (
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
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[12px] font-semibold">
                      Category
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowQuickCategory((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1 font-label text-[11px] font-semibold text-primary hover:underline"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>{showQuickCategory ? 'Cancel' : 'New Category'}</span>
                    </button>
                  </div>
                  <select
                    aria-label="Category"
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
                  {showQuickCategory && (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={quickCategoryName}
                        onChange={(e) => setQuickCategoryName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleQuickCreateCategory();
                          }
                        }}
                        placeholder="New category name"
                        className="flex-1 min-w-0 rounded-md border border-outline-variant px-2.5 py-1.5 text-[13px] focus:border-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingQuickCategory}
                        onClick={() => void handleQuickCreateCategory()}
                        className="inline-flex cursor-pointer items-center gap-1 shrink-0 rounded-md bg-inverse-surface px-3 py-1.5 font-label text-[12px] font-semibold text-on-inverse-surface hover:bg-secondary-container disabled:opacity-60"
                      >
                        {savingQuickCategory && (
                          <LoaderCircle className="h-3 w-3 animate-spin" />
                        )}
                        <span>Add</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[12px] font-semibold">
                      Brand{' '}
                      <span className="font-normal text-on-surface-variant">
                        (Optional)
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowQuickBrand((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1 font-label text-[11px] font-semibold text-primary hover:underline"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>{showQuickBrand ? 'Cancel' : 'New Brand'}</span>
                    </button>
                  </div>
                  <select
                    aria-label="Brand"
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="rounded-[10px] border border-outline-variant px-3 py-2 text-[14px]"
                  >
                    <option value="">No brand (optional)</option>
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  {showQuickBrand && (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={quickBrandName}
                        onChange={(e) => setQuickBrandName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleQuickCreateBrand();
                          }
                        }}
                        placeholder="New brand name"
                        className="flex-1 min-w-0 rounded-md border border-outline-variant px-2.5 py-1.5 text-[13px] focus:border-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingQuickBrand}
                        onClick={() => void handleQuickCreateBrand()}
                        className="inline-flex cursor-pointer items-center gap-1 shrink-0 rounded-md bg-inverse-surface px-3 py-1.5 font-label text-[12px] font-semibold text-on-inverse-surface hover:bg-secondary-container disabled:opacity-60"
                      >
                        {savingQuickBrand && (
                          <LoaderCircle className="h-3 w-3 animate-spin" />
                        )}
                        <span>Add</span>
                      </button>
                    </div>
                  )}
                </div>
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
