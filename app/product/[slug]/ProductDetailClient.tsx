"use client";

import React, { useState } from "react";
import Link from "next/link";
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
} from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";

interface ProductDetailClientProps {
  product: any;
  initialReviews: any[];
}

export default function ProductDetailClient({
  product,
  initialReviews,
}: ProductDetailClientProps) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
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
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"specs" | "feeding" | "reviews">("specs");

  const productBrand =
    typeof product.brand === "string" && product.brand.trim() ? product.brand : null;
  const productMrp =
    typeof product.mrp === "number" && Number.isFinite(product.mrp) && product.mrp > 0
      ? product.mrp
      : null;
  const specifications = Array.isArray(product.specifications) ? product.specifications : [];
  const ingredients = Array.isArray(product.ingredients)
    ? product.ingredients.filter((ingredient: unknown) => typeof ingredient === "string")
    : [];

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    window.location.href = "/checkout";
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
                onClick={() => setSelectedImage(img)}
                className={`w-20 h-20 rounded-xl bg-aquatic-900 border p-2 flex items-center justify-center transition-all ${
                  selectedImage === img
                    ? "border-aqua-neon shadow-lg shadow-aqua-neon/20 scale-105"
                    : "border-aquatic-700 hover:border-aquatic-500 opacity-70 hover:opacity-100"
                }`}
              >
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

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex text-gold-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-gold-400 text-gold-400" />
              ))}
            </div>
            <span className="text-sm font-bold text-white">{product.rating || 4.9}</span>
            <span className="text-xs text-slate-400">({product.reviewCount || 34} customer reviews)</span>
          </div>

          {/* Price Box */}
          <div className="p-4 rounded-xl bg-aquatic-850/80 border border-aquatic-700/80 flex flex-col sm:flex-row sm:items-baseline gap-3">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">Selling price</span>
              <span className="text-3xl font-black text-white">₹{product.price}</span>
              {productMrp !== null && (
                <span className="block text-xs font-medium text-slate-400">MRP ₹{productMrp}</span>
              )}
            </div>
            <span className="text-xs text-emerald-400 font-bold sm:ml-auto bg-emerald-400/10 px-2 py-1 rounded">
              In Stock ({product.stock || 100} units available)
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-slate-300 leading-relaxed">
            {product.description}
          </p>

          {/* Quantity and Actions */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Quantity:
              </span>
              <div className="flex items-center border border-aquatic-700 rounded-xl bg-aquatic-950 overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-400 hover:text-white hover:bg-aquatic-800 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold text-white">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="p-3 text-slate-400 hover:text-white hover:bg-aquatic-800 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-slate-400">
                Total: <strong className="text-white">₹{product.price * quantity}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={handleAddToCart}
                className={`py-4 px-6 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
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
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                onClick={handleBuyNow}
                className="py-4 px-6 rounded-xl font-black text-sm uppercase tracking-wider btn-gold flex items-center justify-center gap-2 shadow-lg shadow-gold-500/30"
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
            onClick={() => setActiveTab("reviews")}
            className={`pb-4 text-sm font-bold tracking-wide transition-all ${
              activeTab === "reviews"
                ? "text-aqua-neon border-b-2 border-aqua-neon"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Customer Reviews ({initialReviews.length})
          </button>
        </div>

        <div className="py-8">
          {activeTab === "specs" && (
            (specifications.length > 0 || ingredients.length > 0) && (
              <div className="max-w-3xl rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 p-6">
                {specifications.length > 0 && (
                  <>
                    <h3 className="text-base font-bold text-white mb-4">Product Specifications</h3>
                    <div className="divide-y divide-aquatic-800 text-xs">
                      {specifications.map((spec: any, i: number) => (
                        <div key={i} className="py-3 flex justify-between">
                          <span className="text-slate-400 font-medium">{spec.key}</span>
                          <span className="text-white font-semibold">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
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
            )
          )}

          {activeTab === "feeding" && (
            <div className="max-w-3xl rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 p-6 space-y-4">
              <h3 className="text-base font-bold text-white">Daily Feeding Guidelines</h3>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
                {(product.feedingInstructions || []).map((inst: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-aqua-neon flex-shrink-0 mt-0.5" />
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="max-w-3xl space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Verified Feedback</h3>
              </div>

              <div className="space-y-4">
                {initialReviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-5 rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{rev.userName}</span>
                      <div className="flex text-gold-400">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-gold-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                    <span className="text-[10px] text-emerald-400 font-semibold block">
                      Verified Purchase
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
