"use client";

import React, { useCallback, useRef } from "react";
import { Droplets, PackageCheck, Star, Zap } from "lucide-react";

interface HeroProductStageProps {
  imageSrc: string;
  posterSrc: string;
  rating: number;
  reviewCount: number;
}

/**
 * Interactive hero product spotlight: a floating pouch on a rotating brass
 * halo, with pointer-driven 3D tilt (disabled for touch / reduced motion via
 * CSS media query and pointer type checks).
 */
export default function HeroProductStage({
  imageSrc,
  posterSrc,
  rating,
  reviewCount,
}: HeroProductStageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const node = frameRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.setProperty("--ry", `${(px * 14).toFixed(2)}deg`);
    node.style.setProperty("--rx", `${(-py * 10).toFixed(2)}deg`);
    node.style.setProperty("--gx", `${(px * 100 + 50).toFixed(1)}%`);
    node.style.setProperty("--gy", `${(py * 100 + 50).toFixed(1)}%`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    const node = frameRef.current;
    if (!node) return;
    node.style.setProperty("--ry", "0deg");
    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--gx", "50%");
    node.style.setProperty("--gy", "50%");
  }, []);

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full max-w-[520px] select-none [perspective:1200px]"
      style={{ ["--rx" as string]: "0deg", ["--ry" as string]: "0deg", ["--gx" as string]: "50%", ["--gy" as string]: "50%" }}
    >
      {/* Halo rays */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[118%] w-[118%] -translate-x-1/2 -translate-y-1/2">
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(227,172,69,0.22)_70deg,transparent_140deg,rgba(76,191,203,0.2)_220deg,transparent_300deg)] animate-spin-slower blur-2xl" />
      </div>

      {/* Rotating rings */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brass-400/25 animate-spin-slower" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[56%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lagoon-500/15 blur-2xl" />

      {/* Orbit dots */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 animate-spin-slower">
        <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass-300 shadow-[0_0_18px_4px_rgba(227,172,69,0.55)]" />
        <span className="absolute bottom-[12%] right-[8%] h-2 w-2 rounded-full bg-lagoon-400 shadow-[0_0_14px_3px_rgba(76,191,203,0.55)]" />
      </div>

      {/* Product with tilt */}
      <div
        className="relative z-10 mx-auto flex aspect-square w-[86%] items-center justify-center transition-transform duration-300 ease-out [transform:rotateX(var(--rx))_rotateY(var(--ry))] [transform-style:preserve-3d]"
      >
        {/* Floor shadow */}
        <div className="absolute bottom-[6%] left-1/2 h-10 w-[62%] -translate-x-1/2 rounded-[100%] bg-black/55 blur-2xl" />
        {/* Cursor-following sheen */}
        <div
          className="pointer-events-none absolute inset-[8%] rounded-full opacity-70 mix-blend-screen blur-2xl transition-opacity"
          style={{
            background:
              "radial-gradient(circle at var(--gx) var(--gy), rgba(235,200,115,0.4), transparent 55%)",
          }}
        />
        <img
          src={imageSrc}
          alt="Channa Spectrum Channa Pellet 250g pouch"
          fetchPriority="high"
          className="animate-float-soft relative h-full w-full object-contain drop-shadow-[0_36px_46px_rgba(0,0,0,0.55)]"
        />
      </div>

      {/* Floating chip: protein */}
      <div className="animate-float-y absolute left-0 top-[12%] z-20 hidden sm:block">
        <div className="glass-dark flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brass-400/15 text-brass-300">
            <Zap className="h-4 w-4" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-semibold text-brass-300">42%+</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-200/65">
              Min. Protein
            </span>
          </span>
        </div>
      </div>

      {/* Floating chip: pellet dynamics */}
      <div className="animate-float-y absolute right-0 top-[26%] z-20 hidden [animation-delay:-2.4s] sm:block">
        <div className="glass-dark flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lagoon-500/20 text-lagoon-400">
            <Droplets className="h-4 w-4" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-ivory-50">Slow-sinking</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-200/60">
              2mm pellets
            </span>
          </span>
        </div>
      </div>

      {/* Floating mini poster card */}
      <div className="animate-float-y absolute bottom-[3%] left-[-2%] z-20 hidden [animation-delay:-4s] sm:block">
        <div className="glass-dark flex items-center gap-3 rounded-2xl p-2 pr-4 shadow-[0_24px_44px_-22px_rgba(0,0,0,0.85)]">
          <img
            src={posterSrc}
            alt=""
            className="h-14 w-14 rounded-xl object-cover ring-1 ring-white/15"
          />
          <span className="leading-tight">
            <span className="flex items-center gap-0.5 text-brass-300">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-3 w-3 fill-brass-300 text-brass-300" />
              ))}
            </span>
            <span className="mt-1 block text-xs font-bold text-ivory-50">
              {reviewCount > 0 ? `${rating.toFixed(1)} / 5 · ${reviewCount} reviews` : "New · Be the first to review"}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-ivory-200/55">
              Channa Pellet 250g
            </span>
          </span>
        </div>
      </div>

      {/* Floating seal badge */}
      <div className="absolute bottom-[10%] right-[2%] z-20 hidden md:block">
        <div className="flex h-20 w-20 rotate-6 items-center justify-center rounded-full bg-gradient-to-br from-brass-200 via-brass-400 to-brass-600 text-center shadow-[0_18px_36px_-14px_rgba(200,136,34,0.85)] ring-4 ring-night-950/80">
          <span className="px-2 leading-none text-night-950">
            <PackageCheck className="mx-auto mb-1 h-4 w-4" />
            <span className="block font-display text-lg font-bold leading-none">250g</span>
            <span className="mt-0.5 block text-[7.5px] font-extrabold uppercase tracking-[0.14em]">
              Moisture lock
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
