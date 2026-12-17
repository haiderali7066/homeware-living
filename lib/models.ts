import mongoose, { Schema, type Model } from 'mongoose';

const ProductImageSchema = new Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    sku: { type: String, required: true },
    category: { type: String, required: true, index: true },
    categorySlug: { type: String, required: true, index: true },
    brand: { type: String, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    dimensions: { type: String, default: '' },
    material: { type: String, default: '' },
    careInstructions: { type: String, default: '' },
    images: { type: [ProductImageSchema], default: [] },
    inStock: { type: Boolean, default: true },
    stockCount: { type: Number, default: 10, min: 0 },
    isExclusive: { type: Boolean, default: false },
    isClearance: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const CategorySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    iconName: { type: String, default: 'Package' },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const OrderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    orderNumber: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    customerPhone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    notes: { type: String, default: '' },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['COD', 'SafePay'], required: true },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    safepayTracker: { type: String },
    orderStatus: {
      type: String,
      enum: ['Pending', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

const InquirySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    orderNumber: { type: String, default: '' },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['Open', 'Replied', 'Resolved'],
      default: 'Open',
    },
  },
  { timestamps: true }
);

const NewsletterSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

const StoreSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    storeName: { type: String, required: true },
    tagline: { type: String, required: true },
    announcementText: { type: String, required: true },
    heroKicker: { type: String, required: true },
    heroTitle: { type: String, required: true },
    heroDiscountText: { type: String, required: true },
    heroSubtitle: { type: String, required: true },
    deliveryFee: { type: Number, required: true },
    freeDeliveryThreshold: { type: Number, required: true },
    whatsappNumber: { type: String, required: true },
    supportEmail: { type: String, required: true },
    codEnabled: { type: Boolean, default: true },
    safepayEnabled: { type: Boolean, default: true },
    safepayMode: { type: String, enum: ['sandbox', 'production'], default: 'sandbox' },
  },
  { timestamps: true }
);

const StaffCredentialSchema = new Schema(
  {
    role: { type: String, enum: ['admin', 'manager'], required: true, unique: true },
    email: { type: String, required: true },
    name: { type: String, required: true },
    passwordHash: { type: String, required: true },
    salt: { type: String, required: true },
  },
  { timestamps: true }
);

export const ProductModel: Model<any> =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);

export const CategoryModel: Model<any> =
  mongoose.models.Category || mongoose.model('Category', CategorySchema);

export const OrderModel: Model<any> =
  mongoose.models.Order || mongoose.model('Order', OrderSchema);

export const InquiryModel: Model<any> =
  mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema);

export const NewsletterModel: Model<any> =
  mongoose.models.Newsletter || mongoose.model('Newsletter', NewsletterSchema);

export const StoreSettingsModel: Model<any> =
  mongoose.models.StoreSettings || mongoose.model('StoreSettings', StoreSettingsSchema);

export const StaffCredentialModel: Model<any> =
  mongoose.models.StaffCredential ||
  mongoose.model('StaffCredential', StaffCredentialSchema);
