"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Sparkles, Check } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";

export default function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    subtotal,
    shipping,
    total,
    freeShippingThreshold,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="cart-drawer fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping bag">
      {/* Backdrop */}
      <div
        className="animate-fade-in absolute inset-0 bg-night-950/70 backdrop-blur-sm"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-6 sm:pl-10">
        <div className="animate-drawer-in flex w-screen max-w-md flex-col overflow-hidden rounded-l-[28px] border-l border-white/10 bg-ivory-50 shadow-[-30px_0_80px_-20px_rgba(8,35,38,0.7)]">
          {/* Header */}
          <div className="theme-night relative overflow-hidden bg-night-950 px-6 py-5 text-ivory-50">
            <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brass-500/25 blur-[60px]" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-30" aria-hidden="true" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-brass-400/30 bg-brass-400/10 text-brass-300">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold leading-none text-white">Your Shopping Bag</h2>
                  <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-200/55">
                    {itemCount} {itemCount === 1 ? "item" : "items"} · Channa Spectrum
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-ivory-100 transition-colors hover:border-brass-400/50 hover:bg-white/[0.1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Free Shipping Meter */}
          {items.length > 0 && (
            <div className="border-b border-night-900/[0.07] bg-white px-6 py-4">
              <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-night-900/70">
                  <Sparkles className="h-3.5 w-3.5 text-brass-600" />
                  {remainingForFree === 0 ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> You unlocked FREE Shipping!
                    </span>
                  ) : (
                    <span>
                      Add <strong className="text-brass-700">₹{remainingForFree}</strong> more for{" "}
                      <strong className="text-night-900">FREE Shipping</strong>
                    </span>
                  )}
                </span>
                <span className="font-display text-sm font-bold text-night-900">{progressToFreeShipping}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-ivory-200">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    remainingForFree === 0
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                      : "bg-gradient-to-r from-brass-600 via-brass-400 to-brass-200"
                  }`}
                  style={{ width: `${progressToFreeShipping}%` }}
                />
              </div>
            </div>
          )}

          {/* Cart Items List */}
          <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-5">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center space-y-4 px-6 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-dashed border-brass-500/40 bg-brass-100/60 text-brass-700">
                  <ShoppingBag className="h-9 w-9" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-night-900">Your bag is empty</h3>
                  <p className="mx-auto mt-1.5 max-w-[250px] text-sm leading-relaxed text-night-900/60">
                    Looks like you haven&apos;t added any Channa fish food pellets yet.
                  </p>
                </div>
                <Link href="/shop" onClick={closeCart} className="btn-gold mt-2 px-6 py-3 text-xs font-extrabold uppercase tracking-wider">
                  Explore Channa Food <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="group flex items-center gap-4 rounded-[24px] border border-night-900/[0.07] bg-white p-3.5 shadow-[0_18px_36px_-30px_rgba(8,35,38,0.5)] transition-colors hover:border-brass-400/60"
                >
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-night-900/[0.06] bg-ivory-100 p-1.5">
                    <img
                      src={getProductImageSrc(item.image)}
                      alt={item.name}
                      className={`h-full w-full ${getProductImageFit(item.image)}`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="truncate font-display text-base font-semibold text-night-900">{item.name}</h4>
                        <span className="mt-1 inline-block rounded-full bg-brass-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-brass-700">
                          {item.weight}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="rounded-full p-1.5 text-night-900/35 transition-colors hover:bg-red-50 hover:text-red-600"
                        title="Remove item"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-0.5 rounded-full border border-night-900/10 bg-ivory-50 p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-night-900/70 transition-colors hover:bg-white hover:text-night-900"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-night-900">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-night-900/70 transition-colors hover:bg-white hover:text-night-900"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="font-display text-lg font-semibold leading-none text-night-900">
                          ₹{item.price * item.quantity}
                        </div>
                        {item.quantity > 1 && (
                          <div className="mt-1 text-[10px] text-night-900/45">₹{item.price} each</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Totals & Checkout */}
          {items.length > 0 && (
            <div className="space-y-4 border-t border-night-900/[0.07] bg-white px-6 pb-6 pt-5">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-night-900/65">
                  <span>Subtotal</span>
                  <span className="font-semibold text-night-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-night-900/65">
                  <span>Estimated Shipping</span>
                  <span className="font-semibold text-night-900">
                    {shipping === 0 ? (
                      <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">FREE</span>
                    ) : (
                      `₹${shipping}`
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-dashed border-night-900/10 pt-3">
                  <span className="text-sm font-bold text-night-900">Total Amount</span>
                  <span className="font-display text-2xl font-semibold text-night-900">₹{total}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-gold group w-full py-4 text-sm font-extrabold uppercase tracking-wider"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="block w-full py-1.5 text-center text-xs font-semibold text-night-900/55 transition-colors hover:text-brass-700"
                >
                  View Full Cart
                </Link>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-night-900/50">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>100% Secure Checkout • COD &amp; Online Payment</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
