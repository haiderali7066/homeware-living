'use client';

import { FaWhatsapp } from 'react-icons/fa';
import { useStore } from './StoreProvider';

export function WhatsAppFloat() {
  const { settings } = useStore();
  const cleanDigits = (settings.whatsappNumber || '923001234567').replace(
    /\D/g,
    ''
  );
  const message = encodeURIComponent(
    `Hello ${settings.storeName}! I'd like help with a product or order.`
  );

  return (
    <a
      href={`https://wa.me/${cleanDigits}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] p-3.5 md:px-4 md:py-3 text-white shadow-lg ring-1 ring-black/10 transition-all duration-200 hover:scale-105 hover:bg-[#1EBE5D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <FaWhatsapp className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="hidden md:inline font-label text-[13px] font-semibold whitespace-nowrap">
        WhatsApp Us
      </span>
    </a>
  );
}
