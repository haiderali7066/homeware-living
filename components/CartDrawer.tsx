'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  LuMinus as Minus,
  LuPlus as Plus,
  LuShoppingBag as ShoppingBag,
  LuTrash2 as Trash2,
  LuX as X,
} from 'react-icons/lu';
import { formatRs } from '@/lib/seed-data';
import { useStore } from './StoreProvider';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFree = Math.max(
    0,
    settings.freeDeliveryThreshold - cartSubtotal
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 bg-secondary/60 backdrop-blur-[1px]"
      />
      <aside
        aria-label="Shopping bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface text-on-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-headline text-[20px] text-on-surface">
              Your Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-variant text-on-surface hover:bg-surface-container"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Free delivery threshold indicator */}
        <div className="bg-cream-surface px-6 py-2.5 border-b border-outline-variant">
          {remainingForFree === 0 && cartSubtotal > 0 ? (
            <p className="font-label text-[12px] font-semibold text-success">
              You unlocked free nationwide delivery!
            </p>
          ) : (
            <p className="font-body text-[12px] text-on-surface-variant tabular-nums">
              Add {formatRs(remainingForFree)} more for free nationwide delivery
              (free over {formatRs(settings.freeDeliveryThreshold)}).
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center py-12">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-cream-surface text-on-surface-variant">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="font-title text-[16px] font-semibold text-on-surface">
                  Your shopping bag is empty
                </p>
                <p className="font-body text-[14px] text-on-surface-variant">
                  Explore our handcrafted stoneware, glassware, and home accents.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-primary px-6 py-2.5 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
              >
                Browse Catalogue
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-outline-variant">
              {cart.map((item) => (
                <li key={item.productId} className="flex gap-4 py-4">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-outline-variant bg-surface-container-low"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      loading="lazy"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="font-body text-[14px] font-medium text-on-surface hover:text-primary line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="cursor-pointer p-1 text-on-surface-variant hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-on-surface hover:text-primary"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-6 text-center font-mono text-[12px] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-on-surface hover:text-primary"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="font-title text-[14px] font-semibold text-primary tabular-nums">
                        {formatRs(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-outline-variant bg-surface-container-low px-6 py-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-body text-[14px] text-on-surface-variant">
                Subtotal
              </span>
              <span className="font-title text-[18px] font-semibold text-on-surface tabular-nums">
                {formatRs(cartSubtotal)}
              </span>
            </div>
            <p className="font-body text-[12px] text-on-surface-variant">
              Delivery calculated at checkout. COD &amp; SafePay supported.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface px-4 py-2.5 font-label text-[13px] font-semibold text-on-surface hover:bg-surface-container transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
