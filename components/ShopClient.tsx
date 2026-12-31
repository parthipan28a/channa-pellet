"use client";

import React, { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { Search, SlidersHorizontal, ArrowUpDown, X, SearchX } from "lucide-react";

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
      <div className="sticky top-[108px] z-20 rounded-[26px] border border-night-900/[0.07] bg-white/85 p-3.5 shadow-[0_24px_50px_-36px_rgba(8,35,38,0.5)] backdrop-blur-xl sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-900/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Channa food, weight, species..."
              aria-label="Search products"
              className="w-full rounded-full border border-night-900/10 bg-ivory-50 py-3 pl-11 pr-10 text-sm text-night-900 placeholder:text-night-900/40 transition-all focus:border-brass-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brass-400/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-night-900/45 transition-colors hover:bg-night-900/5 hover:text-night-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Category & Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex flex-1 items-center gap-2 rounded-full border border-night-900/10 bg-white px-4 py-2.5 text-sm text-night-900 sm:flex-none">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-brass-600" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full cursor-pointer appearance-none bg-transparent pr-1 text-sm font-semibold text-night-900 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    Category: {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-1 items-center gap-2 rounded-full border border-night-900/10 bg-white px-4 py-2.5 text-sm text-night-900 sm:flex-none">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-brass-600" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="w-full cursor-pointer appearance-none bg-transparent pr-1 text-sm font-semibold text-night-900 focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Result count */}
      <div className="flex items-center justify-between gap-4 px-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-night-900/50">
          Showing <span className="text-night-900">{filteredProducts.length}</span> of{" "}
          <span className="text-night-900">{products.length}</span>{" "}
          {products.length === 1 ? "product" : "products"}
        </p>
        {search && (
          <p className="hidden text-xs text-night-900/50 sm:block">
            Results for &ldquo;<span className="font-semibold text-night-900">{search}</span>&rdquo;
          </p>
        )}
      </div>

      {/* Product Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-[32px] border border-night-900/[0.07] bg-white px-6 py-16 text-center shadow-[0_30px_60px_-46px_rgba(8,35,38,0.5)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-brass-400/30 bg-brass-100 text-brass-700">
            <SearchX className="h-7 w-7" />
          </div>
          <p className="mt-5 font-display text-2xl font-semibold text-night-900">No matching products found</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-night-900/60">
            Try clearing your search or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setSortBy("featured");
            }}
            className="btn-primary mt-6 px-6 py-3 text-sm"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product: any, index: number) => (
            <Reveal key={product._id || product.slug} delay={(index % 3) * 90} className="h-full">
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
