"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  Eye,
  X,
  Package,
  MapPin,
  CreditCard,
  Truck,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  getPaymentMethodLabel,
  getPaymentMethodShortLabel,
  isPrepaidPaymentMethod,
  ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
} from "@/lib/constants";
import { formatCurrency } from "@/lib/pricing";

const STATUS_OPTIONS: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function paymentBadgeClass(order: any): string {
  if (order.paymentStatus === "completed") {
    return "bg-emerald-500/10 text-emerald-600 border-emerald-500/30";
  }
  if (order.paymentStatus === "failed") {
    return "bg-red-500/10 text-red-500 border-red-500/30";
  }
  return "bg-amber-500/10 text-amber-600 border-amber-500/30";
}

function allowedStatuses(current: OrderStatus): OrderStatus[] {
  const next = ORDER_STATUS_TRANSITIONS[current] || [];
  return [current, ...next.filter((s) => s !== current)];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>("Pending");
  const [draftTracking, setDraftTracking] = useState("");
  const [draftPaymentRef, setDraftPaymentRef] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to load orders.");
      }
      setOrders(data.orders || []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load orders.");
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

  const selectedOrder = useMemo(
    () => orders.find((o) => String(o._id) === selectedId) || null,
    [orders, selectedId]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      const matchesStatus = statusFilter === "All" || ord.orderStatus === statusFilter;
      const matchesPayment = paymentFilter === "All" || ord.paymentStatus === paymentFilter;
      const matchesSearch =
        !q ||
        ord.orderNumber?.toLowerCase().includes(q) ||
        ord.customer?.name?.toLowerCase().includes(q) ||
        ord.customer?.email?.toLowerCase().includes(q) ||
        ord.customer?.phone?.toLowerCase().includes(q) ||
        ord.razorpayPaymentId?.toLowerCase().includes(q);
      return matchesStatus && matchesPayment && matchesSearch;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const openOrder = (ord: any) => {
    setSelectedId(String(ord._id));
    setDraftStatus((ord.orderStatus || "Pending") as OrderStatus);
    setDraftTracking(ord.trackingNumber || "");
    setDraftPaymentRef(ord.paymentReference || "");
    setActionError("");
    setNotice("");
  };

  const closeOrder = () => {
    if (saving) return;
    setSelectedId(null);
    setActionError("");
    setNotice("");
  };

  const sendUpdate = async (
    order: any,
    payload: Record<string, unknown>,
    successMessage: string
  ): Promise<boolean> => {
    setSaving(true);
    setActionError("");
    setNotice("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(String(order._id || order.orderNumber))}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data.error || "Failed to update order.");
        return false;
      }
      setOrders((prev) =>
        prev.map((o) =>
          String(o._id) === String(data.order._id) || o.orderNumber === data.order.orderNumber
            ? data.order
            : o
        )
      );
      setDraftStatus((data.order.orderStatus || "Pending") as OrderStatus);
      setDraftTracking(data.order.trackingNumber || "");
      setDraftPaymentRef(data.order.paymentReference || "");
      setNotice(successMessage);
      return true;
    } catch {
      setActionError("Network error. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const confirmCancellation = (order: any): boolean => {
    if (order.orderStatus === "Cancelled") return true;
    if (isPrepaidPaymentMethod(order.paymentMethod) && order.paymentStatus === "completed") {
      const how =
        order.paymentMethod === "online"
          ? "attempt a full refund via Razorpay"
          : "flag the payment for a manual UPI refund";
      return window.confirm(
        `Order ${order.orderNumber} is already paid (${formatCurrency(order.total)}). Cancelling it will ${how} and release reserved stock. Continue?`
      );
    }
    return window.confirm(
      `Cancel order ${order.orderNumber}? Reserved stock will be released. This cannot be undone.`
    );
  };

  const handleQuickStatusChange = async (order: any, newStatus: OrderStatus) => {
    if (newStatus === order.orderStatus) return;
    if (newStatus === "Cancelled" && !confirmCancellation(order)) return;
    await sendUpdate(order, { status: newStatus }, `Order ${order.orderNumber} moved to ${newStatus}.`);
  };

  const handleSaveChanges = async (order: any) => {
    const payload: Record<string, unknown> = {};
    const currentStatus = (order.orderStatus || "Pending") as OrderStatus;

    if (draftStatus !== currentStatus) {
      const allowed = allowedStatuses(currentStatus);
      if (!allowed.includes(draftStatus)) {
        setActionError(`Cannot change status from ${currentStatus} to ${draftStatus}.`);
        return;
      }
      if (draftStatus === "Cancelled" && !confirmCancellation(order)) return;
      payload.status = draftStatus;
    }

    const nextTracking = draftTracking.trim();
    if (nextTracking !== String(order.trackingNumber || "")) {
      payload.trackingNumber = nextTracking;
    }

    if (Object.keys(payload).length === 0) {
      setNotice("No changes to save.");
      return;
    }

    await sendUpdate(order, payload, "Order updated successfully.");
  };

  const handleMarkRefundCompleted = async (order: any) => {
    const channel =
      order.paymentMethod === "whatsapp" ? "to the customer's UPI account" : "in Razorpay";
    if (
      !window.confirm(
        `Mark the refund for order ${order.orderNumber} as completed? Only do this after you have actually refunded the amount ${channel}.`
      )
    ) {
      return;
    }
    await sendUpdate(order, { refundStatus: "completed" }, "Refund marked as completed.");
  };

  const handleMarkPaid = async (order: any) => {
    const ref = draftPaymentRef.trim();
    const where =
      order.paymentMethod === "whatsapp"
        ? "your UPI / bank account"
        : "your Razorpay account";
    if (
      !window.confirm(
        `Mark order ${order.orderNumber} (${formatCurrency(order.total)}) as paid? Only do this after you have received the payment in ${where}.${
          ref ? `\nUPI / Transaction reference: ${ref}` : ""
        }`
      )
    ) {
      return;
    }
    const payload: Record<string, unknown> = { paymentStatus: "completed" };
    if (ref !== String(order.paymentReference || "")) {
      payload.paymentReference = ref;
    }
    await sendUpdate(order, payload, "Order marked as paid.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Order Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            View orders, confirm payments, add tracking and update fulfillment statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-aquatic-800 text-slate-300 hover:text-white text-xs font-semibold w-fit"
          title="Refresh Orders"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loadError && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order #, customer, email, phone, or payment ID..."
            className="w-full bg-aquatic-950 border border-aquatic-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-aqua-neon"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by order status"
          className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-semibold focus:outline-none focus:border-aqua-neon"
        >
          <option value="All">All Order Statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          aria-label="Filter by payment status"
          className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-semibold focus:outline-none focus:border-aqua-neon"
        >
          <option value="All">All Payment Statuses</option>
          <option value="pending">Payment Pending</option>
          <option value="completed">Paid</option>
          <option value="failed">Payment Failed</option>
        </select>
      </div>

      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-[#F5F0E4] border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
            <tr>
              <th className="p-4">Order ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Payment</th>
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
              filteredOrders.map((ord) => {
                const currentStatus = (ord.orderStatus || "Pending") as OrderStatus;
                return (
                  <tr key={ord._id || ord.orderNumber} className="hover:bg-aquatic-800/40 align-top">
                    <td className="p-4 font-bold text-white whitespace-nowrap">{ord.orderNumber}</td>
                    <td className="p-4 font-medium">
                      {ord.customer?.name}
                      <div className="text-[10px] text-slate-500 font-normal">
                        {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString("en-IN") : ""}
                      </div>
                    </td>
                    <td className="p-4 text-[11px]">
                      <div>{ord.customer?.email}</div>
                      <div className="text-slate-400">{ord.customer?.phone}</div>
                    </td>
                    <td className="p-4 font-black text-gold-400 whitespace-nowrap">
                      {formatCurrency(ord.total)}
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <span className="block uppercase font-bold text-[10px] text-aqua-neon">
                          {getPaymentMethodShortLabel(ord.paymentMethod)}
                        </span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${paymentBadgeClass(ord)}`}
                        >
                          {ord.paymentStatus || "pending"}
                        </span>
                        {ord.refundStatus && ord.refundStatus !== "none" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-purple-500/10 text-purple-500 border-purple-500/30">
                            <RotateCcw className="w-2.5 h-2.5" /> Refund {ord.refundStatus}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <select
                        value={currentStatus}
                        disabled={saving}
                        onChange={(e) => handleQuickStatusChange(ord, e.target.value as OrderStatus)}
                        aria-label={`Order status for ${ord.orderNumber}`}
                        className="bg-aquatic-950 border border-aquatic-700 rounded-lg px-2.5 py-1 text-xs text-white font-semibold focus:outline-none focus:border-aqua-neon disabled:opacity-50"
                      >
                        {allowedStatuses(currentStatus).map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => openOrder(ord)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-aquatic-800 text-aqua-neon hover:bg-aquatic-700 text-xs font-semibold whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.orderNumber}`}
        >
          <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-aquatic-850 border border-aquatic-700 p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-aquatic-800 pb-3">
              <div>
                <h3 className="text-lg font-black text-white">
                  Order {selectedOrder.orderNumber}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {selectedOrder.createdAt
                    ? new Date(selectedOrder.createdAt).toLocaleString("en-IN")
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={closeOrder}
                aria-label="Close order details"
                className="p-1.5 rounded-lg bg-aquatic-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-red-500 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}
            {notice && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-600 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            {/* Customer & Shipping */}
            <div className="text-xs space-y-1.5 text-slate-300">
              <div className="flex items-center gap-1.5 font-bold text-aqua-neon">
                <MapPin className="w-3.5 h-3.5" /> Shipping &amp; Contact
              </div>
              <p><strong>Name:</strong> {selectedOrder.customer?.name}</p>
              <p><strong>Email:</strong> {selectedOrder.customer?.email}</p>
              <p><strong>Phone:</strong> {selectedOrder.customer?.phone}</p>
              <p>
                <strong>Address:</strong> {selectedOrder.customer?.address},{" "}
                {selectedOrder.customer?.city}, {selectedOrder.customer?.state} -{" "}
                {selectedOrder.customer?.pincode}
              </p>
              {selectedOrder.customer?.notes && (
                <p><strong>Notes:</strong> {selectedOrder.customer.notes}</p>
              )}
            </div>

            {/* Items */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-gold-400">
                <Package className="w-3.5 h-3.5" /> Ordered Items
              </div>
              <div className="divide-y divide-aquatic-800 rounded-xl bg-aquatic-950/80 border border-aquatic-800 p-3">
                {(selectedOrder.products || []).map((item: any, i: number) => (
                  <div key={i} className="py-2 flex justify-between items-center gap-3">
                    <span>
                      {item.name} ({item.weight || "250g"}) × {item.quantity}
                    </span>
                    <span className="font-bold text-white whitespace-nowrap">
                      {formatCurrency(Number(item.price) * Number(item.quantity))}
                    </span>
                  </div>
                ))}
                <div className="pt-2 space-y-1 text-slate-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      {Number(selectedOrder.shipping) === 0
                        ? "FREE"
                        : formatCurrency(selectedOrder.shipping)}
                    </span>
                  </div>
                </div>
                <div className="pt-2 flex justify-between font-black text-white text-sm">
                  <span>Total ({getPaymentMethodShortLabel(selectedOrder.paymentMethod)})</span>
                  <span className="text-gold-400">{formatCurrency(selectedOrder.total)}</span>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-emerald-600">
                <CreditCard className="w-3.5 h-3.5" /> Payment
              </div>
              <div className="rounded-xl bg-aquatic-950/80 border border-aquatic-800 p-3 space-y-1.5 text-slate-300">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Method:{" "}
                    <strong className="text-white uppercase">
                      {getPaymentMethodLabel(selectedOrder.paymentMethod)}
                    </strong>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${paymentBadgeClass(selectedOrder)}`}
                  >
                    {selectedOrder.paymentStatus || "pending"}
                  </span>
                </div>
                {selectedOrder.razorpayOrderId && (
                  <p>
                    Razorpay Order:{" "}
                    <span className="font-mono text-[11px]">{selectedOrder.razorpayOrderId}</span>
                  </p>
                )}
                {selectedOrder.razorpayPaymentId && (
                  <p>
                    Razorpay Payment:{" "}
                    <span className="font-mono text-[11px]">{selectedOrder.razorpayPaymentId}</span>
                  </p>
                )}
                {selectedOrder.paymentReference && (
                  <p>
                    UPI / Txn Reference:{" "}
                    <span className="font-mono text-[11px]">{selectedOrder.paymentReference}</span>
                  </p>
                )}
                {selectedOrder.paidAt && (
                  <p>
                    Paid at: {new Date(selectedOrder.paidAt).toLocaleString("en-IN")}
                  </p>
                )}
                {selectedOrder.paymentError && (
                  <p className="text-red-500">
                    Payment note: {selectedOrder.paymentError}
                  </p>
                )}
                {selectedOrder.refundStatus && selectedOrder.refundStatus !== "none" && (
                  <p className="text-purple-600">
                    Refund: <strong className="capitalize">{selectedOrder.refundStatus}</strong>
                    {selectedOrder.refundId ? ` (${selectedOrder.refundId})` : ""}
                    {selectedOrder.refundStatus === "pending"
                      ? selectedOrder.paymentMethod === "whatsapp"
                        ? " — refund the amount back to the customer's UPI and then mark it completed."
                        : " — process the refund manually from the Razorpay dashboard if needed."
                      : ""}
                  </p>
                )}
                {(selectedOrder.refundStatus === "pending" ||
                  selectedOrder.refundStatus === "failed") && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleMarkRefundCompleted(selectedOrder)}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-600 border border-purple-500/30 hover:bg-purple-500/20 text-xs font-bold disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Mark Refund Completed</span>
                  </button>
                )}
                {selectedOrder.paymentMethod === "whatsapp" &&
                  selectedOrder.paymentStatus !== "completed" &&
                  selectedOrder.orderStatus !== "Cancelled" && (
                    <div className="pt-2 space-y-1">
                      <label
                        htmlFor="order-payment-ref"
                        className="block text-slate-300 font-semibold"
                      >
                        UPI Transaction ID / UTR (optional)
                      </label>
                      <input
                        id="order-payment-ref"
                        type="text"
                        value={draftPaymentRef}
                        disabled={saving}
                        maxLength={80}
                        onChange={(e) => setDraftPaymentRef(e.target.value)}
                        placeholder="e.g. 436712345678 — check your UPI app / bank statement"
                        className="w-full bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-aqua-neon"
                      />
                      <p className="text-[11px] text-slate-400">
                        Verify the payment in your UPI app / bank account (amount + order note{" "}
                        {selectedOrder.orderNumber}), optionally paste the UTR above, then mark the
                        order as paid. The order moves to Confirmed automatically.
                      </p>
                    </div>
                  )}
                {selectedOrder.paymentStatus !== "completed" &&
                  selectedOrder.orderStatus !== "Cancelled" && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleMarkPaid(selectedOrder)}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 hover:bg-emerald-500/25 text-xs font-bold disabled:opacity-50"
                    >
                      {saving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Mark as Paid</span>
                    </button>
                  )}
              </div>
            </div>

            {/* Fulfillment */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-gold-400">
                <Truck className="w-3.5 h-3.5" /> Fulfillment
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="order-status" className="block text-slate-300 font-semibold mb-1">
                    Order Status
                  </label>
                  <select
                    id="order-status"
                    value={draftStatus}
                    disabled={saving}
                    onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                    className="w-full bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-aqua-neon"
                  >
                    {allowedStatuses((selectedOrder.orderStatus || "Pending") as OrderStatus).map(
                      (status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label htmlFor="order-tracking" className="block text-slate-300 font-semibold mb-1">
                    Tracking Number
                  </label>
                  <input
                    id="order-tracking"
                    type="text"
                    value={draftTracking}
                    disabled={saving}
                    maxLength={80}
                    onChange={(e) => setDraftTracking(e.target.value)}
                    placeholder="Courier / AWB tracking number"
                    className="w-full bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>
              </div>
              {draftStatus === "Delivered" && selectedOrder.paymentMethod === "cod" && selectedOrder.paymentStatus !== "completed" && (
                <p className="text-[11px] text-slate-400">
                  Marking a COD order as Delivered also records the payment as collected.
                </p>
              )}
              {draftStatus === "Cancelled" && (
                <p className="text-[11px] text-amber-600">
                  Cancelling releases reserved stock. For paid Razorpay orders a full refund is
                  attempted automatically; for paid WhatsApp/UPI orders (or if the gateway refund
                  fails) the refund is flagged for manual completion.
                </p>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveChanges(selectedOrder)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-bold text-xs disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
