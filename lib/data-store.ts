import { cache } from 'react';
import type { Model } from 'mongoose';
import { connectMongo } from './db';
import {
  CategoryModel,
  InquiryModel,
  NewsletterModel,
  OrderModel,
  ProductModel,
  StaffCredentialModel,
  StoreSettingsModel,
} from './models';
import {
  DEFAULT_SETTINGS,
  SEED_CATEGORIES,
  SEED_INQUIRIES,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from './seed-data';
import type {
  Category,
  CustomerSummary,
  Inquiry,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  StaffRole,
  StoreSettings,
} from './types';

interface MemoryStore {
  products: Product[];
  categories: Category[];
  orders: Order[];
  inquiries: Inquiry[];
  newsletterEmails: string[];
  settings: StoreSettings;
  staffCredentials: Record<
    string,
    { role: StaffRole; email: string; name: string; passwordHash: string; salt: string }
  >;
  seededMongo: boolean;
}

declare global {
  var __homewareMemoryStore: MemoryStore | undefined;
  var __homewareSeedPromise: Promise<boolean> | undefined;
}

function getMemoryStore(): MemoryStore {
  if (!globalThis.__homewareMemoryStore) {
    globalThis.__homewareMemoryStore = {
      products: structuredClone(SEED_PRODUCTS),
      categories: structuredClone(SEED_CATEGORIES),
      orders: structuredClone(SEED_ORDERS),
      inquiries: structuredClone(SEED_INQUIRIES),
      newsletterEmails: [],
      settings: structuredClone(DEFAULT_SETTINGS),
      staffCredentials: {},
      seededMongo: false,
    };
  }
  return globalThis.__homewareMemoryStore;
}

function isDuplicateKeyError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: number; writeErrors?: Array<{ code?: number }> };
  if (e.code === 11000) return true;
  if (
    Array.isArray(e.writeErrors) &&
    e.writeErrors.length > 0 &&
    e.writeErrors.every((we) => we?.code === 11000)
  ) {
    return true;
  }
  return false;
}

async function seedCollectionIfEmpty(
  model: Model<any>,
  docs: Array<{ id: string } & Record<string, unknown>>
): Promise<void> {
  if (docs.length === 0) return;
  const count = await model.countDocuments();
  if (count > 0) return;

  try {
    await model.bulkWrite(
      docs.map((doc) => ({
        updateOne: {
          filter: { id: doc.id },
          update: { $setOnInsert: doc },
          upsert: true,
        },
      })),
      { ordered: false }
    );
  } catch (err) {
    // Ignore benign E11000 races when parallel Next.js build workers seed simultaneously.
    if (!isDuplicateKeyError(err)) {
      throw err;
    }
  }
}

async function ensureMongoSeeded(): Promise<boolean> {
  const conn = await connectMongo();
  if (!conn) return false;

  const mem = getMemoryStore();
  if (mem.seededMongo) return true;

  if (!globalThis.__homewareSeedPromise) {
    globalThis.__homewareSeedPromise = (async () => {
      try {
        const [catCount, prodCount, settingsCount, orderCount] = await Promise.all([
          CategoryModel.countDocuments(),
          ProductModel.countDocuments(),
          StoreSettingsModel.countDocuments({ key: 'default' }),
          OrderModel.countDocuments(),
        ]);

        const tasks: Promise<unknown>[] = [];

        if (catCount === 0) {
          tasks.push(
            seedCollectionIfEmpty(
              CategoryModel,
              SEED_CATEGORIES as unknown as Array<{ id: string } & Record<string, unknown>>
            )
          );
        }
        if (prodCount === 0) {
          tasks.push(
            seedCollectionIfEmpty(
              ProductModel,
              SEED_PRODUCTS as unknown as Array<{ id: string } & Record<string, unknown>>
            )
          );
        }
        if (settingsCount === 0) {
          tasks.push(
            StoreSettingsModel.updateOne(
              { key: 'default' },
              { $setOnInsert: { key: 'default', ...DEFAULT_SETTINGS } },
              { upsert: true }
            ).catch((err: unknown) => {
              if (!isDuplicateKeyError(err)) throw err;
            })
          );
        }
        if (orderCount === 0) {
          tasks.push(
            seedCollectionIfEmpty(
              OrderModel,
              SEED_ORDERS as unknown as Array<{ id: string } & Record<string, unknown>>
            ),
            seedCollectionIfEmpty(
              InquiryModel,
              SEED_INQUIRIES as unknown as Array<{ id: string } & Record<string, unknown>>
            )
          );
        }

        if (tasks.length > 0) {
          await Promise.all(tasks);
        }

        mem.seededMongo = true;
        return true;
      } finally {
        globalThis.__homewareSeedPromise = undefined;
      }
    })();
  }

  return globalThis.__homewareSeedPromise;
}

