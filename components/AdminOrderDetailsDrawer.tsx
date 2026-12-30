'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LuCheck as Check,
  LuExternalLink as ExternalLink,
  LuLoaderCircle as LoaderCircle,
  LuMail as Mail,
  LuMapPin as MapPin,
  LuPackage as Package,
  LuPhone as Phone,
  LuPrinter as Printer,
  LuTruck as Truck,
  LuX as X,
} from 'react-icons/lu';
import { FaWhatsapp as MessageCircle } from 'react-icons/fa';
import { PRODUCT_IMAGES, formatRs } from '@/lib/seed-data';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';

const FULFILLMENT_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'Pending', label: 'Placed' },
  { status: 'Processing', label: 'Processing' },
  { status: 'Dispatched', label: 'Dispatched' },
  { status: 'Delivered', label: 'Delivered' },
];

export function getOrderStatusTone(status: OrderStatus): string {
  switch (status) {
    case 'Delivered':
      return 'text-success';
    case 'Dispatched':
      return 'text-primary';
    case 'Processing':
      return 'text-warning';
    case 'Cancelled':
      return 'text-error';
    default:
      return 'text-on-surface-variant';
  }
}

export function getPaymentStatusTone(status: PaymentStatus): string {
  switch (status) {
    case 'Paid':
      return 'text-success';
    case 'Failed':
      return 'text-error';
    case 'Refunded':
      return 'text-on-surface-variant';
    default:
      return 'text-warning';
  }
}

