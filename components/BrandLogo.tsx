interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  tone?: "light" | "dark";
  showWordmark?: boolean;
}

/**
 * Channa Spectrum emblem: a brass-ringed snakehead over a lagoon, paired with
 * a serif wordmark. `tone="light"` is for dark surfaces, `tone="dark"` for cream.
 */
export default function BrandLogo({ size = "md", tone = "light", showWordmark = true }: BrandLogoProps) {
  const emblemSize = size === "sm" ? "h-10 w-10" : size === "lg" ? "h-14 w-14" : "h-11 w-11";
  const titleSize = size === "sm" ? "text-[15px]" : size === "lg" ? "text-[22px]" : "text-[18px]";
  const subSize = size === "sm" ? "text-[8px]" : "text-[9px]";

  return (
    <span className="inline-flex items-center gap-2.5 leading-none" aria-hidden="true">
      <span
        className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl bg-night-950 ring-1 ring-brass-400/50 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.65)] ${emblemSize}`}
      >
        <svg viewBox="0 0 48 48" className="h-[78%] w-[78%]" fill="none">
          {/* Lagoon glow */}
          <circle cx="24" cy="25" r="19" fill="#0D3134" />
          {/* Snakehead silhouette */}
          <path
            d="M8.5 24.5c4.6-6.4 12.6-8.6 19.4-6.6l7.6-5.6-2.2 7.4 5.2 5.2-8.2-.7c-4.6 5.2-13 6.6-21.8.3z"
            fill="#E3AC45"
          />
          <path
            d="M12 22.4c4-3.6 9.8-5 15-3.6-4.8.4-9.6 2-13.6 5z"
            fill="#F7E0AD"
          />
          <circle cx="16.6" cy="23.2" r="1.5" fill="#05181B" />
          {/* Gill line */}
          <path d="M21.5 19.2c-1.4 2.4-1.4 5.2 0 7.6" stroke="#05181B" strokeWidth="1.2" strokeLinecap="round" />
          {/* Lagoon wave */}
          <path
            d="M10 34.2c2.8-2 5.6-2 8.4 0s5.6 2 8.4 0 5.6-2 8.4 0 3.6 1.4 4.8.8"
            stroke="#4CBFCB"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-brass-400 ring-2 ring-night-950" />
      </span>

      {showWordmark && (
        <span className="flex flex-col justify-center">
          <span
            className={`font-display font-semibold tracking-[0.02em] ${titleSize} ${
              tone === "light" ? "text-ivory-50" : "text-night-900"
            }`}
          >
            Channa <span className="italic text-brass-400">Spectrum</span>
          </span>
          <span
            className={`mt-1 font-sans font-bold uppercase tracking-[0.28em] ${subSize} ${
              tone === "light" ? "text-ivory-200/60" : "text-night-900/55"
            }`}
          >
            Pellet Nutrition
          </span>
        </span>
      )}
    </span>
  );
}
