"use client";

import React, { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { Search, SlidersHorizontal, ArrowUpDown, X } from "lucide-react";

export default function ShopClient({ products }: { products: any[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");

  const categories = useMemo(() => {
    const cats = new Set<string>(["All"]);
    products.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return Array.from(cats);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat = category === "All" || p.category === category;
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.tagline?.toLowerCase().includes(q) ||
        p.targetFish?.toLowerCase().includes(q) ||
        p.weight?.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }
    return list;
  }, [products, search, category, sortBy]);

  return (
    <div className="space-y-8">
      {/* Search, Category Filter & Sort Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-aquatic-850/70 border border-aquatic-700/70 p-4 rounded-2xl">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Channa food, weight, species..."
            className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-aqua-neon"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#050e1a] border border-aquatic-700 rounded-xl px-3 py-2 text-xs text-slate-300">
            <SlidersHorizontal className="w-3.5 h-3.5 text-aqua-neon" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="bg-transparent text-white font-semibold focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c} className="bg-[#050e1a]">
                  Category: {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-[#050e1a] border border-aquatic-700 rounded-xl px-3 py-2 text-xs text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-gold-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="bg-transparent text-white font-semibold focus:outline-none"
            >
              <option value="featured" className="bg-[#050e1a]">Sort: Featured</option>
              <option value="price-asc" className="bg-[#050e1a]">Price: Low to High</option>
              <option value="price-desc" className="bg-[#050e1a]">Price: High to Low</option>
              <option value="name-asc" className="bg-[#050e1a]">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-aquatic-850/60 border border-aquatic-700/60 space-y-3">
          <p className="text-base font-bold text-white">No matching products found</p>
          <p className="text-xs text-slate-400">
            Try clearing your search or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setSortBy("featured");
            }}
            className="btn-outline py-2 px-5 text-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product: any) => (
            <ProductCard key={product._id || product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