function cleanDoc<T>(doc: any): T {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  delete obj.key;
  if (obj.createdAt instanceof Date) {
    obj.createdAt = obj.createdAt.toISOString();
  }
  return obj as T;
}

const getAllProductsCached = cache(async (): Promise<Product[]> => {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const docs = await ProductModel.find({}).sort({ createdAt: 1 }).lean();
    return docs.map((d) => cleanDoc<Product>(d));
  }
  return [...getMemoryStore().products];
});

export async function listProducts(filters?: {
  q?: string;
  category?: string;
  brand?: string;
  collection?: string;
}): Promise<Product[]> {
  let items = [...(await getAllProductsCached())];

  if (filters?.q) {
    const q = filters.q.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  if (filters?.category && filters.category !== 'all') {
    const cat = filters.category.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.categorySlug.toLowerCase() === cat || p.category.toLowerCase() === cat
    );
  }
  if (filters?.brand && filters.brand !== 'all') {
    const brand = filters.brand.trim().toLowerCase();
    items = items.filter((p) => p.brand.toLowerCase() === brand);
  }
  if (filters?.collection) {
    const col = filters.collection.trim().toLowerCase();
    if (col === 'exclusive') items = items.filter((p) => p.isExclusive);
    if (col === 'clearance') items = items.filter((p) => p.isClearance);
    if (col === 'new') items = items.filter((p) => p.isNewArrival);
    if (col === 'sale') items = items.filter((p) => p.originalPrice > p.price);
  }

  return items;
}

export const getProductByIdOrSlug = cache(
  async (idOrSlug: string): Promise<Product | null> => {
    const key = String(idOrSlug).trim();
    const useMongo = await ensureMongoSeeded();
    if (useMongo) {
      const doc = await ProductModel.findOne({
        $or: [{ id: key }, { slug: key }],
      }).lean();
      return doc ? cleanDoc<Product>(doc) : null;
    }
    return (
      getMemoryStore().products.find((p) => p.id === key || p.slug === key) ?? null
    );
  }
);

export async function createProduct(product: Product): Promise<Product> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const created = await ProductModel.create(product);
    return cleanDoc<Product>(created);
  }
  getMemoryStore().products.unshift(product);
  return product;
}

export async function updateProduct(
  id: string,
  updates: Partial<Product>
): Promise<Product | null> {
  const key = String(id).trim();
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const updated = await ProductModel.findOneAndUpdate(
      { id: key },
      { $set: updates },
      { new: true }
    ).lean();
    return updated ? cleanDoc<Product>(updated) : null;
  }
  const mem = getMemoryStore();
  const idx = mem.products.findIndex((p) => p.id === key);
  if (idx === -1) return null;
  mem.products[idx] = { ...mem.products[idx], ...updates };
  return mem.products[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  const key = String(id).trim();
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const res = await ProductModel.deleteOne({ id: key });
    return res.deletedCount > 0;
  }
  const mem = getMemoryStore();
  const before = mem.products.length;
  mem.products = mem.products.filter((p) => p.id !== key);
  return mem.products.length < before;
}

export const listCategories = cache(async (): Promise<Category[]> => {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const docs = await CategoryModel.find({}).sort({ order: 1, name: 1 }).lean();
    return docs.map((d) => cleanDoc<Category>(d));
  }
  return [...getMemoryStore().categories].sort((a, b) => a.order - b.order);
});

export async function createCategory(category: Category): Promise<Category> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const created = await CategoryModel.create(category);
    return cleanDoc<Category>(created);
  }
  getMemoryStore().categories.push(category);
  return category;
}

export async function updateCategory(
  id: string,
  updates: Partial<Category>
): Promise<Category | null> {
  const key = String(id).trim();
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const updated = await CategoryModel.findOneAndUpdate(
      { id: key },
      { $set: updates },
      { new: true }
    ).lean();
    return updated ? cleanDoc<Category>(updated) : null;
  }
  const mem = getMemoryStore();
  const idx = mem.categories.findIndex((c) => c.id === key);
  if (idx === -1) return null;
  mem.categories[idx] = { ...mem.categories[idx], ...updates };
  return mem.categories[idx];
}

export async function deleteCategory(id: string): Promise<boolean> {
  const key = String(id).trim();
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const res = await CategoryModel.deleteOne({ id: key });
    return res.deletedCount > 0;
  }
  const mem = getMemoryStore();
  const before = mem.categories.length;
  mem.categories = mem.categories.filter((c) => c.id !== key);
  return mem.categories.length < before;
}

export const getStoreSettings = cache(async (): Promise<StoreSettings> => {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const doc = await StoreSettingsModel.findOne({ key: 'default' }).lean();
    if (doc) {
      return { ...DEFAULT_SETTINGS, ...cleanDoc<Partial<StoreSettings>>(doc) };
    }
  }
  return { ...DEFAULT_SETTINGS, ...getMemoryStore().settings };
});

