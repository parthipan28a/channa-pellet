"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export default function BackButton({ className = "" }: { className?: string }) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back"
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-aquatic-850/90 hover:bg-aquatic-800 border border-aquatic-700/80 hover:border-aqua-neon/40 text-slate-300 hover:text-white transition-all shadow-sm active:scale-95 ${className}`}
    >
      <ChevronLeft className="w-4 h-4 text-aqua-neon" />
      <span className="text-xs sm:text-sm font-semibold">Back</span>
    </button>
  );
}
