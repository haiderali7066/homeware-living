'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LuArrowLeft as ArrowLeft,
  LuBanknote as Banknote,
  LuCheck as Check,
  LuExternalLink as ExternalLink,
  LuEye as Eye,
  LuEyeOff as EyeOff,
  LuLoaderCircle as LoaderCircle,
  LuMail as Mail,
  LuMapPin as MapPin,
  LuPhone as Phone,
  LuPrinter as Printer,
} from 'react-icons/lu';
import { FaWhatsapp as MessageCircle } from 'react-icons/fa';
import {
  PRODUCT_IMAGES,
  formatPaymentMethod,
  formatRs,
} from '@/lib/seed-data';
import {
  ShippingLabelSheet,
  getDefaultLabelOptions,
  type ShippingLabelOptions,
} from './ShippingLabelSheet';
import type {
  Order,
  OrderStatus,
  PaymentStatus,
  StoreSettings,
} from '@/lib/types';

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

interface AdminOrderDetailsViewProps {
  order: Order;
  settings: StoreSettings | null;
  updating: boolean;
  onBack: () => void;
  onUpdate: (
    orderNumber: string,
    updates: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => void;
}

export function AdminOrderDetailsView({
  order,
  settings,
  updating,
  onBack,
  onUpdate,
}: AdminOrderDetailsViewProps) {
  const [labelOptions, setLabelOptions] = useState<ShippingLabelOptions>(() =>
    getDefaultLabelOptions(order, settings)
  );
  const [showLabelPreview, setShowLabelPreview] = useState(false);

  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIdx = FULFILLMENT_STEPS.findIndex(
    (s) => s.status === order.orderStatus
  );
  const waDigits = order.customerPhone.replace(/\D/g, '');
  const waNumber = waDigits.startsWith('0')
    ? `92${waDigits.slice(1)}`
    : waDigits;
  const placedAt = new Date(order.createdAt).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const reference = order.paymentReference || order.safepayTracker || '';

  return (
    <>
      <div className="print:hidden flex flex-col gap-5">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant pb-4">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 font-label text-[12px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Orders</span>
          </button>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-headline text-[26px] md:text-[30px] leading-tight text-on-surface tabular-nums">
              Order #{order.orderNumber}
            </h1>
            <span
              className={`font-label text-[12px] font-semibold uppercase tracking-wide ${getOrderStatusTone(
                order.orderStatus
              )}`}
            >
              {order.orderStatus}
            </span>
          </div>
          <p className="font-body text-[13px] text-on-surface-variant tabular-nums">
            Placed {placedAt} · {totalUnits}{' '}
            {totalUnits === 1 ? 'item' : 'items'} ·{' '}
            {formatPaymentMethod(order.paymentMethod)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
              `Hello ${order.customerName}, regarding your Homeware & Living order #${order.orderNumber} (status: ${order.orderStatus}).`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-outline-variant bg-surface px-3.5 py-2 font-label text-[12px] font-semibold text-on-surface hover:border-primary transition-colors"
          >
            <MessageCircle
              className="h-3.5 w-3.5 text-success"
              aria-hidden="true"
            />
            <span>WhatsApp</span>
          </a>
          <Link
            href={`/order-confirmation/${encodeURIComponent(order.orderNumber)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-outline-variant bg-surface px-3.5 py-2 font-label text-[12px] font-semibold text-on-surface hover:border-primary transition-colors"
          >
            <span>Receipt</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setShowLabelPreview((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-outline-variant bg-surface px-3.5 py-2 font-label text-[12px] font-semibold text-on-surface hover:border-primary transition-colors"
          >
            {showLabelPreview ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{showLabelPreview ? 'Hide Label' : 'Preview Label'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-inverse-surface px-4 py-2 font-label text-[12px] font-semibold text-on-inverse-surface hover:bg-secondary-container transition-colors"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Label</span>
          </button>
        </div>
      </div>

      {/* Optional Live Shipping Label Preview */}
      {showLabelPreview && settings && (
        <section className="rounded-md border border-outline-variant bg-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-4 py-2.5">
            <span className="font-label text-[12px] font-semibold text-on-surface">
              Shipping Label Preview (Prints in B&amp;W)
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-inverse-surface px-3 py-1 font-label text-[11px] font-semibold text-on-inverse-surface hover:bg-secondary-container"
            >
              <Printer className="h-3 w-3" aria-hidden="true" />
              <span>Print Now</span>
            </button>
          </div>
          <ShippingLabelSheet
            order={order}
            settings={settings}
            options={labelOptions}
            preview
          />
        </section>
      )}

      {/* Main 2-Column Standard Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Fulfillment Progress + Items Table */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Progress Bar */}
          <section className="rounded-md border border-outline-variant bg-surface p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[14px] font-semibold text-on-surface">
                Fulfillment Progress
              </h2>
              {updating && (
                <span className="inline-flex items-center gap-1.5 font-label text-[12px] text-primary">
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving...</span>
                </span>
              )}
            </div>

            {isCancelled ? (
              <p className="rounded-sm bg-sale-tint px-3.5 py-2.5 font-body text-[13px] text-error">
                This order is currently marked as <strong>Cancelled</strong>.
              </p>
            ) : (
              <ol className="grid grid-cols-4 gap-3">
                {FULFILLMENT_STEPS.map((step, idx) => {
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
                          <Check
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{step.label}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Items Ordered Table */}
          <section className="rounded-md border border-outline-variant bg-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-5 py-3">
              <h2 className="font-title text-[14px] font-semibold text-on-surface">
                Order Items
              </h2>
              <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left font-body text-[13px]">
                <thead className="border-b border-outline-variant text-on-surface-variant">
                  <tr>
                    <th className="px-5 py-2.5 font-label text-[11px] font-semibold uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-4 py-2.5 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                      Qty
                    </th>
                    <th className="px-4 py-2.5 text-right font-label text-[11px] font-semibold uppercase tracking-wider">
                      Unit Price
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
                            target="_blank"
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
                            target="_blank"
                            className="font-medium text-on-surface hover:text-primary"
                          >
                            {item.name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-on-surface-variant">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-on-surface-variant whitespace-nowrap">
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
                <div className="flex justify-between">
                  <dt className="text-on-surface-variant">Subtotal</dt>
                  <dd className="tabular-nums text-on-surface">
                    {formatRs(order.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-on-surface-variant">Delivery Fee</dt>
                  <dd className="tabular-nums text-on-surface">
                    {order.deliveryFee === 0
                      ? 'Free'
                      : formatRs(order.deliveryFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-outline-variant pt-2 mt-1">
                  <dt className="font-title text-[14px] font-semibold text-on-surface">
                    Total
                  </dt>
                  <dd className="font-display text-[22px] text-primary tabular-nums">
                    {formatRs(order.total)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {order.notes && order.notes.trim().length > 0 && (
            <section className="rounded-md border border-outline-variant bg-surface p-5">
              <h2 className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5">
                Customer Order Note
              </h2>
              <p className="font-body text-[13px] text-on-surface">
                {order.notes}
              </p>
            </section>
          )}
        </div>

        {/* Right Column: Management Controls + Customer & Payment */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          {/* Update Status Panel */}
          <section className="rounded-md border border-outline-variant bg-surface p-5 flex flex-col gap-3.5">
            <h2 className="font-title text-[14px] font-semibold text-on-surface border-b border-outline-variant pb-2.5">
              Manage Order
            </h2>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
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
                className={`rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-[13px] font-semibold focus:border-primary focus:outline-none disabled:opacity-60 ${getOrderStatusTone(
                  order.orderStatus
                )}`}
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Payment Status
              </span>
              <select
                value={order.paymentStatus}
                disabled={updating}
                onChange={(e) =>
                  onUpdate(order.orderNumber, {
                    paymentStatus: e.target.value as PaymentStatus,
                  })
                }
                className={`rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-[13px] font-semibold focus:border-primary focus:outline-none disabled:opacity-60 ${getPaymentStatusTone(
                  order.paymentStatus
                )}`}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
            </label>

            {order.paymentMethod === 'COD' &&
              order.orderStatus === 'Delivered' &&
              order.paymentStatus !== 'Paid' && (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() =>
                    onUpdate(order.orderNumber, { paymentStatus: 'Paid' })
                  }
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-success px-3.5 py-2.5 font-label text-[12px] font-semibold text-on-success hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                  {updating ? (
                    <LoaderCircle
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Banknote className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>Payment Received from Courier</span>
                </button>
              )}
          </section>

          {/* Payment Information */}
          <section className="rounded-md border border-outline-variant bg-surface p-5 flex flex-col gap-3">
            <h2 className="font-title text-[14px] font-semibold text-on-surface border-b border-outline-variant pb-2.5">
              Payment Information
            </h2>
            <dl className="flex flex-col gap-2.5 font-body text-[13px]">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-on-surface-variant">Method</dt>
                <dd className="text-right font-semibold text-on-surface">
                  {formatPaymentMethod(order.paymentMethod)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-on-surface-variant">Status</dt>
                <dd
                  className={`text-right font-semibold ${getPaymentStatusTone(
                    order.paymentStatus
                  )}`}
                >
                  {order.paymentStatus}
                </dd>
              </div>
              {reference && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-on-surface-variant">Reference / ID</dt>
                  <dd className="text-right font-mono text-[12px] text-on-surface break-all">
                    {reference}
                  </dd>
                </div>
              )}
              {order.paymentSender && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-on-surface-variant">Sender</dt>
                  <dd className="text-right text-on-surface break-words">
                    {order.paymentSender}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Shipping Label Options */}
          <section className="rounded-md border border-outline-variant bg-surface p-5 flex flex-col gap-3">
            <h2 className="font-title text-[14px] font-semibold text-on-surface border-b border-outline-variant pb-2.5">
              Shipping Label Details
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Tracking / CN #
              </span>
              <input
                type="text"
                value={labelOptions.trackingNumber}
                onChange={(e) =>
                  setLabelOptions({
                    ...labelOptions,
                    trackingNumber: e.target.value,
                  })
                }
                placeholder={order.orderNumber}
                className="rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-mono text-[12px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Courier
                </span>
                <input
                  type="text"
                  value={labelOptions.courierName}
                  onChange={(e) =>
                    setLabelOptions({
                      ...labelOptions,
                      courierName: e.target.value,
                    })
                  }
                  placeholder="e.g. PostEx."
                  className="rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-body text-[12px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Service
                </span>
                <input
                  type="text"
                  value={labelOptions.serviceType}
                  onChange={(e) =>
                    setLabelOptions({
                      ...labelOptions,
                      serviceType: e.target.value,
                    })
                  }
                  placeholder="NORMAL"
                  className="rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-body text-[12px] uppercase text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Weight
                </span>
                <input
                  type="text"
                  value={labelOptions.weight}
                  onChange={(e) =>
                    setLabelOptions({
                      ...labelOptions,
                      weight: e.target.value,
                    })
                  }
                  placeholder="0.50kg"
                  className="rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-mono text-[12px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Fragile
                </span>
                <select
                  value={labelOptions.fragile ? 'YES' : 'NO'}
                  onChange={(e) =>
                    setLabelOptions({
                      ...labelOptions,
                      fragile: e.target.value === 'YES',
                    })
                  }
                  className="rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-body text-[12px] font-semibold text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="YES">YES</option>
                  <option value="NO">NO</option>
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Remarks
              </span>
              <input
                type="text"
                value={labelOptions.remarks}
                onChange={(e) =>
                  setLabelOptions({
                    ...labelOptions,
                    remarks: e.target.value,
                  })
                }
                placeholder="HANDLE WITH CARE."
                className="rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-body text-[12px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </section>

          {/* Customer & Shipping */}
          <section className="rounded-md border border-outline-variant bg-surface p-5 flex flex-col gap-3">
            <h2 className="font-title text-[14px] font-semibold text-on-surface border-b border-outline-variant pb-2.5">
              Customer &amp; Shipping
            </h2>
            <div className="flex flex-col gap-2.5 font-body text-[13px]">
              <p className="font-semibold text-on-surface">
                {order.customerName}
              </p>

              <div className="flex items-start gap-2.5">
                <Phone
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <a
                  href={`tel:${order.customerPhone}`}
                  className="font-mono text-[12px] text-on-surface hover:text-primary"
                >
                  {order.customerPhone}
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${order.customerEmail}`}
                  className="text-on-surface hover:text-primary break-all"
                >
                  {order.customerEmail}
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin
                  className="h-4 w-4 mt-0.5 shrink-0 text-on-surface-variant"
                  aria-hidden="true"
                />
                <p className="text-on-surface">
                  {order.address}
                  <br />
                  {order.city}
                  {order.postalCode ? `, ${order.postalCode}` : ''}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
      </div>

      {/* Print-only Courier Shipping Label */}
      {settings && (
        <ShippingLabelSheet
          order={order}
          settings={settings}
          options={labelOptions}
        />
      )}
    </>
  );
}
