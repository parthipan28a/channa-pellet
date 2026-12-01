import BackButton from "@/components/BackButton";
import React from "react";
import Link from "next/link";
import { Fish, ShieldCheck, Heart, Sparkles, Award } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div>
        <BackButton />
      </div>
      {/* Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aquatic-800 text-xs font-bold text-aqua-neon border border-aquatic-700">
          <Sparkles className="w-3.5 h-3.5 text-gold-400" />
          <span>OUR PASSION FOR CHANNA</span>
        </div>
        <h1 className="text-4xl font-black text-white">Dedicated to Snakehead Enthusiasts</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          CHANNA PELLET was founded to bring reliable, species-appropriate nutrition to aquarium hobbyists keeping freshwater snakehead fishes.
        </p>
      </div>

      {/* Story grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-2xl font-bold text-white">Why Channa Need Specialized Food</h2>
          <p>
            Channa species—from miniature dwarfs like Channa Bleheri and Gachua to magnificent giants like Channa Barca and Marulioides—are apex predatory fish with unique dietary patterns.
          </p>
          <p>
            Generic flake or pond pellets often dissolve too quickly, pollute water filters, or lack the enticing aroma needed to stimulate aggressive feeding instincts.
          </p>
          <p>
            Our 100g sealed pouch delivers uniform pellets engineered with balanced sinking dynamics and clean-tank characteristics.
          </p>
        </div>

        <div className="rounded-2xl bg-aquatic-850 border border-aquatic-700/80 p-8 flex flex-col items-center justify-center shadow-xl">
          <div className="w-48 aspect-square flex items-center justify-center">
            <img
              src="/images/channa-pellet-100g.svg"
              alt="Channa Pellet 100g"
              className="w-full h-full object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)]"
            />
          </div>
          <span className="mt-4 text-xs font-bold text-gold-400 bg-gold-400/10 px-3 py-1 rounded-full">
            Flagship 100g Package
          </span>
        </div>
      </div>

      {/* Core Principles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-aquatic-850/70 border border-aquatic-700/60 space-y-3">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h3 className="text-base font-bold text-white">Clean Aquarium Water</h3>
          <p className="text-xs text-slate-400">
            Formulated to hold structural shape during feeding, preventing tank water cloudiness.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-aquatic-850/70 border border-aquatic-700/60 space-y-3">
          <Fish className="w-6 h-6 text-aqua-neon" />
          <h3 className="text-base font-bold text-white">Natural Feeding Triggers</h3>
          <p className="text-xs text-slate-400">
            Aroma and texture encourage quick feeding responses even from stubborn wild-caught fish.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-aquatic-850/70 border border-aquatic-700/60 space-y-3">
          <Award className="w-6 h-6 text-gold-400" />
          <h3 className="text-base font-bold text-white">Moisture-Lock Seal</h3>
          <p className="text-xs text-slate-400">
            Heavy-gauge 100g resealable barrier pouch keeps oxygen out and seals nutritional freshness in.
          </p>
        </div>
      </div>
    </div>
  );
}
