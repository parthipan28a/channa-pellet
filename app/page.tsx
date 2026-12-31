import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Fish,
  Zap,
  CheckCircle,
  Package,
  Award,
  Star,
  Truck,
  Droplets,
  Leaf,
  FlaskConical,
  MessageCircle,
  ChevronRight,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import AquaticHeroBackground from "@/components/AquaticHeroBackground";
import HeroProductStage from "@/components/HeroProductStage";
import FeaturedProductShowcase from "@/components/FeaturedProductShowcase";
import Reveal from "@/components/Reveal";
import FaqAccordion from "@/components/FaqAccordion";
import AnimatedCounter from "@/components/AnimatedCounter";
import { getAllProducts, getReviewsForProduct } from "@/lib/store";
import { withChannaPelletDetails } from "@/lib/product-details";
import { CHANNA_PELLET_POSTER_IMAGE, CHANNA_PELLET_PRODUCT_IMAGE } from "@/lib/product-images";

export const dynamic = "force-dynamic";

const MARQUEE_ITEMS = [
  "Min. 42% crude protein",
  "2mm slow-sinking pellets",
  "250g moisture-lock pouch",
  "For all Channa species",
  "Free shipping over ₹500",
  "COD & UPI accepted",
  "Clean-water formula",
];

const BENEFITS = [
  {
    title: "Daily Fish Nutrition",
    desc: "Balanced daily maintenance formulated for the predatory habits of active Channa snakeheads.",
    icon: Fish,
  },
  {
    title: "Easy Feeding Pellets",
    desc: "Uniform 2mm pellets with controlled sinking dynamics built for a natural feeding strike.",
    icon: Zap,
  },
  {
    title: "Convenient 250g Package",
    desc: "An airtight, moisture-lock resealable pouch keeps every pellet fresh and aromatic.",
    icon: Package,
  },
  {
    title: "Clean Water Formula",
    desc: "Highly palatable ingredients designed to minimise uneaten waste and prevent tank fouling.",
    icon: ShieldCheck,
  },
];

const NUTRITION_BARS = [
  { label: "Crude Protein", value: 42, display: "Min. 42%", width: 84 },
  { label: "Crude Fat", value: 9, display: "Min. 9%", width: 50 },
  { label: "Crude Fibre", value: 3, display: "Max. 3%", width: 26 },
  { label: "Moisture", value: 11, display: "Max. 11%", width: 44 },
  { label: "Ash", value: 8, display: "Max. 8%", width: 34 },
];

const FEEDING_STEPS = [
  "Feed 1–2 times daily depending on species size and tank temperature.",
  "Offer only what your Channa can consume within 2 to 3 minutes.",
  "Never overfeed — excess pellets degrade filter media and cloud water.",
  "Reseal the zip-lock tightly after every use to lock in aroma and texture.",
];

const SPECS = [
  { key: "Product Name", value: "Channa Pellet" },
  { key: "Package Weight", value: "250g Net" },
  { key: "Pellet Size", value: "2mm" },
  { key: "Category", value: "Fish Food" },
  { key: "Target Fish", value: "Channa (Snakehead species)" },
  { key: "Form", value: "Slow-Sinking Pellets" },
  { key: "Packaging", value: "Moisture-Lock Sealed Pouch" },
];

const FAQS = [
  {
    q: "How many times daily should I feed my Channa fish?",
    a: "Feed 1 to 2 times daily depending on fish size and tank temperature. Offer only what your fish consumes within 2 to 3 minutes.",
  },
  {
    q: "Which Channa species can eat this food?",
    a: "It is formulated for all snakehead species including Channa Barca, Marulioides, Bleheri, Aurantimaculata, Stewartii, Gachua, and other predatory fish.",
  },
  {
    q: "What is the package weight?",
    a: "Each package contains 250g of pellets in a moisture-lock resealable pouch.",
  },
  {
    q: "Do the pellets float or sink?",
    a: "These pellets feature slow-sinking dynamics, staying at the surface long enough for active predators to strike naturally before settling.",
  },
];

