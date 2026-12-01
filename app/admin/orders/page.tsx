"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Truck, RefreshCw } from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        loadOrders();
      }
    } catch {
      alert("Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Order Management</h1>
          <p className="text-xs text-slate-400 mt-1">View, track, and update fulfillment statuses.</p>
        </div>
        <button
          onClick={loadOrders}
          className="p-2 rounded-xl bg-aquatic-800 text-slate-300 hover:text-white"
          title="Refresh Orders"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 overflow-hidden">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-[#050e1a] border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
            <tr>
              <th className="p-4">Order ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Address</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Method</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-aquatic-800">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No orders recorded yet.
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord._id || ord.orderNumber} className="hover:bg-aquatic-800/40">
                  <td className="p-4 font-bold text-white">{ord.orderNumber}</td>
                  <td className="p-4 font-medium">{ord.customer?.name}</td>
                  <td className="p-4 text-[11px]">
                    <div>{ord.customer?.email}</div>
                    <div className="text-slate-400">{ord.customer?.phone}</div>
                  </td>
                  <td className="p-4 text-[11px] max-w-[200px] truncate">
                    {ord.customer?.address}, {ord.customer?.city}, {ord.customer?.pincode}
                  </td>
                  <td className="p-4 font-black text-gold-400">₹{ord.total}</td>
                  <td className="p-4 uppercase font-bold text-[10px] text-aqua-neon">
                    {ord.paymentMethod || "COD"}
                  </td>
                  <td className="p-4">
                    <select
                      value={ord.orderStatus || "Pending"}
                      onChange={(e) => handleStatusChange(ord._id || ord.orderNumber, e.target.value)}
                      className="bg-aquatic-950 border border-aquatic-700 rounded-lg px-2.5 py-1 text-xs text-white font-semibold focus:outline-none focus:border-aqua-neon"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
