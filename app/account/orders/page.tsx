import React from "react";
import Link from "next/link";
import { getUserOrders } from "@/lib/store";
import { getServerSessionUser } from "@/lib/session";
import BackButton from "@/components/BackButton";
import { Package, Truck, ArrowRight, ShoppingBag, CheckCircle2, Clock, XCircle, MapPin } from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";
import { formatCurrency } from "@/lib/pricing";
import { getPaymentMethodLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

function paymentBadge(order: any): { label: string; className: string } {
  if (order.paymentStatus === "completed") {
    return { label: "Paid", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  }
  if (order.paymentStatus === "failed" || order.orderStatus === "Cancelled") {
    return { label: "Not Paid", className: "bg-red-50 text-red-700 border-red-200" };
  }
  return {
    label: order.paymentMethod === "cod" ? "Pay on Delivery" : "Payment Pending",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  };
}

function statusIcon(status: string) {
  if (status === "Cancelled") return XCircle;
  if (status === "Delivered") return CheckCircle2;
  if (status === "Pending") return Clock;
  return Truck;
}

export default async function AccountOrdersPage() {
  const user = await getServerSessionUser();

  if (!user) {
    return (
      <div className="shell max-w-md space-y-6 px-4 py-16 sm:py-24">
        <BackButton />
        <div className="rounded-[32px] border border-night-900/[0.07] bg-white px-6 py-12 text-center shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)]">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-brass-400/30 bg-brass-100 text-brass-700">
            <Package className="h-7 w-7" />
          </span>
          <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-night-900">
            Sign In Required
          </h2>
          <p className="mt-2 text-sm text-night-900/60">Please sign in to view your order history.</p>
          <Link href="/login" className="btn-primary mt-6 px-7 py-3 text-sm">
            Sign In <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const orders = await getUserOrders(user.userId, user.email);

  return (
    <div className="shell max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div>
        <BackButton className="mb-6" />
        <span className="eyebrow eyebrow-light">
          <Package className="h-3.5 w-3.5 text-brass-600" /> Order history
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-night-900 sm:text-5xl">
          Your <span className="italic text-brass-600">Orders</span>
        </h1>
        <p className="mt-2 text-sm text-night-900/60">Track current and past deliveries</p>
      </div>

      {orders.length === 0 ? (
        <div className="relative overflow-hidden rounded-[36px] border border-night-900/[0.07] bg-white px-6 py-14 text-center shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)] sm:px-12">
          <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-80 -translate-x-1/2 rounded-full bg-brass-300/25 blur-3xl" aria-hidden="true" />
          <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-dashed border-brass-500/40 bg-brass-100/60 text-brass-700">
            <Package className="h-9 w-9" />
          </span>
          <h3 className="relative mt-5 font-display text-2xl font-semibold text-night-900">No orders found</h3>
          <p className="relative mx-auto mt-2 max-w-sm text-sm text-night-900/60">
            You haven&apos;t placed any orders yet.
          </p>
          <Link href="/shop" className="btn-gold relative mt-6 px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider">
            <ShoppingBag className="h-4 w-4" /> Explore Channa Pellet
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord: any) => {
            const pay = paymentBadge(ord);
            const StatusIcon = statusIcon(ord.orderStatus || "Confirmed");
            const orderHref = `/checkout/success/${encodeURIComponent(String(ord._id || ord.orderNumber))}`;
            return (
              <article
                key={ord._id || ord.orderNumber}
                className="group overflow-hidden rounded-[28px] border border-night-900/[0.07] bg-white shadow-[0_26px_54px_-46px_rgba(8,35,38,0.5)] transition-all duration-500 hover:border-brass-400/60 hover:shadow-[0_36px_64px_-38px_rgba(177,118,29,0.45)]"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-night-900/[0.07] bg-ivory-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-display text-base font-semibold text-night-900">{ord.orderNumber}</span>
                    <span className="h-1 w-1 rounded-full bg-night-900/20" aria-hidden="true" />
                    <span className="text-night-900/50">
                      {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                        ord.orderStatus === "Cancelled"
                          ? "border-red-200 bg-red-50 text-red-700"
                          : ord.orderStatus === "Delivered"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-night-900/10 bg-white text-night-900"
                      }`}
                    >
                      <StatusIcon className="h-3 w-3 text-brass-600" />
                      {ord.orderStatus || "Confirmed"}
                    </span>
                    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${pay.className}`}>
                      {pay.label}
                    </span>
                    <span className="font-display text-lg font-semibold text-brass-700">
                      {formatCurrency(ord.total)}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-night-900/[0.05] px-5 sm:px-6">
                  {(ord.products || []).map((p: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-night-900/[0.07] bg-ivory-50 p-1.5">
                          <img
                            src={getProductImageSrc(p.image)}
                            alt={p.name}
                            className={`h-full w-full ${getProductImageFit(p.image)}`}
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-bold text-night-900">{p.name}</div>
                          <div className="mt-0.5 text-xs text-night-900/50">
                            {p.weight} &bull; Qty: {p.quantity}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-display text-lg font-semibold text-night-900">
                        {formatCurrency(Number(p.price) * Number(p.quantity))}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 px-5 pb-5 sm:px-6">
                  {ord.trackingNumber && (
                    <div className="flex items-center gap-2 rounded-2xl border border-lagoon-500/25 bg-lagoon-400/10 px-4 py-2.5 text-xs text-night-900/75">
                      <Truck className="h-4 w-4 shrink-0 text-night-700" />
                      <span>
                        Tracking Number: <strong className="font-bold text-night-900">{ord.trackingNumber}</strong>
                      </span>
                    </div>
                  )}

                  {ord.customer?.address && (
                    <p className="flex items-start gap-1.5 text-xs text-night-900/50">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass-600" />
                      <span>
                        {ord.customer.name}, {ord.customer.address}, {ord.customer.city}, {ord.customer.state} -{" "}
                        {ord.customer.pincode}
                      </span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-night-900/[0.06] pt-3 text-xs text-night-900/55">
                    <span>Payment: {getPaymentMethodLabel(ord.paymentMethod)}</span>
                    <Link
                      href={orderHref}
                      className="inline-flex items-center gap-1.5 font-bold text-brass-700 transition-colors hover:text-brass-600"
                    >
                      View order details
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
