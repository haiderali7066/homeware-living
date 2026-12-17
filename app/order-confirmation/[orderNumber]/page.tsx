import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  LuCircleCheck as CheckCircle2,
  LuPackage as Package,
} from 'react-icons/lu';
import { FaWhatsapp as MessageCircle } from 'react-icons/fa';
import { getOrderByNumber, getStoreSettings } from '@/lib/data-store';
import { formatRs } from '@/lib/seed-data';

export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const [order, settings] = await Promise.all([
    getOrderByNumber(orderNumber),
    getStoreSettings(),
  ]);

  if (!order) {
    notFound();
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 md:px-6 py-10 md:py-16 flex flex-col gap-6">
      <div className="rounded-lg border border-outline-variant bg-cream-surface p-6 md:p-8 flex flex-col items-center text-center gap-3">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </span>
        <span className="font-mono text-[13px] font-semibold text-primary">
          Order #{order.orderNumber} Confirmed
        </span>
        <h1 className="font-display text-[28px] md:text-[36px] text-on-cream-surface">
          Thank you, {order.customerName.split(' ')[0]}!
        </h1>
        <p className="font-body text-[14px] text-on-surface-variant max-w-md">
          Your order is currently{' '}
          <strong className="text-on-surface">{order.orderStatus}</strong> and
          will dispatch within 24 hours with breakage-protected packaging.
        </p>
      </div>

      <div className="rounded-lg border border-outline-variant bg-surface p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-headline text-[20px] text-on-surface">
              Order Receipt
            </h2>
          </div>
          <div className="flex items-center gap-3 font-label text-[12px]">
            <span className="text-on-surface-variant">
              Method: <strong className="text-on-surface">{order.paymentMethod}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-on-surface-variant">
              Payment:{' '}
              <strong
                className={
                  order.paymentStatus === 'Paid'
                    ? 'text-success'
                    : 'text-warning'
                }
              >
                {order.paymentStatus}
              </strong>
            </span>
          </div>
        </div>

        <ul className="divide-y divide-outline-variant">
          {order.items.map((item) => (
            <li
              key={item.productId}
              className="flex items-center justify-between py-3 font-body text-[14px]"
            >
              <div>
                <p className="font-medium text-on-surface">{item.name}</p>
                <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                  Qty {item.quantity} × {formatRs(item.price)}
                </p>
              </div>
              <span className="font-title font-semibold text-on-surface tabular-nums">
                {formatRs(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-2 border-t border-outline-variant pt-4 font-body text-[14px]">
          <div className="flex justify-between">
            <span className="text-on-surface-variant">Subtotal</span>
            <span className="tabular-nums">{formatRs(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant">Delivery Fee</span>
            <span className="tabular-nums">
              {order.deliveryFee === 0 ? 'Free' : formatRs(order.deliveryFee)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-outline-variant">
            <span className="font-title text-[16px] font-semibold">Total</span>
            <span className="font-display text-[22px] text-primary tabular-nums">
              {formatRs(order.total)}
            </span>
          </div>
        </div>

        <div className="rounded-md bg-surface-container-low p-4 text-[13px] font-body text-on-surface-variant">
          <p className="font-semibold text-on-surface mb-1">
            Delivery Destination
          </p>
          <p>
            {order.city}, {order.postalCode}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <a
          href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
            `Hello! Checking on my order ${order.orderNumber}.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface px-6 py-3 font-label text-[13px] font-semibold text-on-surface hover:border-primary"
        >
          <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Track via WhatsApp</span>
        </a>

        <Link
          href="/shop"
          className="inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}
