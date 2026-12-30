import React from 'react';
import {
  BRAND_LOGO_PATH,
  formatPaymentMethod,
  formatRs,
} from '@/lib/seed-data';
import type { Order, StoreSettings } from '@/lib/types';

interface OrderInvoicePrintProps {
  order: Order;
  settings: StoreSettings;
  mode: 'staff' | 'customer';
}

export function OrderInvoicePrint({
  order,
  settings,
  mode,
}: OrderInvoicePrintProps) {
  const invoiceDate = new Date(order.createdAt).toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const reference = order.paymentReference || order.safepayTracker || '';

  return (
    <div className="hidden print:block w-full bg-white text-[#111111] font-body text-[12px] leading-relaxed">
      {/* Invoice Header */}
      <div className="flex items-start justify-between border-b-2 border-[#111111] pb-5">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND_LOGO_PATH}
            alt={settings.storeName}
            className="h-12 w-auto object-contain"
          />
          <div>
            <p className="text-[16px] font-bold tracking-tight text-[#111111]">
              {settings.storeName}
            </p>
            <p className="text-[11px] text-[#444444]">{settings.tagline}</p>
            <p className="text-[11px] text-[#444444]">
              {settings.supportEmail}
              {settings.whatsappNumber ? ` · +${settings.whatsappNumber}` : ''}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[20px] font-bold uppercase tracking-widest text-[#111111]">
            Invoice
          </p>
          <p className="font-mono text-[12px] font-semibold tabular-nums mt-0.5">
            Order #{order.orderNumber}
          </p>
          <p className="text-[11px] text-[#444444] tabular-nums">
            Date: {invoiceDate}
          </p>
        </div>
      </div>

      {/* Customer & Payment Metadata */}
      <div className="grid grid-cols-2 gap-8 py-5 border-b border-[#CCCCCC]">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
            {mode === 'staff' ? 'Ship To' : 'Customer & Destination'}
          </p>
          {mode === 'staff' ? (
            <>
              <p className="font-semibold text-[#111111]">{order.customerName}</p>
              <p className="text-[#333333]">{order.address}</p>
              <p className="text-[#333333]">
                {order.city}
                {order.postalCode ? `, ${order.postalCode}` : ''}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#333333]">
                {order.customerPhone}
              </p>
              <p className="text-[11px] text-[#333333]">{order.customerEmail}</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-[#111111]">
                {order.customerName.split(' ')[0]}
              </p>
              <p className="text-[#333333]">
                {order.city}
                {order.postalCode ? `, ${order.postalCode}` : ''}
              </p>
            </>
          )}
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
            Order &amp; Payment Details
          </p>
          <table className="w-full text-[12px]">
            <tbody>
              <tr>
                <td className="py-0.5 text-[#555555]">Payment Method</td>
                <td className="py-0.5 text-right font-semibold text-[#111111]">
                  {formatPaymentMethod(order.paymentMethod)}
                </td>
              </tr>
              <tr>
                <td className="py-0.5 text-[#555555]">Payment Status</td>
                <td className="py-0.5 text-right font-semibold text-[#111111]">
                  {order.paymentStatus}
                </td>
              </tr>
              <tr>
                <td className="py-0.5 text-[#555555]">Order Status</td>
                <td className="py-0.5 text-right font-semibold text-[#111111]">
                  {order.orderStatus}
                </td>
              </tr>
              {reference && (
                <tr>
                  <td className="py-0.5 text-[#555555]">Reference / ID</td>
                  <td className="py-0.5 text-right font-mono text-[11px] text-[#111111]">
                    {reference}
                  </td>
                </tr>
              )}
              {mode === 'staff' && order.paymentSender && (
                <tr>
                  <td className="py-0.5 text-[#555555]">Sender</td>
                  <td className="py-0.5 text-right text-[11px] text-[#111111]">
                    {order.paymentSender}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Itemized Table */}
      <table className="w-full border-collapse mt-5">
        <thead>
          <tr className="border-b border-[#111111] text-[10px] font-bold uppercase tracking-wider text-[#333333]">
            <th className="py-2 pr-4 text-left">#</th>
            <th className="py-2 pr-4 text-left">Item Description</th>
            <th className="py-2 px-4 text-right">Qty</th>
            <th className="py-2 px-4 text-right">Unit Price</th>
            <th className="py-2 pl-4 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#DDDDDD]">
          {order.items.map((item, idx) => (
            <tr key={item.productId}>
              <td className="py-2.5 pr-4 align-top font-mono text-[11px] text-[#555555] tabular-nums">
                {idx + 1}
              </td>
              <td className="py-2.5 pr-4 align-top font-medium text-[#111111]">
                {item.name}
              </td>
              <td className="py-2.5 px-4 align-top text-right tabular-nums">
                {item.quantity}
              </td>
              <td className="py-2.5 px-4 align-top text-right tabular-nums">
                {formatRs(item.price)}
              </td>
              <td className="py-2.5 pl-4 align-top text-right font-semibold tabular-nums">
                {formatRs(item.price * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="mt-5 flex justify-end border-t border-[#111111] pt-4">
        <table className="w-64 text-[12px]">
          <tbody>
            <tr>
              <td className="py-1 text-[#555555]">Total Units</td>
              <td className="py-1 text-right tabular-nums">{totalQty}</td>
            </tr>
            <tr>
              <td className="py-1 text-[#555555]">Subtotal</td>
              <td className="py-1 text-right tabular-nums">
                {formatRs(order.subtotal)}
              </td>
            </tr>
            <tr>
              <td className="py-1 text-[#555555]">Delivery Fee</td>
              <td className="py-1 text-right tabular-nums">
                {order.deliveryFee === 0 ? 'Free' : formatRs(order.deliveryFee)}
              </td>
            </tr>
            <tr className="border-t border-[#111111]">
              <td className="pt-2 text-[14px] font-bold text-[#111111]">
                Total Amount
              </td>
              <td className="pt-2 text-right text-[14px] font-bold tabular-nums text-[#111111]">
                {formatRs(order.total)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Customer Notes (Staff only) */}
      {mode === 'staff' && order.notes && order.notes.trim().length > 0 && (
        <div className="mt-6 border border-[#CCCCCC] p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#555555] mb-1">
            Order Note
          </p>
          <p className="text-[12px] text-[#222222]">{order.notes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-10 border-t border-[#CCCCCC] pt-3 flex items-center justify-between text-[10px] text-[#555555]">
        <span>Thank you for shopping with {settings.storeName}.</span>
        <span>
          {order.paymentMethod === 'COD'
            ? 'Payment due in cash upon delivery.'
            : 'Thank you for your advance payment.'}
        </span>
      </div>
    </div>
  );
}
