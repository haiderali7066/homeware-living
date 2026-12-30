'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { LuCircleCheck as CheckCircle2 } from 'react-icons/lu';
import { CartDrawer } from './CartDrawer';
import { MobileBottomNav } from './MobileBottomNav';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { useStore } from './StoreProvider';
import { WhatsAppFloat } from './WhatsAppFloat';

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { toastMessage } = useStore();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-surface-container-low text-on-surface print:bg-white">
        {children}
        {toastMessage && (
          <div className="print:hidden fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-[10px] bg-inverse-surface px-4 py-3 text-on-inverse-surface shadow-lg">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
            <span className="font-body text-[13px]">{toastMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface pb-14 md:pb-0 print:pb-0 print:bg-white">
      <div className="print:hidden">
        <SiteHeader />
      </div>
      <main className="flex-1 flex flex-col">{children}</main>
      <div className="print:hidden">
        <SiteFooter />
        <CartDrawer />
        <WhatsAppFloat />
        <MobileBottomNav />
      </div>
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="print:hidden fixed bottom-18 md:bottom-22 right-4 md:right-5 z-50 flex items-center gap-2 rounded-[10px] bg-inverse-surface px-4 py-3 text-on-inverse-surface shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
          <span className="font-body text-[13px]">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
