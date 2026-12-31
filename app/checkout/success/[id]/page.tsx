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
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-500">
          <XCircle className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-white">Order not found</h1>
          <p className="text-sm text-slate-300">
            We couldn&apos;t find this order. The link may be incomplete or the order may belong to
            another account. If you placed an order and need help, contact us at{" "}
            <a
              href={`mailto:${STORE.supportEmail}`}
              className="text-aqua-neon font-semibold hover:underline"
            >
              {STORE.supportEmail}
            </a>
            .
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link href="/" className="btn-primary py-3 px-6 text-xs uppercase tracking-wider font-bold">
            Return to Home
          </Link>
          <Link href="/account/orders" className="btn-outline py-3 px-6 text-xs uppercase tracking-wider font-bold">
            My Orders
          </Link>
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
      ? `Your order is reserved. Pay ${formatCurrency(order.total)} via UPI, then send the payment screenshot on WhatsApp — we confirm your order as soon as the payment is received.`
      : pendingPayment
        ? "We haven't received your payment confirmation yet. If you completed the payment, this page will update automatically in a few seconds."
        : isPrepaid
          ? "Thank you for your payment! Your Channa Pellet order is confirmed and will be prepared for dispatch."
          : "Thank you for ordering with CHANNA PELLET. You can pay by cash or UPI when your order is delivered.";

  const items = Array.isArray(order.products) ? order.products : [];

  // UPI payment panel for reserved, unpaid WhatsApp Pay orders.
  let whatsappPanel: React.ReactNode = null;
  if (isWhatsapp && pendingPayment) {
    const waConfig = getWhatsappPayConfig();
    if (!waConfig) {
      whatsappPanel = (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-700 text-xs">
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
      const upiUrl = buildUpiPaymentUrl({
        upiId: waConfig.upiId,
        payeeName: waConfig.payeeName,
        amount,
        orderNumber,
      });
      const qrDataUrl = await QRCode.toDataURL(upiUrl, {
        width: 360,
        margin: 1,
        errorCorrectionLevel: "M",
      }).catch((err) => {
        console.error("[whatsapp-pay] QR generation failed:", err);
        return null;
      });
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
    <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16 space-y-8">
      {pendingPayment && <SuccessPoller />}

      <div className="text-center space-y-5">
        <div
          className={`w-20 h-20 rounded-full border flex items-center justify-center mx-auto ${
            cancelled
              ? "bg-red-500/10 border-red-500/40 text-red-500"
              : pendingPayment
                ? "bg-amber-500/10 border-amber-500/40 text-amber-500"
                : "bg-emerald-500/20 border-emerald-500/40 text-emerald-500"
          }`}
        >
          {cancelled ? (
            <XCircle className="w-10 h-10" />
          ) : pendingPayment ? (
            <Clock className="w-10 h-10" />
          ) : (
            <CheckCircle2 className="w-10 h-10" />
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-white">{heading}</h1>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">{subheading}</p>
          {pendingPayment && (
            <p className="text-xs text-slate-400">This page refreshes automatically while we wait.</p>
          )}
        </div>
      </div>

      {whatsappPanel}

      <div className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex justify-between sm:flex-col sm:justify-start gap-1 border-b border-aquatic-800 pb-3 sm:border-0 sm:pb-0">
            <span className="text-slate-400">Order Reference</span>
            <span className="font-bold text-aqua-neon text-sm">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between sm:flex-col sm:justify-start gap-1 border-b border-aquatic-800 pb-3 sm:border-0 sm:pb-0">
            <span className="text-slate-400">Payment Method</span>
            <span className="font-bold text-white flex items-center gap-1.5">
              {isOnline ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Online Payment (Razorpay)
                </>
              ) : isWhatsapp ? (
                <>
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" /> WhatsApp Pay (UPI)
                </>
              ) : (
                <>
                  <Truck className="w-3.5 h-3.5 text-gold-400" /> Cash on Delivery
                </>
              )}
            </span>
          </div>
          <div className="flex justify-between sm:flex-col sm:justify-start gap-1 border-b border-aquatic-800 pb-3 sm:border-0 sm:pb-0">
            <span className="text-slate-400">Order Status</span>
            <span className="font-bold text-white">{order.orderStatus}</span>
          </div>
          <div className="flex justify-between sm:flex-col sm:justify-start gap-1 border-b border-aquatic-800 pb-3 sm:border-0 sm:pb-0">
            <span className="text-slate-400">Payment Status</span>
            <span
              className={`font-bold capitalize ${
                paid
                  ? "text-emerald-500"
                  : cancelled || order.paymentStatus === "failed"
                    ? "text-red-500"
                    : "text-amber-500"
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

        {order.razorpayPaymentId && (
          <div className="text-[11px] text-slate-500 border-t border-aquatic-800 pt-3">
            Razorpay Payment ID: <span className="font-mono">{order.razorpayPaymentId}</span>
          </div>
        )}

        {order.paymentReference && (
          <div className="text-[11px] text-slate-500 border-t border-aquatic-800 pt-3">
            UPI Payment Reference: <span className="font-mono">{order.paymentReference}</span>
          </div>
        )}

        <div className="border-t border-aquatic-800 pt-4 space-y-2">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-gold-400" /> Order Items
          </h2>
          <div className="divide-y divide-aquatic-800/70">
            {items.map((item: any, idx: number) => (
              <div key={idx} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  { }
                  <img
                    src={getProductImageSrc(item.image)}
                    alt={item.name}
                    className={`w-10 h-10 rounded bg-aquatic-950 p-0.5 ${getProductImageFit(item.image)}`}
                  />
                  <div>
                    <div className="font-bold text-white">{item.name}</div>
                    <div className="text-slate-400">
                      {item.weight || "250g"} &bull; Qty: {item.quantity}
                    </div>
                  </div>
                </div>
                <span className="font-bold text-white">
                  {formatCurrency(Number(item.price) * Number(item.quantity))}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-aquatic-800 pt-4 space-y-1.5">
          <div className="flex justify-between text-slate-400">
            <span>Subtotal</span>
            <span className="font-semibold text-white">{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Shipping</span>
            <span className="font-semibold text-white">
              {Number(order.shipping) === 0 ? "FREE" : formatCurrency(order.shipping)}
            </span>
          </div>
          <div className="flex justify-between text-base font-black text-white pt-2 border-t border-aquatic-800">
            <span>Total {paid || !isPrepaid ? "Amount" : "Payable"}</span>
            <span className="text-gold-400">{formatCurrency(order.total)}</span>
          </div>
        </div>

        {order.customer && (
          <div className="border-t border-aquatic-800 pt-4 text-[11px] text-slate-400 leading-relaxed">
            <span className="font-bold text-white block mb-1">Delivery Address</span>
            {order.customer.name}, {order.customer.address}, {order.customer.city},{" "}
            {order.customer.state} - {order.customer.pincode}
            <br />
            Phone: {order.customer.phone} &bull; Email: {order.customer.email}
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-4 pt-2">
        {cancelled ? (
          <>
            <Link href="/shop" className="btn-primary py-3 px-6 text-xs uppercase tracking-wider font-bold">
              Try Again
            </Link>
            <Link href="/" className="btn-outline py-3 px-6 text-xs uppercase tracking-wider font-bold">
              Return to Home
            </Link>
          </>
        ) : (
          <>
            <Link href="/" className="btn-primary py-3 px-6 text-xs uppercase tracking-wider font-bold inline-flex items-center gap-2">
              <span>Return to Home</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/shop" className="btn-outline py-3 px-6 text-xs uppercase tracking-wider font-bold">
              Shop More
            </Link>
            <Link href="/account/orders" className="btn-outline py-3 px-6 text-xs uppercase tracking-wider font-bold">
              My Orders
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
