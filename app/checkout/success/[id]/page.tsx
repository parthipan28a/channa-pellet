import React from "react";
import Link from "next/link";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { getOrderById } from "@/lib/store";

export const dynamic = "force-dynamic";

interface SuccessPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderSuccessPage({ params }: SuccessPageProps) {
  const { id } = await params;
  const order = await getOrderById(id);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div>
        <h1 className="text-3xl font-black text-white">Order Confirmed!</h1>
        <p className="text-sm text-slate-300 mt-2">
          Thank you for ordering with CHANNA PELLET. Your fish food order is registered.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 text-left space-y-4 text-xs">
        <div className="flex justify-between border-b border-aquatic-800 pb-3">
          <span className="text-slate-400">Order Reference</span>
          <span className="font-bold text-aqua-neon">{order?.orderNumber || id}</span>
        </div>
        <div className="flex justify-between border-b border-aquatic-800 pb-3">
          <span className="text-slate-400">Payment Method</span>
          <span className="font-bold text-white uppercase">{order?.paymentMethod || "Cash on Delivery"}</span>
        </div>
        <div className="flex justify-between border-b border-aquatic-800 pb-3">
          <span className="text-slate-400">Total Amount</span>
          <span className="font-bold text-gold-400">₹{order?.total || 299}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Status</span>
          <span className="px-2 py-0.5 rounded bg-emerald-400/10 text-emerald-400 font-bold">
            {order?.orderStatus || "Confirmed"}
          </span>
        </div>
      </div>

      <div className="flex justify-center gap-4 pt-4">
        <Link href="/" className="btn-primary py-3 px-6 text-xs uppercase tracking-wider font-bold">
          Return to Home
        </Link>
        <Link href="/shop" className="btn-outline py-3 px-6 text-xs uppercase tracking-wider font-bold">
          Shop More
        </Link>
      </div>
    </div>
  );
}
