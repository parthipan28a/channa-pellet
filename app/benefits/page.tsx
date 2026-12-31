import React from "react";
import Link from "next/link";
import { Fish, Zap, ShieldCheck, Package, Check, ArrowRight, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";

export const metadata = {
  title: "Nutritional Benefits | CHANNA PELLET",
  description:
    "Discover the nutritional benefits of Channa Spectrum Channa Pellet — daily feed for Channa fish.",
};

const BENEFITS = [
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
    title: "250g Resealable Freshness Pouch",
    desc: "Eliminates rancidity with a multi-layer foil lining and heavy-duty zipper seal.",
    icon: Package,
  },
];

export default function BenefitsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Nutritional benefits"
        title={
          <>
            Built for the way <span className="italic text-gradient-brass">Channa eat</span>
          </>
        }
        description="Discover Channa Spectrum Channa Pellet, a daily feed for Channa fish — five reasons it belongs in your feeding routine."
        breadcrumb="Benefits"
      >
        <span className="rounded-full border border-brass-400/25 bg-brass-400/10 px-3.5 py-1.5 text-[11px] font-bold text-brass-300">
          Min. 42% protein
        </span>
        <span className="rounded-full border border-lagoon-500/25 bg-lagoon-500/10 px-3.5 py-1.5 text-[11px] font-bold text-lagoon-400">
          2mm slow-sinking
        </span>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-[11px] font-bold text-ivory-100/80">
          250g resealable pouch
        </span>
      </PageHeader>

      <div className="shell space-y-12 py-14 sm:py-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {BENEFITS.map((b, idx) => {
            const Icon = b.icon;
            const span =
              idx === 0 || idx === 1
                ? "lg:col-span-3"
                : "lg:col-span-2";
            return (
              <Reveal
                key={b.title}
                delay={(idx % 3) * 90}
                className={`${span} h-full`}
              >
                <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-night-900/[0.07] bg-white p-7 shadow-[0_26px_54px_-44px_rgba(8,35,38,0.5)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-brass-400/60 hover:shadow-[0_36px_64px_-36px_rgba(177,118,29,0.45)] sm:p-8">
                  <span className="pointer-events-none absolute right-6 top-4 font-display text-6xl font-semibold italic text-night-900/[0.05] transition-colors duration-500 group-hover:text-brass-500/20">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl border border-brass-400/30 bg-gradient-to-br from-brass-100 to-brass-200/60 text-brass-700 transition-all duration-500 group-hover:scale-105 group-hover:border-brass-500/50">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h2 className="mt-6 max-w-md font-display text-2xl font-semibold leading-snug tracking-tight text-night-900">
                    {b.title}
                  </h2>
                  <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-night-900/65">{b.desc}</p>
                  <span className="mt-6 block h-[2px] w-10 origin-left rounded-full bg-gradient-to-r from-brass-400 to-brass-600 transition-transform duration-500 group-hover:scale-x-[2.4]" />
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* CTA */}
        <Reveal variant="zoom">
          <div className="theme-night relative overflow-hidden rounded-[36px] border border-brass-400/20 bg-night-900 px-7 py-12 text-center text-ivory-50 shadow-[0_44px_80px_-50px_rgba(8,35,38,0.9)] sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute inset-0 bg-caustics opacity-70" aria-hidden="true" />
            <div className="pointer-events-none absolute -left-16 bottom-[-40%] h-72 w-72 rounded-full bg-lagoon-500/25 blur-[100px]" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-10 top-[-30%] h-72 w-72 rounded-full bg-brass-500/25 blur-[100px]" aria-hidden="true" />
            <div className="relative mx-auto max-w-xl">
              <span className="eyebrow eyebrow-dark">
                <Sparkles className="h-3.5 w-3.5" /> Ready for the next feed?
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl">
                Ready to feed your <span className="italic text-gradient-brass">Channa?</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ivory-200/75">
                Order the 250g pouch with delivery to your door — free shipping on orders over ₹500.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/shop" className="btn-gold px-8 py-3.5 text-sm font-extrabold uppercase tracking-wider">
                  Shop Channa Pellet 250g <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/product/channa-pellet" className="btn-outline px-7 py-3.5 text-sm">
                  View full details
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
