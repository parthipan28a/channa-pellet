import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { getUserOrders } from "@/lib/store";
import { verifyToken } from "@/lib/auth";
import BackButton from "@/components/BackButton";
import { Package } from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";

export const dynamic = "force-dynamic";

export default async function AccountOrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = token ? verifyToken(token) : null;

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
          {orders.map((ord: any) => (
            <div
              key={ord._id || ord.orderNumber}
              className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-aquatic-800 pb-3 text-xs">
                <div>
                  <span className="text-slate-400">Order ID: </span>
                  <span className="font-bold text-white">{ord.orderNumber}</span>
                  <span className="text-slate-500 ml-3">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-aquatic-800 text-aqua-neon border border-aqua-neon/30">
                    {ord.orderStatus || "Confirmed"}
                  </span>
                  <span className="font-black text-gold-400 text-sm">₹{ord.total}</span>
                </div>
              </div>

              <div className="divide-y divide-aquatic-800/60">
                {(ord.products || []).map((p: any, idx: number) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <img src={getProductImageSrc(p.image)} alt={p.name} className={`w-10 h-10 ${getProductImageFit(p.image)} rounded bg-aquatic-950 p-1`} />
                      <div>
                        <div className="font-bold text-white">{p.name}</div>
                        <div className="text-slate-400">{p.weight} &bull; Qty: {p.quantity}</div>
                      </div>
                    </div>
                    <span className="font-bold text-white">₹{p.price * p.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
