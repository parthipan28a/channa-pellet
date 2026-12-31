"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { formatCurrency, MAX_QTY_PER_ITEM } from "@/lib/pricing";

interface FeaturedProductShowcaseProps {
  product: any;
  rating: number;
  reviewCount: number;
  posterSrc: string;
}

const PERKS = [
  "2mm slow-sinking pellets",
  "Min. 42% crude protein",
  "Resealable moisture-lock pouch",
  "Suited to all Channa species",
];

export default function FeaturedProductShowcase({
  product,
  rating,
  reviewCount,
  posterSrc,
}: FeaturedProductShowcaseProps) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const slug = product.slug || "channa-pellet";
  const stock = Math.max(0, Number(product.stock ?? 0));
  const inStock = stock > 0;
  const maxQty = inStock ? Math.min(MAX_QTY_PER_ITEM, stock) : 1;
  const mrp = Number(product.originalPrice || product.mrp || 0);
  const price = Number(product.price || 0);

  const handleAdd = () => {
    if (!inStock) return;
    addToCart(product, Math.min(quantity, maxQty));
    setAdded(true);
    setTimeout(() => setAdded(false), 1900);
  };

  return (
    <div className="theme-night relative overflow-hidden rounded-[32px] border border-night-900/10 bg-night-900 text-ivory-50 shadow-[0_50px_90px_-50px_rgba(8,35,38,0.85)] sm:rounded-[40px]">
      {/* Ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-caustics opacity-80" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brass-500/20 blur-[110px]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-30 [mask-image:radial-gradient(ellipse_60%_70%_at_20%_50%,black,transparent)]" aria-hidden="true" />

      <div className="relative grid grid-cols-1 lg:grid-cols-12">
        {/* Visual */}
        <div className="relative flex items-center justify-center overflow-hidden px-8 pb-4 pt-10 sm:px-12 lg:col-span-5 lg:py-14">
          <div className="relative w-full max-w-[340px]">
            <div className="absolute left-1/2 top-1/2 aspect-square w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brass-400/25 animate-spin-slower" />
            <div className="absolute left-1/2 top-1/2 aspect-square w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-brass-400/25 via-transparent to-lagoon-500/20 blur-xl" />
            <img
              src={posterSrc}
              alt="Channa Spectrum Channa Pellet 250g pack poster"
              loading="lazy"
              decoding="async"
              className="animate-float-slow relative z-10 aspect-[4/5] w-full rounded-[28px] object-cover shadow-[0_40px_70px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/15"
            />
            {/* Corner chips */}
            <div className="glass-dark absolute -left-2 top-6 z-20 rounded-2xl px-3.5 py-2 shadow-xl sm:-left-6">
              <span className="block font-display text-2xl font-semibold leading-none text-brass-300">42%</span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.18em] text-ivory-200/65">
                Min. Protein
              </span>
            </div>
            <div className="glass-dark absolute -right-2 bottom-8 z-20 flex items-center gap-2 rounded-2xl px-3.5 py-2.5 shadow-xl sm:-right-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lagoon-500/20 text-lagoon-400">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="leading-tight">
                <span className="block text-xs font-bold text-ivory-50">2mm pellets</span>
                <span className="block text-[10px] text-ivory-200/60">Slow-sinking</span>
              </span>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center gap-6 px-7 pb-10 pt-6 sm:px-12 sm:pb-12 lg:col-span-7 lg:py-14 lg:pl-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow eyebrow-dark">
                <Sparkles className="h-3.5 w-3.5" /> Direct from the maker
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
                </span>
                {inStock ? "In stock" : "Sold out"}
              </span>
            </div>

            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.28em] text-brass-300/80">
              {product.brand || "Channa Spectrum"} · {product.weight || "250g"}
            </p>
            <h3 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl">
              {product.name}
            </h3>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${
                      reviewCount > 0 && n <= Math.round(rating)
                        ? "fill-brass-400 text-brass-400"
                        : "text-white/20"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-ivory-100/80">
                {reviewCount > 0
                  ? `${rating.toFixed(1)} / 5 from ${reviewCount} keeper${reviewCount === 1 ? "" : "s"}`
                  : "New arrival — be the first to review"}
              </span>
            </div>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory-200/75">
              {product.tagline ||
                "Premium nutrition formulated for Channa fish, designed to support healthy growth, energy, and daily feeding."}{" "}
              Built for an aggressive strike response and cleaner aquarium water.
            </p>
          </div>

          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-2.5 text-sm text-ivory-100/85">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brass-400/15 text-brass-300">
                  <Check className="h-3 w-3" />
                </span>
                {perk}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-end justify-between gap-5 border-t border-white/10 pt-6">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-ivory-200/50">
                Selling price
              </span>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-display text-4xl font-semibold text-white">
                  {formatCurrency(price)}
                </span>
                {mrp > price && (
                  <span className="text-sm text-ivory-200/45 line-through">{formatCurrency(mrp)}</span>
                )}
              </div>
              <span className="mt-1 block text-[11px] text-ivory-200/55">
                Inclusive of all taxes · {product.weight || "250g"} net
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] p-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={!inStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full text-ivory-100/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-7 text-center text-sm font-bold text-white">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={!inStock || quantity >= maxQty}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full text-ivory-100/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleAdd}
              disabled={!inStock}
              className={`btn-gold px-7 py-4 text-sm font-extrabold uppercase tracking-wider transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                added ? "!bg-none !bg-emerald-500 !text-night-950" : ""
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" /> Added to bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" /> {inStock ? "Add to bag" : "Out of stock"}
                </>
              )}
            </button>
            <Link
              href={`/product/${slug}`}
              className="btn-outline px-7 py-4 text-sm font-bold"
            >
              View full details
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-medium text-ivory-200/60">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-brass-300" /> Free shipping over ₹500
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-lagoon-400" /> Safe aquarium formula
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-brass-400" /> COD &amp; UPI accepted
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
