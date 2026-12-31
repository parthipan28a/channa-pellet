import React from "react";
import Link from "next/link";
import { getAllProducts, getAllOrders, getAllUsers } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import {
  Package,
  ShoppingCart,
  Users,
  IndianRupee,
  ArrowUpRight,
  AlertTriangle,
  Clock,
  Star,
} from "lucide-react";
import { LOW_STOCK_THRESHOLD, getPaymentMethodShortLabel } from "@/lib/constants";
import { formatCurrency } from "@/lib/pricing";

export const dynamic = "force-dynamic";

function isRealised(order: any): boolean {
  if (order.orderStatus === "Cancelled") return false;
  return (
    order.paymentStatus === "completed" ||
    (order.paymentMethod === "cod" && order.orderStatus === "Delivered")
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [products, orders, users] = await Promise.all([
    getAllProducts(true),
    getAllOrders(),
    getAllUsers(),
  ]);

  const realisedOrders = orders.filter(isRealised);
  const totalSales = realisedOrders.reduce((acc: number, ord: any) => acc + (Number(ord.total) || 0), 0);
  const pendingPayments = orders.filter(
    (o: any) => o.orderStatus !== "Cancelled" && o.paymentStatus === "pending"
  );
  const pendingPaymentsAmount = pendingPayments.reduce(
    (acc: number, o: any) => acc + (Number(o.total) || 0),
    0
  );
  const activeOrders = orders.filter(
    (o: any) => o.orderStatus === "Pending" || o.orderStatus === "Confirmed" || o.orderStatus === "Processing"
  ).length;
  const lowStockProducts = products.filter(
    (p: any) => p.isActive !== false && (Number(p.stock) || 0) <= LOW_STOCK_THRESHOLD
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Dashboard Overview</h1>
        <p className="text-xs text-slate-400 mt-1">Live metrics and store inventory</p>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Realised Revenue</span>
            <div className="text-2xl font-black text-white mt-1">{formatCurrency(totalSales)}</div>
            <span className="text-[11px] text-emerald-500 font-bold mt-1 inline-block">
              {realisedOrders.length} paid {realisedOrders.length === 1 ? "order" : "orders"}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Total Orders</span>
            <div className="text-2xl font-black text-white mt-1">{orders.length}</div>
            <span className="text-[11px] text-gold-400 font-bold mt-1 inline-block">
              {activeOrders} active to process
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gold-500/10 text-gold-400 flex items-center justify-center">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Pending Payments</span>
            <div className="text-2xl font-black text-white mt-1">{pendingPayments.length}</div>
            <span className="text-[11px] text-amber-600 font-bold mt-1 inline-block">
              {formatCurrency(pendingPaymentsAmount)} awaiting
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Registered Users</span>
            <div className="text-2xl font-black text-white mt-1">{users.length}</div>
            <span className="text-[11px] text-slate-400 font-bold mt-1 inline-block">
              {products.length} products listed
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(lowStockProducts.length > 0 || pendingPayments.length > 0) && (
        <div className="space-y-3">
          {lowStockProducts.length > 0 && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-amber-700">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-500" />
                <span>
                  <strong>Low Stock Alert (≤ {LOW_STOCK_THRESHOLD} units):</strong>{" "}
                  {lowStockProducts.map((p: any) => `${p.name} (${p.stock} left)`).join(", ")}
                </span>
              </div>
              <Link href="/admin/products" className="text-xs font-bold text-gold-500 hover:underline whitespace-nowrap">
                Restock Now →
              </Link>
            </div>
          )}
          {pendingPayments.length > 0 && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-amber-700">
                <Clock className="w-4 h-4 flex-shrink-0 text-amber-500" />
                <span>
                  <strong>Pending Payments:</strong> {pendingPayments.length} order(s) worth{" "}
                  {formatCurrency(pendingPaymentsAmount)} are awaiting payment confirmation.
                </span>
              </div>
              <Link href="/admin/orders" className="text-xs font-bold text-gold-500 hover:underline whitespace-nowrap">
                Review Orders →
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/products"
          className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 hover:border-aqua-neon/50 transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-aqua-neon/10 text-aqua-neon flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Products &amp; Stock</div>
            <div className="text-[11px] text-slate-400">Prices, inventory, visibility</div>
          </div>
        </Link>
        <Link
          href="/admin/reviews"
          className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 hover:border-aqua-neon/50 transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-gold-500/10 text-gold-500 flex items-center justify-center">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Reviews Moderation</div>
            <div className="text-[11px] text-slate-400">Approve or remove customer reviews</div>
          </div>
        </Link>
        <Link
          href="/admin/orders"
          className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 hover:border-aqua-neon/50 transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Orders &amp; Payments</div>
            <div className="text-[11px] text-slate-400">Status, tracking, refunds</div>
          </div>
        </Link>
      </div>

      {/* Recent Orders Overview */}
      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs text-aqua-neon font-bold flex items-center gap-1 hover:underline">
            <span>View All</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No orders recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="pb-3 pr-3">Order #</th>
                  <th className="pb-3 pr-3">Customer</th>
                  <th className="pb-3 pr-3">Items</th>
                  <th className="pb-3 pr-3">Total</th>
                  <th className="pb-3 pr-3">Payment</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-aquatic-800">
                {orders.slice(0, 5).map((ord: any) => (
                  <tr key={ord._id || ord.orderNumber} className="hover:bg-aquatic-800/40">
                    <td className="py-3 pr-3 font-bold text-white">{ord.orderNumber}</td>
                    <td className="py-3 pr-3">{ord.customer?.name}</td>
                    <td className="py-3 pr-3">{ord.quantities} pkts</td>
                    <td className="py-3 pr-3 font-bold text-gold-400">{formatCurrency(ord.total)}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          ord.paymentStatus === "completed"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                            : ord.paymentStatus === "failed"
                              ? "bg-red-500/10 text-red-500 border-red-500/30"
                              : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                        }`}
                      >
                        {getPaymentMethodShortLabel(ord.paymentMethod)} · {ord.paymentStatus || "pending"}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-aquatic-800 text-aqua-neon border border-aqua-neon/30">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
