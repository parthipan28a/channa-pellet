import React from "react";

const BUBBLES = [
  { left: "8%", size: 10, duration: 16, delay: 0, opacity: 0.35 },
  { left: "16%", size: 5, duration: 12, delay: 3, opacity: 0.3 },
  { left: "27%", size: 7, duration: 19, delay: 6, opacity: 0.25 },
  { left: "42%", size: 4, duration: 13, delay: 1.5, opacity: 0.3 },
  { left: "58%", size: 9, duration: 21, delay: 4, opacity: 0.22 },
  { left: "69%", size: 5, duration: 15, delay: 8, opacity: 0.3 },
  { left: "78%", size: 12, duration: 23, delay: 2, opacity: 0.25 },
  { left: "88%", size: 6, duration: 17, delay: 5, opacity: 0.3 },
  { left: "94%", size: 4, duration: 12, delay: 9, opacity: 0.25 },
];

/**
 * Ambient "Midnight Lagoon" scene behind the hero: aurora caustics, swaying
 * light rays, drifting bubbles and a layered water line at the base.
 * Pure CSS animations (disabled automatically for prefers-reduced-motion).
 */
export default function AquaticHeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Deep lagoon base */}
      <div className="absolute inset-0 bg-night-gradient" />

      {/* Aurora caustics */}
      <div className="absolute -left-32 top-[-18%] h-[520px] w-[520px] rounded-full bg-lagoon-500/25 blur-[130px] animate-aurora" />
      <div className="absolute right-[-10%] top-[8%] h-[560px] w-[560px] rounded-full bg-brass-500/20 blur-[140px] animate-aurora [animation-delay:-5s]" />
      <div className="absolute bottom-[-30%] left-[30%] h-[480px] w-[620px] rounded-full bg-night-600/70 blur-[120px] animate-aurora [animation-delay:-9s]" />

      {/* Light rays piercing the surface */}
      <div className="absolute inset-x-0 top-0 h-full opacity-60">
        <div className="animate-ray absolute left-[12%] top-[-10%] h-[130%] w-24 origin-top rotate-[-8deg] bg-gradient-to-b from-lagoon-400/25 via-lagoon-400/5 to-transparent blur-2xl" />
        <div className="animate-ray absolute left-[44%] top-[-10%] h-[130%] w-32 origin-top rotate-[4deg] bg-gradient-to-b from-brass-300/20 via-brass-300/5 to-transparent blur-2xl [animation-delay:-4s]" />
        <div className="animate-ray absolute right-[14%] top-[-10%] h-[130%] w-24 origin-top rotate-[10deg] bg-gradient-to-b from-lagoon-400/20 via-lagoon-400/5 to-transparent blur-2xl [animation-delay:-8s]" />
      </div>

      {/* Fine dot matrix + grain */}
      <div className="absolute inset-0 bg-dots-dark opacity-[0.35] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,black,transparent)]" />
      <div className="absolute inset-0 bg-grain opacity-[0.05] mix-blend-overlay" />

      {/* Rising bubbles */}
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="animate-bubble absolute bottom-[-4%] rounded-full border border-white/40 bg-white/10"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            opacity: b.opacity,
            animationDuration: `${b.duration}s`,
            animationDelay: `-${b.delay}s`,
          }}
        />
      ))}

      {/* Layered water lines at the base */}
      <svg
        className="absolute bottom-0 left-0 h-28 w-full opacity-70"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 70 C 180 20, 320 110, 520 70 S 860 20, 1060 70 S 1320 110, 1440 60 L1440 140 L0 140 Z"
          fill="#05181B"
          fillOpacity="0.55"
        />
        <path
          d="M0 96 C 180 56, 360 130, 560 96 S 900 50, 1100 96 S 1340 122, 1440 88 L1440 140 L0 140 Z"
          fill="#030F11"
          fillOpacity="0.8"
        />
        <path
          d="M0 70 C 180 20, 320 110, 520 70 S 860 20, 1060 70 S 1320 110, 1440 60"
          stroke="#4CBFCB"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <path
          d="M0 96 C 180 56, 360 130, 560 96 S 900 50, 1100 96 S 1340 122, 1440 88"
          stroke="#EBC873"
          strokeOpacity="0.3"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
