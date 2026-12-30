import React from "react";
import BackButton from "@/components/BackButton";
import ShopClient from "@/components/ShopClient";
import { getAllProducts } from "@/lib/store";
import { withChannaPelletDetails } from "@/lib/product-details";
import { Sparkles } from "lucide-react";

// Inventory, prices and ratings are live data, so never serve a cached page.
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = (await getAllProducts(false)).map(withChannaPelletDetails);

  return (
    <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <BackButton />
      </div>

      {/* Header */}
      <div className="border-b border-aquatic-800 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-aquatic-800/80 border border-aqua-neon/30 text-xs font-bold text-aqua-neon mb-3">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span>AUTHENTIC FISH NUTRITION</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Shop Channa Food
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-xl">
            Explore Channa Spectrum Channa Pellet: 250g of 2mm fish food pellets for Channa.
          </p>
        </div>
      </div>

      <ShopClient products={products} />
    </div>
  );
}
