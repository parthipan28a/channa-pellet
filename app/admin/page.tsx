import React from "react";
import Link from "next/link";
import {
  getAllProducts,
  getAllOrders,
  getAllUsers,
} from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import { Package, ShoppingCart, Users, DollarSign, ArrowUpRight, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [products, orders, users] = await Promise.all([
    getAllProducts(false),
    getAllOrders(),
    getAllUsers(),
  ]);

  const totalSales = orders
    .filter((ord: any) => ord.orderStatus !== "Cancelled")
    .reduce((acc: number, ord: any) => acc + (ord.total || 0), 0);
  const pendingOrders = orders.filter((o: any) => o.orderStatus === "Pending" || o.orderStatus === "Confirmed").length;
  const lowStockProducts = products.filter((p: any) => (p.stock ?? 0) <= 15);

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
            <span className="text-xs text-slate-400 font-medium">Total Revenue</span>
            <div className="text-2xl font-black text-white mt-1">₹{totalSales}</div>
            <span className="text-[11px] text-emerald-400 font-bold mt-1 inline-block">COD &amp; Online</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Total Orders</span>
            <div className="text-2xl font-black text-white mt-1">{orders.length}</div>
            <span className="text-[11px] text-gold-400 font-bold mt-1 inline-block">
              {pendingOrders} To Process
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gold-500/10 text-gold-400 flex items-center justify-center">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Products Listed</span>
            <div className="text-2xl font-black text-white mt-1">{products.length}</div>
            <span className="text-[11px] text-aqua-neon font-bold mt-1 inline-block">Channa Pellet • 250g</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-aquatic-500/10 text-aqua-neon flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Registered Users</span>
            <div className="text-2xl font-black text-white mt-1">{users.length}</div>
            <span className="text-[11px] text-slate-400 font-bold mt-1 inline-block">Customer Accounts</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Low-Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-300">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400" />
            <span>
              <strong>Low Stock Alert:</strong>{" "}
              {lowStockProducts.map((p: any) => `${p.name} (${p.stock} left)`).join(", ")}
            </span>
          </div>
          <Link href="/admin/products" className="text-xs font-bold text-gold-400 hover:underline">
            Restock Now →
          </Link>
        </div>
      )}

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
                  <th className="pb-3">Order #</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-aquatic-800">
                {orders.slice(0, 5).map((ord: any) => (
                  <tr key={ord._id || ord.orderNumber} className="hover:bg-aquatic-800/40">
                    <td className="py-3 font-bold text-white">{ord.orderNumber}</td>
                    <td className="py-3">{ord.customer?.name}</td>
                    <td className="py-3">{ord.quantities} pkts</td>
                    <td className="py-3 font-bold text-gold-400">₹{ord.total}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-aquatic-800 text-aqua-neon border border-aqua-neon/30">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(ord.createdAt).toLocaleDateString()}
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
