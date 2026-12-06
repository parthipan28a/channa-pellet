import { CHANNA_PELLET_POSTER_IMAGE } from "@/lib/product-images";

interface BrandLogoProps {
  size?: "sm" | "md";
}

export default function BrandLogo({ size = "md" }: BrandLogoProps) {
  const isSmall = size === "sm";

  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 flex-col items-center justify-center gap-0.5 leading-none"
    >
      <span
        className={`rounded-md bg-[#D6A63C] font-black text-[#173D2B] shadow-md ${
          isSmall ? "px-1.5 py-0 text-[9px] leading-3" : "px-2 py-0.5 text-[11px] leading-4"
        }`}
      >
        CP
      </span>
      <span
        className={`relative block overflow-hidden rounded-full border border-gold-400/60 bg-[#071c29] ${
          isSmall ? "h-10 w-10" : "h-14 w-14"
        }`}
      >
        <img
          src={CHANNA_PELLET_POSTER_IMAGE}
          alt=""
          className="absolute left-0 top-0 h-auto w-[300%] max-w-none"
        />
      </span>
    </span>
  );
}
