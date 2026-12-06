"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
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

  if (!isCartOpen) return null;

  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="cart-drawer fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#F5F0E4] border-l border-[#D8CFB9] shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#173D2B]">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-gold-400" />
              <h2 className="text-lg font-bold text-white tracking-wide">Your Shopping Bag</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-[#E9DFC5] font-semibold">
                {items.reduce((acc, i) => acc + i.quantity, 0)} items
              </span>
            </div>
            <button
              onClick={closeCart}
              className="p-2 text-[#E9DFC5] hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Meter */}
          <div className="p-4 bg-white border-b border-[#D8CFB9]">
            <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
              <span className="text-slate-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                {remainingForFree === 0 ? (
                  <span className="text-emerald-400 font-semibold">You unlocked FREE Shipping!</span>
                ) : (
                  <span>
                    Add <strong className="text-aqua-neon">₹{remainingForFree}</strong> more for{" "}
                    <strong className="text-gold-400">FREE Shipping</strong>
                  </span>
                )}
              </span>
              <span className="text-slate-400">{progressToFreeShipping}%</span>
            </div>
            <div className="w-full h-2 bg-[#E9DFC5] rounded-full overflow-hidden border border-[#D8CFB9]">
              <div
                className="h-full bg-gradient-to-r from-[#173D2B] to-gold-400 transition-all duration-300"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-20 h-20 rounded-full bg-aquatic-900/80 border border-aquatic-700/80 flex items-center justify-center">
                  <ShoppingBag className="w-10 h-10 text-aquatic-500" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Your bag is empty</h3>
                  <p className="text-sm text-slate-400 mt-1 max-w-[240px]">
                    Looks like you haven&apos;t added any Channa fish food pellets yet.
                  </p>
                </div>
                <Link
                  href="/shop"
                  onClick={closeCart}
                  className="btn-primary text-xs uppercase tracking-wider font-bold px-6 py-2.5 mt-2"
                >
                  Explore Channa Food
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-white border border-[#D8CFB9] flex gap-3.5 items-center group hover:border-gold-400/60 transition-colors"
                >
                  <div className="w-20 h-20 rounded-lg bg-[#F5F0E4] border border-[#D8CFB9] p-1 flex-shrink-0 relative overflow-hidden flex items-center justify-center">
                    <img
                      src={getProductImageSrc(item.image)}
                      alt={item.name}
                      className={`w-full h-full ${getProductImageFit(item.image)}`}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <h4 className="text-sm font-bold text-[#173D2B] truncate">{item.name}</h4>
                        <span className="inline-block text-[11px] font-semibold text-gold-400 bg-gold-400/10 px-1.5 py-0.5 rounded mt-0.5">
                          {item.weight}
                        </span>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity Controls */}
                      <div className="flex items-center border border-aquatic-700 rounded-lg bg-aquatic-950 overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-aquatic-800 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-aquatic-800 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-extrabold text-[#173D2B]">
                          ₹{item.price * item.quantity}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-slate-400">
                            ₹{item.price} each
                          </div>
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
            <div className="p-5 border-t border-[#D8CFB9] bg-[#F5F0E4] space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Estimated Shipping</span>
                  <span className="font-semibold text-white">
                    {shipping === 0 ? (
                      <span className="text-emerald-400 uppercase font-bold text-xs">FREE</span>
                    ) : (
                      `₹${shipping}`
                    )}
                  </span>
                </div>
                <div className="border-t border-aquatic-800 pt-2 flex justify-between text-base font-bold text-white">
                  <span>Total Amount</span>
                  <span className="text-lg font-black text-[#173D2B]">
                    ₹{total}
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full btn-gold text-center py-3.5 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 group shadow-lg shadow-gold-500/20"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="block w-full text-center py-2 text-xs font-semibold text-slate-400 hover:text-aqua-neon transition-colors"
                >
                  View Full Cart &amp; Apply Coupon
                </Link>
              </div>

              <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>100% Secure Checkout • Cash on Delivery Available</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
