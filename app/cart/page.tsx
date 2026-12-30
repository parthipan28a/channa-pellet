"use client";
import BackButton from "@/components/BackButton";
import React from "react";
import Link from "next/link";
import { useCart } from "@/lib/cartContext";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Sparkles } from "lucide-react";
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

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 sm:py-20 space-y-8">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="text-center space-y-5 py-8">
          <div className="w-24 h-24 rounded-full bg-aquatic-800/80 border border-aquatic-700 flex items-center justify-center mx-auto text-aquatic-400">
            <ShoppingBag className="w-12 h-12" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Your Cart is Empty</h1>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Explore Channa Spectrum Channa Pellet in a 250g pack for your Channa.
          </p>
          <Link href="/shop" className="btn-primary py-3 px-8 text-xs font-bold uppercase tracking-wider inline-flex">
            Explore Fish Food
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-6">
        <BackButton />
      </div>
      <h1 className="text-3xl font-black text-white mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Cart items column */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 rounded-xl bg-aquatic-950 border border-aquatic-700 p-1 flex-shrink-0 flex items-center justify-center">
                    <img src={getProductImageSrc(item.image)} alt={item.name} className={`w-full h-full ${getProductImageFit(item.image)}`} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{item.name}</h3>
                    <span className="text-xs text-gold-400 font-semibold bg-gold-400/10 px-2 py-0.5 rounded">
                      {item.weight}
                    </span>
                    <div className="text-xs text-slate-400 mt-1">₹{item.price} per unit</div>
                  </div>
                </div>

                {/* Quantity control */}
                <div className="flex items-center justify-between w-full sm:w-auto gap-6">
                  <div className="flex items-center border border-aquatic-700 rounded-xl bg-aquatic-950 overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 text-slate-400 hover:text-white"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-xs font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 text-slate-400 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-base font-black text-aqua-neon w-20 text-right">
                    ₹{item.price * item.quantity}
                  </span>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-2 flex justify-between items-center">
              <Link href="/shop" className="text-xs font-bold text-aqua-neon hover:underline">
                ← Continue Shopping
              </Link>
              <button
                onClick={clearCart}
                className="text-xs text-red-400 hover:underline"
              >
                Clear Entire Cart
              </button>
            </div>
          </div>

          {/* Order Summary sidebar */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 p-6 space-y-5">
              <h2 className="text-lg font-bold text-white">Order Summary</h2>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-emerald-400 font-bold uppercase">FREE</span>
                    ) : (`₹${shipping}`)}
                  </span>
                </div>
                {remainingForFree > 0 && (
                  <div className="p-2.5 rounded-lg bg-aquatic-900 border border-aquatic-700/60 text-[11px] text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                    <span>
                      Add <strong className="text-aqua-neon">₹{remainingForFree}</strong> more for free shipping!
                    </span>
                  </div>
                )}
                <div className="border-t border-aquatic-800 pt-3 flex justify-between text-base font-black text-white">
                  <span>Total</span>
                  <span className="text-aqua-neon text-lg">₹{total}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full btn-gold py-3.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-gold-500/20"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="pt-2 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Secure Checkout • COD &amp; Online Payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
