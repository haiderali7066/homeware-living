'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LuCreditCard as CreditCard,
  LuLock as Lock,
  LuShieldCheck as ShieldCheck,
  LuTruck as Truck,
} from 'react-icons/lu';
import { useStore } from '@/components/StoreProvider';
import { formatRs } from '@/lib/seed-data';
import type { PaymentMethod } from '@/lib/types';

interface PendingSafepay {
  orderNumber: string;
  total: number;
  tracker: string;
  signature: string;
  checkoutUrl: string | null;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart, settings } = useStore();

  const defaultMethod: PaymentMethod = settings.codEnabled
    ? 'COD'
    : 'SafePay';

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>(defaultMethod);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [pendingSafepay, setPendingSafepay] =
    useState<PendingSafepay | null>(null);
  const [verifyingSafepay, setVerifyingSafepay] = useState(false);

  const deliveryFee =
    cartSubtotal === 0 || cartSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const total = cartSubtotal + deliveryFee;

  const rememberOrderNumber = (orderNumber: string) => {
    try {
      const existing = JSON.parse(
        window.localStorage.getItem('hwl_recent_orders_v1') || '[]'
      );
      const next = [
        orderNumber,
        ...(Array.isArray(existing) ? existing : []).filter(
          (n) => n !== orderNumber
        ),
      ].slice(0, 10);
      window.localStorage.setItem('hwl_recent_orders_v1', JSON.stringify(next));
    } catch {
      // ignore storage failure
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          notes: notes.trim(),
          paymentMethod,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place order.');
        return;
      }

      const orderNumber: string = data.order.orderNumber;
      rememberOrderNumber(orderNumber);

      if (paymentMethod === 'SafePay' && data.safepay) {
        if (data.safepay.checkoutUrl) {
          clearCart();
          window.location.assign(data.safepay.checkoutUrl);
          return;
        }
        setPendingSafepay({
          orderNumber,
          total: data.order.total,
          tracker: data.safepay.tracker,
          signature: data.safepay.signature,
          checkoutUrl: data.safepay.checkoutUrl,
        });
        return;
      }

      clearCart();
      router.push(`/order-confirmation/${encodeURIComponent(orderNumber)}`);
    } catch {
      setError('Network error while placing order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteSafepay = async () => {
    if (!pendingSafepay) return;
    setVerifyingSafepay(true);
    setError('');
    try {
      const res = await fetch('/api/payments/safepay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: pendingSafepay.orderNumber,
          tracker: pendingSafepay.tracker,
          signature: pendingSafepay.signature,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'SafePay verification failed.');
        return;
      }
      clearCart();
      router.push(
        `/order-confirmation/${encodeURIComponent(pendingSafepay.orderNumber)}`
      );
    } catch {
      setError('Could not verify payment.');
    } finally {
      setVerifyingSafepay(false);
    }
  };

  if (cart.length === 0 && !pendingSafepay) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center flex flex-col items-center gap-4">
        <h1 className="font-display text-[30px] text-on-surface">
          Your bag is empty
        </h1>
        <p className="font-body text-[14px] text-on-surface-variant">
          Add items to your shopping bag before checking out.
        </p>
        <Link
          href="/shop"
          className="rounded-full bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container"
        >
          Browse Catalogue
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="bg-cream-surface py-8 border-b border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-primary">
            Secure Checkout
          </span>
          <h1 className="font-display text-[30px] md:text-[38px] text-on-cream-surface">
            Delivery &amp; Payment
          </h1>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handlePlaceOrder}
          className="lg:col-span-7 flex flex-col gap-6"
        >
          {/* Customer Info */}
          <div className="rounded-lg border border-outline-variant bg-surface p-5 md:p-6 flex flex-col gap-4">
            <h2 className="font-headline text-[22px] text-on-surface">
              1. Customer Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  Full name
                </span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  Email address
                </span>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="ayesha@example.com"
                  className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-on-surface">
                Mobile phone (for courier updates)
              </span>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          {/* Delivery Address */}
          <div className="rounded-lg border border-outline-variant bg-surface p-5 md:p-6 flex flex-col gap-4">
            <h2 className="font-headline text-[22px] text-on-surface">
              2. Delivery Address
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-on-surface">
                Street address &amp; apartment
              </span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House 14-B, Street 6, Gulberg III"
                className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  City
                </span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore"
                  className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  Postal code
                </span>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="54660"
                  className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-mono text-[13px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-on-surface">
                Delivery notes (optional)
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gate instructions or gift note..."
                className="rounded-[10px] border border-outline-variant bg-surface px-4 py-2.5 font-body text-[14px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          {/* Payment Method */}
          <div className="rounded-lg border border-outline-variant bg-surface p-5 md:p-6 flex flex-col gap-4">
            <h2 className="font-headline text-[22px] text-on-surface">
              3. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {settings.codEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 text-left transition-colors ${
                    paymentMethod === 'COD'
                      ? 'border-primary bg-cream-surface'
                      : 'border-outline-variant bg-surface hover:border-primary'
                  }`}
                >
                  <Truck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-title text-[15px] font-semibold text-on-surface">
                      Cash on Delivery (COD)
                    </p>
                    <p className="font-body text-[12px] text-on-surface-variant">
                      Pay in cash at your doorstep upon delivery.
                    </p>
                  </div>
                </button>
              )}

              {settings.safepayEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('SafePay')}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 text-left transition-colors ${
                    paymentMethod === 'SafePay'
                      ? 'border-primary bg-cream-surface'
                      : 'border-outline-variant bg-surface hover:border-primary'
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-title text-[15px] font-semibold text-on-surface">
                      SafePay Online Checkout
                    </p>
                    <p className="font-body text-[12px] text-on-surface-variant">
                      Debit/credit card via verified SafePay gateway.
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-md bg-sale-tint px-4 py-3 font-body text-[13px] text-on-sale-tint">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || (!settings.codEnabled && !settings.safepayEnabled)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-label text-[15px] font-semibold text-on-primary hover:bg-primary-container transition-colors disabled:opacity-50"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'SafePay'
                ? `Continue to SafePay (${formatRs(total)})`
                : `Place COD Order (${formatRs(total)})`}
            </span>
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-container-low p-6 flex flex-col gap-4">
          <h2 className="font-headline text-[22px] text-on-surface">
            Order Summary
          </h2>
          <ul className="flex flex-col divide-y divide-outline-variant">
            {cart.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm border border-outline-variant bg-surface">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="56px"
                      loading="lazy"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <p className="font-body text-[13px] font-medium text-on-surface">
                      {item.name}
                    </p>
                    <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                      Qty: {item.quantity} × {formatRs(item.price)}
                    </p>
                  </div>
                </div>
                <span className="font-title text-[14px] font-semibold text-on-surface tabular-nums">
                  {formatRs(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 border-t border-outline-variant pt-4 font-body text-[14px]">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Subtotal</span>
              <span className="font-semibold tabular-nums">
                {formatRs(cartSubtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Delivery</span>
              <span className="font-semibold tabular-nums">
                {deliveryFee === 0 ? 'Free' : formatRs(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-outline-variant">
              <span className="font-title text-[16px] font-semibold">Total</span>
              <span className="font-display text-[22px] text-primary tabular-nums">
                {formatRs(total)}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-md bg-surface p-3 border border-outline-variant">
            <ShieldCheck className="h-5 w-5 text-success shrink-0" />
            <p className="font-body text-[12px] text-on-surface-variant">
              Prices and delivery totals are verified server-side. Double-wall
              breakage protection included on every parcel.
            </p>
          </div>
        </aside>
      </section>

      {/* SafePay Sandbox Verification Modal */}
      {pendingSafepay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/70 p-4">
          <div className="w-full max-w-md rounded-lg border border-outline-variant bg-surface p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <div>
                <span className="font-label text-[11px] font-semibold uppercase text-primary">
                  SafePay Gateway ({settings.safepayMode})
                </span>
                <h3 className="font-headline text-[22px] text-on-surface">
                  Authorize Card Payment
                </h3>
              </div>
              <Lock className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>

            <div className="rounded-md bg-cream-surface p-4 flex flex-col gap-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="text-on-surface-variant">Order Number</span>
                <span className="font-mono font-semibold text-on-surface">
                  {pendingSafepay.orderNumber}
                </span>
              </div>
              <div className="flex justify-between text-[13px]">
                <span className="text-on-surface-variant">Session Tracker</span>
                <span className="font-mono text-[12px] text-on-surface">
                  {pendingSafepay.tracker}
                </span>
              </div>
              <div className="flex justify-between text-[15px] pt-2 border-t border-outline-variant">
                <span className="font-semibold text-on-surface">Amount Due</span>
                <span className="font-display text-[20px] text-primary tabular-nums">
                  {formatRs(pendingSafepay.total)}
                </span>
              </div>
            </div>

            {error && (
              <p className="font-body text-[13px] text-error">{error}</p>
            )}

            <button
              type="button"
              onClick={handleCompleteSafepay}
              disabled={verifyingSafepay}
              className="w-full cursor-pointer rounded-full bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container disabled:opacity-50"
            >
              {verifyingSafepay
                ? 'Verifying Payment...'
                : `Pay ${formatRs(pendingSafepay.total)} with SafePay`}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
