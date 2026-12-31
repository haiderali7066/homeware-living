import { z } from 'zod';

export function isSafeImageUrl(url: string): boolean {
  if (url.startsWith('/images/')) return true;
  if (url.startsWith('data:image/')) {
    return /^data:image\/(jpeg|jpg|png|webp|avif);base64,[A-Za-z0-9+/=]+$/.test(url);
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const ProductInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  sku: z.string().trim().min(2).max(40),
  category: z.string().trim().min(2).max(80),
  categorySlug: z.string().trim().min(2).max(80).optional(),
  brand: z.string().trim().max(80).optional().default(''),
  price: z.number().finite().positive().max(1000000),
  originalPrice: z.number().finite().positive().max(1000000),
  description: z.string().trim().min(10).max(2000),
  dimensions: z.string().trim().max(200).optional().default(''),
  material: z.string().trim().max(200).optional().default(''),
  careInstructions: z.string().trim().max(500).optional().default(''),
  images: z
    .array(
      z.object({
        url: z.string().trim().refine(isSafeImageUrl, 'Invalid image URL'),
        alt: z.string().trim().min(1).max(160),
      })
    )
    .min(1)
    .max(8),
  inStock: z.boolean().default(true),
  stockCount: z.number().int().min(0).max(10000).default(10),
  isExclusive: z.boolean().default(false),
  isClearance: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
});

export const CategoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  iconName: z.string().trim().min(2).max(40).default('Package'),
  description: z.string().trim().max(300).default(''),
  imageUrl: z
    .string()
    .trim()
    .refine((val) => val === '' || isSafeImageUrl(val), 'Invalid image URL')
    .default(''),
  order: z.number().int().min(0).max(100).default(0),
});

export const OrderCreateSchema = z
  .object({
    customerName: z.string().trim().min(2).max(100),
    customerEmail: z.string().trim().email().max(150),
    customerPhone: z.string().trim().min(7).max(30),
    address: z.string().trim().min(5).max(300),
    city: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(3).max(20),
    notes: z.string().trim().max(500).optional().default(''),
    paymentMethod: z.enum([
      'COD',
      'Easypaisa',
      'JazzCash',
      'BankTransfer',
      'SafePay',
    ]),
    paymentReference: z.string().trim().max(120).optional().default(''),
    paymentSender: z.string().trim().max(120).optional().default(''),
    items: z
      .array(
        z.object({
          productId: z.string().trim().min(1).max(80),
          quantity: z.number().int().min(1).max(50),
        })
      )
      .min(1)
      .max(50),
  })
  .superRefine((val, ctx) => {
    const manualAdvance =
      val.paymentMethod === 'Easypaisa' ||
      val.paymentMethod === 'JazzCash' ||
      val.paymentMethod === 'BankTransfer';
    if (manualAdvance && val.paymentReference.trim().length < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['paymentReference'],
        message: 'Please enter a valid transaction ID or reference number.',
      });
    }
  });

export const OrderUpdateSchema = z.object({
  orderStatus: z
    .enum(['Pending', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'])
    .optional(),
  paymentStatus: z.enum(['Pending', 'Paid', 'Failed', 'Refunded']).optional(),
});

export const InquiryCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  orderNumber: z.string().trim().max(40).optional().default(''),
  message: z.string().trim().min(5).max(2000),
});

export const StoreSettingsUpdateSchema = z.object({
  storeName: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().min(2).max(160).optional(),
  announcementText: z.string().trim().min(2).max(120).optional(),
  heroKicker: z.string().trim().min(2).max(100).optional(),
  heroTitle: z.string().trim().min(2).max(100).optional(),
  heroDiscountText: z.string().trim().min(1).max(20).optional(),
  heroSubtitle: z.string().trim().min(2).max(200).optional(),
  deliveryFee: z.number().finite().min(0).max(50000).optional(),
  freeDeliveryThreshold: z.number().finite().min(0).max(500000).optional(),
  whatsappNumber: z.string().trim().min(5).max(25).optional(),
  supportEmail: z.string().trim().email().max(120).optional(),
  codEnabled: z.boolean().optional(),
  safepayEnabled: z.boolean().optional(),
  safepayMode: z.enum(['sandbox', 'production']).optional(),
  easypaisaEnabled: z.boolean().optional(),
  easypaisaAccountTitle: z.string().trim().max(120).optional(),
  easypaisaAccountNumber: z.string().trim().max(60).optional(),
  jazzcashEnabled: z.boolean().optional(),
  jazzcashAccountTitle: z.string().trim().max(120).optional(),
  jazzcashAccountNumber: z.string().trim().max(60).optional(),
  bankTransferEnabled: z.boolean().optional(),
  bankName: z.string().trim().max(120).optional(),
  bankAccountTitle: z.string().trim().max(120).optional(),
  bankAccountNumber: z.string().trim().max(80).optional(),
  bankIban: z.string().trim().max(80).optional(),
  shipperAddress: z.string().trim().max(240).optional(),
  defaultCourierName: z.string().trim().max(60).optional(),
  customBrands: z.array(z.string().trim().min(1).max(80)).max(200).optional(),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}
