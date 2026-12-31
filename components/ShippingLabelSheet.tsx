'use client';

import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { BRAND_LOGO_PATH } from '@/lib/seed-data';
import type { Order, PaymentMethod, StoreSettings } from '@/lib/types';

export interface ShippingLabelOptions {
  trackingNumber: string;
  courierName: string;
  serviceType: string;
  weight: string;
  fragile: boolean;
  remarks: string;
}

export function getDefaultLabelOptions(
  order: Order,
  settings?: StoreSettings | null
): ShippingLabelOptions {
  return {
    trackingNumber: order.safepayTracker || order.orderNumber,
    courierName: settings?.defaultCourierName || '',
    serviceType: 'NORMAL',
    weight: '0.50kg',
    fragile: true,
    remarks: order.notes?.trim() || 'HANDLE WITH CARE.',
  };
}

function formatLabelShortMethod(method: PaymentMethod): string {
  switch (method) {
    case 'COD':
      return 'COD';
    case 'Easypaisa':
      return 'EASYPAISA';
    case 'JazzCash':
      return 'JAZZCASH';
    case 'BankTransfer':
      return 'BANK';
    case 'SafePay':
      return 'CARD';
    default:
      return method;
  }
}

function formatShortPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) {
    return `0${digits.slice(2, 5)}-${digits.slice(5)}`;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return raw;
}

function formatDateDMY(iso: string, separator: '/' | '-'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}${separator}${month}${separator}${year}`;
}

function formatHeaderTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = String(date.getFullYear()).slice(-2);
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${month}/${day}/${year}, ${hours}:${minutes} ${ampm}`;
}

interface ShippingLabelSheetProps {
  order: Order;
  settings: StoreSettings;
  options?: ShippingLabelOptions;
  preview?: boolean;
}

