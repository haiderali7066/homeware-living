'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  LuPackageSearch as PackageSearch,
  LuShieldCheck as ShieldCheck,
} from 'react-icons/lu';
import { formatRs } from '@/lib/seed-data';
import type { Order } from '@/lib/types';

const subscribeNoop = () => () => {};
const getRecentOrdersSnapshot = () => {
  try {
    return window.localStorage.getItem('hwl_recent_orders_v1') || '[]';
  } catch {
    return '[]';
  }
};
const getRecentOrdersServerSnapshot = () => '[]';

export default function AccountPage() {
  const [orderNumInput, setOrderNumInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [lookupResult, setLookupResult] = useState<Order | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [loading, setLoading] = useState(false);

  const rawRecentOrders = useSyncExternalStore(
    subscribeNoop,
    getRecentOrdersSnapshot,
    getRecentOrdersServerSnapshot
  );

  const recentOrders = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(rawRecentOrders);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawRecentOrders]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumInput.trim()) return;
    setLoading(true);
    setLookupError('');
    setLookupResult(null);
    try {
      const qs = emailInput.trim()
        ? `?email=${encodeURIComponent(emailInput.trim())}`
        : '';
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderNumInput.trim())}${qs}`
      );
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Order not found.');
        return;
      }
      setLookupResult(data.order);
    } catch {
      setLookupError('Unable to look up order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="bg-cream-surface py-8 md:py-10 border-b border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-primary">
              Customer Portal
            </span>
            <h1 className="font-display text-[30px] md:text-[38px] text-on-cream-surface">
              Track Your Order
            </h1>
          </div>
          <Link
            href="/admin"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant bg-surface px-5 py-2.5 font-label text-[13px] font-semibold text-on-surface hover:border-primary"
          >
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Staff &amp; Admin Portal</span>
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-6 rounded-lg border border-outline-variant bg-surface p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <PackageSearch className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-headline text-[22px] text-on-surface">
              Order Lookup
            </h2>
          </div>
          <p className="font-body text-[13px] text-on-surface-variant">
            Enter your order number (for example, <code className="font-mono">10482</code>) to check dispatch and payment status.
          </p>

          <form onSubmit={handleLookup} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">
                Order Number
              </span>
              <input
                type="text"
                required
                value={orderNumInput}
                onChange={(e) => setOrderNumInput(e.target.value)}
                placeholder="10482"
                className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-mono text-[13px] focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">
                Email Address (optional, unlocks full receipt)
              </span>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="ayesha@example.com"
                className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-full bg-primary px-6 py-2.5 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {lookupError && (
            <p className="font-body text-[13px] text-error">{lookupError}</p>
          )}

          {recentOrders.length > 0 && (
            <div className="border-t border-outline-variant pt-4">
              <p className="font-label text-[12px] font-semibold text-on-surface-variant mb-2">
                Recent Orders Placed on This Device
              </p>
              <div className="flex flex-wrap gap-2">
                {recentOrders.map((num) => (
                  <Link
                    key={num}
                    href={`/order-confirmation/${encodeURIComponent(num)}`}
                    className="rounded-sm border border-outline-variant bg-surface-container-low px-3 py-1 font-mono text-[12px] text-on-surface hover:border-primary"
                  >
                    {num}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-6 rounded-lg border border-outline-variant bg-surface-container-low p-6">
          {!lookupResult ? (
            <div className="py-8 text-center flex flex-col gap-2">
              <p className="font-title text-[16px] font-semibold text-on-surface">
                Order Status Preview
              </p>
              <p className="font-body text-[13px] text-on-surface-variant">
                Submit an order number on the left to inspect fulfillment and
                payment details.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                <span className="font-mono text-[15px] font-semibold text-primary">
                  {lookupResult.orderNumber}
                </span>
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  Status: {lookupResult.orderStatus}
                </span>
              </div>
              <div className="text-[13px] font-body flex flex-col gap-1">
                <p>
                  <span className="text-on-surface-variant">Customer:</span>{' '}
                  {lookupResult.customerName}
                </p>
                <p>
                  <span className="text-on-surface-variant">City:</span>{' '}
                  {lookupResult.city}
                </p>
                <p>
                  <span className="text-on-surface-variant">Payment:</span>{' '}
                  {lookupResult.paymentMethod} ({lookupResult.paymentStatus})
                </p>
              </div>
              <ul className="divide-y divide-outline-variant border-y border-outline-variant">
                {lookupResult.items.map((it) => (
                  <li
                    key={it.productId}
                    className="flex justify-between py-2 text-[13px]"
                  >
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatRs(it.price * it.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between font-title text-[16px] font-semibold">
                <span>Total</span>
                <span className="text-primary tabular-nums">
                  {formatRs(lookupResult.total)}
                </span>
              </div>
              <Link
                href={`/order-confirmation/${encodeURIComponent(lookupResult.orderNumber)}`}
                className="mt-1 inline-flex w-full items-center justify-center rounded-full border border-outline-variant bg-surface px-5 py-2.5 font-label text-[13px] font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors"
              >
                View Full Order Details
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
