"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface BackButtonProps {
  className?: string;
  /** "light" for cream pages (default), "dark" for dark hero panels. */
  tone?: "light" | "dark";
  label?: string;
}

export default function BackButton({ className = "", tone = "light", label = "Back" }: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const toneClasses =
    tone === "dark"
      ? "border-white/15 bg-white/[0.06] text-ivory-100 backdrop-blur hover:border-brass-400/50 hover:bg-white/[0.1] hover:text-white"
      : "border-night-900/10 bg-white/80 text-night-900/80 backdrop-blur hover:border-brass-500/60 hover:bg-white hover:text-night-900";

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back"
      className={`group inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold shadow-[0_10px_24px_-18px_rgba(8,35,38,0.6)] transition-all duration-300 active:scale-95 ${toneClasses} ${className}`}
    >
      <ChevronLeft
        className={`h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 ${
          tone === "dark" ? "text-brass-300" : "text-brass-600"
        }`}
      />
      <span>{label}</span>
    </button>
  );
}