interface AdminOrderDetailsDrawerProps {
  order: Order | null;
  updating: boolean;
  onClose: () => void;
  onUpdate: (
    orderNumber: string,
    updates: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => void;
}

export function AdminOrderDetailsDrawer({
  order,
  updating,
  onClose,
  onUpdate,
}: AdminOrderDetailsDrawerProps) {
  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIdx = FULFILLMENT_STEPS.findIndex(
    (s) => s.status === order.orderStatus
  );
  const waDigits = order.customerPhone.replace(/\D/g, '');
  const waNumber = waDigits.startsWith('0')
    ? `92${waDigits.slice(1)}`
    : waDigits;
  const formattedDate = new Date(order.createdAt).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Order #${order.orderNumber} details`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-secondary/55 transition-opacity"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-surface border-l border-outline-variant shadow-2xl">
        {/* Header */}
        <header className="flex items-start justify-between gap-4 border-b border-outline-variant bg-cream-surface px-5 py-4 md:px-6">
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-mono text-[12px] font-semibold uppercase tracking-wide text-primary">
                Order #{order.orderNumber}
              </span>
              <span className="text-outline" aria-hidden="true">
                ·
              </span>
              <span
                className={`font-label text-[12px] font-semibold ${getOrderStatusTone(
                  order.orderStatus
                )}`}
              >
                {order.orderStatus}
              </span>
            </div>
            <h2 className="font-headline text-[24px] leading-tight text-on-surface truncate">
              {order.customerName}
            </h2>
            <p className="font-body text-[12px] text-on-surface-variant tabular-nums">
              Placed {formattedDate} · {totalUnits}{' '}
              {totalUnits === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-on-surface transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 md:px-6 flex flex-col gap-6">
          {/* Fulfillment Progress */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Fulfillment Progress
              </h3>
              {updating && (
                <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-semibold text-primary">
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving update...</span>
                </span>
              )}
            </div>

            {isCancelled ? (
              <div className="rounded-md bg-sale-tint px-4 py-3 font-body text-[13px] text-error">
                This order has been marked as <strong>Cancelled</strong>. Update
                the fulfillment status below if you need to reopen it.
              </div>
            ) : (
              <ol className="grid grid-cols-4 gap-2">
                {FULFILLMENT_STEPS.map((step, idx) => {
                  const completed = idx < currentStepIdx;
                  const active = idx === currentStepIdx;
                  return (
                    <li key={step.status} className="flex flex-col gap-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          completed
                            ? 'bg-success'
                            : active
                            ? 'bg-primary'
                            : 'bg-surface-container-high'
                        }`}
                      />
                      <span
                        className={`inline-flex items-center gap-1 font-label text-[11px] font-semibold ${
                          completed
                            ? 'text-success'
                            : active
                            ? 'text-primary'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {completed && (
                          <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{step.label}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  Fulfillment Status
                </span>
                <select
                  value={order.orderStatus}
                  disabled={updating}
                  onChange={(e) =>
                    onUpdate(order.orderNumber, {
                      orderStatus: e.target.value as OrderStatus,
                    })
                  }
                  className="rounded-[10px] border border-outline-variant bg-surface px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none disabled:opacity-60"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  Payment Status ({order.paymentMethod})
                </span>
                <select
                  value={order.paymentStatus}
                  disabled={updating}
                  onChange={(e) =>
                    onUpdate(order.orderNumber, {
                      paymentStatus: e.target.value as PaymentStatus,
                    })
                  }
                  className="rounded-[10px] border border-outline-variant bg-surface px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none disabled:opacity-60"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </label>
            </div>
          </section>

          <hr className="border-outline-variant" />

          {/* Customer & Shipping Details */}
          <section className="flex flex-col gap-3">
            <h3 className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              Customer &amp; Delivery Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] font-body">
              <div className="flex items-start gap-2.5">
                <Phone
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[11px] text-on-surface-variant">
                    Phone
                  </span>
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="font-mono text-[13px] text-on-surface hover:text-primary"
                  >
                    {order.customerPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-[11px] text-on-surface-variant">
                    Email
                  </span>
                  <a
                    href={`mailto:${order.customerEmail}`}
                    className="text-on-surface hover:text-primary break-all"
                  >
                    {order.customerEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2">
                <MapPin
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[11px] text-on-surface-variant">
                    Shipping Address
                  </span>
                  <p className="text-on-surface">
                    {order.address}, {order.city}
                    {order.postalCode ? ` (${order.postalCode})` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2">
                <Truck
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[11px] text-on-surface-variant">
                    Payment Reference
                  </span>
                  <p className="font-mono text-[12px] text-on-surface">
                    {order.paymentMethod} ·{' '}
                    <span className={getPaymentStatusTone(order.paymentStatus)}>
                      {order.paymentStatus}
                    </span>
                    {order.safepayTracker ? ` · ${order.safepayTracker}` : ''}
                  </p>
                </div>
              </div>
            </div>

            {order.notes && order.notes.trim().length > 0 && (
              <div className="rounded-md bg-surface-container-low px-4 py-3 text-[13px] font-body text-on-surface">
                <span className="block font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                  Customer Note
                </span>
                <p>{order.notes}</p>
              </div>
            )}
          </section>

          <hr className="border-outline-variant" />

          {/* Items Ordered */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Items Ordered ({totalUnits})
              </h3>
            </div>

            <ul className="divide-y divide-outline-variant border-y border-outline-variant">
              {order.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center gap-3.5 py-3"
                >
                  <Link
                    href={`/product/${encodeURIComponent(item.slug)}`}
                    target="_blank"
                    className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm border border-outline-variant bg-surface-container-low"
                  >
                    <Image
                      src={item.image || PRODUCT_IMAGES.ceramicMug}
                      alt={item.name}
                      fill
                      sizes="56px"
                      loading="lazy"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/${encodeURIComponent(item.slug)}`}
                      target="_blank"
                      className="font-title text-[14px] font-semibold text-on-surface hover:text-primary line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                      Qty {item.quantity} × {formatRs(item.price)}
                    </p>
                  </div>
                  <span className="font-title text-[14px] font-semibold text-on-surface tabular-nums shrink-0">
                    {formatRs(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="flex flex-col gap-1.5 pt-1 font-body text-[13px]">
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
              <div className="flex items-center justify-between border-t border-outline-variant pt-2.5 mt-1">
                <dt className="font-title text-[15px] font-semibold text-on-surface">
                  Total Amount
                </dt>
                <dd className="font-display text-[24px] text-primary tabular-nums">
                  {formatRs(order.total)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Footer Actions */}
        <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-outline-variant bg-surface-container-low px-5 py-3.5 md:px-6">
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                `Hello ${order.customerName}, regarding your Homeware & Living order #${order.orderNumber} (status: ${order.orderStatus}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-outline-variant bg-surface px-4 py-2 font-label text-[12px] font-semibold text-on-surface hover:border-primary transition-colors"
            >
              <MessageCircle
                className="h-3.5 w-3.5 text-success"
                aria-hidden="true"
              />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-outline-variant bg-surface px-4 py-2 font-label text-[12px] font-semibold text-on-surface hover:border-primary transition-colors"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>

          <Link
            href={`/order-confirmation/${encodeURIComponent(order.orderNumber)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-inverse-surface px-4 py-2 font-label text-[12px] font-semibold text-on-inverse-surface hover:bg-secondary-container transition-colors"
          >
            <span>Customer Receipt</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </div>
  );
}
