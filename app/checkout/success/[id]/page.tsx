import React from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  CheckCircle2,
  Clock,
  XCircle,
  Package,
  ArrowRight,
  Truck,
  ShieldCheck,
  MessageCircle,
  Home,
  ShoppingBag,
  MapPin,
  Mail,
} from "lucide-react";
import { getOrderById, getOrderForSuccess } from "@/lib/store";
import { getServerSessionUser } from "@/lib/session";
import { formatCurrency } from "@/lib/pricing";
import { STORE } from "@/lib/constants";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";
import {
  buildOrderWhatsappMessage,
  buildPaymentSentWhatsappMessage,
  buildUpiPaymentUrl,
  buildWhatsappUrl,
  getWhatsappPayConfig,
} from "@/lib/whatsapp-pay";
import SuccessPoller from "./SuccessPoller";
import WhatsappPayPanel from "./WhatsappPayPanel";

export const dynamic = "force-dynamic";

interface SuccessPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function OrderSuccessPage({ params, searchParams }: SuccessPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const token = typeof query.token === "string" ? query.token : undefined;

  let order = await getOrderForSuccess(id, token);

  // Signed-in owners can also open the page from their order history.
  if (!order) {
    const user = await getServerSessionUser();
    if (user) {
      const candidate = await getOrderById(id);
      const isOwner =
        candidate &&
        ((candidate.user && String(candidate.user) === user.userId) ||
          String(candidate.customer?.email || "").toLowerCase() === user.email.toLowerCase());
      if (isOwner) order = candidate;
    }
  }

  if (!order) {
    return (
      <div className="shell max-w-xl px-4 py-16 sm:py-24">
        <div className="relative overflow-hidden rounded-[36px] border border-night-900/[0.07] bg-white px-6 py-12 text-center shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)] sm:px-10">
          <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-80 -translate-x-1/2 rounded-full bg-red-200/40 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-500 ring-8 ring-red-50/60">
            <XCircle className="h-9 w-9" />
          </div>
          <h1 className="relative mt-5 font-display text-3xl font-semibold tracking-tight text-night-900 sm:text-4xl">
            Order not found
          </h1>
          <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-night-900/65">
            We couldn&apos;t find this order. The link may be incomplete or the order may belong to
            another account. If you placed an order and need help, contact us at{" "}
            <a
              href={`mailto:${STORE.supportEmail}`}
              className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4"
            >
              {STORE.supportEmail}
            </a>
            .
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-primary px-6 py-3 text-sm">
              <Home className="h-4 w-4" /> Return to Home
            </Link>
            <Link href="/account/orders" className="btn-outline px-6 py-3 text-sm">
              My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOnline = order.paymentMethod === "online";
  const isWhatsapp = order.paymentMethod === "whatsapp";
  const isPrepaid = isOnline || isWhatsapp;
  const cancelled = order.orderStatus === "Cancelled";
  const paid = order.paymentStatus === "completed";
  const pendingPayment = isPrepaid && !paid && !cancelled;
  const waConfig = isWhatsapp ? getWhatsappPayConfig() : null;

  const heading = cancelled
    ? "Order Cancelled"
    : paid && isPrepaid
      ? "Payment Received — Order Confirmed!"
      : pendingPayment && isWhatsapp
        ? "Complete Your Payment"
        : pendingPayment
          ? "Payment Pending"
          : "Order Confirmed!";

  const subheading = cancelled
    ? isOnline && paid
      ? "Your order was cancelled. A refund for this paid order is being processed by our team."
      : isWhatsapp && paid
        ? "Your order was cancelled. If you have already paid, our team will refund the amount to your UPI account."
        : "This order was cancelled and no payment was collected. You can place a new order anytime."
    : pendingPayment && isWhatsapp
      ? waConfig?.upiId
        ? `Your order is reserved. Pay ${formatCurrency(order.total)} via UPI, then send the payment screenshot on WhatsApp — we confirm your order as soon as the payment is received.`
        : `Your order is reserved. Open WhatsApp to get our UPI ID / QR code, pay ${formatCurrency(order.total)} via UPI, then send the payment screenshot — we confirm your order as soon as the payment is received.`
      : pendingPayment
        ? "We haven't received your payment confirmation yet. If you completed the payment, this page will update automatically in a few seconds."
        : isPrepaid
          ? "Thank you for your payment! Your Channa Pellet order is confirmed and will be prepared for dispatch."
          : "Thank you for ordering with CHANNA PELLET. You can pay by cash or UPI when your order is delivered.";

  const items = Array.isArray(order.products) ? order.products : [];

  const statusTone = cancelled
    ? { ring: "border-red-200 bg-red-50 text-red-600 ring-red-100/70", glow: "bg-red-300/30", chip: "bg-red-500" }
    : pendingPayment
      ? { ring: "border-amber-200 bg-amber-50 text-amber-700 ring-amber-100/70", glow: "bg-amber-300/40", chip: "bg-amber-500" }
      : { ring: "border-emerald-200 bg-emerald-50 text-emerald-700 ring-emerald-100/70", glow: "bg-emerald-300/35", chip: "bg-emerald-500" };

  // Payment panel for reserved, unpaid WhatsApp Pay orders. When a UPI ID is
  // configured it shows the UPI ID / deep link / QR code; otherwise the
  // customer gets the order on WhatsApp and receives the UPI details in chat.
  let whatsappPanel: React.ReactNode = null;
  if (isWhatsapp && pendingPayment) {
    if (!waConfig) {
      whatsappPanel = (
        <div className="rounded-[24px] border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
          UPI payment details are temporarily unavailable. Please contact us at{" "}
          <a href={`mailto:${STORE.supportEmail}`} className="font-bold underline">
            {STORE.supportEmail}
          </a>{" "}
          with order {order.orderNumber} — your order is reserved.
        </div>
      );
    } else {
      const amount = Number(order.total) || 0;
      const orderNumber = String(order.orderNumber);
      const customerName = order.customer?.name || "Customer";
      const upiUrl = waConfig.upiId
        ? buildUpiPaymentUrl({
            upiId: waConfig.upiId,
            payeeName: waConfig.payeeName,
            amount,
            orderNumber,
          })
        : null;
      const qrDataUrl = upiUrl
        ? await QRCode.toDataURL(upiUrl, {
            width: 360,
            margin: 1,
            errorCorrectionLevel: "M",
          }).catch((err) => {
            console.error("[whatsapp-pay] QR generation failed:", err);
            return null;
          })
        : null;
      const paymentLink = `${STORE.siteUrl}/checkout/success/${encodeURIComponent(
        String(order._id)
      )}${token ? `?token=${encodeURIComponent(token)}` : ""}`;
      const messageItems = items.map((item: any) => ({
        name: String(item.name || "Item"),
        quantity: Number(item.quantity) || 0,
      }));
      const whatsappOrderUrl = buildWhatsappUrl(
        waConfig.number,
        buildOrderWhatsappMessage({
          orderNumber,
          customerName,
          items: messageItems,
          total: amount,
          currency: STORE.currency,
          upiId: waConfig.upiId,
          paymentLink,
        })
      );
      const whatsappPaidUrl = buildWhatsappUrl(
        waConfig.number,
        buildPaymentSentWhatsappMessage({
          orderNumber,
          customerName,
          total: amount,
          currency: STORE.currency,
        })
      );

      whatsappPanel = (
        <WhatsappPayPanel
          orderId={String(order._id)}
          orderNumber={orderNumber}
          amountText={formatCurrency(amount)}
          upiId={waConfig.upiId}
          payeeName={waConfig.payeeName}
          upiUrl={upiUrl}
          qrDataUrl={qrDataUrl}
          whatsappOrderUrl={whatsappOrderUrl}
          whatsappPaidUrl={whatsappPaidUrl}
          cancelToken={token || null}
        />
      );
    }
  }

  return (
    <div className="shell max-w-4xl space-y-7 py-10 sm:py-16">
      {pendingPayment && <SuccessPoller />}

      {/* Status hero */}
      <section className="theme-night relative isolate overflow-hidden rounded-[36px] border border-white/10 bg-night-900 px-6 py-10 text-center text-ivory-50 shadow-[0_44px_80px_-48px_rgba(8,35,38,0.9)] sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute inset-0 bg-caustics opacity-80" aria-hidden="true" />
        <div className={`pointer-events-none absolute left-1/2 top-0 h-64 w-[460px] -translate-x-1/2 rounded-full blur-[100px] ${statusTone.glow}`} aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" aria-hidden="true" />

        <div className="relative">
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            <span className={`absolute inset-0 rounded-full opacity-30 animate-ping ${statusTone.chip}`} aria-hidden="true" />
            <span className={`relative flex h-20 w-20 items-center justify-center rounded-full border bg-white/10 backdrop-blur ${statusTone.ring}`}>
              {cancelled ? (
                <XCircle className="h-9 w-9" />
              ) : pendingPayment ? (
                <Clock className="h-9 w-9" />
              ) : (
                <CheckCircle2 className="h-9 w-9" />
              )}
            </span>
          </div>

          <span className="eyebrow eyebrow-dark mt-6">
            <span className="h-1.5 w-1.5 rounded-full bg-brass-400" /> Order {order.orderNumber}
          </span>
          <h1 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold leading-[1.05] tracking-tight text-white sm:text-[2.75rem]">
            {heading}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ivory-200/75">{subheading}</p>
          {pendingPayment && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-[11px] text-ivory-200/70">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
              This page refreshes automatically while we wait.
            </p>
          )}

          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            {cancelled ? (
              <>
                <Link href="/shop" className="btn-gold px-7 py-3 text-xs font-extrabold uppercase tracking-wider">
                  Try Again <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/" className="btn-outline px-7 py-3 text-xs font-extrabold uppercase tracking-wider">
                  <Home className="h-3.5 w-3.5" /> Return to Home
                </Link>
              </>
            ) : (
              <>
                <Link href="/shop" className="btn-gold px-7 py-3 text-xs font-extrabold uppercase tracking-wider">
                  <ShoppingBag className="h-3.5 w-3.5" /> Shop More
                </Link>
                <Link href="/account/orders" className="btn-outline px-7 py-3 text-xs font-extrabold uppercase tracking-wider">
                  My Orders
                </Link>
                <Link href="/" className="btn-outline px-7 py-3 text-xs font-extrabold uppercase tracking-wider">
                  <Home className="h-3.5 w-3.5" /> Return to Home
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {whatsappPanel}

      {/* Order details */}
      <section className="overflow-hidden rounded-[32px] border border-night-900/[0.07] bg-white shadow-[0_36px_70px_-52px_rgba(8,35,38,0.55)]">
        <div className="border-b border-night-900/[0.07] bg-ivory-50/70 px-6 py-5 sm:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">
                Order Reference
              </span>
              <span className="mt-1 block font-display text-lg font-semibold text-brass-700">{order.orderNumber}</span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">
                Payment Method
              </span>
              <span className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-night-900">
                {isOnline ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-emerald-600" /> Online Payment (Razorpay)
                  </>
                ) : isWhatsapp ? (
                  <>
                    <MessageCircle className="h-4 w-4 text-[#1faa53]" /> WhatsApp Pay (UPI)
                  </>
                ) : (
                  <>
                    <Truck className="h-4 w-4 text-brass-600" /> Cash on Delivery
                  </>
                )}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">
                Order Status
              </span>
              <span className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-night-900">
                <span
                  className={`h-2 w-2 rounded-full ${
                    cancelled ? "bg-red-500" : pendingPayment ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                />
                {order.orderStatus}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">
                Payment Status
              </span>
              <span
                className={`mt-1.5 block text-sm font-bold capitalize ${
                  paid ? "text-emerald-700" : cancelled || order.paymentStatus === "failed" ? "text-red-600" : "text-amber-700"
                }`}
              >
                {paid
                  ? "Paid"
                  : order.paymentStatus === "failed"
                    ? "Failed / Not Paid"
                    : "Pending"}
              </span>
            </div>
          </div>

          {(order.razorpayPaymentId || order.paymentReference) && (
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-night-900/[0.07] pt-4 text-[11px] text-night-900/55">
              {order.razorpayPaymentId && (
                <span>
                  Razorpay Payment ID: <span className="font-mono font-semibold text-night-900/75">{order.razorpayPaymentId}</span>
                </span>
              )}
              {order.paymentReference && (
                <span>
                  UPI Payment Reference: <span className="font-mono font-semibold text-night-900/75">{order.paymentReference}</span>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-0 lg:grid-cols-12">
          {/* Items + totals */}
          <div className="space-y-5 px-6 py-6 sm:px-8 lg:col-span-7 lg:border-r lg:border-night-900/[0.07]">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-night-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brass-100 text-brass-700">
                <Package className="h-4 w-4" />
              </span>
              Order Items
            </h2>
            <div className="divide-y divide-night-900/[0.06]">
              {items.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-night-900/[0.07] bg-ivory-50 p-1.5">
                      <img
                        src={getProductImageSrc(item.image)}
                        alt={item.name}
                        className={`h-full w-full ${getProductImageFit(item.image)}`}
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-night-900">{item.name}</div>
                      <div className="mt-0.5 text-xs text-night-900/55">
                        {item.weight || "250g"} &bull; Qty: {item.quantity}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-lg font-semibold text-night-900">
                    {formatCurrency(Number(item.price) * Number(item.quantity))}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-night-900/[0.07] pt-4 text-sm">
              <div className="flex justify-between text-night-900/60">
                <span>Subtotal</span>
                <span className="font-semibold text-night-900">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-night-900/60">
                <span>Shipping</span>
                <span className="font-semibold text-night-900">
                  {Number(order.shipping) === 0 ? (
                    <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">FREE</span>
                  ) : (
                    formatCurrency(order.shipping)
                  )}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-dashed border-night-900/10 pt-3.5">
                <span className="font-bold text-night-900">
                  Total {paid || !isPrepaid ? "Amount" : "Payable"}
                </span>
                <span className="font-display text-2xl font-semibold text-brass-700">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery address + help */}
          <div className="space-y-4 bg-ivory-50/50 px-6 py-6 sm:px-8 lg:col-span-5">
            {order.customer && (
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-night-900">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lagoon-400/15 text-night-700">
                    <MapPin className="h-4 w-4" />
                  </span>
                  Delivery Address
                </h2>
                <address className="mt-3 space-y-1 text-sm not-italic leading-relaxed text-night-900/70">
                  <span className="block font-bold text-night-900">{order.customer.name}</span>
                  <span className="block">
                    {order.customer.address}, {order.customer.city}, {order.customer.state} -{" "}
                    {order.customer.pincode}
                  </span>
                  <span className="block text-xs text-night-900/55">Phone: {order.customer.phone}</span>
                  <span className="block break-all text-xs text-night-900/55">Email: {order.customer.email}</span>
                </address>
              </div>
            )}

            <div className="rounded-2xl border border-night-900/[0.07] bg-white p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-night-900/50">
                <Mail className="h-3.5 w-3.5 text-brass-600" /> Need help?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-night-900/60">
                Email us at{" "}
                <a
                  href={`mailto:${STORE.supportEmail}`}
                  className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4"
                >
                  {STORE.supportEmail}
                </a>{" "}
                with order {order.orderNumber} and we&apos;ll reply within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