export async function updateStoreSettings(
  updates: Partial<StoreSettings>
): Promise<StoreSettings> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const doc = await StoreSettingsModel.findOneAndUpdate(
      { key: 'default' },
      { $set: updates },
      { new: true, upsert: true }
    ).lean();
    return cleanDoc<StoreSettings>(doc);
  }
  const mem = getMemoryStore();
  mem.settings = { ...mem.settings, ...updates };
  return mem.settings;
}

export async function listOrders(): Promise<Order[]> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const docs = await OrderModel.find({}).sort({ createdAt: -1 }).lean();
    return docs.map((d) => cleanDoc<Order>(d));
  }
  return [...getMemoryStore().orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const key = String(orderNumber).trim().toUpperCase();
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const doc = await OrderModel.findOne({ orderNumber: key }).lean();
    return doc ? cleanDoc<Order>(doc) : null;
  }
  return (
    getMemoryStore().orders.find(
      (o) => o.orderNumber.toUpperCase() === key
    ) ?? null
  );
}

export async function createOrder(order: Order): Promise<Order> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const created = await OrderModel.create(order);
    return cleanDoc<Order>(created);
  }
  getMemoryStore().orders.unshift(order);
  return order;
}

export async function updateOrder(
  orderNumber: string,
  updates: {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    safepayTracker?: string;
  }
): Promise<Order | null> {
  const key = String(orderNumber).trim().toUpperCase();
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const updated = await OrderModel.findOneAndUpdate(
      { orderNumber: key },
      { $set: updates },
      { new: true }
    ).lean();
    return updated ? cleanDoc<Order>(updated) : null;
  }
  const mem = getMemoryStore();
  const idx = mem.orders.findIndex((o) => o.orderNumber.toUpperCase() === key);
  if (idx === -1) return null;
  mem.orders[idx] = { ...mem.orders[idx], ...updates };
  return mem.orders[idx];
}

export async function listCustomers(): Promise<CustomerSummary[]> {
  const orders = await listOrders();
  const map = new Map<string, CustomerSummary>();
  for (const order of orders) {
    const email = order.customerEmail.toLowerCase();
    const existing = map.get(email);
    if (!existing) {
      map.set(email, {
        email,
        name: order.customerName,
        phone: order.customerPhone,
        city: order.city,
        ordersCount: 1,
        totalSpent: order.orderStatus === 'Cancelled' ? 0 : order.total,
        lastOrderNumber: order.orderNumber,
        lastOrderDate: order.createdAt,
      });
    } else {
      existing.ordersCount += 1;
      if (order.orderStatus !== 'Cancelled') {
        existing.totalSpent += order.total;
      }
      if (new Date(order.createdAt) > new Date(existing.lastOrderDate)) {
        existing.lastOrderNumber = order.orderNumber;
        existing.lastOrderDate = order.createdAt;
      }
    }
  }
  return Array.from(map.values());
}

export async function listInquiries(): Promise<Inquiry[]> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const docs = await InquiryModel.find({}).sort({ createdAt: -1 }).lean();
    return docs.map((d) => cleanDoc<Inquiry>(d));
  }
  return [...getMemoryStore().inquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createInquiry(inquiry: Inquiry): Promise<Inquiry> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const created = await InquiryModel.create(inquiry);
    return cleanDoc<Inquiry>(created);
  }
  getMemoryStore().inquiries.unshift(inquiry);
  return inquiry;
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const normalized = String(email).trim().toLowerCase();
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    await NewsletterModel.updateOne(
      { email: normalized },
      { $setOnInsert: { email: normalized } },
      { upsert: true }
    );
    return;
  }
  const mem = getMemoryStore();
  if (!mem.newsletterEmails.includes(normalized)) {
    mem.newsletterEmails.push(normalized);
  }
}

export async function getStaffCredential(role: StaffRole): Promise<{
  role: StaffRole;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
} | null> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const doc = await StaffCredentialModel.findOne({ role }).lean();
    return doc ? cleanDoc(doc) : null;
  }
  return getMemoryStore().staffCredentials[role] ?? null;
}

export async function saveStaffCredential(cred: {
  role: StaffRole;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
}): Promise<boolean> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    const existing = await StaffCredentialModel.findOne({ role: cred.role }).lean();
    if (existing) return false;
    await StaffCredentialModel.create(cred);
    return true;
  }
  const mem = getMemoryStore();
  if (mem.staffCredentials[cred.role]) return false;
  mem.staffCredentials[cred.role] = cred;
  return true;
}

export async function upsertStaffCredential(cred: {
  role: StaffRole;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
}): Promise<void> {
  const useMongo = await ensureMongoSeeded();
  if (useMongo) {
    await StaffCredentialModel.findOneAndUpdate(
      { role: cred.role },
      { $set: cred },
      { upsert: true, new: true }
    );
    return;
  }
  getMemoryStore().staffCredentials[cred.role] = cred;
}
