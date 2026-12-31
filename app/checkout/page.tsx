"use client";

import BackButton from "@/components/BackButton";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cartContext";
import { useAuth } from "@/lib/authContext";
import {
  ShieldCheck,
  Truck,
  ArrowRight,
  AlertCircle,
  Loader2,
  Landmark,
  Wallet,
  Lock,
  MessageCircle,
} from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";
import { formatCurrency } from "@/lib/pricing";

interface WhatsappPayInfo {
  enabled: boolean;
  upiId: string | null;
  payeeName: string | null;
}

interface PaymentConfig {
  provider: string;
  enabled: boolean;
  keyId: string | null;
  whatsapp?: WhatsappPayInfo;
}

type CheckoutPaymentMethod = "cod" | "online" | "whatsapp";

const WHATSAPP_DISABLED: WhatsappPayInfo = { enabled: false, upiId: null, payeeName: null };

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: { description?: string; reason?: string };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: RazorpayFailureResponse) => void) => void;
  close: () => void;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

type PaymentStage = "idle" | "creating" | "awaiting_payment" | "verifying";

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise<boolean>((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(Boolean(window.Razorpay));
      script.onerror = () => {
        razorpayScriptPromise = null;
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }
  return razorpayScriptPromise;
}

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { user, isLoading: authLoading } = useAuth();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>("cod");
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [stage, setStage] = useState<PaymentStage>("idle");
  const [error, setError] = useState("");
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const methodTouchedRef = useRef(false);

  const submitting = stage !== "idle";

  // Prefill contact fields for signed-in customers without overwriting edits.
  useEffect(() => {
    if (!user) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      email: prev.email || user.email || "",
      phone: prev.phone || user.phone || "",
    }));
  }, [user]);

  // Ask the server whether online payments are enabled.
  useEffect(() => {
    let active = true;
    fetch("/api/payments/config", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: PaymentConfig) => {
        if (!active) return;
        setPaymentConfig(data);
        if (!methodTouchedRef.current) {
          if (data.enabled) {
            setPaymentMethod("online");
          } else if (data.whatsapp?.enabled) {
            setPaymentMethod("whatsapp");
          }
        }
      })
      .catch(() => {
        if (active) {
          setPaymentConfig({
            provider: "razorpay",
            enabled: false,
            keyId: null,
            whatsapp: WHATSAPP_DISABLED,
          });
        }
      })
      .finally(() => {
        if (active) setConfigLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const onlineAvailable = Boolean(paymentConfig?.enabled);
  const whatsappAvailable = Boolean(paymentConfig?.whatsapp?.enabled);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const buildPayload = useCallback(() => {
    const customer = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
      notes: formData.notes.trim(),
    };
    // Only ids and quantities are sent — the server resolves prices, stock and
    // shipping from the live catalog and never trusts client-side totals.
    const products = items.map((item) => ({ productId: item.id, quantity: item.quantity }));
    return { customer, products };
  }, [formData, items]);

  const handleRazorpaySuccess = useCallback(
    async (
      order: { _id: string; orderNumber: string },
      token: string,
      response: RazorpaySuccessResponse
    ) => {
      setStage("verifying");
      setError("");
      setPendingOrderId(order._id);
      try {
        const res = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Payment verification failed.");
        }
        clearCart();
        router.push(`/checkout/success/${encodeURIComponent(order._id)}`);
      } catch (err) {
        // The payment may have gone through even if verification failed on the
        // network. Never cancel here — the order stays Pending and the webhook
        // (or a retry) will confirm it.
        clearCart();
        setError(
          `${err instanceof Error ? err.message : "We could not confirm your payment yet."} If money was deducted, your order ${order.orderNumber} will update automatically once the payment is confirmed.`
        );
        setStage("idle");
      }
      // keep token referenced so lint does not flag the signature; it proves
      // the callback came from the checkout session we created.
      void token;
    },
    [clearCart, router]
  );

  const handleRazorpayDismiss = useCallback(
    async (order: { _id: string; orderNumber: string }, token: string) => {
      try {
        const res = await fetch("/api/payments/razorpay/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order._id, token }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.cancelled) {
          setError(
            "Payment was cancelled before completion. No amount was charged and your order was released — you can try again whenever you're ready."
          );
        } else if (res.ok && data.paymentStatus === "completed") {
          clearCart();
          router.push(`/checkout/success/${encodeURIComponent(order._id)}`);
          return;
        } else {
          setError(
            `Your payment was not completed. You can check order ${order.orderNumber} in your account or try again.`
          );
        }
      } catch {
        setError(
          `Your payment was not completed. If money was deducted, it will be refunded automatically — please contact support with order ${order.orderNumber} if you need help.`
        );
      }
      setStage("idle");
    },
    [clearCart, router]
  );

  const placeCodOrder = useCallback(async () => {
    setStage("creating");
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...buildPayload(), paymentMethod: "cod" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to place your order.");
      }
      clearCart();
      router.push(`/checkout/success/${encodeURIComponent(data.order._id)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while placing your order.");
      setStage("idle");
    }
  }, [buildPayload, clearCart, router]);

  const placeWhatsappOrder = useCallback(async () => {
    setStage("creating");
    setError("");
    setPendingOrderId(null);
    try {
      const res = await fetch("/api/payments/whatsapp/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Unable to start WhatsApp Pay.");
      }
      clearCart();
      router.push(
        `/checkout/success/${encodeURIComponent(data.order._id)}?token=${encodeURIComponent(data.token)}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while placing your order.");
      setStage("idle");
    }
  }, [buildPayload, clearCart, router]);

  const placeOnlineOrder = useCallback(async () => {
    setStage("creating");
    setError("");
    setPendingOrderId(null);

    let createdOrder: { _id: string; orderNumber: string } | null = null;
    let checkoutToken = "";

    try {
      const res = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Unable to start online payment.");
      }

      createdOrder = data.order;
      checkoutToken = data.token;
      setPendingOrderId(data.order._id);

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Could not load the payment gateway. Please check your connection and try again.");
      }

      const orderRef = createdOrder!;
      const tokenRef = checkoutToken;
      let flowFinished = false;

      setStage("awaiting_payment");

      const razorpay = new window.Razorpay({
        key: data.razorpay.keyId,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        name: data.razorpay.name,
        description: data.razorpay.description,
        order_id: data.razorpay.orderId,
        prefill: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          contact: formData.phone.trim(),
        },
        notes: { orderNumber: orderRef.orderNumber },
        theme: { color: "#173D2B" },
        handler: (response: RazorpaySuccessResponse) => {
          if (flowFinished) return;
          flowFinished = true;
          void handleRazorpaySuccess(orderRef, tokenRef, response);
        },
        modal: {
          ondismiss: () => {
            if (flowFinished) return;
            flowFinished = true;
            void handleRazorpayDismiss(orderRef, tokenRef);
          },
        },
      });

      razorpay.on("payment.failed", (response: RazorpayFailureResponse) => {
        const description =
          response?.error?.description || response?.error?.reason || "The payment attempt failed.";
        setError(`${description} You can retry in the payment window or close it to cancel.`);
      });

      razorpay.open();
    } catch (err) {
      // If an order was already reserved but the gateway window never opened,
      // release it so stock is not held by an abandoned checkout.
      if (createdOrder && checkoutToken) {
        try {
          await fetch("/api/payments/razorpay/cancel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: createdOrder._id, token: checkoutToken }),
          });
        } catch {
          // The Pending order can still be cancelled by the admin if needed.
        }
      }
      setError(err instanceof Error ? err.message : "Unable to start online payment.");
      setStage("idle");
    }
  }, [buildPayload, formData.email, formData.name, formData.phone, handleRazorpayDismiss, handleRazorpaySuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPendingOrderId(null);

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    if (formData.pincode.trim() && !/^\d{6}$/.test(formData.pincode.trim())) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (paymentMethod === "online") {
      if (!onlineAvailable) {
        setError("Online payment is not available right now. Please choose another payment method.");
        return;
      }
      await placeOnlineOrder();
    } else if (paymentMethod === "whatsapp") {
      if (!whatsappAvailable) {
        setError("WhatsApp Pay is not available right now. Please choose Cash on Delivery.");
        return;
      }
      await placeWhatsappOrder();
    } else {
      await placeCodOrder();
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-12 sm:py-20 px-4 space-y-6">
        <div>
          <BackButton />
        </div>
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">Your cart is empty</h2>
          <p className="text-sm text-slate-400">
            Add products to your cart before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => router.push("/shop")}
            className="btn-primary py-2.5 px-6 text-xs font-bold uppercase tracking-wider"
          >
            Return to Shop
          </button>
        </div>
      </div>
    );
  }

  const buttonLabel =
    stage === "creating"
      ? "Reserving your order..."
      : stage === "awaiting_payment"
        ? "Complete payment in the Razorpay window..."
        : stage === "verifying"
          ? "Verifying payment..."
          : paymentMethod === "online"
            ? `Pay ${formatCurrency(total)} Securely`
            : paymentMethod === "whatsapp"
              ? `Place Order & Pay ${formatCurrency(total)} via UPI`
              : "Place Order (Cash on Delivery)";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-6">
        <BackButton />
      </div>
      <h1 className="text-3xl font-black text-white mb-8">Checkout</h1>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-500 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p>{error}</p>
            {pendingOrderId && (
              <Link
                href={`/checkout/success/${encodeURIComponent(pendingOrderId)}`}
                className="inline-block font-bold underline hover:text-red-400"
              >
                View order status →
              </Link>
            )}
          </div>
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

            {!authLoading && !user && (
              <p className="text-xs text-slate-400">
                Checking out as a guest.{" "}
                <Link href="/login" className="text-aqua-neon font-bold hover:underline">
                  Sign in
                </Link>{" "}
                to track this order in your account and review delivered products.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label htmlFor="checkout-name" className="block text-slate-300 mb-1 font-semibold">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-slate-300 mb-1 font-semibold">
                  Email Address *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  placeholder="e.g. rahul@example.com"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="checkout-phone" className="block text-slate-300 mb-1 font-semibold">
                  Phone Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  autoComplete="tel"
                  placeholder="e.g. +91 98765 43210"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="checkout-address" className="block text-slate-300 mb-1 font-semibold">
                  Street Address *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  autoComplete="street-address"
                  placeholder="House/Flat No., Apartment, Street"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-slate-300 mb-1 font-semibold">
                  City *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  autoComplete="address-level2"
                  placeholder="City"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label htmlFor="checkout-state" className="block text-slate-300 mb-1 font-semibold">
                  State *
                </label>
                <input
                  id="checkout-state"
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  autoComplete="address-level1"
                  placeholder="State"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label htmlFor="checkout-pincode" className="block text-slate-300 mb-1 font-semibold">
                  Pincode *
                </label>
                <input
                  id="checkout-pincode"
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  pattern="\d{6}"
                  title="Enter a 6-digit PIN code"
                  placeholder="6-digit PIN"
                  className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                />
              </div>

              <div>
                <label htmlFor="checkout-notes" className="block text-slate-300 mb-1 font-semibold">
                  Order Notes (Optional)
                </label>
                <input
                  id="checkout-notes"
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
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border bg-aquatic-950/60 transition-colors ${
                  onlineAvailable
                    ? "border-aquatic-700 cursor-pointer hover:border-aqua-neon"
                    : "border-aquatic-700/50 opacity-60 cursor-not-allowed"
                } ${paymentMethod === "online" ? "border-aqua-neon" : ""}`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  disabled={!onlineAvailable || submitting || configLoading}
                  onChange={() => {
                    methodTouchedRef.current = true;
                    setPaymentMethod("online");
                    setError("");
                  }}
                  className="mt-1 w-4 h-4 text-aqua-neon focus:ring-0"
                />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                    <Landmark className="w-4 h-4 text-aqua-neon" />
                    <span>Pay Online — UPI, Cards, NetBanking &amp; Wallets</span>
                    {onlineAvailable ? (
                      <span className="text-[10px] bg-emerald-500/15 text-emerald-500 px-2 py-0.5 rounded font-bold">
                        Recommended
                      </span>
                    ) : (
                      <span className="text-[10px] bg-amber-500/20 text-gold-400 px-2 py-0.5 rounded font-bold">
                        {configLoading ? "Checking..." : "Not Configured"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300">
                    {onlineAvailable
                      ? "Secure payment via Razorpay. Your order is confirmed instantly once payment succeeds."
                      : "Online payments are not enabled for this store yet. Please choose another payment method."}
                  </p>
                  {onlineAvailable && paymentMethod === "online" && (
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                      <Lock className="w-3 h-3" /> Payments are processed securely by Razorpay. We never see or
                      store your card details.
                    </p>
                  )}
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border bg-aquatic-950/60 transition-colors ${
                  whatsappAvailable
                    ? "border-aquatic-700 cursor-pointer hover:border-aqua-neon"
                    : "border-aquatic-700/50 opacity-60 cursor-not-allowed"
                } ${paymentMethod === "whatsapp" ? "border-aqua-neon" : ""}`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="whatsapp"
                  checked={paymentMethod === "whatsapp"}
                  disabled={!whatsappAvailable || submitting || configLoading}
                  onChange={() => {
                    methodTouchedRef.current = true;
                    setPaymentMethod("whatsapp");
                    setError("");
                  }}
                  className="mt-1 w-4 h-4 text-aqua-neon focus:ring-0"
                />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>WhatsApp Pay — UPI (GPay, PhonePe, Paytm)</span>
                    {whatsappAvailable ? (
                      <span className="text-[10px] bg-emerald-500/15 text-emerald-500 px-2 py-0.5 rounded font-bold">
                        Pay via UPI
                      </span>
                    ) : (
                      <span className="text-[10px] bg-amber-500/20 text-gold-400 px-2 py-0.5 rounded font-bold">
                        {configLoading ? "Checking..." : "Not Configured"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300">
                    {whatsappAvailable
                      ? "Pay to our UPI ID from any UPI app, send the payment screenshot on WhatsApp, and we confirm your order as soon as payment is received."
                      : "WhatsApp Pay is not enabled for this store yet. Please choose another payment method."}
                  </p>
                  {whatsappAvailable && paymentMethod === "whatsapp" && (
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                      <Lock className="w-3 h-3" /> On the next step you&apos;ll get the UPI ID, QR code and
                      WhatsApp buttons. Your order is reserved while you pay.
                    </p>
                  )}
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border border-aquatic-700 bg-aquatic-950/60 cursor-pointer hover:border-aqua-neon transition-colors ${
                  paymentMethod === "cod" ? "border-aqua-neon" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  disabled={submitting}
                  onChange={() => {
                    methodTouchedRef.current = true;
                    setPaymentMethod("cod");
                    setError("");
                  }}
                  className="mt-1 w-4 h-4 text-aqua-neon focus:ring-0"
                />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-gold-400" />
                    <span>Cash on Delivery (COD)</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Pay by cash or UPI when your order is delivered.
                  </p>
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
                    { }
                    <img
                      src={getProductImageSrc(item.image)}
                      alt={item.name}
                      className={`w-10 h-10 ${getProductImageFit(item.image)} rounded bg-aquatic-950 p-0.5`}
                    />
                    <div>
                      <div className="font-bold text-white">{item.name}</div>
                      <div className="text-slate-400">
                        {item.weight} &bull; Qty: {item.quantity}
                      </div>
                    </div>
                  </div>
                  <span className="font-bold text-aqua-neon">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-aquatic-800 pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal</span>
                <span className="font-bold text-white">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Shipping</span>
                <span className="font-bold text-white">
                  {shipping === 0 ? (
                    <span className="text-emerald-500">FREE</span>
                  ) : (
                    formatCurrency(shipping)
                  )}
                </span>
              </div>
              <div className="border-t border-aquatic-800 pt-3 flex justify-between text-base font-black text-white">
                <span>Total {paymentMethod === "cod" ? "Due" : "Payable"}</span>
                <span className="text-lg text-aqua-neon">{formatCurrency(total)}</span>
              </div>
              <p className="text-[11px] text-slate-500 pt-1">
                Final prices, shipping and stock are verified by our server when you place the order.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || configLoading}
              className="w-full btn-gold py-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-gold-500/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{buttonLabel}</span>
                </>
              ) : (
                <>
                  <span>{buttonLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {paymentMethod === "online" && onlineAvailable && (
              <p className="text-[11px] text-slate-500 text-center">
                Do not close this page while the payment window is open. If you close the
                payment window without paying, your order is released automatically.
              </p>
            )}

            {paymentMethod === "whatsapp" && whatsappAvailable && (
              <p className="text-[11px] text-slate-500 text-center">
                On the next step you&apos;ll get a UPI QR code / UPI ID and a WhatsApp button to send
                your order and payment screenshot.
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