export default async function HomePage() {
  const products = (await getAllProducts(false)).map(withChannaPelletDetails);
  const reviews = await getReviewsForProduct("channa-pellet");
  const primaryProduct =
    products.find((p: any) => p.slug === "channa-pellet") || products[0] || null;
  const primaryRating = Number(primaryProduct?.rating || 0);
  const primaryReviewCount = Number(primaryProduct?.reviewCount || 0);
  const secondaryProducts = products.filter((p: any) => p !== primaryProduct).slice(0, 3);

  return (
    <div className="overflow-hidden">
      {/* ============================================================ */}
      {/* 1. HERO                                                       */}
      {/* ============================================================ */}
      <section className="theme-night relative isolate overflow-hidden text-ivory-50">
        <AquaticHeroBackground />

        <div className="shell relative z-10 grid grid-cols-1 items-center gap-14 pb-28 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-6 lg:pb-36 lg:pt-20">
          {/* Left copy */}
          <div className="text-center lg:col-span-7 lg:text-left">
            <div className="animate-fade-up inline-flex items-center gap-2.5 rounded-full border border-brass-400/35 bg-white/[0.06] py-1.5 pl-2 pr-4 backdrop-blur-md">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brass-400 text-night-950">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-brass-200">
                Channa Spectrum · 250g Pack
              </span>
            </div>

            <h1 className="animate-fade-up mt-6 font-display text-[2.7rem] font-semibold leading-[0.98] tracking-[-0.02em] text-white [animation-delay:90ms] sm:text-6xl lg:text-[4.35rem] xl:text-[4.9rem]">
              Powerful nutrition.
              <br />
              <span className="italic text-gradient-brass">Healthy Channa.</span>
            </h1>

            <p className="animate-fade-up mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory-200/80 [animation-delay:180ms] sm:text-lg lg:mx-0">
              Premium nutrition formulated for Channa fish — engineered for healthy growth, an
              aggressive feeding response and cleaner aquarium water. One pouch. Everything your
              snakehead needs.
            </p>

            {/* CTAs */}
            <div className="animate-fade-up mt-8 flex flex-col items-center gap-3.5 [animation-delay:260ms] sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href="/shop"
                prefetch={true}
                className="btn-gold w-full px-8 py-4 text-sm font-extrabold uppercase tracking-[0.14em] sm:w-auto"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/product/channa-pellet"
                prefetch={true}
                className="btn-outline w-full px-8 py-4 text-sm font-bold uppercase tracking-[0.12em] sm:w-auto"
              >
                <span>Explore Channa Pellet</span>
                <ChevronRight className="h-4 w-4 text-brass-300" />
              </Link>
            </div>

            {/* Trust row */}
            <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-ivory-200/70 [animation-delay:340ms] lg:justify-start">
              <span className="inline-flex items-center gap-2">
                <span className="flex text-brass-400">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-brass-400" />
                  ))}
                </span>
                <span className="font-semibold text-ivory-100">
                  {primaryReviewCount > 0
                    ? `${primaryRating.toFixed(1)}/5 · ${primaryReviewCount} review${primaryReviewCount === 1 ? "" : "s"}`
                    : "New formula · No reviews yet"}
                </span>
              </span>
              <span className="hidden h-4 w-px bg-white/15 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-brass-300" /> Free shipping over ₹500
              </span>
              <span className="hidden h-4 w-px bg-white/15 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-lagoon-400" /> COD available
              </span>
            </div>

            {/* Mini stats */}
            <div className="animate-fade-up mx-auto mt-10 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] text-left backdrop-blur-sm [animation-delay:420ms] sm:grid-cols-4 lg:mx-0">
              {[
                { value: "42%+", label: "Min. protein" },
                { value: "2mm", label: "Slow-sinking" },
                { value: "250g", label: "Reseal pouch" },
                { value: "100%", label: "Channa-focused" },
              ].map((stat) => (
                <div key={stat.label} className="bg-night-950/40 px-4 py-4 sm:px-5">
                  <div className="font-display text-2xl font-semibold text-brass-300">{stat.value}</div>
                  <div className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ivory-200/60">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right visual */}
          <div className="animate-fade-up relative lg:col-span-5 [animation-delay:200ms]">
            <HeroProductStage
              imageSrc={CHANNA_PELLET_PRODUCT_IMAGE}
              posterSrc={CHANNA_PELLET_POSTER_IMAGE}
              rating={primaryRating}
              reviewCount={primaryReviewCount}
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. TRUST MARQUEE                                              */}
      {/* ============================================================ */}
      <div className="relative overflow-hidden border-b border-night-900/[0.07] bg-ivory-50 py-4">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ivory-50 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ivory-50 to-transparent" />
        <div className="marquee-paused flex">
          <div className="marquee-track items-center gap-8 pr-8 text-[11px] font-bold uppercase tracking-[0.22em] text-night-900/70">
            {[0, 1].map((copy) => (
              <React.Fragment key={copy}>
                {MARQUEE_ITEMS.map((item, i) => (
                  <span key={`${copy}-${i}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                    {item}
                    <span className="inline-block h-1.5 w-1.5 rotate-45 bg-brass-500" />
                  </span>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. FEATURED PRODUCT SHOWCASE                                  */}
      {/* ============================================================ */}
      <section id="featured" className="relative section-pad bg-gradient-to-b from-ivory-100 via-ivory-50 to-ivory-100">
        <div className="pointer-events-none absolute left-[-10%] top-20 h-96 w-96 rounded-full bg-brass-300/20 blur-[120px]" aria-hidden="true" />
        <div className="shell relative">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <span className="eyebrow eyebrow-light">
              <Sparkles className="h-3.5 w-3.5 text-brass-600" /> The flagship pouch
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl lg:text-[2.75rem]">
              Featured product: <span className="italic text-brass-600">Channa Pellet</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-night-900/65 sm:text-base">
              Channa Spectrum Channa Pellet in a 250g pack — formulated for Channa fish and made for
              keepers who care what goes into their tank.
            </p>
          </Reveal>

          {products.length === 0 ? (
            <Reveal className="rounded-3xl border border-night-900/10 bg-white p-12 text-center">
              <p className="font-display text-xl font-semibold text-night-900">
                No products are available right now.
              </p>
              <p className="mt-1 text-sm text-night-900/60">Please check back soon.</p>
            </Reveal>
          ) : (
            <>
              <Reveal variant="zoom">
                <FeaturedProductShowcase
                  product={primaryProduct}
                  rating={primaryRating}
                  reviewCount={primaryReviewCount}
                  posterSrc={CHANNA_PELLET_POSTER_IMAGE}
                />
              </Reveal>

              {secondaryProducts.length > 0 && (
                <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                  {secondaryProducts.map((prod: any, i: number) => (
                    <Reveal key={prod._id || prod.slug} delay={i * 90}>
                      <ProductCard product={prod} />
                    </Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. GUARANTEED ANALYSIS (dark)                                 */}
      {/* ============================================================ */}
      <section className="theme-night relative overflow-hidden bg-night-950 text-ivory-50">
        <div className="pointer-events-none absolute inset-0 bg-caustics opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-25 [mask-image:linear-gradient(to_right,black,transparent_75%)]" aria-hidden="true" />
        <div className="shell relative section-pad grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal variant="left" className="lg:col-span-5">
            <span className="eyebrow eyebrow-dark">
              <FlaskConical className="h-3.5 w-3.5" /> Guaranteed analysis
            </span>
            <h2 className="mt-5 font-display text-3xl font-semibold leading-[1.06] tracking-tight text-white sm:text-4xl lg:text-[2.9rem]">
              Numbers that matter, <span className="italic text-gradient-brass">in the water.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory-200/75 sm:text-base">
              Every batch is built around the protein density and pellet behaviour predatory fish
              actually need — not filler.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/benefits" className="btn-outline px-6 py-3.5 text-sm font-bold">
                See all benefits <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {[
                { value: 42, suffix: "%", prefix: "", decimals: 0, label: "Min. Crude Protein", icon: Zap },
                { value: 9, suffix: "%", prefix: "", decimals: 0, label: "Min. Crude Fat", icon: Droplets },
                { value: 2, suffix: "mm", prefix: "", decimals: 0, label: "Pellet Size", icon: Fish },
                { value: 250, suffix: "g", prefix: "", decimals: 0, label: "Resealable Pack", icon: Package },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.label} delay={i * 90}>
                    <div className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 hover:border-brass-400/40 hover:bg-white/[0.07] sm:p-6">
                      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-brass-400/10 blur-2xl transition-opacity duration-500 group-hover:bg-brass-400/25" />
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-brass-400/25 bg-brass-400/10 text-brass-300">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="mt-5 font-display text-4xl font-semibold leading-none text-white sm:text-[2.75rem]">
                        <AnimatedCounter value={item.value} prefix={item.prefix} suffix={item.suffix} decimals={item.decimals} />
                      </div>
                      <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory-200/60">
                        {item.label}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {/* Composition bars */}
            <Reveal delay={160} className="mt-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.2em] text-ivory-200/55">
                <span>Typical composition</span>
                <span className="text-brass-300/80">Per 250g pack</span>
              </div>
              <div className="space-y-3.5">
                {NUTRITION_BARS.map((bar, i) => (
                  <div key={bar.label}>
                    <div className="mb-1.5 flex items-baseline justify-between text-xs">
                      <span className="font-semibold text-ivory-100/85">{bar.label}</span>
                      <span className="font-bold text-brass-300">{bar.display}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brass-500 via-brass-400 to-brass-200 animate-bar-grow"
                        style={{ width: `${bar.width}%`, animationDelay: `${i * 140}ms` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. BENEFITS                                                   */}
      {/* ============================================================ */}
      <section className="relative section-pad bg-ivory-100">
        <div className="shell">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <span className="eyebrow eyebrow-light">
              <Award className="h-3.5 w-3.5 text-brass-600" /> The Channa Spectrum difference
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl lg:text-[2.75rem]">
              Why keepers choose <span className="italic text-brass-600">Channa Pellet</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-night-900/65 sm:text-base">
              Developed with fish-keeping practicalities in mind. No exaggerated promises — just
              clean, reliable fish food.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 90} className="h-full">
                  <div className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-night-900/[0.07] bg-white p-7 shadow-[0_24px_50px_-40px_rgba(8,35,38,0.5)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-brass-400/60 hover:shadow-[0_36px_64px_-36px_rgba(177,118,29,0.45)]">
                    <span className="pointer-events-none absolute right-5 top-4 font-display text-5xl font-semibold italic text-night-900/[0.06] transition-colors duration-500 group-hover:text-brass-500/20">
                      0{idx + 1}
                    </span>
                    <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl border border-brass-400/30 bg-gradient-to-br from-brass-100 to-brass-200/60 text-brass-700 transition-all duration-500 group-hover:scale-105 group-hover:border-brass-500/50">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="mt-6 font-display text-xl font-semibold leading-snug tracking-tight text-night-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-night-900/65">{item.desc}</p>
                    <span className="mt-6 block h-[2px] w-10 origin-left rounded-full bg-gradient-to-r from-brass-400 to-brass-600 transition-transform duration-500 group-hover:scale-x-[2.4]" />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. FEEDING GUIDE + SPECS                                      */}
      {/* ============================================================ */}
      <section className="relative section-pad border-y border-night-900/[0.06] bg-gradient-to-b from-ivory-200/70 via-ivory-100 to-ivory-100">
        <div className="shell grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal variant="left" className="lg:col-span-6">
            <span className="eyebrow eyebrow-light">
              <Leaf className="h-3.5 w-3.5 text-brass-600" /> Feeding guidelines
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl lg:text-[2.75rem]">
              Clear &amp; practical <span className="italic text-brass-600">feeding instructions</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-night-900/65 sm:text-base">
              Proper feeding keeps fish active and the tank clean. Follow these four habits for
              the best results with your Channa.
            </p>

            <ol className="relative mt-8 space-y-5 border-l border-dashed border-brass-500/40 pl-8">
              {FEEDING_STEPS.map((step, index) => (
                <Reveal as="li" key={index} delay={index * 90} className="relative">
                  <span className="absolute -left-[45px] flex h-8 w-8 items-center justify-center rounded-full border border-brass-400/50 bg-white font-display text-sm font-bold text-brass-700 shadow-[0_8px_18px_-10px_rgba(177,118,29,0.7)]">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-night-900/80 sm:text-[15px]">{step}</p>
                </Reveal>
              ))}
            </ol>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/product/channa-pellet" className="btn-primary px-7 py-3.5 text-sm">
                Buy Channa Pellet 250g <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/faq" className="btn-outline px-7 py-3.5 text-sm">
                Read feeding FAQ
              </Link>
            </div>
          </Reveal>

          <Reveal variant="right" className="lg:col-span-6">
            <div className="theme-night relative overflow-hidden rounded-[32px] border border-white/10 bg-night-900 p-7 text-ivory-50 shadow-[0_44px_80px_-46px_rgba(8,35,38,0.9)] sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brass-500/20 blur-[90px]" aria-hidden="true" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-lagoon-500/20 blur-[90px]" aria-hidden="true" />

              <div className="relative flex items-center justify-between gap-4">
                <h3 className="flex items-center gap-2.5 font-display text-xl font-semibold text-white">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brass-400/15 text-brass-300">
                    <Award className="h-[18px] w-[18px]" />
                  </span>
                  Product specifications
                </h3>
                <span className="hidden rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ivory-200/60 sm:inline-block">
                  Channa Pellet
                </span>
              </div>

              <dl className="relative mt-6 divide-y divide-white/[0.08] text-sm">
                {SPECS.map((spec) => (
                  <div key={spec.key} className="flex items-center justify-between gap-6 py-3.5">
                    <dt className="text-ivory-200/60">{spec.key}</dt>
                    <dd className="text-right font-semibold text-ivory-50">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="relative mt-6 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brass-400/25 bg-brass-400/10 px-3.5 py-1.5 text-[11px] font-bold text-brass-300">
                  <CheckCircle className="h-3.5 w-3.5" /> Min. 42% protein
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-lagoon-500/25 bg-lagoon-500/10 px-3.5 py-1.5 text-[11px] font-bold text-lagoon-400">
                  <Droplets className="h-3.5 w-3.5" /> 2mm slow-sinking
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-[11px] font-bold text-ivory-100/80">
                  <Package className="h-3.5 w-3.5" /> 250g resealable
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. REVIEWS                                                    */}
      {/* ============================================================ */}
      <section className="relative section-pad bg-ivory-50">
        <div className="shell">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <span className="eyebrow eyebrow-light">
              <MessageCircle className="h-3.5 w-3.5 text-brass-600" /> Keeper stories
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl lg:text-[2.75rem]">
              Trusted by <span className="italic text-brass-600">fish keepers</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-night-900/65 sm:text-base">
              Read real feedback from hobbyists feeding Channa Pellet.
            </p>
          </Reveal>

          {reviews.length === 0 ? (
            <Reveal variant="zoom" className="mx-auto max-w-2xl">
              <div className="relative overflow-hidden rounded-[32px] border border-night-900/[0.07] bg-white p-9 text-center shadow-[0_30px_60px_-44px_rgba(8,35,38,0.5)] sm:p-12">
                <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-brass-300/25 blur-3xl" aria-hidden="true" />
                <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-brass-400/30 bg-brass-100 text-brass-700">
                  <Star className="h-7 w-7 fill-brass-500 text-brass-500" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold text-night-900">No customer reviews yet</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-night-900/65">
                  Reviews appear here after they are submitted by verified customers and approved.
                  Ordered before?{" "}
                  <Link href="/product/channa-pellet" className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4 hover:text-brass-700">
                    Share your experience
                  </Link>
                  .
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/product/channa-pellet" className="btn-primary px-6 py-3 text-sm">
                    Write a review <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link href="/shop" className="btn-outline px-6 py-3 text-sm">
                    Shop Channa Pellet
                  </Link>
                </div>
              </div>
            </Reveal>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.slice(0, 6).map((rev: any, i: number) => (
                <Reveal key={rev._id} delay={(i % 3) * 90} className="h-full">
                  <figure className="group flex h-full flex-col justify-between rounded-[28px] border border-night-900/[0.07] bg-white p-7 shadow-[0_26px_54px_-42px_rgba(8,35,38,0.5)] transition-all duration-500 hover:-translate-y-1.5 hover:border-brass-400/50 hover:shadow-[0_34px_64px_-36px_rgba(177,118,29,0.4)]">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex text-brass-400" aria-label={`${rev.rating} out of 5 stars`}>
                          {[...Array(5)].map((_, idx) => (
                            <Star
                              key={idx}
                              className={`h-4 w-4 ${idx < Number(rev.rating) ? "fill-brass-400" : "text-ivory-300"}`}
                            />
                          ))}
                        </div>
                        <span className="font-display text-5xl leading-none text-brass-500/25" aria-hidden="true">
                          &ldquo;
                        </span>
                      </div>
                      <blockquote className="mt-3 text-sm leading-relaxed text-night-900/75">
                        {rev.comment}
                      </blockquote>
                    </div>
                    <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-night-900/[0.07] pt-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-night-700 to-night-900 text-sm font-bold text-brass-300">
                          {String(rev.userName || "C").charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-night-900">{rev.userName}</h4>
                          {rev.verifiedPurchase ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-700">
                              <CheckCircle className="h-3 w-3" /> Verified buyer
                            </span>
                          ) : (
                            <span className="text-[10px] uppercase tracking-[0.12em] text-night-900/45">Customer</span>
                          )}
                        </div>
                      </div>
                      <span className="rounded-full border border-night-900/10 px-2.5 py-1 text-[10px] font-semibold text-night-900/55">
                        Channa Pellet
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 8. FAQ                                                        */}
      {/* ============================================================ */}
      <section className="relative section-pad border-t border-night-900/[0.06] bg-gradient-to-b from-ivory-100 to-ivory-200/70">
        <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal variant="left" className="lg:col-span-5">
            <span className="eyebrow eyebrow-light">
              <Sparkles className="h-3.5 w-3.5 text-brass-600" /> Good to know
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl lg:text-[2.75rem]">
              Frequently asked <span className="italic text-brass-600">questions</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-night-900/65 sm:text-base">
              Everything you need to know about feeding Channa Pellet — and if something is still
              unclear, we are one message away.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/faq" className="btn-primary px-6 py-3.5 text-sm">
                Browse all FAQs <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-outline px-6 py-3.5 text-sm">
                Ask a question
              </Link>
            </div>
          </Reveal>

          <Reveal variant="right" delay={100} className="lg:col-span-7">
            <FaqAccordion items={FAQS} defaultOpen={0} tone="light" />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
