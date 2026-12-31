import React from "react";

export default function ShopLoading() {
  return (
    <div>
      {/* Dark header skeleton */}
      <div className="theme-night relative overflow-hidden bg-night-950 pb-24 pt-10">
        <div className="pointer-events-none absolute inset-0 bg-caustics opacity-70" aria-hidden="true" />
        <div className="shell relative">
          <div className="shimmer h-7 w-24 rounded-full bg-white/[0.08]" />
          <div className="shimmer mt-10 h-12 w-72 rounded-2xl bg-white/[0.08] sm:h-14 sm:w-96" />
          <div className="shimmer mt-4 h-4 w-full max-w-xl rounded-full bg-white/[0.06]" />
          <div className="shimmer mt-2.5 h-4 w-2/3 max-w-md rounded-full bg-white/[0.06]" />
        </div>
      </div>

      <div className="shell animate-pulse py-12 sm:py-16">
        {/* Toolbar skeleton */}
        <div className="h-[74px] rounded-[26px] border border-night-900/[0.06] bg-white/80" />

        {/* Grid skeletons */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-[28px] border border-night-900/[0.06] bg-white p-4"
            >
              <div className="shimmer aspect-[4/5] rounded-[22px] bg-ivory-200/70" />
              <div className="mt-5 space-y-3 px-1">
                <div className="shimmer h-3 w-24 rounded-full bg-ivory-200/80" />
                <div className="shimmer h-6 w-3/4 rounded-lg bg-ivory-200/80" />
                <div className="shimmer h-4 w-1/2 rounded-full bg-ivory-200/60" />
                <div className="flex items-center justify-between pt-3">
                  <div className="shimmer h-7 w-20 rounded-lg bg-ivory-200/80" />
                  <div className="shimmer h-10 w-28 rounded-full bg-ivory-200/80" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
