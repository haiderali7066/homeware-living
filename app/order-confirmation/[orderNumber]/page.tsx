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
import { OrderInvoicePrint } from '@/components/OrderInvoicePrint';
import { PrintReceiptButton } from '@/components/PrintReceiptButton';
import { getOrderByNumber, getStoreSettings } from '@/lib/data-store';
import {
  PRODUCT_IMAGES,
  formatPaymentMethod,
  formatRs,
  isManualAdvancePayment,
} from '@/lib/seed-data';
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
  const isManualPending =
    isManualAdvancePayment(order.paymentMethod) &&
    order.paymentStatus === 'Pending';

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
    <>
      <section className="print:hidden mx-auto w-full max-w-5xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
        {/* Standard Confirmation Header */}
        <header className="rounded-md border border-outline-variant bg-cream-surface px-6 py-6 md:px-8 md:py-7 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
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
                <h1 className="font-display text-[26px] md:text-[34px] leading-tight text-on-cream-surface">
                  {isCancelled
                    ? `Order #${order.orderNumber} cancelled`
                    : `Thank you, ${firstName}!`}
                </h1>
                <p className="font-body text-[14px] text-on-surface-variant max-w-xl">
                  {isCancelled
                    ? 'This order has been cancelled. Reach out on WhatsApp if you have any questions or would like to reorder.'
                    : isManualPending
                    ? `We received your ${formatPaymentMethod(order.paymentMethod)} order. Our team will verify your payment reference and dispatch promptly.`
                    : 'Your order is confirmed and prepared with breakage-protected packaging for safe nationwide delivery.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col md:items-end gap-0.5 shrink-0">
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Order Status
              </span>
              <span className={`font-headline text-[20px] ${statusTone}`}>
                {order.orderStatus}
              </span>
            </div>
          </div>

          {!isCancelled && (
            <ol
              aria-label="Order fulfillment progress"
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-outline-variant"
            >
              {ORDER_STEPS.map((step, idx) => {
                const completed = idx < currentStepIdx;
                const active = idx === currentStepIdx;
                return (
                  <li key={step.status} className="flex flex-col gap-1">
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Standard Aligned Order Items Table */}
          <div className="lg:col-span-7 rounded-md border border-outline-variant bg-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                <h2 className="font-title text-[15px] font-semibold text-on-surface">
                  Order Items
                </h2>
              </div>
              <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left font-body text-[13px]">
                <thead className="border-b border-outline-variant text-on-surface-variant">
                  <tr>
                    <th className="px-5 py-2.5 font-label text-[11px] font-semibold uppercase tracking-wider">
                      Item
                    </th>
                    <th className="px-3 py-2.5 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                      Qty
                    </th>
                    <th className="px-3 py-2.5 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-5 py-2.5 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {order.items.map((item) => (
                    <tr key={item.productId}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/product/${encodeURIComponent(item.slug)}`}
                            className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm border border-outline-variant bg-surface-container-low"
                          >
                            <Image
                              src={item.image || PRODUCT_IMAGES.ceramicMug}
                              alt={item.name}
                              fill
                              sizes="48px"
                              loading="lazy"
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </Link>
                          <Link
                            href={`/product/${encodeURIComponent(item.slug)}`}
                            className="font-medium text-on-surface hover:text-primary line-clamp-2"
                          >
                            {item.name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-on-surface-variant">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-on-surface-variant whitespace-nowrap">
                        {formatRs(item.price)}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-on-surface whitespace-nowrap">
                        {formatRs(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end border-t border-outline-variant bg-surface-container-low/50 px-5 py-4">
              <dl className="w-full max-w-[260px] flex flex-col gap-1.5 font-body text-[13px]">
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-variant">Subtotal</dt>
                  <dd className="tabular-nums text-on-surface">
                    {formatRs(order.subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-variant">Delivery Fee</dt>
                  <dd className="tabular-nums text-on-surface">
                    {order.deliveryFee === 0
                      ? 'Free'
                      : formatRs(order.deliveryFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-outline-variant pt-2.5 mt-1">
                  <dt className="font-title text-[15px] font-semibold text-on-surface">
                    Total
                  </dt>
                  <dd className="font-display text-[24px] text-primary tabular-nums">
                    {formatRs(order.total)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Summary & Actions Sidebar */}
          <aside className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-md border border-outline-variant bg-surface p-5 flex flex-col gap-4">
              <h2 className="font-title text-[15px] font-semibold text-on-surface border-b border-outline-variant pb-3">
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
                      {formatPaymentMethod(order.paymentMethod)} ·{' '}
                      <span className={`font-semibold ${paymentTone}`}>
                        {order.paymentStatus}
                      </span>
                    </dd>
                    {order.paymentReference && (
                      <dd className="font-mono text-[11px] text-on-surface-variant">
                        Ref: {order.paymentReference}
                      </dd>
                    )}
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

            <div className="flex flex-col gap-2.5">
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                  `Hello! Checking on my order #${order.orderNumber}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-outline-variant bg-surface px-6 py-2.5 font-label text-[13px] font-semibold text-on-surface hover:border-primary transition-colors"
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
                  className="inline-flex w-full flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Clean Standard Printable Invoice */}
      <OrderInvoicePrint order={order} settings={settings} mode="customer" />
    </>
  );
}
