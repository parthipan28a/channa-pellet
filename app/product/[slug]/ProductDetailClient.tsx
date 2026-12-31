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
  Truck,
  MessageCircle,
  ListChecks,
  Droplets,
  Leaf,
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

const HIGHLIGHTS = [
  { icon: PackageCheck, label: "250g airtight resealable pack" },
  { icon: ShieldCheck, label: "Safe aquarium formula" },
  { icon: Droplets, label: "Slow-sinking 2mm pellets" },
  { icon: Leaf, label: "Cleaner water, less waste" },
];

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

  const tabs: { id: "specs" | "feeding" | "reviews"; label: string; icon: typeof ListChecks }[] = [
    { id: "specs", label: "Specifications", icon: ListChecks },
    { id: "feeding", label: "Feeding Instructions", icon: Award },
    { id: "reviews", label: `Customer Reviews (${reviews.length})`, icon: MessageCircle },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Soft ambient background */}
      <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-brass-300/20 blur-[120px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-40 top-[38%] h-[420px] w-[420px] rounded-full bg-lagoon-400/15 blur-[130px]" aria-hidden="true" />

      <div className="shell relative pb-20 pt-8">
        {/* Breadcrumbs */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-night-900/50" aria-label="Breadcrumb">
          <Link href="/" className="transition-colors hover:text-brass-700">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="transition-colors hover:text-brass-700">
            Fish Food
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-night-900">{product.name}</span>
        </nav>

        {/* Main Product Layout */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Gallery */}
          <div className="space-y-4 lg:col-span-6">
            <div className="lg:sticky lg:top-[120px]">
              <div className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-[36px] border border-night-900/[0.07] bg-gradient-to-b from-white via-ivory-50 to-ivory-100 p-5 shadow-[0_44px_80px_-50px_rgba(8,35,38,0.6)] sm:aspect-[4/5] sm:p-8">
                <span className="pointer-events-none absolute inset-0 bg-dots-light opacity-60 [mask-image:radial-gradient(ellipse_65%_60%_at_50%_50%,black,transparent)]" aria-hidden="true" />
                <span className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass-300/20 blur-3xl transition-all duration-700 group-hover:bg-brass-300/40" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-8 left-1/2 h-12 w-[52%] -translate-x-1/2 rounded-[100%] bg-night-900/15 blur-2xl" aria-hidden="true" />

                <div className="absolute left-5 top-5 z-10 flex flex-col items-start gap-2">
                  <span className="rounded-full border border-night-900/10 bg-white/90 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-night-800 shadow-sm backdrop-blur">
                    {product.weight || "250g"} Pack
                  </span>
                  {productMrp !== null && productMrp > Number(product.price) && (
                    <span className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white shadow-sm">
                      Save {formatCurrency(productMrp - Number(product.price))}
                    </span>
                  )}
                </div>

                <span className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-night-900/10 bg-white/90 px-3.5 py-1.5 text-[10px] font-bold text-night-800 shadow-sm backdrop-blur">
                  <Sparkles className="h-3 w-3 text-brass-600" /> Channa Specific
                </span>

                <img
                  src={selectedImage}
                  alt={product.name}
                  decoding="async"
                  className="relative z-[1] h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(8,35,38,0.28)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>

              {/* Thumbnail list */}
              {images.length > 1 && (
                <div className="mt-4 flex items-center gap-3">
                  {images.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      aria-label={`View image ${idx + 1}`}
                      className={`flex h-20 w-20 items-center justify-center rounded-2xl border bg-white p-2 transition-all duration-300 ${
                        selectedImage === img
                          ? "border-brass-500 shadow-[0_14px_28px_-16px_rgba(177,118,29,0.8)] ring-2 ring-brass-400/40"
                          : "border-night-900/10 opacity-70 hover:border-brass-400/60 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="Thumbnail" className={`h-full w-full rounded-lg ${getProductImageFit(img)}`} />
                    </button>
                  ))}
                </div>
              )}

              {/* Mini trust strip */}
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  { icon: Truck, label: "Free shipping over ₹500" },
                  { icon: ShieldCheck, label: "Secure checkout" },
                  { icon: PackageCheck, label: "Resealable pouch" },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-1.5 rounded-2xl border border-night-900/[0.07] bg-white/70 px-2 py-3 text-[11px] font-semibold leading-tight text-night-900/65"
                  >
                    <Icon className="h-4 w-4 text-brass-600" />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Product Buy Information */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-night-900/10 bg-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-night-800 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-brass-600" />
                <span>Channa (Snakehead) Specialized Formulation</span>
              </div>
              {productBrand && (
                <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.26em] text-brass-700">
                  {productBrand}
                </p>
              )}
              <h1 className="mt-1.5 font-display text-4xl font-semibold leading-[1.04] tracking-tight text-night-900 sm:text-5xl">
                {product.name}
              </h1>
              <p className="mt-2 font-display text-lg italic text-brass-700">
                {product.tagline || "Powerful nutrition. Healthy Channa."}
              </p>
            </div>

            {/* Rating (real, from approved reviews only) */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex text-brass-400" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${
                      reviewCount > 0 && n <= Math.round(rating) ? "fill-brass-400 text-brass-400" : "text-ivory-300"
                    }`}
                  />
                ))}
              </div>
              {reviewCount > 0 ? (
                <>
                  <span className="text-sm font-bold text-night-900">{rating.toFixed(1)}</span>
                  <span className="text-xs text-night-900/55">
                    ({reviewCount} customer {reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </>
              ) : (
                <span className="text-xs text-night-900/55">No reviews yet — be the first to review</span>
              )}
            </div>

            {/* Price Box (dark) */}
            <div className="theme-night relative overflow-hidden rounded-[28px] border border-white/10 bg-night-900 p-5 text-ivory-50 shadow-[0_30px_60px_-36px_rgba(8,35,38,0.85)] sm:p-6">
              <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brass-500/20 blur-[70px]" aria-hidden="true" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-lagoon-500/20 blur-[80px]" aria-hidden="true" />
              <div className="relative flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-ivory-200/55">
                    Selling price
                  </span>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span className="font-display text-4xl font-semibold text-white sm:text-[2.6rem]">
                      {formatCurrency(product.price)}
                    </span>
                    {productMrp !== null && productMrp > Number(product.price) && (
                      <span className="text-sm text-ivory-200/50">
                        MRP <span className="line-through">{formatCurrency(productMrp)}</span>
                      </span>
                    )}
                  </div>
                  <span className="mt-1 block text-[11px] text-ivory-200/55">
                    Inclusive of all taxes · Net {product.weight || "250g"}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold ${
                    inStock
                      ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                      : "border-red-400/25 bg-red-400/10 text-red-300"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-emerald-300" : "bg-red-300"}`} />
                  {inStock
                    ? stock <= 15
                      ? `Only ${stock} left in stock`
                      : `In Stock (${stock} units available)`
                    : "Out of Stock"}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-[15px] leading-relaxed text-night-900/70">{product.description}</p>

            {/* Highlights */}
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2.5 rounded-2xl border border-night-900/[0.07] bg-white px-4 py-3 text-[13px] font-semibold text-night-900/80"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brass-100 text-brass-700">
                    <Icon className="h-4 w-4" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>

            {/* Quantity and Actions */}
            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-night-900/55">
                  Quantity
                </span>
                <div className="flex items-center gap-1 rounded-full border border-night-900/10 bg-white p-1.5 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, Math.min(q, maxQty) - 1))}
                    disabled={!inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-night-900/70 transition-colors hover:bg-ivory-100 hover:text-night-900 disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-night-900">
                    {Math.min(quantity, maxQty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, Math.min(q, maxQty) + 1))}
                    disabled={!inStock || quantity >= maxQty}
                    aria-label="Increase quantity"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-night-900/70 transition-colors hover:bg-ivory-100 hover:text-night-900 disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-xs text-night-900/55">
                  Total:{" "}
                  <strong className="font-display text-lg font-semibold text-night-900">
                    {formatCurrency(Number(product.price) * Math.min(quantity, maxQty))}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={`btn-primary px-6 py-4 text-sm font-extrabold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-50 ${
                    added ? "!bg-none !bg-emerald-600" : ""
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  className="btn-gold px-6 py-4 text-sm font-extrabold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Zap className="h-4 w-4" />
                  <span>Buy Now</span>
                </button>
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-night-900/50">
                <Truck className="h-3.5 w-3.5 text-brass-600" />
                Dispatched within 1–2 business days · Free shipping on orders over ₹500
              </p>
            </div>
          </div>
        </div>

        {/* Details Tabs Section: Specs, Feeding, Reviews */}
        <div className="mt-16 overflow-hidden rounded-[36px] border border-night-900/[0.07] bg-white shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)]">
          <div className="flex flex-wrap gap-2 border-b border-night-900/[0.07] bg-ivory-50/70 p-3 sm:p-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-bold transition-all duration-300 sm:px-5 ${
                    active
                      ? "bg-night-900 text-ivory-50 shadow-[0_14px_28px_-16px_rgba(8,35,38,0.9)]"
                      : "text-night-900/60 hover:bg-white hover:text-night-900"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-brass-300" : "text-brass-600"}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-9">
            {activeTab === "specs" && (
              <div className="animate-fade-in grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  {specifications.length > 0 ? (
                    <>
                      <h3 className="font-display text-xl font-semibold text-night-900">Product Specifications</h3>
                      <dl className="mt-4 divide-y divide-night-900/[0.07] text-sm">
                        {specifications.map((spec: any, i: number) => (
                          <div key={i} className="flex items-center justify-between gap-6 py-3.5">
                            <dt className="text-night-900/55">{spec.key}</dt>
                            <dd className="text-right font-semibold text-night-900">{spec.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </>
                  ) : (
                    <p className="text-sm text-night-900/55">No specifications listed for this product.</p>
                  )}
                </div>
                {ingredients.length > 0 && (
                  <div className="lg:col-span-5">
                    <h3 className="font-display text-xl font-semibold text-night-900">Ingredients</h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {ingredients.map((ing: string) => (
                        <span
                          key={ing}
                          className="rounded-full border border-night-900/[0.08] bg-ivory-50 px-3.5 py-1.5 text-xs font-medium text-night-900/75"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "feeding" && (
              <div className="animate-fade-in mx-auto max-w-3xl">
                <h3 className="flex items-center gap-2.5 font-display text-xl font-semibold text-night-900">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brass-100 text-brass-700">
                    <Award className="h-4 w-4" />
                  </span>
                  Daily Feeding Guidelines
                </h3>
                {feedingInstructions.length > 0 ? (
                  <ul className="mt-5 space-y-3">
                    {feedingInstructions.map((inst: string, i: number) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 rounded-2xl border border-night-900/[0.07] bg-ivory-50/70 px-4 py-3.5 text-sm leading-relaxed text-night-900/80"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass-400 text-night-950">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{inst}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-night-900/60">
                    Feed 1–2 times daily and only as much as your Channa can consume in 2–3 minutes.
                  </p>
                )}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="animate-fade-in grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Write a review */}
                <div className="lg:col-span-5">
                  <div className="rounded-[28px] border border-night-900/[0.07] bg-ivory-50/80 p-6">
                    <h3 className="font-display text-xl font-semibold text-night-900">Write a Review</h3>
                    {!user ? (
                      <p className="mt-3 text-sm leading-relaxed text-night-900/65">
                        Please{" "}
                        <Link href="/login" className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4">
                          sign in
                        </Link>{" "}
                        to share your experience with this product. Reviews from customers with a
                        delivered order are marked as verified purchases.
                      </p>
                    ) : (
                      <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                        <div>
                          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-night-900/60">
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
                                className="p-0.5 transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`h-6 w-6 transition-colors ${
                                    value <= reviewRating ? "fill-brass-400 text-brass-400" : "text-ivory-300"
                                  }`}
                                />
                              </button>
                            ))}
                            <span className="ml-2 text-xs text-night-900/55">{reviewRating} / 5</span>
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="review-comment"
                            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-night-900/60"
                          >
                            Your Review
                          </label>
                          <textarea
                            id="review-comment"
                            rows={4}
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="How did your Channa respond to these pellets? (minimum 10 characters)"
                            className="w-full rounded-2xl border border-night-900/10 bg-white px-4 py-3 text-sm text-night-900 placeholder:text-night-900/40 focus:border-brass-500 focus:outline-none focus:ring-4 focus:ring-brass-400/15"
                          />
                        </div>
                        {reviewFeedback && (
                          <p
                            className={`flex items-start gap-1.5 text-xs ${
                              reviewFeedback.type === "success" ? "text-emerald-700" : "text-red-600"
                            }`}
                          >
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{reviewFeedback.text}</span>
                          </p>
                        )}
                        <button
                          type="submit"
                          disabled={reviewSubmitting}
                          className="btn-gold px-6 py-3 text-xs font-extrabold uppercase tracking-wider disabled:opacity-50"
                        >
                          {reviewSubmitting ? (
                            <span className="flex items-center gap-1.5">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Submitting...
                            </span>
                          ) : (
                            "Submit Review"
                          )}
                        </button>
                        <p className="text-[11px] text-night-900/45">
                          Reviews are moderated before appearing on the store.
                        </p>
                      </form>
                    )}
                  </div>
                </div>

                {/* Approved reviews */}
                <div className="lg:col-span-7">
                  <h3 className="font-display text-xl font-semibold text-night-900">Customer Feedback</h3>
                  {reviews.length === 0 ? (
                    <div className="mt-4 rounded-[28px] border border-dashed border-night-900/15 bg-ivory-50/50 px-6 py-10 text-center">
                      <Star className="mx-auto h-7 w-7 text-brass-500" />
                      <p className="mt-3 text-sm text-night-900/60">
                        No approved reviews yet. Be the first to share your experience!
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {reviews.map((rev: any) => (
                        <div
                          key={rev._id}
                          className="rounded-[24px] border border-night-900/[0.07] bg-white p-5 shadow-[0_20px_40px_-36px_rgba(8,35,38,0.5)]"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-night-700 to-night-900 text-xs font-bold text-brass-300">
                                {String(rev.userName || "C").charAt(0).toUpperCase()}
                              </span>
                              <span className="text-sm font-bold text-night-900">{rev.userName}</span>
                            </div>
                            <div className="flex text-brass-400" aria-label={`${rev.rating} out of 5 stars`}>
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${i < Number(rev.rating) ? "fill-brass-400" : "text-ivory-300"}`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-night-900/75">&ldquo;{rev.comment}&rdquo;</p>
                          <div className="mt-4 flex items-center justify-between gap-2 border-t border-night-900/[0.06] pt-3">
                            {rev.verifiedPurchase ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-700">
                                <Check className="h-3 w-3" /> Verified Purchase
                              </span>
                            ) : (
                              <span className="text-[10px] uppercase tracking-[0.12em] text-night-900/45">
                                Customer Review
                              </span>
                            )}
                            {rev.createdAt && (
                              <span className="text-[10px] text-night-900/45">
                                {new Date(rev.createdAt).toLocaleDateString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
