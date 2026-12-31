"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  MessageCircle,
  QrCode,
  Smartphone,
  XCircle,
  Sparkles,
} from "lucide-react";

interface WhatsappPayPanelProps {
  orderId: string;
  orderNumber: string;
  amountText: string;
  upiId: string | null;
  payeeName: string;
  upiUrl: string | null;
  qrDataUrl: string | null;
  whatsappOrderUrl: string;
  whatsappPaidUrl: string;
  cancelToken: string | null;
}

/**
 * Payment instructions for a reserved WhatsApp Pay (UPI) order:
 *  - UPI deep link + QR code + copyable UPI ID
 *  - WhatsApp buttons (send order, send payment screenshot)
 *  - Cancel link to release the reserved stock if the customer changes mind
 */
export default function WhatsappPayPanel({
  orderId,
  orderNumber,
  amountText,
  upiId,
  payeeName,
  upiUrl,
  qrDataUrl,
  whatsappOrderUrl,
  whatsappPaidUrl,
  cancelToken,
}: WhatsappPayPanelProps) {
  const router = useRouter();
  const [copied, setCopied] = useState<"upi" | "amount" | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const hasUpi = Boolean(upiId && upiUrl);

  const copyValue = async (value: string, which: "upi" | "amount") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      window.setTimeout(() => {
        setCopied((current) => (current === which ? null : current));
      }, 1800);
    } catch {
      // Clipboard can be blocked (non-HTTPS or older browsers); the text stays selectable.
    }
  };

  const cancelOrder = async () => {
    if (!cancelToken || cancelling) return;
    if (
      !window.confirm(
        `Cancel unpaid order ${orderNumber}? Your reserved items will be released.`
      )
    ) {
      return;
    }
    setCancelling(true);
    setCancelError("");
    try {
      const res = await fetch("/api/payments/whatsapp/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, token: cancelToken }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not cancel the order.");
      }
      router.refresh();
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : "Could not cancel the order.");
      setCancelling(false);
    }
  };

  return (
    <section
      aria-label="WhatsApp Pay UPI payment instructions"
      className="relative overflow-hidden rounded-[32px] border-2 border-brass-400/70 bg-white p-6 shadow-[0_36px_70px_-48px_rgba(177,118,29,0.6)] sm:p-8"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#25D366]/15 blur-[80px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-16 bottom-[-30%] h-56 w-56 rounded-full bg-brass-300/30 blur-[90px]" aria-hidden="true" />

      <div className="relative space-y-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#25D366]/40 bg-[#25D366]/12 text-[#128C4A]">
            <Smartphone className="h-5 w-5" />
          </span>
          <div>
            <span className="eyebrow eyebrow-light">
              <Sparkles className="h-3 w-3 text-brass-600" /> WhatsApp Pay · UPI
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-semibold leading-tight text-night-900 sm:text-[1.7rem]">
              {hasUpi ? `Pay ${amountText} via UPI` : "Complete payment on WhatsApp"}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-night-900/65">
              Order <span className="font-bold text-night-900">{orderNumber}</span> is reserved for you.{" "}
              {hasUpi
                ? "Complete the two steps below — your order is confirmed as soon as we receive the payment."
                : `Open WhatsApp with your order details, pay ${amountText} via UPI using the UPI ID / QR code we share in chat, and send the payment screenshot — we confirm your order as soon as we receive the payment.`}
            </p>
          </div>
        </div>

        {hasUpi ? (
          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-[auto,1fr] sm:gap-6">
            {qrDataUrl && (
              <div className="mx-auto w-fit rounded-[24px] border border-night-900/10 bg-white p-3 shadow-[0_22px_44px_-30px_rgba(8,35,38,0.5)] sm:mx-0">
                <div className="overflow-hidden rounded-2xl ring-1 ring-night-900/[0.06]">
                  <img
                    src={qrDataUrl}
                    alt={`UPI QR code to pay ${amountText} for order ${orderNumber}`}
                    width={180}
                    height={180}
                    className="h-[180px] w-[180px]"
                  />
                </div>
                <p className="mt-2 flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-night-900/60">
                  <QrCode className="h-3 w-3 text-brass-600" /> Scan with any UPI app
                </p>
              </div>
            )}

            <div className="space-y-3.5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/50">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-night-900 font-display text-[10px] text-brass-300">
                    1
                  </span>
                  Step 1 · Pay to this UPI ID
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="break-all rounded-xl border border-night-900/10 bg-ivory-50 px-3.5 py-2.5 font-mono text-[13px] font-semibold text-night-900">
                    {upiId}
                  </code>
                  <button
                    type="button"
                    onClick={() => upiId && copyValue(upiId, "upi")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-night-900/10 bg-white px-3.5 py-2.5 text-xs font-bold text-night-900 transition-colors hover:border-brass-500 hover:bg-ivory-50"
                  >
                    {copied === "upi" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied === "upi" ? "Copied" : "Copy UPI ID"}</span>
                  </button>
                </div>
                <p className="mt-2.5 text-xs text-night-900/60">
                  Payee: <span className="font-semibold text-night-900">{payeeName}</span> &nbsp;·&nbsp; Amount:{" "}
                  <button
                    type="button"
                    onClick={() => copyValue(amountText, "amount")}
                    title="Copy amount"
                    className="font-bold text-night-900 underline decoration-brass-400 decoration-dotted underline-offset-2 hover:text-brass-700"
                  >
                    {amountText}
                  </button>
                  {copied === "amount" && <span className="font-semibold text-emerald-600"> (copied)</span>}
                </p>
                <p className="mt-1.5 text-xs text-night-900/60">
                  Please pay the exact amount and add <span className="font-semibold text-night-900">{orderNumber}</span>{" "}
                  in the payment note / remarks.
                </p>
              </div>

              <a
                href={upiUrl || undefined}
                className="btn-gold w-full px-5 py-3 text-xs font-extrabold uppercase tracking-wider sm:w-auto"
              >
                <Smartphone className="h-4 w-4" />
                <span>Open UPI App · Pay {amountText}</span>
              </a>
              <p className="text-[11px] leading-relaxed text-night-900/50">
                On mobile this opens GPay / PhonePe / Paytm with the amount pre-filled. On desktop, scan
                the QR code or copy the UPI ID into your UPI app.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4 rounded-[22px] border border-night-900/10 bg-ivory-50/70 p-4 sm:p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#25D366]/35 bg-[#25D366]/10 text-[#128C4A]">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/50">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-night-900 font-display text-[10px] text-brass-300">
                  1
                </span>
                Get our UPI ID / QR code on WhatsApp
              </div>
              <p className="text-sm font-semibold leading-relaxed text-night-900">
                Tap &ldquo;Send Order on WhatsApp&rdquo; below and we&apos;ll reply with our UPI ID and QR code for{" "}
                <span className="font-bold text-brass-700">{amountText}</span>.
              </p>
              <p className="text-xs leading-relaxed text-night-900/60">
                Pay the exact amount from GPay / PhonePe / Paytm using the details we share in the chat, and add{" "}
                <span className="font-semibold text-night-900">{orderNumber}</span> in the payment note.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3.5 border-t border-night-900/[0.07] pt-6">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/50">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-night-900 font-display text-[10px] text-brass-300">
              2
            </span>
            {hasUpi
              ? "Step 2 · Send the order & payment screenshot on WhatsApp"
              : "Step 2 · Send your order & payment screenshot on WhatsApp"}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#083b1c] shadow-[0_16px_30px_-16px_rgba(37,211,102,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1fbe5b]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Order on WhatsApp</span>
            </a>
            <a
              href={whatsappPaidUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#25D366] bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-night-900 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#eafbf0]"
            >
              <Check className="h-4 w-4 text-[#128C4A]" />
              <span>I&apos;ve Paid — Send Screenshot</span>
            </a>
          </div>
          <p className="text-xs leading-relaxed text-night-900/60">
            {hasUpi ? (
              <>
                After paying, tap{" "}
                <span className="font-semibold text-night-900">&ldquo;I&apos;ve Paid — Send Screenshot&rdquo;</span>,
                attach your payment screenshot in the WhatsApp chat and send it. We verify the credit and
                confirm your order — this page updates automatically every few seconds.
              </>
            ) : (
              <>
                Tap <span className="font-semibold text-night-900">&ldquo;Send Order on WhatsApp&rdquo;</span> to get
                our UPI ID / QR code in chat. After paying, tap{" "}
                <span className="font-semibold text-night-900">&ldquo;I&apos;ve Paid — Send Screenshot&rdquo;</span>{" "}
                and attach your payment screenshot. We verify the credit and confirm your order — this page
                updates automatically every few seconds.
              </>
            )}
          </p>
        </div>

        {cancelError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{cancelError}</span>
          </div>
        )}

        {cancelToken && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-night-900/[0.07] pt-4">
            <span className="text-[11px] text-night-900/50">
              Changed your mind? Cancel the unpaid order to release the reserved stock.
            </span>
            <button
              type="button"
              onClick={cancelOrder}
              disabled={cancelling}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition-colors hover:border-red-300 hover:bg-red-100 disabled:opacity-50"
            >
              {cancelling ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              <span>{cancelling ? "Cancelling..." : "Cancel Unpaid Order"}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
