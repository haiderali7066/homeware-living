import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifySafepaySignature } from '@/lib/auth';
import { getOrderByNumber, updateOrder } from '@/lib/data-store';

const VerifySchema = z.object({
  orderNumber: z.string().trim().min(3).max(40),
  tracker: z.string().trim().min(3).max(120),
  signature: z.string().trim().min(10).max(200),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid payment verification payload.' },
        { status: 400 }
      );
    }

    const { orderNumber, tracker, signature } = parsed.data;
    const order = await getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    if (order.paymentMethod !== 'SafePay') {
      return NextResponse.json(
        { error: 'Order does not use SafePay.' },
        { status: 400 }
      );
    }

    if (order.safepayTracker && order.safepayTracker !== tracker) {
      return NextResponse.json(
        { error: 'Payment tracker mismatch.' },
        { status: 403 }
      );
    }

    if (!verifySafepaySignature(order.orderNumber, order.total, signature)) {
      return NextResponse.json(
        { error: 'Invalid SafePay payment signature.' },
        { status: 403 }
      );
    }

    const updated = await updateOrder(order.orderNumber, {
      paymentStatus: 'Paid',
      orderStatus: order.orderStatus === 'Pending' ? 'Processing' : order.orderStatus,
      safepayTracker: tracker,
    });

    return NextResponse.json({ verified: true, order: updated });
  } catch {
    return NextResponse.json(
      { error: 'Payment verification failed.' },
      { status: 400 }
    );
  }
}
