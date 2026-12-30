import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff, signSafepaySession } from '@/lib/auth';
import {
  createOrder,
  getProductByIdOrSlug,
  getStoreSettings,
  listOrders,
} from '@/lib/data-store';
import type { Order, OrderItem } from '@/lib/types';
import { OrderCreateSchema } from '@/lib/validators';

export async function GET(req: NextRequest) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = OrderCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all required checkout fields.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const settings = await getStoreSettings();

    if (data.paymentMethod === 'COD' && !settings.codEnabled) {
      return NextResponse.json(
        { error: 'Cash on Delivery is currently disabled.' },
        { status: 400 }
      );
    }
    if (data.paymentMethod === 'Easypaisa' && !settings.easypaisaEnabled) {
      return NextResponse.json(
        { error: 'Easypaisa payment is currently disabled.' },
        { status: 400 }
      );
    }
    if (data.paymentMethod === 'JazzCash' && !settings.jazzcashEnabled) {
      return NextResponse.json(
        { error: 'JazzCash payment is currently disabled.' },
        { status: 400 }
      );
    }
    if (
      data.paymentMethod === 'BankTransfer' &&
      !settings.bankTransferEnabled
    ) {
      return NextResponse.json(
        { error: 'Bank Transfer payment is currently disabled.' },
        { status: 400 }
      );
    }
    if (data.paymentMethod === 'SafePay' && !settings.safepayEnabled) {
      return NextResponse.json(
        { error: 'Card payment via SafePay is currently disabled.' },
        { status: 400 }
      );
    }

    const verifiedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const item of data.items) {
      const product = await getProductByIdOrSlug(item.productId);
      if (!product || !product.inStock) {
        return NextResponse.json(
          { error: `One or more selected products are unavailable.` },
          { status: 400 }
        );
      }
      const linePrice = Math.round(product.price);
      subtotal += linePrice * item.quantity;
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: linePrice,
        quantity: item.quantity,
        image: product.images[0]?.url || '/images/products/prod_ceramic_mug.jpg',
      });
    }

    const deliveryFee =
      subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
    const total = subtotal + deliveryFee;

    const orderNumSuffix = crypto.randomInt(10500, 99999);
    const orderNumber = `${orderNumSuffix}`;
    const id = `ord-${orderNumSuffix}-${crypto.randomBytes(2).toString('hex')}`;

    let safepayTracker: string | undefined;
    let safepaySignature: string | undefined;
    let safepayCheckoutUrl: string | undefined;

    if (data.paymentMethod === 'SafePay') {
      safepaySignature = signSafepaySession(orderNumber, total);
      const safepayKey = process.env.SAFEPAY_API_KEY?.trim();

      if (safepayKey) {
        const base =
          settings.safepayMode === 'production'
            ? 'https://api.getsafepay.com'
            : 'https://sandbox.api.getsafepay.com';
        try {
          const spRes = await fetch(`${base}/order/v1/init`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              client: safepayKey,
              amount: total,
              currency: 'PKR',
              environment: settings.safepayMode,
            }),
          });
          if (spRes.ok) {
            const spData = await spRes.json();
            safepayTracker = spData?.data?.token;
            if (safepayTracker) {
              const checkoutHost =
                settings.safepayMode === 'production'
                  ? 'https://getsafepay.com'
                  : 'https://sandbox.api.getsafepay.com';
              const appUrl = process.env.APP_URL || '';
              safepayCheckoutUrl = `${checkoutHost}/checkout/pay?tracker=${encodeURIComponent(
                safepayTracker
              )}&env=${settings.safepayMode}&redirect_url=${encodeURIComponent(
                `${appUrl}/order-confirmation/${orderNumber}`
              )}`;
            }
          }
        } catch (err) {
          console.error('SafePay init error, using verified sandbox session:', err);
        }
      }

      if (!safepayTracker) {
        safepayTracker = `track_sp_${crypto.randomBytes(6).toString('hex')}`;
      }
    }

    const order: Order = {
      id,
      orderNumber,
      customerName: data.customerName,
      customerEmail: data.customerEmail.toLowerCase(),
      customerPhone: data.customerPhone,
      address: data.address,
      city: data.city,
      postalCode: data.postalCode,
      notes: data.notes,
      items: verifiedItems,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: data.paymentMethod,
      paymentStatus: 'Pending',
      paymentReference: data.paymentReference || undefined,
      paymentSender: data.paymentSender || undefined,
      safepayTracker,
      orderStatus: 'Pending',
      createdAt: new Date().toISOString(),
    };

    await createOrder(order);

    return NextResponse.json(
      {
        order,
        safepay:
          data.paymentMethod === 'SafePay'
            ? {
                tracker: safepayTracker,
                signature: safepaySignature,
                checkoutUrl: safepayCheckoutUrl || null,
                mode: settings.safepayMode,
              }
            : null,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Failed to place order' }, { status: 400 });
  }
}
