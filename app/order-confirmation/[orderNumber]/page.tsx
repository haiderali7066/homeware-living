import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  LuArrowRight as ArrowRight,
  LuCheck as Check,
  LuCircleCheck as CheckCircle2,
  LuCircleX as CircleX,
  LuMapPin as MapPin,
  LuPackage as Package,
  LuShieldCheck as ShieldCheck,
  LuTruck as Truck,
} from 'react-icons/lu';
import { FaWhatsapp as MessageCircle } from 'react-icons/fa';
import { PrintReceiptButton } from '@/components/PrintReceiptButton';
import { getOrderByNumber, getStoreSettings } from '@/lib/data-store';
import { PRODUCT_IMAGES, formatRs } from '@/lib/seed-data';
import type { OrderStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

const ORDER_STEPS: { status: OrderStatus; label: string; hint: string }[] = [
  { status: 'Pending', label: 'Order Placed', hint: 'Received by store' },
  { status: 'Processing', label: 'Packing', hint: 'Breakage-safe wrap' },
  { status: 'Dispatched', label: 'Dispatched', hint: 'With courier' },
  { status: 'Delivered', label: 'Delivered', hint: 'At your doorstep' },
];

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

  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIdx = ORDER_STEPS.findIndex(
    (s) => s.status === order.orderStatus
  );
  const firstName = order.customerName.split(' ')[0];
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const placedDate = new Date(order.createdAt).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const paymentTone =
    order.paymentStatus === 'Paid'
      ? 'text-success'
      : order.paymentStatus === 'Failed'
      ? 'text-error'
      : 'text-warning';

  const statusTone =
    order.orderStatus === 'Delivered'
      ? 'text-success'
      : order.orderStatus === 'Cancelled'
      ? 'text-error'
      : order.orderStatus === 'Dispatched'
      ? 'text-primary'
      : 'text-warning';

  return (
    <section className="mx-auto w-full max-w-5xl px-4 md:px-6 py-8 md:py-14 flex flex-col gap-6 md:gap-8">
      {/* Top Confirmation Header */}
      <header className="rounded-lg border border-outline-variant bg-cream-surface px-6 py-7 md:px-8 md:py-9 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span
              className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                isCancelled
                  ? 'bg-error/10 text-error'
                  : 'bg-success/15 text-success'
              }`}
            >
              {isCancelled ? (
                <CircleX className="h-6 w-6" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              )}
            </span>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-[12px] font-semibold uppercase tracking-wide text-primary tabular-nums">
                Order #{order.orderNumber} · {placedDate}
              </p>
              <h1 className="font-display text-[28px] md:text-[36px] leading-tight text-on-cream-surface">
                {isCancelled
                  ? `Order #${order.orderNumber} cancelled`
                  : `Thank you, ${firstName}!`}
              </h1>
              <p className="font-body text-[14px] text-on-surface-variant max-w-xl">
                {isCancelled
                  ? 'This order has been cancelled. Reach out on WhatsApp if you have any questions or would like to reorder.'
                  : 'We have recorded your order and prepared breakage-protected packaging for safe nationwide delivery.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col md:items-end gap-0.5 shrink-0">
            <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              Current Status
            </span>
            <span className={`font-headline text-[22px] ${statusTone}`}>
              {order.orderStatus}
            </span>
          </div>
        </div>

        {/* Fulfillment Progress Stepper */}
        {!isCancelled && (
          <ol
            aria-label="Order fulfillment progress"
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-outline-variant"
          >
            {ORDER_STEPS.map((step, idx) => {
              const completed = idx < currentStepIdx;
              const active = idx === currentStepIdx;
              return (
                <li key={step.status} className="flex flex-col gap-1.5">
                  <div
                    className={`h-1.5 rounded-full ${
                      completed
                        ? 'bg-success'
                        : active
                        ? 'bg-primary'
                        : 'bg-surface-container-high'
                    }`}
                  />
                  <div className="flex items-center gap-1.5">
                    {completed && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`font-title text-[13px] font-semibold ${
                        completed
                          ? 'text-success'
                          : active
                          ? 'text-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  <span className="font-body text-[11px] text-on-surface-variant">
                    {step.hint}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </header>

      {/* Main 2-Column Receipt & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Items Ordered */}
        <div className="lg:col-span-7 rounded-lg border border-outline-variant bg-surface p-5 md:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3.5">
            <div className="flex items-center gap-2">
              <Package className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
              <h2 className="font-headline text-[20px] text-on-surface">
                Order Items
              </h2>
            </div>
            <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
              {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
            </span>
          </div>

          <ul className="divide-y divide-outline-variant">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center gap-4 py-3.5 first:pt-1 last:pb-1"
              >
                <Link
                  href={`/product/${encodeURIComponent(item.slug)}`}
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm border border-outline-variant bg-surface-container-low"
                >
                  <Image
                    src={item.image || PRODUCT_IMAGES.ceramicMug}
                    alt={item.name}
                    fill
                    sizes="64px"
                    loading="lazy"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                </Link>
                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                  <Link
                    href={`/product/${encodeURIComponent(item.slug)}`}
                    className="font-title text-[15px] font-semibold text-on-surface hover:text-primary line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                    Qty {item.quantity} × {formatRs(item.price)}
                  </p>
                </div>
                <span className="font-title text-[15px] font-semibold text-on-surface tabular-nums shrink-0">
                  {formatRs(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="flex flex-col gap-2 border-t border-outline-variant pt-4 font-body text-[14px]">
            <div className="flex items-center justify-between">
              <dt className="text-on-surface-variant">Subtotal</dt>
              <dd className="tabular-nums text-on-surface">
                {formatRs(order.subtotal)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-on-surface-variant">Delivery Fee</dt>
              <dd className="tabular-nums text-on-surface">
                {order.deliveryFee === 0 ? 'Free' : formatRs(order.deliveryFee)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-outline-variant pt-3 mt-1">
              <dt className="font-title text-[16px] font-semibold text-on-surface">
                Total
              </dt>
              <dd className="font-display text-[26px] text-primary tabular-nums">
                {formatRs(order.total)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Summary & Actions Sidebar */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-lg border border-outline-variant bg-surface p-5 md:p-6 flex flex-col gap-4">
            <h2 className="font-headline text-[20px] text-on-surface border-b border-outline-variant pb-3">
              Order Summary
            </h2>

            <dl className="flex flex-col gap-4 font-body text-[13px]">
              <div className="flex items-start gap-3">
                <MapPin
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Delivery Destination
                  </dt>
                  <dd className="font-medium text-on-surface">
                    {order.city}
                    {order.postalCode ? `, ${order.postalCode}` : ''}
                  </dd>
                  <dd className="text-[12px] text-on-surface-variant">
                    Full street address is kept private on this link.
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Truck
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Payment Details
                  </dt>
                  <dd className="font-medium text-on-surface">
                    {order.paymentMethod} ·{' '}
                    <span className={`font-semibold ${paymentTone}`}>
                      {order.paymentStatus}
                    </span>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="h-4 w-4 mt-0.5 shrink-0 text-success"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Safe Delivery Guarantee
                  </dt>
                  <dd className="text-on-surface-variant">
                    Fragile ceramics and glassware ship in cushioned,
                    double-walled cartons.
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="print:hidden flex flex-col gap-2.5">
            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                `Hello! Checking on my order #${order.orderNumber}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-outline-variant bg-surface px-6 py-3 font-label text-[13px] font-semibold text-on-surface hover:border-primary transition-colors"
            >
              <MessageCircle
                className="h-4 w-4 text-success"
                aria-hidden="true"
              />
              <span>Track via WhatsApp</span>
            </a>

            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <PrintReceiptButton />
              <Link
                href="/shop"
                className="inline-flex w-full flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
