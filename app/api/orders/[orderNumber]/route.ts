import { NextRequest, NextResponse } from 'next/server';
import { getStaffFromRequest, requireStaff } from '@/lib/auth';
import { getOrderByNumber, updateOrder } from '@/lib/data-store';
import { OrderUpdateSchema } from '@/lib/validators';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  const staff = getStaffFromRequest(req);
  const { searchParams } = new URL(req.url);
  const verifyEmail = searchParams.get('email')?.trim().toLowerCase();
  const isOwner = Boolean(verifyEmail && verifyEmail === order.customerEmail.toLowerCase());

  if (staff || isOwner) {
    return NextResponse.json({ order });
  }

  // Redact PII (street address, phone, email) for unauthenticated public order number lookups
  return NextResponse.json({
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName.split(' ')[0],
      city: order.city,
      items: order.items,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      createdAt: order.createdAt,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { orderNumber } = await context.params;
    const body = await req.json();
    const parsed = OrderUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid order update payload' },
        { status: 400 }
      );
    }

    const updated = await updateOrder(orderNumber, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
