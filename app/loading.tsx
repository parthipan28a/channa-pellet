import React from "react";

export default function GlobalLoading() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 rounded-full border-2 border-aquatic-700 border-t-aqua-neon animate-spin" />
      <p className="text-xs font-semibold text-aquatic-300 tracking-wider uppercase animate-pulse">
        Loading CHANNA PELLET...
      </p>
    </div>
  );
}
