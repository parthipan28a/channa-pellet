"use client";

import React from "react";
import Link from "next/link";
import { Star, ShoppingBag, ShieldCheck, Check, ArrowUpRight } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";

interface ProductCardProps {
  product: {
    _id?: string;
    id?: string;
    slug?: string;
    name: string;
    tagline?: string;
    price: number;
    mrp?: number;
    originalPrice?: number;
    image: string;
    weight: string;
    brand?: string;
    rating?: number;
    reviewCount?: number;
    stock?: number;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = React.useState(false);

  const slug = product.slug || "channa-pellet";
  const stock = Math.max(0, Number(product.stock ?? 0));
  const inStock = stock > 0;
  const reviewCount = Number(product.reviewCount || 0);
  const rating = Number(product.rating || 0);
  const mrp = Number(product.originalPrice || product.mrp || 0);
  const discount = mrp > product.price ? Math.round(((mrp - product.price) / mrp) * 100) : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[28px] border border-night-900/[0.07] bg-white shadow-[0_26px_55px_-38px_rgba(8,35,38,0.55)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-brass-400/60 hover:shadow-[0_40px_70px_-36px_rgba(177,118,29,0.5)]">
      {/* Top badges */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex items-start justify-between">
        <span className="rounded-full border border-night-900/10 bg-white/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-night-800 shadow-sm backdrop-blur">
          {product.weight || "250g"} Pouch
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-bold shadow-sm backdrop-blur ${
            inStock
              ? "border border-emerald-600/15 bg-emerald-50/95 text-emerald-800"
              : "border border-red-200 bg-red-50/95 text-red-700"
          }`}
        >
          <ShieldCheck className="h-3 w-3" />
          {inStock ? "In Stock" : "Out of Stock"}
        </span>
      </div>

      {/* Product Image Stage */}
      <Link
        href={`/product/${slug}`}
        className="relative block overflow-hidden bg-gradient-to-b from-ivory-100 via-ivory-50 to-white px-7 pb-8 pt-16"
        aria-label={`View ${product.name}`}
      >
        {/* Dotted grid backdrop */}
        <span className="pointer-events-none absolute inset-0 bg-dots-light opacity-50 [mask-image:radial-gradient(ellipse_65%_60%_at_50%_50%,black,transparent)]" />
        {/* Hover aura */}
        <span className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass-300/0 blur-3xl transition-all duration-700 group-hover:bg-brass-300/45" />
        {/* Pedestal ring */}
        <span className="pointer-events-none absolute bottom-6 left-1/2 h-10 w-40 -translate-x-1/2 rounded-[100%] bg-night-900/15 blur-xl transition-all duration-700 group-hover:w-44 group-hover:bg-night-900/20" />

        <div className="relative mx-auto flex aspect-[4/5] max-h-[270px] w-full items-center justify-center">
          <img
            src={getProductImageSrc(product.image)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={`h-full w-full ${getProductImageFit(product.image)} drop-shadow-[0_22px_28px_rgba(8,35,38,0.28)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.06] group-hover:-rotate-1`}
          />
        </div>

        <span className="absolute bottom-5 right-5 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-night-900/10 bg-white/90 text-night-800 opacity-0 shadow-md backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between gap-5 border-t border-night-900/[0.06] p-6 pt-5">
        <div>
          {/* Rating */}
          <div className="mb-2.5 flex items-center gap-1.5">
            <div className="flex text-brass-400" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-3.5 w-3.5 ${
                    reviewCount > 0 && n <= Math.round(rating)
                      ? "fill-brass-400 text-brass-400"
                      : "text-ivory-300"
                  }`}
                />
              ))}
            </div>
            {reviewCount > 0 ? (
              <>
                <span className="text-xs font-bold text-night-900">{rating.toFixed(1)}</span>
                <span className="text-xs text-night-900/50">({reviewCount})</span>
              </>
            ) : (
              <span className="text-xs text-night-900/50">No reviews yet</span>
            )}
          </div>

          {/* Name */}
          <Link href={`/product/${slug}`} className="block">
            {product.brand && (
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.22em] text-brass-600">
                {product.brand}
              </span>
            )}
            <h3 className="font-display text-[22px] font-semibold leading-tight tracking-tight text-night-900 transition-colors duration-300 group-hover:text-brass-700">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-night-900/60">
            {product.tagline || "Premium nutrition formulated for Channa fish, designed for daily feeding."}
          </p>
        </div>

        {/* Price & Action */}
        <div className="flex items-end justify-between gap-3 border-t border-night-900/[0.07] pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-semibold text-night-900">₹{product.price}</span>
              {discount > 0 && (
                <>
                  <span className="text-xs text-night-900/45 line-through">₹{mrp}</span>
                  <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {discount}% off
                  </span>
                </>
              )}
            </div>
            <span className="mt-0.5 block text-[11px] font-medium text-night-900/50">
              Net {product.weight || "250g"} Pack · Incl. of taxes
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!inStock}
            aria-label={inStock ? `Add ${product.name} to cart` : "Out of stock"}
            className={`group/btn relative inline-flex shrink-0 items-center gap-1.5 overflow-hidden rounded-full px-4 py-3 text-xs font-bold uppercase tracking-wider shadow-[0_14px_26px_-14px_rgba(200,136,34,0.9)] transition-all duration-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
              added
                ? "bg-emerald-600 text-white shadow-emerald-600/30"
                : "bg-gradient-to-br from-brass-300 via-brass-400 to-brass-500 text-night-950 hover:shadow-[0_18px_30px_-12px_rgba(200,136,34,0.95)]"
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:-rotate-6" />
                <span>{inStock ? "Add" : "Sold Out"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