export function ShippingLabelSheet({
  order,
  settings,
  options,
  preview = false,
}: ShippingLabelSheetProps) {
  const resolved = options || getDefaultLabelOptions(order, settings);
  const trackingValue = (resolved.trackingNumber || order.orderNumber).trim();
  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const isPaid = order.paymentStatus === 'Paid';
  const shortMethod = formatLabelShortMethod(order.paymentMethod);
  const displayAmount =
    order.paymentMethod !== 'COD' && isPaid ? 0 : order.total;
  const qrPayload = JSON.stringify({
    order: order.orderNumber,
    cn: trackingValue,
    city: order.city,
    total: order.total,
    cod: displayAmount,
    phone: order.customerPhone,
  });

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const barcodeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(qrPayload, {
      margin: 0,
      width: 180,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [qrPayload]);

  useEffect(() => {
    const canvas = barcodeCanvasRef.current;
    if (!canvas) return;
    try {
      JsBarcode(canvas, trackingValue || order.orderNumber, {
        format: 'CODE128',
        displayValue: false,
        height: 52,
        width: 2,
        margin: 0,
        background: '#FFFFFF',
        lineColor: '#000000',
      });
    } catch {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [trackingValue, order.orderNumber]);

  const productSummary = order.items
    .map((item) => `${item.quantity}x ${item.name}`)
    .join('  |  ');

  const consigneeAddress = [
    order.address,
    order.city,
    order.postalCode ? order.postalCode : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  const shipperContact = [
    settings.whatsappNumber ? formatShortPhone(settings.whatsappNumber) : '',
    settings.supportEmail || '',
  ]
    .filter(Boolean)
    .join(' / ');

  const displayDateSlash = formatDateDMY(order.createdAt, '/');
  const displayDateDash = formatDateDMY(order.createdAt, '-');

  return (
    <div
      className={
        preview
          ? 'w-full overflow-x-auto bg-white text-black'
          : 'hidden print:block w-full bg-white text-black'
      }
      style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
    >
      <div className={preview ? 'min-w-[680px] p-4 bg-white' : 'w-full bg-white'}>
        {/* Running header above label border */}
        <div className="mb-1.5 grid grid-cols-3 items-center text-[9.5px] leading-tight text-[#222222]">
          <span className="text-left tabular-nums">
            {formatHeaderTimestamp(order.createdAt)}
          </span>
          <span className="text-center whitespace-nowrap">
            {order.orderNumber} - {displayDateDash} - Print CN -{' '}
            {settings.storeName}
          </span>
          <span />
        </div>

        {/* Outer Bordered Courier Consignment Table */}
        <table className="w-full border-collapse border-[1.25px] border-black text-black">
          <colgroup>
            <col className="w-[14%]" />
            <col className="w-[9%]" />
            <col className="w-[10%]" />
            <col className="w-[10%]" />
            <col className="w-[11%]" />
            <col className="w-[13%]" />
            <col className="w-[16%]" />
            <col className="w-[17%]" />
          </colgroup>

          <tbody>
            {/* ROW 1: Brand / Courier | QR | Barcode | Meta Stack */}
            <tr>
              <td
                colSpan={4}
                className="border border-black px-3 py-2 align-middle"
              >
                <div className="flex items-center justify-center gap-4 min-h-[68px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={BRAND_LOGO_PATH}
                    alt={settings.storeName}
                    className="h-12 max-w-[165px] w-auto object-contain grayscale contrast-125"
                  />
                  {resolved.courierName.trim() ? (
                    <span className="text-[28px] font-extrabold tracking-tight leading-none text-black whitespace-nowrap">
                      {resolved.courierName.trim()}
                    </span>
                  ) : (
                    <span className="border-l border-black/40 pl-3 text-[14px] font-extrabold uppercase tracking-wider leading-tight text-black">
                      Dispatch
                      <br />
                      Label
                    </span>
                  )}
                </div>
              </td>

              <td
                colSpan={1}
                className="border border-black p-1.5 align-middle text-center"
              >
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt={`QR code for order ${order.orderNumber}`}
                    className="mx-auto h-[62px] w-[62px] object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                ) : (
                  <div className="mx-auto h-[62px] w-[62px] border border-dashed border-black/40 flex items-center justify-center text-[8px]">
                    QR
                  </div>
                )}
              </td>

              <td
                colSpan={2}
                className="border border-black px-2.5 py-2 align-middle text-center"
              >
                <div className="flex flex-col items-center justify-center gap-1">
                  <canvas
                    ref={barcodeCanvasRef}
                    className="h-[40px] w-full max-w-[180px] object-contain"
                    aria-label={`Barcode ${trackingValue}`}
                  />
                  <span className="font-mono text-[11px] font-semibold tracking-wider tabular-nums leading-none">
                    {trackingValue}
                  </span>
                </div>
              </td>

              <td colSpan={1} className="border border-black p-0 align-top">
                <table className="w-full border-collapse text-[10.5px] leading-tight">
                  <tbody>
                    <tr className="border-b border-black">
                      <td className="px-2 py-1 font-bold tabular-nums">
                        #: {order.orderNumber}
                      </td>
                    </tr>
                    <tr className="border-b border-black">
                      <td className="px-2 py-1 font-bold uppercase tracking-wide">
                        {resolved.serviceType || 'NORMAL'}
                      </td>
                    </tr>
                    <tr className="border-b border-black">
                      <td className="px-2 py-1 tabular-nums">
                        Date: {displayDateSlash}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-2 py-1 font-semibold">
                        DEST: {order.city}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>

            {/* ROW 2A: Shipper & Consignee Header Strip */}
            <tr className="text-[11px]">
              <td className="border border-black px-2.5 py-1.5 font-normal text-[#111111]">
                Shipper
              </td>
              <td
                colSpan={3}
                className="border border-black px-2.5 py-1.5 font-semibold text-black"
              >
                {settings.storeName}
              </td>
              <td
                colSpan={1}
                className="border border-black px-2.5 py-1.5 font-normal text-[#111111]"
              >
                Consignee
              </td>
              <td
                colSpan={3}
                className="border border-black px-2.5 py-1.5 font-bold uppercase text-black"
              >
                {order.customerName}
              </td>
            </tr>

            {/* ROW 2B: Shipper & Consignee Address Body */}
            <tr className="text-[10.5px] leading-snug">
              <td
                colSpan={4}
                className="border border-black px-2.5 py-2.5 align-middle font-semibold text-black"
              >
                {settings.shipperAddress && (
                  <div>{settings.shipperAddress}</div>
                )}
                {shipperContact && <div className="mt-0.5">{shipperContact}</div>}
              </td>
              <td
                colSpan={4}
                className="border border-black px-2.5 py-2.5 align-top font-semibold text-black"
              >
                <div className="uppercase">{consigneeAddress}</div>
                <div className="mt-1 font-mono text-[10.5px] font-semibold tabular-nums">
                  {order.customerPhone}
                </div>
              </td>
            </tr>

            {/* ROW 3: # of Items | Weight | Fragile | Payment | Amount */}
            <tr className="text-[11px]">
              <td className="border border-black px-2 py-2 align-middle leading-tight">
                # of
                <br />
                Items
              </td>
              <td className="border border-black px-2 py-2 align-middle font-bold text-[12px] tabular-nums text-center">
                {totalQty}
              </td>
              <td className="border border-black px-2 py-2 align-middle">
                Weight
              </td>
              <td className="border border-black px-2 py-2 align-middle font-bold text-[11px] tabular-nums text-center">
                {resolved.weight || '0.50kg'}
              </td>
              <td className="border border-black px-2 py-2 align-middle">
                Fragile
              </td>
              <td className="border border-black px-2.5 py-2 align-middle font-bold text-[15px] uppercase tracking-wide text-center">
                {resolved.fragile ? 'YES' : 'NO'}
              </td>
              <td className="border border-black px-2.5 py-2 align-middle font-bold text-[11px] uppercase leading-tight">
                <div>
                  {isPaid && order.paymentMethod !== 'COD'
                    ? 'PAID'
                    : shortMethod}
                </div>
                {isPaid && order.paymentMethod !== 'COD' && (
                  <div className="text-[8.5px] font-normal text-[#333333]">
                    {shortMethod}
                  </div>
                )}
              </td>
              <td className="border border-black px-2.5 py-2 align-middle text-right font-bold text-[12.5px] tabular-nums whitespace-nowrap">
                <div>Rs. {displayAmount.toFixed(2)}</div>
                {displayAmount === 0 && order.total > 0 && (
                  <div className="text-[8.5px] font-normal text-[#333333]">
                    Value: Rs. {order.total.toFixed(2)}
                  </div>
                )}
              </td>
            </tr>

            {/* ROW 4: ORDER ID | Remarks */}
            <tr className="text-[11px]">
              <td
                colSpan={2}
                className="border border-black px-2.5 py-2 align-middle uppercase tracking-wide"
              >
                ORDER ID
              </td>
              <td
                colSpan={1}
                className="border border-black px-2 py-2 align-middle font-bold text-center tabular-nums"
              >
                {order.orderNumber}
              </td>
              <td
                colSpan={1}
                className="border border-black px-2 py-2 align-middle"
              >
                Remarks
              </td>
              <td
                colSpan={4}
                className="border border-black px-2.5 py-2 align-middle font-semibold uppercase"
              >
                {resolved.remarks || 'HANDLE WITH CARE.'}
              </td>
            </tr>

            {/* ROW 5: Product Details */}
            <tr className="text-[11px]">
              <td
                colSpan={2}
                className="border border-black px-2.5 py-2 align-top whitespace-nowrap"
              >
                Product Details
              </td>
              <td
                colSpan={6}
                className="border border-black px-2.5 py-2 align-top font-semibold leading-snug"
              >
                {productSummary}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
