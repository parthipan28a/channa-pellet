import React from "react";
import ProductCard from "@/components/ProductCard";
import BackButton from "@/components/BackButton";
import { getAllProducts } from "@/lib/store";
import { Sparkles, SlidersHorizontal } from "lucide-react";

// Revalidate every 60s enables Next.js to pre-render and prefetch instantly
export const revalidate = 60;

export default async function ShopPage() {
  const products = await getAllProducts(true);

  return (
    <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <BackButton />
      </div>

      {/* Header */}
      <div className="border-b border-aquatic-800 pb-8 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-aquatic-800/80 border border-aqua-neon/30 text-xs font-bold text-aqua-neon mb-3">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span>AUTHENTIC FISH NUTRITION</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Shop Channa Food
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-xl">
            Explore our precision-crafted 100g fish food pellets for active snakehead and carnivorous aquarium fish.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-aquatic-850 border border-aquatic-700 text-xs font-semibold text-slate-300">
            <SlidersHorizontal className="w-4 h-4 text-aqua-neon" />
            <span>Showing: All Packaging (100g)</span>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product: any) => (
          <ProductCard key={product._id || product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}
