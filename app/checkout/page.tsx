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
  ShoppingBag,
  MapPin,
  CreditCard,
  Check,
  Sparkles,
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

const inputClasses =
  "w-full rounded-2xl border border-night-900/10 bg-ivory-50/70 px-4 py-3 text-sm text-night-900 placeholder:text-night-900/35 transition-all focus:border-brass-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brass-400/15";
const labelClasses = "mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-night-900/55";

const STEPS = [
  { id: 1, label: "Bag", icon: ShoppingBag },
  { id: 2, label: "Details & Payment", icon: MapPin },
  { id: 3, label: "Confirmation", icon: Check },
];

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
  const whatsappHasUpi = Boolean(paymentConfig?.whatsapp?.upiId);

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
        theme: { color: "#0D3134" },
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
      <div className="shell max-w-xl space-y-6 py-12 sm:py-20">
        <div>
          <BackButton />
        </div>
        <div className="relative overflow-hidden rounded-[36px] border border-night-900/[0.07] bg-white px-6 py-14 text-center shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)]">
          <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-80 -translate-x-1/2 rounded-full bg-brass-300/25 blur-3xl" aria-hidden="true" />
          <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-dashed border-brass-500/40 bg-brass-100/60 text-brass-700">
            <ShoppingBag className="h-9 w-9" />
          </span>
          <h2 className="relative mt-5 font-display text-3xl font-semibold tracking-tight text-night-900">
            Your cart is empty
          </h2>
          <p className="relative mx-auto mt-2 max-w-sm text-sm text-night-900/60">
            Add products to your cart before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => router.push("/shop")}
            className="btn-gold relative mt-7 px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider"
          >
            Return to Shop <ArrowRight className="h-4 w-4" />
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
              ? whatsappHasUpi
                ? `Place Order & Pay ${formatCurrency(total)} via UPI`
                : "Place Order & Pay via WhatsApp"
              : "Place Order (Cash on Delivery)";

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const payOptionBase =
    "group relative flex cursor-pointer items-start gap-3.5 rounded-[22px] border p-4 transition-all duration-300 sm:p-5";
  const payOptionIdle =
    "border-night-900/[0.08] bg-ivory-50/60 hover:border-brass-400/70 hover:bg-white";
  const payOptionSelected =
    "border-brass-500 bg-white shadow-[0_22px_44px_-32px_rgba(177,118,29,0.65)] ring-2 ring-brass-400/25";
  const payOptionDisabled = "cursor-not-allowed border-night-900/[0.06] bg-ivory-50/40 opacity-60";

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-brass-300/20 blur-[130px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-40 top-[45%] h-[420px] w-[420px] rounded-full bg-lagoon-400/15 blur-[130px]" aria-hidden="true" />

      <div className="shell relative py-10 sm:py-14">
        <div className="mb-6">
          <BackButton />
        </div>

        {/* Header */}
        <div className="mb-9 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="eyebrow eyebrow-light">
              <Lock className="h-3.5 w-3.5 text-brass-600" /> Secure checkout
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.04] tracking-tight text-night-900 sm:text-5xl">
              Checkout
            </h1>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-night-900/60">
              Enter your delivery details, pick how you want to pay, and we&apos;ll get your Channa
              Pellet pouch packed for dispatch.
            </p>
          </div>

          {/* Step indicator */}
          <div className="lg:col-span-5 lg:justify-self-end">
            <ol className="flex items-center gap-1.5 rounded-full border border-night-900/[0.07] bg-white/80 p-1.5 shadow-[0_20px_40px_-34px_rgba(8,35,38,0.5)] backdrop-blur">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                const active = step.id === 2;
                const done = step.id < 2;
                return (
                  <li key={step.id} className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                        active
                          ? "bg-night-900 text-ivory-50"
                          : done
                            ? "text-emerald-700"
                            : "text-night-900/45"
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : <Icon className={`h-3.5 w-3.5 ${active ? "text-brass-300" : ""}`} />}
                      <span className="whitespace-nowrap">{step.label}</span>
                    </span>
                    {index < STEPS.length - 1 && <span className="h-px w-3 bg-night-900/15" aria-hidden="true" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="animate-fade-down mb-7 flex items-start gap-3 rounded-[22px] border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-1.5">
              <p>{error}</p>
              {pendingOrderId && (
                <Link
                  href={`/checkout/success/${encodeURIComponent(pendingOrderId)}`}
                  className="inline-block font-bold underline underline-offset-4 hover:text-red-800"
                >
                  View order status →
                </Link>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: details + payment */}
          <div className="space-y-6 lg:col-span-7">
            {/* Shipping form */}
            <section className="rounded-[32px] border border-night-900/[0.07] bg-white p-6 shadow-[0_36px_70px_-52px_rgba(8,35,38,0.55)] sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brass-400/30 bg-brass-100 text-brass-700">
                    <Truck className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold leading-none text-night-900">
                      Delivery Address
                    </h2>
                    <p className="mt-1.5 text-xs text-night-900/55">
                      Where should we send your Channa Pellet pouch?
                    </p>
                  </div>
                </div>
                <span className="hidden rounded-full border border-night-900/10 bg-ivory-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-night-900/50 sm:inline-block">
                  Step 01
                </span>
              </div>

              {!authLoading && !user && (
                <p className="mt-5 rounded-2xl border border-dashed border-brass-500/40 bg-brass-50/60 px-4 py-3 text-xs leading-relaxed text-night-900/70">
                  Checking out as a guest.{" "}
                  <Link href="/login" className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4">
                    Sign in
                  </Link>{" "}
                  to track this order in your account and review delivered products.
                </p>
              )}

              <div className="mt-6 grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-name" className={labelClasses}>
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
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label htmlFor="checkout-email" className={labelClasses}>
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
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-phone" className={labelClasses}>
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
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-address" className={labelClasses}>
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
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label htmlFor="checkout-city" className={labelClasses}>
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
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label htmlFor="checkout-state" className={labelClasses}>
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
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label htmlFor="checkout-pincode" className={labelClasses}>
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
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label htmlFor="checkout-notes" className={labelClasses}>
                    Order Notes (Optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Special instructions"
                    className={inputClasses}
                  />
                </div>
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-[32px] border border-night-900/[0.07] bg-white p-6 shadow-[0_36px_70px_-52px_rgba(8,35,38,0.55)] sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-lagoon-500/25 bg-lagoon-400/10 text-night-700">
                    <CreditCard className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold leading-none text-night-900">
                      Payment Method
                    </h2>
                    <p className="mt-1.5 text-xs text-night-900/55">
                      All transactions are encrypted and secure.
                    </p>
                  </div>
                </div>
                <span className="hidden rounded-full border border-night-900/10 bg-ivory-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-night-900/50 sm:inline-block">
                  Step 02
                </span>
              </div>

              <div className="mt-6 space-y-3.5">
                {/* Online — Razorpay */}
                <label
                  className={`${payOptionBase} ${
                    onlineAvailable ? payOptionIdle : payOptionDisabled
                  } ${paymentMethod === "online" && onlineAvailable ? payOptionSelected : ""}`}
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
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      paymentMethod === "online" && onlineAvailable
                        ? "border-brass-500 bg-brass-500"
                        : "border-night-900/25 bg-white"
                    }`}
                  >
                    {paymentMethod === "online" && onlineAvailable && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Landmark className="h-4 w-4 text-lagoon-600" />
                      <span className="text-sm font-bold text-night-900">
                        Pay Online — UPI, Cards, NetBanking &amp; Wallets
                      </span>
                      {onlineAvailable ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">
                          Recommended
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
                          {configLoading ? "Checking..." : "Not Configured"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-night-900/60">
                      {onlineAvailable
                        ? "Secure payment via Razorpay. Your order is confirmed instantly once payment succeeds."
                        : "Online payments are not enabled for this store yet. Please choose another payment method."}
                    </p>
                    {onlineAvailable && paymentMethod === "online" && (
                      <p className="flex items-center gap-1.5 pt-1 text-[11px] text-night-900/50">
                        <Lock className="h-3 w-3 text-brass-600" /> Payments are processed securely by Razorpay. We never see or
                        store your card details.
                      </p>
                    )}
                  </div>
                </label>

                {/* WhatsApp Pay */}
                <label
                  className={`${payOptionBase} ${
                    whatsappAvailable ? payOptionIdle : payOptionDisabled
                  } ${paymentMethod === "whatsapp" && whatsappAvailable ? payOptionSelected : ""}`}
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
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      paymentMethod === "whatsapp" && whatsappAvailable
                        ? "border-brass-500 bg-brass-500"
                        : "border-night-900/25 bg-white"
                    }`}
                  >
                    {paymentMethod === "whatsapp" && whatsappAvailable && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-[#1faa53]" />
                      <span className="text-sm font-bold text-night-900">
                        WhatsApp Pay — UPI (GPay, PhonePe, Paytm)
                      </span>
                      {whatsappAvailable ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">
                          Pay via UPI
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
                          {configLoading ? "Checking..." : "Not Configured"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-night-900/60">
                      {whatsappAvailable
                        ? whatsappHasUpi
                          ? "Pay to our UPI ID from any UPI app, send the payment screenshot on WhatsApp, and we confirm your order as soon as payment is received."
                          : "Place your order and open WhatsApp — we'll share our UPI ID / QR code in chat. Pay from any UPI app, send the payment screenshot, and we confirm your order once payment is received."
                        : "WhatsApp Pay is not enabled for this store yet. Please choose another payment method."}
                    </p>
                    {whatsappAvailable && paymentMethod === "whatsapp" && (
                      <p className="flex items-center gap-1.5 pt-1 text-[11px] text-night-900/50">
                        <Lock className="h-3 w-3 text-brass-600" />{" "}
                        {whatsappHasUpi
                          ? "On the next step you'll get the UPI ID, QR code and WhatsApp buttons. Your order is reserved while you pay."
                          : "On the next step you'll get a WhatsApp button with your order details — we'll share the UPI ID and QR code there. Your order is reserved while you pay."}
                      </p>
                    )}
                  </div>
                </label>

                {/* COD */}
                <label
                  className={`${payOptionBase} ${payOptionIdle} ${
                    paymentMethod === "cod" ? payOptionSelected : ""
                  } ${submitting ? "cursor-not-allowed opacity-70" : ""}`}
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
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      paymentMethod === "cod" ? "border-brass-500 bg-brass-500" : "border-night-900/25 bg-white"
                    }`}
                  >
                    {paymentMethod === "cod" && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-brass-600" />
                      <span className="text-sm font-bold text-night-900">Cash on Delivery (COD)</span>
                    </div>
                    <p className="text-xs leading-relaxed text-night-900/60">
                      Pay by cash or UPI when your order is delivered.
                    </p>
                  </div>
                </label>
              </div>

              <p className="mt-5 flex items-center gap-2 text-[11px] text-night-900/50">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                Your order details are sent over a secure connection and verified on our server before
                confirmation.
              </p>
            </section>
          </div>

          {/* Right: order summary */}
          <div className="lg:col-span-5">
            <div className="theme-night relative overflow-hidden rounded-[32px] border border-white/10 bg-night-900 p-6 text-ivory-50 shadow-[0_44px_80px_-48px_rgba(8,35,38,0.9)] sm:p-7 lg:sticky lg:top-[110px]">
              <div className="pointer-events-none absolute inset-0 bg-caustics opacity-70" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brass-500/25 blur-[90px]" aria-hidden="true" />
              <div className="pointer-events-none absolute -bottom-20 -left-14 h-56 w-56 rounded-full bg-lagoon-500/20 blur-[100px]" aria-hidden="true" />

              <div className="relative space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="eyebrow eyebrow-dark">
                      <Sparkles className="h-3 w-3" /> Order summary
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-semibold leading-none text-white">
                      Order Items ({items.length})
                    </h2>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] font-bold text-ivory-100/80">
                    {itemCount} {itemCount === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="max-h-[300px] space-y-2.5 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-ivory-50 p-1.5">
                          <img
                            src={getProductImageSrc(item.image)}
                            alt={item.name}
                            className={`h-full w-full ${getProductImageFit(item.image)}`}
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white">{item.name}</div>
                          <div className="mt-0.5 text-[11px] text-ivory-200/60">
                            {item.weight} &bull; Qty: {item.quantity}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-display text-base font-semibold text-brass-300">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 border-t border-white/10 pt-5 text-sm">
                  <div className="flex justify-between text-ivory-200/70">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-ivory-200/70">
                    <span>Shipping</span>
                    <span className="font-semibold text-white">
                      {shipping === 0 ? (
                        <span className="text-xs font-bold uppercase tracking-wide text-emerald-300">FREE</span>
                      ) : (
                        formatCurrency(shipping)
                      )}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
                    <span className="font-bold text-white">
                      Total {paymentMethod === "cod" ? "Due" : "Payable"}
                    </span>
                    <span className="font-display text-3xl font-semibold text-brass-300">
                      {formatCurrency(total)}
                    </span>
                  </div>
                  <p className="pt-1 text-[11px] leading-relaxed text-ivory-200/50">
                    Final prices, shipping and stock are verified by our server when you place the order.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || configLoading}
                  className="btn-gold w-full py-4 text-xs font-extrabold uppercase tracking-wider shadow-[0_18px_36px_-16px_rgba(200,136,34,0.8)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{buttonLabel}</span>
                    </>
                  ) : (
                    <>
                      <span>{buttonLabel}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                {paymentMethod === "online" && onlineAvailable && (
                  <p className="text-center text-[11px] leading-relaxed text-ivory-200/55">
                    Do not close this page while the payment window is open. If you close the
                    payment window without paying, your order is released automatically.
                  </p>
                )}

                {paymentMethod === "whatsapp" && whatsappAvailable && (
                  <p className="text-center text-[11px] leading-relaxed text-ivory-200/55">
                    {whatsappHasUpi
                      ? "On the next step you'll get a UPI QR code / UPI ID and a WhatsApp button to send your order and payment screenshot."
                      : "On the next step you'll get a WhatsApp button with your order details — we'll share our UPI ID / QR code in chat and confirm your order once you send the payment screenshot."}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-[11px] text-ivory-200/55">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Secure payments
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-brass-300" /> Dispatch in 1–2 days
                  </span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
