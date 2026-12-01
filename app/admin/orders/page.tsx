"use client";

import React, { useState, useEffect, useMemo } from "react";
import { RefreshCw, Search, Eye, X, Package, MapPin } from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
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
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("search");
      if (q) setSearch(q);
    }
  }, []);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      const matchesStatus = statusFilter === "All" || ord.orderStatus === statusFilter;
      const matchesSearch =
        !q ||
        ord.orderNumber?.toLowerCase().includes(q) ||
        ord.customer?.name?.toLowerCase().includes(q) ||
        ord.customer?.email?.toLowerCase().includes(q) ||
        ord.customer?.phone?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        loadOrders();
        if (selectedOrder && (selectedOrder._id === orderId || selectedOrder.orderNumber === orderId)) {
          setSelectedOrder((prev: any) => (prev ? { ...prev, orderStatus: newStatus } : null));
        }
      }
    } catch {
      alert("Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Order Management</h1>
          <p className="text-xs text-slate-400 mt-1">View, search, filter, and update fulfillment statuses.</p>
        </div>
        <button
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-aquatic-800 text-slate-300 hover:text-white text-xs font-semibold w-fit"
          title="Refresh Orders"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order #, customer name, email, or phone..."
            className="w-full bg-aquatic-950 border border-aquatic-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-aqua-neon"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-semibold focus:outline-none focus:border-aqua-neon"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-[#050e1a] border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
            <tr>
              <th className="p-4">Order ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Method</th>
              <th className="p-4">Status</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-aquatic-800">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  {loading ? "Loading orders..." : "No matching orders found."}
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord) => (
                <tr key={ord._id || ord.orderNumber} className="hover:bg-aquatic-800/40">
                  <td className="p-4 font-bold text-white">{ord.orderNumber}</td>
                  <td className="p-4 font-medium">{ord.customer?.name}</td>
                  <td className="p-4 text-[11px]">
                    <div>{ord.customer?.email}</div>
                    <div className="text-slate-400">{ord.customer?.phone}</div>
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
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(ord)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-aquatic-800 text-aqua-neon hover:bg-aquatic-700 text-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-[#061122] border border-aquatic-700 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-aquatic-800 pb-3">
              <div>
                <h3 className="text-lg font-black text-white">Order {selectedOrder.orderNumber}</h3>
                <p className="text-[11px] text-slate-400">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg bg-aquatic-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs space-y-1.5 text-slate-300">
              <div className="flex items-center gap-1.5 font-bold text-aqua-neon">
                <MapPin className="w-3.5 h-3.5" /> Shipping &amp; Contact
              </div>
              <p><strong>Name:</strong> {selectedOrder.customer?.name}</p>
              <p><strong>Email:</strong> {selectedOrder.customer?.email}</p>
              <p><strong>Phone:</strong> {selectedOrder.customer?.phone}</p>
              <p>
                <strong>Address:</strong> {selectedOrder.customer?.address}, {selectedOrder.customer?.city},{" "}
                {selectedOrder.customer?.state} - {selectedOrder.customer?.pincode}
              </p>
              {selectedOrder.customer?.notes && (
                <p><strong>Notes:</strong> {selectedOrder.customer.notes}</p>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-gold-400">
                <Package className="w-3.5 h-3.5" /> Ordered Items
              </div>
              <div className="divide-y divide-aquatic-800 rounded-xl bg-aquatic-950/80 border border-aquatic-800 p-3">
                {(selectedOrder.products || []).map((item: any, i: number) => (
                  <div key={i} className="py-2 flex justify-between items-center">
                    <span>
                      {item.name} ({item.weight || "100g"}) × {item.quantity}
                    </span>
                    <span className="font-bold text-white">₹{item.price * item.quantity}</span>
                  </div>
                ))}
                <div className="pt-2 flex justify-between font-black text-white">
                  <span>Total ({selectedOrder.paymentMethod?.toUpperCase() || "COD"})</span>
                  <span className="text-gold-400">₹{selectedOrder.total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
