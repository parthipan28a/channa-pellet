import React from "react";
import Link from "next/link";
import { Fish, ShieldCheck, Award, ArrowRight, Sparkles, Droplets, PackageCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { CHANNA_PELLET_POSTER_IMAGE } from "@/lib/product-images";

export const metadata = {
  title: "About | CHANNA PELLET",
  description:
    "Channa Spectrum brings species-appropriate nutrition to aquarium hobbyists keeping freshwater snakehead fishes.",
};

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Clean Aquarium Water",
    desc: "Formulated to hold structural shape during feeding, preventing tank water cloudiness.",
  },
  {
    icon: Fish,
    title: "Natural Feeding Triggers",
    desc: "Aroma and texture encourage quick feeding responses even from stubborn wild-caught fish.",
  },
  {
    icon: Award,
    title: "Moisture-Lock Seal",
    desc: "A resealable barrier pouch helps protect the 250g pack and keep every pellet fresh.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Our passion for Channa"
        title={
          <>
            Dedicated to <span className="italic text-gradient-brass">snakehead enthusiasts</span>
          </>
        }
        description="Channa Spectrum brings species-appropriate nutrition to aquarium hobbyists keeping freshwater snakehead fishes."
        breadcrumb="About"
      />

      <div className="shell space-y-16 py-14 sm:space-y-20 sm:py-20">
        {/* Story */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal variant="left" className="space-y-5 lg:col-span-7">
            <span className="eyebrow eyebrow-light">
              <Sparkles className="h-3.5 w-3.5 text-brass-600" /> Our story
            </span>
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl">
              Why Channa need <span className="italic text-brass-600">specialized food</span>
            </h2>
            <div className="space-y-4 text-[15px] leading-relaxed text-night-900/70">
              <p>
                Channa species — from miniature dwarfs like Channa Bleheri and Gachua to magnificent
                giants like Channa Barca and Marulioides — are apex predatory fish with unique dietary
                patterns.
              </p>
              <p>
                Generic flake or pond pellets often dissolve too quickly, pollute water filters, or lack
                the enticing aroma needed to stimulate aggressive feeding instincts.
              </p>
              <p>
                Our 250g sealed pouch contains uniform 2mm pellets for Channa fish — slow-sinking,
                protein-dense and built to be eaten before they ever reach the filter.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { icon: Droplets, value: "2mm", label: "Pellet size" },
                { icon: Award, value: "42%+", label: "Min. protein" },
                { icon: PackageCheck, value: "250g", label: "Reseal pouch" },
              ].map(({ icon: Icon, value, label }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-night-900/[0.07] bg-white px-4 py-4 text-center shadow-[0_20px_40px_-34px_rgba(8,35,38,0.5)]"
                >
                  <Icon className="mx-auto h-5 w-5 text-brass-600" />
                  <div className="mt-2 font-display text-2xl font-semibold text-night-900">{value}</div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-night-900/50">
                    {label}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link href="/shop" className="btn-primary px-7 py-3.5 text-sm">
                Shop Channa Pellet <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal variant="right" className="lg:col-span-5">
            <div className="theme-night relative overflow-hidden rounded-[36px] border border-white/10 bg-night-900 p-7 text-ivory-50 shadow-[0_44px_80px_-46px_rgba(8,35,38,0.9)] sm:p-9">
              <div className="pointer-events-none absolute inset-0 bg-caustics opacity-70" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brass-500/25 blur-[90px]" aria-hidden="true" />
              <div className="relative">
                <div className="absolute left-1/2 top-1/2 aspect-square w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brass-400/25 animate-spin-slower" aria-hidden="true" />
                <img
                  src={CHANNA_PELLET_POSTER_IMAGE}
                  alt="Channa Spectrum Channa Pellet 250g promotional poster"
                  className="animate-float-slow relative z-10 mx-auto aspect-[4/5] w-full max-w-xs rounded-[24px] object-cover shadow-[0_36px_60px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/15"
                />
              </div>
              <div className="relative z-10 mt-6 flex items-center justify-center">
                <span className="rounded-full border border-brass-400/30 bg-brass-400/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brass-300">
                  Channa Pellet · 250g Pack
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Core principles */}
        <div>
          <Reveal className="mx-auto mb-10 max-w-2xl text-center">
            <span className="eyebrow eyebrow-light">
              <span className="h-1.5 w-1.5 rounded-full bg-brass-500" /> What we stand for
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl">
              Three promises in every <span className="italic text-brass-600">pouch</span>
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {PRINCIPLES.map((p, idx) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.title} delay={idx * 90} className="h-full">
                  <div className="group h-full rounded-[28px] border border-night-900/[0.07] bg-white p-7 shadow-[0_26px_54px_-44px_rgba(8,35,38,0.5)] transition-all duration-500 hover:-translate-y-2 hover:border-brass-400/60 hover:shadow-[0_36px_64px_-36px_rgba(177,118,29,0.45)]">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brass-400/30 bg-gradient-to-br from-brass-100 to-brass-200/60 text-brass-700 transition-transform duration-500 group-hover:scale-105">
                      <Icon className="h-[22px] w-[22px]" />
                    </span>
                    <h3 className="mt-5 font-display text-xl font-semibold text-night-900">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-night-900/65">{p.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Closing band */}
        <Reveal variant="zoom">
          <div className="theme-night relative overflow-hidden rounded-[36px] border border-brass-400/20 bg-night-900 px-7 py-12 text-center text-ivory-50 shadow-[0_44px_80px_-50px_rgba(8,35,38,0.9)] sm:px-12">
            <div className="pointer-events-none absolute inset-0 bg-caustics opacity-70" aria-hidden="true" />
            <div className="pointer-events-none absolute left-1/2 top-0 h-52 w-[420px] -translate-x-1/2 rounded-full bg-brass-500/20 blur-[100px]" aria-hidden="true" />
            <div className="relative mx-auto max-w-xl">
              <span className="eyebrow eyebrow-dark">From our tank to yours</span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl">
                Nutrition built around <span className="italic text-gradient-brass">one predator.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ivory-200/75">
                See what goes into every pellet, or read the feeding guide before your first order.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/benefits" className="btn-gold px-7 py-3.5 text-sm">
                  Explore the benefits <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/faq" className="btn-outline px-7 py-3.5 text-sm">
                  Read the FAQ
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
