"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";

type Filter = "pending" | "approved" | "all";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<Filter>("pending");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/reviews", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to load reviews.");
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const flash = (text: string) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 3000);
  };

  const filtered = useMemo(() => {
    if (filter === "pending") return reviews.filter((r) => !r.isApproved);
    if (filter === "approved") return reviews.filter((r) => r.isApproved);
    return reviews;
  }, [reviews, filter]);

  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  const setApproval = async (review: any, isApproved: boolean) => {
    setBusyId(String(review._id));
    setError("");
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(String(review._id))}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isApproved }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to update review.");
        return;
      }
      setReviews((prev) =>
        prev.map((r) => (String(r._id) === String(review._id) ? data.review : r))
      );
      flash(isApproved ? "Review approved and published." : "Review hidden from storefront.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const removeReview = async (review: any) => {
    if (!window.confirm("Delete this review permanently?")) return;
    setBusyId(String(review._id));
    setError("");
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(String(review._id))}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to delete review.");
        return;
      }
      setReviews((prev) => prev.filter((r) => String(r._id) !== String(review._id)));
      flash("Review deleted.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Reviews Moderation</h1>
          <p className="text-xs text-slate-400 mt-1">
            Approve customer reviews before they appear on the storefront. Only approved reviews
            count towards product ratings.
          </p>
        </div>
        <button
          type="button"
          onClick={loadReviews}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-aquatic-800 text-slate-300 hover:text-white text-xs font-semibold w-fit disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-600 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-500 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "pending", label: `Pending (${pendingCount})` },
            { key: "approved", label: "Approved" },
            { key: "all", label: `All (${reviews.length})` },
          ] as { key: Filter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
              filter === tab.key
                ? "bg-gold-500/15 text-gold-400 border-gold-500/40"
                : "bg-aquatic-850 text-slate-300 border-aquatic-700 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && reviews.length === 0 ? (
        <div className="p-10 text-center text-xs text-slate-400 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-aqua-neon" />
          Loading reviews...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center text-xs text-slate-400 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80">
          {filter === "pending" ? "No reviews waiting for approval." : "No reviews found."}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => {
            const busy = busyId === String(review._id);
            return (
              <div
                key={String(review._id)}
                className="p-5 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-white text-sm">{review.userName}</span>
                      <span className="text-slate-500">{review.userEmail}</span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">
                          <ShieldCheck className="w-3 h-3" /> Verified Purchase
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1 text-gold-400">
                        <Star className="w-3.5 h-3.5 fill-gold-400" />
                        {review.rating} / 5
                      </span>
                      <span>Product: {review.product}</span>
                      {review.createdAt && (
                        <span>{new Date(review.createdAt).toLocaleString("en-IN")}</span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border w-fit ${
                      review.isApproved
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                        : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                    }`}
                  >
                    {review.isApproved ? "Approved" : "Pending Approval"}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">&ldquo;{review.comment}&rdquo;</p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {review.isApproved ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setApproval(review, false)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 border border-amber-500/30 hover:bg-amber-500/20 text-xs font-bold disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>Unpublish</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setApproval(review, true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Approve &amp; Publish</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => removeReview(review)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20 text-xs font-bold disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
