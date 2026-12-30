'use client';

import React from 'react';
import { LuPrinter as Printer } from 'react-icons/lu';

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-outline-variant bg-surface px-5 py-2.5 font-label text-[13px] font-semibold text-on-surface hover:border-primary transition-colors"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>Print Receipt</span>
    </button>
  );
}
