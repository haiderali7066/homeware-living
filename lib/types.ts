export type StaffRole = 'admin' | 'manager';

export interface StaffUser {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
}

export interface ProductImage {
  url: string;
  alt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  categorySlug: string;
  brand: string;
  price: number;
  originalPrice: number;
  description: string;
  dimensions: string;
  material: string;
  careInstructions: string;
  images: ProductImage[];
  inStock: boolean;
  stockCount: number;
  isExclusive: boolean;
  isClearance: boolean;
  isNewArrival: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  description: string;
  imageUrl: string;
  order: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod =
  | 'COD'
  | 'Easypaisa'
  | 'JazzCash'
  | 'BankTransfer'
  | 'SafePay';

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postalCode: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  paymentSender?: string;
  safepayTracker?: string;
  orderStatus: OrderStatus;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  orderNumber?: string;
  message: string;
  status: 'Open' | 'Replied' | 'Resolved';
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  announcementText: string;
  heroKicker: string;
  heroTitle: string;
  heroDiscountText: string;
  heroSubtitle: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  whatsappNumber: string;
  supportEmail: string;
  codEnabled: boolean;
  safepayEnabled: boolean;
  safepayMode: 'sandbox' | 'production';
  easypaisaEnabled: boolean;
  easypaisaAccountTitle: string;
  easypaisaAccountNumber: string;
  jazzcashEnabled: boolean;
  jazzcashAccountTitle: string;
  jazzcashAccountNumber: string;
  bankTransferEnabled: boolean;
  bankName: string;
  bankAccountTitle: string;
  bankAccountNumber: string;
  bankIban: string;
  shipperAddress?: string;
  defaultCourierName?: string;
  customBrands?: string[];
}

export interface CustomerSummary {
  email: string;
  name: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderNumber: string;
  lastOrderDate: string;
}
