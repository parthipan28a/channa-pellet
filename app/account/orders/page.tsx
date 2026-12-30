import React from "react";
import Link from "next/link";
import { getUserOrders } from "@/lib/store";
import { getServerSessionUser } from "@/lib/session";
import BackButton from "@/components/BackButton";
import { Package, Truck } from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";
import { formatCurrency } from "@/lib/pricing";

export const dynamic = "force-dynamic";

function paymentBadge(order: any): { label: string; className: string } {
  if (order.paymentStatus === "completed") {
    return { label: "Paid", className: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" };
  }
  if (order.paymentStatus === "failed" || order.orderStatus === "Cancelled") {
    return { label: "Not Paid", className: "bg-red-500/10 text-red-500 border-red-500/30" };
  }
  return {
    label: order.paymentMethod === "cod" ? "Pay on Delivery" : "Payment Pending",
    className: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  };
}

export default async function AccountOrdersPage() {
  const user = await getServerSessionUser();

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 space-y-6">
        <BackButton />
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">Sign In Required</h2>
          <p className="text-xs text-slate-400">Please sign in to view your order history.</p>
          <Link href="/login" className="btn-primary py-2.5 px-6 text-xs font-bold uppercase tracking-wider inline-flex">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const orders = await getUserOrders(user.userId, user.email);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <BackButton className="mb-4" />
        <h1 className="text-2xl font-black text-white">Your Orders</h1>
        <p className="text-xs text-slate-400">Track current and past deliveries</p>
      </div>

      {orders.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-4">
          <Package className="w-12 h-12 text-aquatic-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No orders found</h3>
          <p className="text-xs text-slate-400">You haven&apos;t placed any orders yet.</p>
          <Link href="/shop" className="btn-primary py-2 px-6 text-xs uppercase tracking-wider font-bold inline-flex">
            Explore Channa Pellet
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord: any) => {
            const pay = paymentBadge(ord);
            return (
              <div
                key={ord._id || ord.orderNumber}
                className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-aquatic-800 pb-3 text-xs">
                  <div>
                    <span className="text-slate-400">Order ID: </span>
                    <span className="font-bold text-white">{ord.orderNumber}</span>
                    <span className="text-slate-500 ml-3">
                      {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        ord.orderStatus === "Cancelled"
                          ? "bg-red-500/10 text-red-500 border-red-500/30"
                          : "bg-aquatic-800 text-aqua-neon border-aqua-neon/30"
                      }`}
                    >
                      {ord.orderStatus || "Confirmed"}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${pay.className}`}>
                      {pay.label}
                    </span>
                    <span className="font-black text-gold-400 text-sm">
                      {formatCurrency(ord.total)}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-aquatic-800/60">
                  {(ord.products || []).map((p: any, idx: number) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        { }
                        <img
                          src={getProductImageSrc(p.image)}
                          alt={p.name}
                          className={`w-10 h-10 ${getProductImageFit(p.image)} rounded bg-aquatic-950 p-1`}
                        />
                        <div>
                          <div className="font-bold text-white">{p.name}</div>
                          <div className="text-slate-400">
                            {p.weight} &bull; Qty: {p.quantity}
                          </div>
                        </div>
                      </div>
                      <span className="font-bold text-white">
                        {formatCurrency(Number(p.price) * Number(p.quantity))}
                      </span>
                    </div>
                  ))}
                </div>

                {ord.trackingNumber && (
                  <div className="flex items-center gap-2 text-xs text-slate-300 bg-aquatic-900/50 border border-aquatic-700/70 rounded-xl px-3 py-2">
                    <Truck className="w-4 h-4 text-aqua-neon flex-shrink-0" />
                    <span>
                      Tracking Number: <strong className="text-white">{ord.trackingNumber}</strong>
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-400 border-t border-aquatic-800 pt-3">
                  <span>
                    Payment: {ord.paymentMethod === "online" ? "Online (Razorpay)" : "Cash on Delivery"}
                  </span>
                  <Link
                    href={`/checkout/success/${encodeURIComponent(String(ord._id || ord.orderNumber))}`}
                    className="text-aqua-neon font-bold hover:underline"
                  >
                    View order details →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
