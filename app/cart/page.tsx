'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  LuArrowRight as ArrowRight,
  LuMinus as Minus,
  LuPlus as Plus,
  LuShoppingBag as ShoppingBag,
  LuTrash2 as Trash2,
} from 'react-icons/lu';
import { useStore } from '@/components/StoreProvider';
import { formatRs } from '@/lib/seed-data';

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    settings,
  } = useStore();

  const deliveryFee =
    cartSubtotal === 0 || cartSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const total = cartSubtotal + deliveryFee;

  return (
    <>
      <section className="bg-cream-surface py-8 md:py-10 border-b border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-primary">
            Your Selection
          </span>
          <h1 className="font-display text-[30px] md:text-[38px] text-on-cream-surface">
            Shopping Cart ({cartCount})
          </h1>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12">
        {cart.length === 0 ? (
          <div className="rounded-lg border border-outline-variant bg-surface-container-low p-12 text-center flex flex-col items-center gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-cream-surface text-primary">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="font-headline text-[24px] text-on-surface">
              Your bag is currently empty
            </h2>
            <p className="font-body text-[14px] text-on-surface-variant max-w-md">
              Add stoneware mugs, borosilicate glassware, enameled cookware, or
              warm lighting to get started.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
            >
              <span>Explore Catalogue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 rounded-lg border border-outline-variant bg-surface divide-y divide-outline-variant">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 md:p-6"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-outline-variant bg-surface-container-low"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="96px"
                        loading="lazy"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </Link>
                    <div className="flex flex-col gap-1">
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-title text-[16px] font-semibold text-on-surface hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-baseline gap-2">
                        <span className="font-title text-[14px] font-semibold text-primary tabular-nums">
                          {formatRs(item.price)}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="font-body text-[12px] text-on-surface-variant line-through tabular-nums">
                            {formatRs(item.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-on-surface hover:text-primary"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="min-w-8 text-center font-mono text-[13px] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-on-surface hover:text-primary"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <span className="min-w-24 text-right font-title text-[15px] font-semibold text-on-surface tabular-nums">
                      {formatRs(item.price * item.quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="cursor-pointer p-2 text-on-surface-variant hover:text-error"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 rounded-lg border border-outline-variant bg-surface-container-low p-6 flex flex-col gap-4">
              <h2 className="font-headline text-[22px] text-on-surface">
                Order Summary
              </h2>

              <div className="flex flex-col gap-2.5 border-b border-outline-variant pb-4 font-body text-[14px]">
                <div className="flex items-center justify-between">
                  <span className="text-on-surface-variant">Subtotal</span>
                  <span className="font-semibold text-on-surface tabular-nums">
                    {formatRs(cartSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-on-surface-variant">
                    Nationwide Delivery
                  </span>
                  <span className="font-semibold text-on-surface tabular-nums">
                    {deliveryFee === 0 ? 'Free' : formatRs(deliveryFee)}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <p className="font-body text-[12px] text-on-surface-variant">
                    Free delivery applies on orders of{' '}
                    {formatRs(settings.freeDeliveryThreshold)} or more.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="font-title text-[16px] font-semibold text-on-surface">
                  Estimated Total
                </span>
                <span className="font-display text-[22px] text-primary tabular-nums">
                  {formatRs(total)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex w-full items-center justify-center rounded-full border border-outline-variant bg-surface px-6 py-2.5 font-label text-[13px] font-semibold text-on-surface hover:bg-surface-container transition-colors"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
