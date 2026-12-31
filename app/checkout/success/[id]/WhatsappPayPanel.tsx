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
} from "lucide-react";

interface WhatsappPayPanelProps {
  orderId: string;
  orderNumber: string;
  amountText: string;
  upiId: string;
  payeeName: string;
  upiUrl: string;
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
      className="p-6 rounded-2xl bg-aquatic-850/80 border-2 border-gold-400/60 space-y-5 text-xs"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-[#25D366]/15 border border-[#25D366]/50 flex items-center justify-center text-[#128C4A] flex-shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-black text-white">Pay {amountText} via UPI</h2>
          <p className="text-slate-300 mt-1">
            Order <span className="font-bold">{orderNumber}</span> is reserved for you. Complete the
            two steps below — your order is confirmed as soon as we receive the payment.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[auto,1fr] gap-5 items-start">
        {qrDataUrl && (
          <div className="rounded-2xl bg-white p-3 w-fit mx-auto sm:mx-0 border border-aquatic-700/60">
            <img
              src={qrDataUrl}
              alt={`UPI QR code to pay ${amountText} for order ${orderNumber}`}
              width={180}
              height={180}
              className="w-[180px] h-[180px]"
            />
            <p className="text-[10px] text-slate-700 text-center font-semibold mt-1 flex items-center justify-center gap-1">
              <QrCode className="w-3 h-3" /> Scan with any UPI app
            </p>
          </div>
        )}

        <div className="space-y-3">
          <div>
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-1.5">
              Step 1 · Pay to this UPI ID
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <code className="px-3 py-2 rounded-xl bg-aquatic-950 border border-aquatic-700 text-white font-mono text-[13px] break-all">
                {upiId}
              </code>
              <button
                type="button"
                onClick={() => copyValue(upiId, "upi")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-aquatic-950 text-white border border-aquatic-700 hover:border-gold-400 font-bold"
              >
                {copied === "upi" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied === "upi" ? "Copied" : "Copy UPI ID"}</span>
              </button>
            </div>
            <p className="text-slate-400 mt-2">
              Payee: <span className="font-semibold text-white">{payeeName}</span> &nbsp;·&nbsp; Amount:{" "}
              <button
                type="button"
                onClick={() => copyValue(amountText, "amount")}
                title="Copy amount"
                className="font-black text-white underline decoration-dotted underline-offset-2"
              >
                {amountText}
              </button>
              {copied === "amount" && <span className="text-emerald-600 font-semibold"> (copied)</span>}
            </p>
            <p className="text-slate-400 mt-1">
              Please pay the exact amount and add <span className="font-semibold text-white">{orderNumber}</span>{" "}
              in the payment note / remarks.
            </p>
          </div>

          <a
            href={upiUrl}
            className="btn-gold w-full sm:w-auto py-2.5 px-4 text-[11px] font-black uppercase tracking-wider"
          >
            <Smartphone className="w-4 h-4" />
            <span>Open UPI App · Pay {amountText}</span>
          </a>
          <p className="text-slate-500 text-[11px]">
            On mobile this opens GPay / PhonePe / Paytm with the amount pre-filled. On desktop, scan
            the QR code or copy the UPI ID into your UPI app.
          </p>
        </div>
      </div>

      <div className="border-t border-aquatic-700/60 pt-4 space-y-3">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
          Step 2 · Send the order &amp; payment screenshot on WhatsApp
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={whatsappOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#25D366] text-[#0b3d1f] font-black text-[11px] uppercase tracking-wider hover:bg-[#1fbe5b] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Order on WhatsApp</span>
          </a>
          <a
            href={whatsappPaidUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-[#173D2B] border-2 border-[#25D366] font-black text-[11px] uppercase tracking-wider hover:bg-[#eafbf0] transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>I&apos;ve Paid — Send Screenshot</span>
          </a>
        </div>
        <p className="text-slate-400 text-[11px] leading-relaxed">
          After paying, tap{" "}
          <span className="font-semibold text-white">&ldquo;I&apos;ve Paid — Send Screenshot&rdquo;</span>,
          attach your payment screenshot in the WhatsApp chat and send it. We verify the credit and
          confirm your order — this page updates automatically every few seconds.
        </p>
      </div>

      {cancelError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-red-600 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{cancelError}</span>
        </div>
      )}

      {cancelToken && (
        <div className="border-t border-aquatic-700/60 pt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-500 text-[11px]">
            Changed your mind? Cancel the unpaid order to release the reserved stock.
          </span>
          <button
            type="button"
            onClick={cancelOrder}
            disabled={cancelling}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-600 border border-red-500/30 hover:bg-red-500/20 font-bold disabled:opacity-50"
          >
            {cancelling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <XCircle className="w-3.5 h-3.5" />
            )}
            <span>{cancelling ? "Cancelling..." : "Cancel Unpaid Order"}</span>
          </button>
        </div>
      )}
    </section>
  );
}
