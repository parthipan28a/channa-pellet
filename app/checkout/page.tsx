"use client";

import BackButton from "@/components/BackButton";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cartContext";
import { ShieldCheck, Truck, ArrowRight, AlertCircle } from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shipping, total, clearCart } = useCart();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-12 sm:py-20 px-4 space-y-6">
        <div>
          <BackButton />
        </div>
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">Your cart is empty</h2>
          <p className="text-sm text-slate-400">Add products to your cart before proceeding to checkout.</p>
          <button
            onClick={() => router.push("/shop")}
            className="btn-primary py-2.5 px-6 text-xs font-bold uppercase tracking-wider"
          >
            Return to Shop
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.address ||
      !formData.city ||
      !formData.state ||
      !formData.pincode
    ) {
      setError("Please fill in all required shipping information fields.");
      return;
    }

    if (paymentMethod === "online") {
      setError(
        "Online payment gateway credentials (Razorpay/Stripe) are not configured in environment variables. Please choose 'Cash on Delivery (COD)' to complete your order."
      );
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        customer: formData,
        products: items.map((i) => ({
          productId: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
          weight: i.weight,
        })),
        quantities: items.reduce((acc, i) => acc + i.quantity, 0),
        subtotal,
        shipping,
        total,
        paymentMethod: "cod",
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to place order.");
      }

      clearCart();
      router.push(`/checkout/success/${data.order.orderNumber || data.order._id}`);
    } catch (err: any) {
      setError(err.message || "Something went wrong while submitting order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-6">
        <BackButton />
      </div>
      <h1 className="text-3xl font-black text-white mb-8">Checkout</h1>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Shipping Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Truck className="w-5 h-5 text-aqua-neon" />
              Delivery Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="e.g. rahul@example.com"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 mb-1 font-semibold">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="e.g. +91 98765 43210"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 mb-1 font-semibold">Street Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="House/Flat No., Apartment, Street"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="City"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  placeholder="State"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                  placeholder="6-digit PIN"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Order Notes (Optional)</label>
                <input
                  type="text"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Special instructions"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-gold-400" />
              Payment Method
            </h2>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-4 rounded-xl border border-aquatic-700 bg-aquatic-950/60 cursor-pointer hover:border-aqua-neon transition-colors">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="w-4 h-4 text-aqua-neon focus:ring-0"
                />
                <div>
                  <div className="text-sm font-bold text-white">Cash on Delivery (COD)</div>
                  <div className="text-xs text-slate-400">Pay conveniently with cash or UPI at delivery.</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 rounded-xl border border-aquatic-700 bg-aquatic-950/30 cursor-pointer opacity-75">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="w-4 h-4 text-aqua-neon focus:ring-0"
                />
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Online Payment (UPI, Cards, NetBanking)</span>
                    <span className="text-[10px] bg-amber-500/20 text-gold-400 px-2 py-0.5 rounded font-bold">
                      Not Configured
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    Online gateway keys not set in environment. Use Cash on Delivery.
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Review Sidebar */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 p-6 space-y-5 sticky top-28">
            <h2 className="text-lg font-bold text-white">Order Items ({items.length})</h2>

            <div className="divide-y divide-aquatic-800 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <img src={getProductImageSrc(item.image)} alt={item.name} className={`w-10 h-10 ${getProductImageFit(item.image)} rounded bg-aquatic-950 p-0.5`} />
                    <div>
                      <div className="font-bold text-white">{item.name}</div>
                      <div className="text-slate-400">{item.weight} &bull; Qty: {item.quantity}</div>
                    </div>
                  </div>
                  <span className="font-bold text-aqua-neon">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-aquatic-800 pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal</span>
                <span className="font-bold text-white">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Shipping</span>
                <span className="font-bold text-white">
                  {shipping === 0 ? <span className="text-emerald-400">FREE</span> : `₹${shipping}`}
                </span>
              </div>
              <div className="border-t border-aquatic-800 pt-3 flex justify-between text-base font-black text-white">
                <span>Total Due</span>
                <span className="text-lg text-aqua-neon">₹{total}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-gold py-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-gold-500/20 disabled:opacity-50"
            >
              <span>{submitting ? "Processing Order..." : "Confirm & Place Order"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
