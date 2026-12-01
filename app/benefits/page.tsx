import BackButton from "@/components/BackButton";
import React from "react";
import Link from "next/link";
import { Fish, Zap, ShieldCheck, Package, Check, ArrowRight } from "lucide-react";

export default function BenefitsPage() {
  const benefits = [
    {
      title: "Optimized Daily Maintenance",
      desc: "Carefully formulated to provide steady daily energy and vitality for both active juveniles and mature adult Channa.",
      icon: Fish,
    },
    {
      title: "Aggressive Strike Simulation",
      desc: "Controlled slow-sinking pellet dynamics allow snakeheads to hunt naturally at the water surface.",
      icon: Zap,
    },
    {
      title: "High Palatability & Acceptance",
      desc: "Designed to overcome food rejection common when transitioning predatory fish from live feeders to dry pellets.",
      icon: Check,
    },
    {
      title: "Reduced Bio-Load on Filtration",
      desc: "High digestibility means less organic excrement and crystal clear tank water with reduced nitrate spikes.",
      icon: ShieldCheck,
    },
    {
      title: "100g Resealable Freshness Pouch",
      desc: "Eliminates rancidity with a multi-layer foil lining and heavy-duty zipper seal.",
      icon: Package,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div>
        <BackButton />
      </div>
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-4xl font-black text-white">Nutritional Benefits</h1>
        <p className="text-sm text-slate-300">
          Discover why CHANNA PELLET is the preferred daily feed for discerning aquarium keepers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {benefits.map((b, idx) => {
          const Icon = b.icon;
          return (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-aquatic-800 text-aqua-neon border border-aqua-neon/30 flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">{b.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{b.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-8 rounded-2xl bg-gradient-to-r from-aquatic-900 to-aquatic-800 border border-aqua-neon/30 text-center space-y-4">
        <h2 className="text-2xl font-black text-white">Ready to feed your Channa?</h2>
        <p className="text-xs text-slate-300 max-w-md mx-auto">
          Order our signature 100g pouch today with fast delivery right to your door.
        </p>
        <Link href="/shop" className="btn-gold py-3 px-8 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2">
          <span>Shop Channa Pellet 100g</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
