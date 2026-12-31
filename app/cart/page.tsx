"use client";
import BackButton from "@/components/BackButton";
import React from "react";
import Link from "next/link";
import { useCart } from "@/lib/cartContext";
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Check,
  Truck,
} from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    shipping,
    total,
    freeShippingThreshold,
  } = useCart();

  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  if (items.length === 0) {
    return (
      <div className="shell max-w-3xl space-y-8 py-12 sm:py-20">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="relative overflow-hidden rounded-[36px] border border-night-900/[0.07] bg-white px-6 py-16 text-center shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)] sm:px-12">
          <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-80 -translate-x-1/2 rounded-full bg-brass-300/25 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-brass-500/40 bg-brass-100/60 text-brass-700">
            <ShoppingBag className="h-11 w-11" />
          </div>
          <h1 className="relative mt-6 font-display text-3xl font-semibold tracking-tight text-night-900 sm:text-4xl">
            Your Cart is Empty
          </h1>
          <p className="relative mx-auto mt-3 max-w-sm text-sm leading-relaxed text-night-900/60">
            Explore Channa Spectrum Channa Pellet in a 250g pack for your Channa.
          </p>
          <Link href="/shop" className="btn-gold relative mt-7 px-8 py-3.5 text-xs font-extrabold uppercase tracking-wider">
            Explore Fish Food <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="shell py-10 sm:py-14">
      <div className="mb-6">
        <BackButton />
      </div>

      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow eyebrow-light">
            <ShoppingBag className="h-3.5 w-3.5 text-brass-600" /> Your bag
          </span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-night-900 sm:text-5xl">
            Shopping <span className="italic text-brass-600">Cart</span>
          </h1>
        </div>
        <p className="text-sm text-night-900/55">
          {items.reduce((acc, i) => acc + i.quantity, 0)}{" "}
          {items.reduce((acc, i) => acc + i.quantity, 0) === 1 ? "item" : "items"} in your bag
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Cart items column */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col gap-5 rounded-[28px] border border-night-900/[0.07] bg-white p-4 shadow-[0_24px_50px_-40px_rgba(8,35,38,0.5)] transition-all duration-300 hover:border-brass-400/50 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex w-full items-center gap-4 sm:w-auto">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-night-900/[0.06] bg-ivory-100 p-2">
                  <img
                    src={getProductImageSrc(item.image)}
                    alt={item.name}
                    className={`h-full w-full ${getProductImageFit(item.image)}`}
                  />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-night-900">{item.name}</h3>
                  <span className="mt-1.5 inline-block rounded-full bg-brass-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-brass-700">
                    {item.weight}
                  </span>
                  <div className="mt-1.5 text-xs text-night-900/55">₹{item.price} per unit</div>
                </div>
              </div>

              {/* Quantity control */}
              <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:gap-5">
                <div className="flex items-center gap-0.5 rounded-full border border-night-900/10 bg-ivory-50 p-1.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-night-900/70 transition-colors hover:bg-white hover:text-night-900"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-night-900">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-night-900/70 transition-colors hover:bg-white hover:text-night-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="w-24 text-right font-display text-2xl font-semibold text-night-900">
                  ₹{item.price * item.quantity}
                </span>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-night-900/35 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-4 px-1 pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-night-900 transition-colors hover:text-brass-700"
            >
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </Link>
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-red-600/80 underline-offset-4 transition-colors hover:text-red-600 hover:underline"
            >
              Clear Entire Cart
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-dashed border-night-900/10 px-5 py-4 text-xs text-night-900/55">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Secure checkout
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-brass-600" /> Dispatched in 1–2 business days
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-brass-600" /> COD &amp; online payments
            </span>
          </div>
        </div>

        {/* Order Summary sidebar */}
        <div className="lg:col-span-4">
          <div className="theme-night relative overflow-hidden rounded-[32px] border border-white/10 bg-night-900 p-6 text-ivory-50 shadow-[0_44px_80px_-48px_rgba(8,35,38,0.9)] sm:p-7 lg:sticky lg:top-[130px]">
            <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-brass-500/20 blur-[80px]" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-16 -left-12 h-52 w-52 rounded-full bg-lagoon-500/20 blur-[90px]" aria-hidden="true" />
            <div className="relative space-y-5">
              <h2 className="font-display text-2xl font-semibold text-white">Order Summary</h2>

              {/* Free shipping progress */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
                {remainingForFree === 0 ? (
                  <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    FREE shipping unlocked!
                  </p>
                ) : (
                  <p className="flex items-center gap-2 text-xs text-ivory-200/80">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-brass-300" />
                    <span>
                      Add <strong className="text-brass-300">₹{remainingForFree}</strong> more for free shipping!
                    </span>
                  </p>
                )}
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      remainingForFree === 0
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-300"
                        : "bg-gradient-to-r from-brass-600 via-brass-400 to-brass-200"
                    }`}
                    style={{ width: `${progressToFreeShipping}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-ivory-200/70">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-ivory-200/70">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-xs font-bold uppercase tracking-wide text-emerald-300">FREE</span>
                    ) : (
                      <span className="font-semibold text-white">₹{shipping}</span>
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
                  <span className="text-sm font-bold text-white">Total</span>
                  <span className="font-display text-3xl font-semibold text-brass-300">₹{total}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="btn-gold group w-full py-4 text-xs font-extrabold uppercase tracking-wider"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-ivory-200/55">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>Secure Checkout • COD &amp; Online Payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
