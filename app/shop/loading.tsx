import React from "react";

export default function ShopLoading() {
  return (
    <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="border-b border-aquatic-800 pb-8 mb-10 space-y-3">
        <div className="h-6 w-44 bg-aquatic-800 rounded-full" />
        <div className="h-10 w-64 bg-aquatic-800/80 rounded-xl" />
        <div className="h-4 w-96 bg-aquatic-800/50 rounded" />
      </div>

      {/* Grid Skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-aquatic-850/60 border border-aquatic-700/50 p-6 space-y-4"
          >
            <div className="aspect-[4/5] bg-aquatic-900 rounded-xl" />
            <div className="h-5 w-3/4 bg-aquatic-800 rounded" />
            <div className="h-4 w-1/2 bg-aquatic-800/60 rounded" />
            <div className="pt-4 flex justify-between items-center">
              <div className="h-6 w-20 bg-aquatic-800 rounded" />
              <div className="h-9 w-24 bg-aquatic-800 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
