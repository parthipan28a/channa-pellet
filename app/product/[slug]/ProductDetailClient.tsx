"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Check,
  PackageCheck,
  Award,
  ChevronRight,
  Sparkles,
  Minus,
  Plus,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { useAuth } from "@/lib/authContext";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";
import { MAX_QTY_PER_ITEM } from "@/lib/pricing";
import { formatCurrency } from "@/lib/pricing";

interface ProductDetailClientProps {
  product: any;
  initialReviews: any[];
}

export default function ProductDetailClient({
  product,
  initialReviews,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, closeCart } = useCart();
  const { user } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string>(() => {
    const candidates = [
      product.image,
      ...(Array.isArray(product.additionalImages) ? product.additionalImages : []),
    ]
      .filter((image): image is string => typeof image === "string" && image.length > 0)
      .map(getProductImageSrc);
    return Array.from(new Set(candidates))[0] || getProductImageSrc();
  });
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"specs" | "feeding" | "reviews">("specs");

  // Reviews are real data: only approved reviews are returned by the server.
  const [reviews, setReviews] = useState<any[]>(initialReviews);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const stock = Math.max(0, Number(product.stock ?? 0));
  const inStock = stock > 0;
  const maxQty = inStock ? Math.min(MAX_QTY_PER_ITEM, stock) : 1;

  const rating = Number(product.rating || 0);
  const reviewCount = Number(product.reviewCount || 0);

  const imageCandidates = [
    product.image,
    ...(Array.isArray(product.additionalImages) ? product.additionalImages : []),
  ];
  const images = Array.from(
    new Set(
      imageCandidates
        .filter((image): image is string => typeof image === "string" && image.length > 0)
        .map(getProductImageSrc)
    )
  );
  if (images.length === 0) {
    images.push(getProductImageSrc());
  }

  const productBrand =
    typeof product.brand === "string" && product.brand.trim() ? product.brand : null;
  const productMrp =
    Number(product.originalPrice || product.mrp) > 0
      ? Number(product.originalPrice || product.mrp)
      : null;
  const specifications = Array.isArray(product.specifications) ? product.specifications : [];
  const ingredients = Array.isArray(product.ingredients)
    ? product.ingredients.filter((ingredient: unknown) => typeof ingredient === "string")
    : [];
  const feedingInstructions = Array.isArray(product.feedingInstructions)
    ? product.feedingInstructions.filter((item: unknown) => typeof item === "string")
    : [];

  const handleAddToCart = () => {
    if (!inStock) return;
    addToCart(product, Math.min(quantity, maxQty));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    addToCart(product, Math.min(quantity, maxQty));
    closeCart();
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewFeedback(null);

    if (!user) {
      setReviewFeedback({ type: "error", text: "Please sign in to write a review." });
      return;
    }
    if (reviewComment.trim().length < 10) {
      setReviewFeedback({
        type: "error",
        text: "Please write at least 10 characters about your experience.",
      });
      return;
    }

    setReviewSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: product.slug,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewFeedback({ type: "error", text: data.error || "Could not submit your review." });
        return;
      }
      setReviewComment("");
      setReviewRating(5);
      setReviewFeedback({
        type: "success",
        text: data.message || "Thanks! Your review will appear once approved.",
      });
      // Refresh the approved review list
      try {
        const listRes = await fetch(`/api/reviews?product=${encodeURIComponent(product.slug)}`, {
          cache: "no-store",
        });
        if (listRes.ok) {
          const listData = await listRes.json();
          if (Array.isArray(listData.reviews)) setReviews(listData.reviews);
        }
      } catch {
        // Non-critical
      }
    } catch {
      setReviewFeedback({ type: "error", text: "Network error. Please try again." });
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-8">
        <Link href="/" className="hover:text-aqua-neon">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/shop" className="hover:text-aqua-neon">Fish Food</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-white font-medium">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[2/3] rounded-2xl bg-gradient-to-b from-white to-[#F5F0E4] border border-[#D8CFB9] p-2 sm:p-4 flex items-center justify-center shadow-xl overflow-hidden group">
            <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-gold-500/20 text-gold-400 border border-gold-500/30">
              {product.weight || "250g"} Pack
            </div>
            { }
            <img
              src={selectedImage}
              alt={product.name}
              decoding="async"
              className="w-full h-full object-contain filter drop-shadow-[0_20px_35px_rgba(73,59,45,0.2)] transition-all duration-300"
            />
          </div>

          {/* Thumbnail list */}
          <div className="flex items-center gap-3">
            {images.map((img: string, idx: number) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImage(img)}
                aria-label={`View image ${idx + 1}`}
                className={`w-20 h-20 rounded-xl bg-aquatic-900 border p-2 flex items-center justify-center transition-all ${
                  selectedImage === img
                    ? "border-aqua-neon shadow-lg shadow-aqua-neon/20 scale-105"
                    : "border-aquatic-700 hover:border-aquatic-500 opacity-70 hover:opacity-100"
                }`}
              >
                { }
                <img src={img} alt="Thumbnail" className={`w-full h-full ${getProductImageFit(img)}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Right Product Buy Information */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aquatic-800 text-xs font-bold text-aqua-neon mb-2 border border-aquatic-700">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              <span>Channa (Snakehead) Specialized Formulation</span>
            </div>
            {productBrand && (
              <p className="text-xs font-bold uppercase tracking-widest text-gold-400 mb-2">
                {productBrand}
              </p>
            )}
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {product.name}
            </h1>
            <p className="text-sm font-semibold text-gold-400 mt-1">
              {product.tagline || "POWERFUL NUTRITION. HEALTHY CHANNA."}
            </p>
          </div>

          {/* Rating (real, from approved reviews only) */}
          <div className="flex items-center gap-2">
            <div className="flex text-gold-400" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    reviewCount > 0 && n <= Math.round(rating)
                      ? "fill-gold-400 text-gold-400"
                      : "text-[#D8CFB9]"
                  }`}
                />
              ))}
            </div>
            {reviewCount > 0 ? (
              <>
                <span className="text-sm font-bold text-white">{rating.toFixed(1)}</span>
                <span className="text-xs text-slate-400">
                  ({reviewCount} customer {reviewCount === 1 ? "review" : "reviews"})
                </span>
              </>
            ) : (
              <span className="text-xs text-slate-400">No reviews yet — be the first to review</span>
            )}
          </div>

          {/* Price Box */}
          <div className="p-4 rounded-xl bg-aquatic-850/80 border border-aquatic-700/80 flex flex-col sm:flex-row sm:items-baseline gap-3">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">Selling price</span>
              <span className="text-3xl font-black text-white">{formatCurrency(product.price)}</span>
              {productMrp !== null && productMrp > Number(product.price) && (
                <span className="block text-xs font-medium text-slate-400">
                  MRP <span className="line-through">{formatCurrency(productMrp)}</span>
                </span>
              )}
            </div>
            <span
              className={`text-xs font-bold sm:ml-auto px-2 py-1 rounded ${
                inStock
                  ? "text-emerald-400 bg-emerald-400/10"
                  : "text-red-500 bg-red-500/10"
              }`}
            >
              {inStock
                ? stock <= 15
                  ? `Only ${stock} left in stock`
                  : `In Stock (${stock} units available)`
                : "Out of Stock"}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-slate-300 leading-relaxed">{product.description}</p>

          {/* Quantity and Actions */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Quantity:
              </span>
              <div className="flex items-center border border-aquatic-700 rounded-xl bg-aquatic-950 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, Math.min(q, maxQty) - 1))}
                  disabled={!inStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-3 text-slate-400 hover:text-white hover:bg-aquatic-800 transition-colors disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold text-white">
                  {Math.min(quantity, maxQty)}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, Math.min(q, maxQty) + 1))}
                  disabled={!inStock || quantity >= maxQty}
                  aria-label="Increase quantity"
                  className="p-3 text-slate-400 hover:text-white hover:bg-aquatic-800 transition-colors disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-slate-400">
                Total:{" "}
                <strong className="text-white">
                  {formatCurrency(Number(product.price) * Math.min(quantity, maxQty))}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className={`py-4 px-6 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                  added
                    ? "bg-emerald-500 text-black shadow-emerald-500/30"
                    : "btn-primary shadow-aqua-neon/30"
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="py-4 px-6 rounded-xl font-black text-sm uppercase tracking-wider btn-gold flex items-center justify-center gap-2 shadow-lg shadow-gold-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>

          {/* Guarantee Badges */}
          <div className="pt-4 grid grid-cols-2 gap-3 text-xs border-t border-aquatic-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <PackageCheck className="w-4 h-4 text-aqua-neon" />
              <span>250g Airtight Resealable Pack</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Safe Aquarium Formula</span>
            </div>
          </div>
        </div>
      </div>

      {/* Details Tabs Section: Specs, Feeding, Reviews */}
      <div className="mt-16 pt-8 border-t border-aquatic-800">
        <div className="flex flex-wrap border-b border-aquatic-800 gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={() => setActiveTab("specs")}
            className={`pb-4 text-sm font-bold tracking-wide transition-all ${
              activeTab === "specs"
                ? "text-aqua-neon border-b-2 border-aqua-neon"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Specifications
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("feeding")}
            className={`pb-4 text-sm font-bold tracking-wide transition-all ${
              activeTab === "feeding"
                ? "text-aqua-neon border-b-2 border-aqua-neon"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Feeding Instructions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`pb-4 text-sm font-bold tracking-wide transition-all ${
              activeTab === "reviews"
                ? "text-aqua-neon border-b-2 border-aqua-neon"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Customer Reviews ({reviews.length})
          </button>
        </div>

        <div className="py-8">
          {activeTab === "specs" && (
            <div className="max-w-3xl rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 p-6">
              {specifications.length > 0 ? (
                <>
                  <h3 className="text-base font-bold text-white mb-4">Product Specifications</h3>
                  <div className="divide-y divide-aquatic-800 text-xs">
                    {specifications.map((spec: any, i: number) => (
                      <div key={i} className="py-3 flex justify-between gap-6">
                        <span className="text-slate-400 font-medium">{spec.key}</span>
                        <span className="text-white font-semibold text-right">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-400">No specifications listed for this product.</p>
              )}
              {ingredients.length > 0 && (
                <>
                  <h3 className="text-base font-bold text-white mt-6 mb-3">Ingredients</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {ingredients.join(", ")}
                  </p>
                </>
              )}
            </div>
          )}

          {activeTab === "feeding" && (
            <div className="max-w-3xl rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-gold-400" /> Daily Feeding Guidelines
              </h3>
              {feedingInstructions.length > 0 ? (
                <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
                  {feedingInstructions.map((inst: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-aqua-neon flex-shrink-0 mt-0.5" />
                      <span>{inst}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">
                  Feed 1–2 times daily and only as much as your Channa can consume in 2–3 minutes.
                </p>
              )}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="max-w-3xl space-y-8">
              {/* Write a review */}
              <div className="rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 p-6 space-y-4">
                <h3 className="text-base font-bold text-white">Write a Review</h3>
                {!user ? (
                  <p className="text-xs text-slate-300">
                    Please{" "}
                    <Link href="/login" className="text-aqua-neon font-bold hover:underline">
                      sign in
                    </Link>{" "}
                    to share your experience with this product. Reviews from customers with a
                    delivered order are marked as verified purchases.
                  </p>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Your Rating
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setReviewRating(value)}
                            aria-label={`${value} star${value > 1 ? "s" : ""}`}
                            aria-pressed={reviewRating === value}
                            className="p-0.5"
                          >
                            <Star
                              className={`w-6 h-6 transition-colors ${
                                value <= reviewRating
                                  ? "fill-gold-400 text-gold-400"
                                  : "text-[#D8CFB9]"
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-xs text-slate-400">{reviewRating} / 5</span>
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="review-comment"
                        className="block text-xs font-semibold text-slate-300 mb-1.5"
                      >
                        Your Review
                      </label>
                      <textarea
                        id="review-comment"
                        rows={3}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="How did your Channa respond to these pellets? (minimum 10 characters)"
                        className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                      />
                    </div>
                    {reviewFeedback && (
                      <p
                        className={`text-xs flex items-start gap-1.5 ${
                          reviewFeedback.type === "success" ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        <span>{reviewFeedback.text}</span>
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="btn-gold py-2.5 px-6 rounded-xl text-xs font-bold uppercase tracking-wider disabled:opacity-50"
                    >
                      {reviewSubmitting ? (
                        <span className="flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Submitting...
                        </span>
                      ) : (
                        "Submit Review"
                      )}
                    </button>
                    <p className="text-[11px] text-slate-500">
                      Reviews are moderated before appearing on the store.
                    </p>
                  </form>
                )}
              </div>

              {/* Approved reviews */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white">Customer Feedback</h3>
                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No approved reviews yet. Be the first to share your experience!
                  </p>
                ) : (
                  reviews.map((rev: any) => (
                    <div
                      key={rev._id}
                      className="p-5 rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white">{rev.userName}</span>
                        <div className="flex text-gold-400" aria-label={`${rev.rating} out of 5 stars`}>
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < Number(rev.rating) ? "fill-gold-400" : "text-[#D8CFB9]"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                      <div className="flex items-center justify-between gap-2">
                        {rev.verifiedPurchase ? (
                          <span className="text-[10px] text-emerald-400 font-semibold">
                            Verified Purchase
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">Customer Review</span>
                        )}
                        {rev.createdAt && (
                          <span className="text-[10px] text-slate-500">
                            {new Date(rev.createdAt).toLocaleDateString("en-IN")}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
