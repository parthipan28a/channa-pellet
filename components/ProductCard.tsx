"use client";

import React from "react";
import Link from "next/link";
import { Star, ShoppingBag, ArrowRight, ShieldCheck, Check } from "lucide-react";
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

  const productId = product._id || product.id || product.slug || "channa-pellet";
  const slug = product.slug || "channa-pellet";

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="group relative rounded-2xl bg-white border border-[#D8CFB9] hover:border-gold-400/70 transition-all duration-300 shadow-lg shadow-[#493B2D]/10 hover:shadow-gold-400/15 hover:-translate-y-1 flex flex-col overflow-hidden">
      {/* Top badges */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between">
        <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#E9DFC5] text-[#493B2D] border border-gold-500/30 shadow-sm">
          {product.weight || "250g"} Pouch
        </span>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#173D2B] bg-[#EAF1E9] border border-[#173D2B]/20 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" />
          In Stock
        </span>
      </div>

      {/* Product Image Area */}
      <Link href={`/product/${slug}`} className="relative block pt-10 pb-4 px-6 bg-[#F5F0E4]">
        <div className="relative w-full aspect-[4/5] max-h-64 mx-auto flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
          <img
            src={getProductImageSrc(product.image)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={`w-full h-full ${getProductImageFit(product.image)} filter drop-shadow-[0_12px_24px_rgba(73,59,45,0.18)]`}
          />
        </div>
      </Link>

      {/* Content Area */}
      <div className="p-5 flex-1 flex flex-col justify-between border-t border-[#E9DFC5] bg-white">
        <div>
          {/* Star Rating */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex text-gold-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
              ))}
            </div>
            <span className="text-xs font-bold text-white">{product.rating || 4.9}</span>
            <span className="text-xs text-slate-400">({product.reviewCount || 34})</span>
          </div>

          {/* Product Name */}
          <Link href={`/product/${slug}`}>
            {product.brand && (
              <span className="block text-[10px] font-bold uppercase tracking-widest text-gold-400 mb-1">
                {product.brand}
              </span>
            )}
            <h3 className="text-lg font-black text-[#173D2B] group-hover:text-[#A77C22] transition-colors tracking-wide">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-slate-400 mt-1 line-clamp-2">
            {product.tagline || "Premium nutrition formulated for Channa fish, designed for daily feeding."}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-5 pt-4 border-t border-aquatic-800/80 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Selling price</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black text-white">₹{product.price}</span>
            </div>
            <span className="text-[10px] text-[#493B2D] font-semibold block">Net {product.weight || "250g"} Pack</span>
            {product.mrp && (
              <span className="text-[10px] text-slate-400 font-medium block">MRP ₹{product.mrp}</span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md ${
              added
                ? "bg-emerald-500 text-black shadow-emerald-500/30"
                : "bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-amber-400 text-black shadow-gold-500/30"
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
