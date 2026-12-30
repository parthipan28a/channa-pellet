import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Fish,
  Zap,
  CheckCircle,
  HelpCircle,
  Package,
  Award,
  ChevronRight,
  Star,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import AquaticHeroBackground from "@/components/AquaticHeroBackground";
import { getAllProducts, getReviewsForProduct } from "@/lib/store";
import { withChannaPelletDetails } from "@/lib/product-details";
import { CHANNA_PELLET_POSTER_IMAGE } from "@/lib/product-images";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = (await getAllProducts(false)).map(withChannaPelletDetails);
  const reviews = await getReviewsForProduct("channa-pellet");
  const primaryProduct = products.find((p: any) => p.slug === "channa-pellet") || products[0];
  const primaryRating = Number(primaryProduct?.rating || 0);
  const primaryReviewCount = Number(primaryProduct?.reviewCount || 0);

  const benefitsList = [
    {
      title: "Daily Fish Nutrition",
      desc: "Balanced daily maintenance formulated for predatory habits of active Channa snakeheads.",
      icon: Fish,
    },
    {
      title: "Easy Feeding Pellets",
      desc: "Uniform 2mm pellets with controlled sinking dynamics for feeding strikes.",
      icon: Zap,
    },
    {
      title: "Convenient 250g Package",
      desc: "Airtight moisture-lock resealable pouch keeps the pellets fresh.",
      icon: Package,
    },
    {
      title: "Clean Water Formula",
      desc: "Highly palatable ingredients designed to minimize uneaten waste and prevent tank water fouling.",
      icon: ShieldCheck,
    },
  ];

  const faqs = [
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
      a: "Each package contains 250g of pellets in a moisture-lock pouch.",
    },
    {
      q: "Do the pellets float or sink?",
      a: "These pellets feature slow-sinking dynamics, staying at the surface long enough for active predators to strike naturally before settling.",
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center pt-8 pb-16 lg:py-24 border-b border-aquatic-800/80">
        <AquaticHeroBackground />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-aquatic-800/80 border border-aqua-neon/40 shadow-lg shadow-aqua-neon/10">
                <Sparkles className="w-4 h-4 text-gold-400" />
                <span className="text-xs font-bold text-aqua-neon tracking-wide uppercase">
                  Channa Spectrum • 250g Pack
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
                POWERFUL NUTRITION. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#173D2B] via-[#493B2D] to-gold-400">
                  HEALTHY CHANNA.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Premium nutrition formulated for Channa fish, designed to support healthy growth, energy, and daily feeding. Manufactured for aggressive feeding response and cleaner aquarium water.
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/shop"
                  prefetch={true}
                  className="w-full sm:w-auto btn-primary py-4 px-8 text-sm uppercase tracking-wider font-extrabold flex items-center justify-center gap-2"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/product/channa-pellet"
                  className="w-full sm:w-auto btn-outline py-4 px-8 text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2"
                >
                  <span>Explore Channa Pellet</span>
                  <ChevronRight className="w-4 h-4 text-aqua-neon" />
                </Link>
              </div>

              {/* Bullet Highlights */}
              <div className="pt-6 grid grid-cols-3 gap-3 border-t border-aquatic-800/80 max-w-lg mx-auto lg:mx-0 text-left">
                <div>
                  <div className="text-lg font-black text-white">250g</div>
                  <div className="text-xs text-aquatic-300">Net Weight</div>
                </div>
                <div>
                  <div className="text-lg font-black text-gold-400">
                    {primaryReviewCount > 0 ? `★ ${primaryRating.toFixed(1)}/5` : "New"}
                  </div>
                  <div className="text-xs text-aquatic-300">
                    {primaryReviewCount > 0
                      ? `Customer Rating (${primaryReviewCount})`
                      : "No reviews yet"}
                  </div>
                </div>
                <div>
                  <div className="text-lg font-black text-aqua-neon">Non-Clouding</div>
                  <div className="text-xs text-aquatic-300">Clean Formula</div>
                </div>
              </div>
            </div>

            {/* Right Product Visual Column */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <img
                src={CHANNA_PELLET_POSTER_IMAGE}
                alt="Channa Pellet promotional poster featuring the Channa Spectrum 250g pack"
                className="w-full max-w-[22rem] sm:max-w-md h-auto object-contain rounded-2xl shadow-2xl"
              />
            </div>

          </div>
        </div>
      </section>

      {/* 2. FEATURED PRODUCT SHOWCASE */}
      <section className="py-20 bg-gradient-to-b from-[#E9DFC5] via-white to-[#E9DFC5] border-b border-[#D8CFB9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-aqua-neon tracking-widest uppercase bg-aquatic-800/80 px-3 py-1 rounded-full border border-aqua-neon/30">
              Direct From Manufacturer
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3">
              Featured Product: Channa Pellet
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Channa Spectrum Channa Pellet in a 250g pack, formulated for Channa fish.
            </p>
          </div>

          {products.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-aquatic-850/80 border border-aquatic-700/60">
              <p className="text-sm font-bold text-white">No products are available right now.</p>
              <p className="text-xs text-slate-400 mt-1">Please check back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-center">
              {products.slice(0, 3).map((prod: any) => (
                <ProductCard key={prod._id || prod.slug} product={prod} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. PRODUCT BENEFITS */}
      <section className="py-20 border-b border-aquatic-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Why Keepers Choose Channa Pellet
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Developed with fish keeping practicalities in mind. No exaggerated promises—just clean, reliable fish food.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefitsList.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/60 hover:border-aqua-neon/40 transition-all shadow-lg hover:-translate-y-1"
                >
                  <div className="w-12 h-12 rounded-xl bg-aquatic-800 border border-aqua-neon/30 flex items-center justify-center text-aqua-neon mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEEDING INFORMATION SECTION */}
      <section className="py-20 bg-aquatic-900/40 border-b border-aquatic-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold text-gold-400 tracking-widest uppercase bg-gold-500/10 px-3 py-1 rounded-full border border-gold-500/30">
                Feeding Guidelines
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white">
                Clear &amp; Practical Feeding Instructions
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Proper feeding maintains active fish behavior and avoids tank water pollution. Follow our recommendations for optimal results with your Channa.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  "Feed 1-2 times daily depending on species size and temperature.",
                  "Offer only what is consumed within 2 to 3 minutes.",
                  "Do not overfeed; excess food degrades aquarium filter media.",
                  "Airtight zip seal after each use to maintain aroma and texture.",
                ].map((point, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-aqua-neon flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300">{point}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  href="/product/channa-pellet"
                  className="btn-gold py-3 px-6 text-xs uppercase tracking-wider font-extrabold inline-flex items-center gap-2"
                >
                  <span>Buy Channa Pellet 250g</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-md rounded-2xl bg-white border border-[#D8CFB9] p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-gold-400" />
                  Product Specifications
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between py-2 border-b border-aquatic-800">
                    <span className="text-slate-400">Product Name</span>
                    <span className="font-bold text-white">Channa Pellet</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-aquatic-800">
                    <span className="text-slate-400">Package Weight</span>
                    <span className="font-bold text-gold-400">250g Net</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-aquatic-800">
                    <span className="text-slate-400">Category</span>
                    <span className="font-bold text-white">Fish Food</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-aquatic-800">
                    <span className="text-slate-400">Target Fish</span>
                    <span className="font-bold text-aqua-neon">Channa (Snakehead species)</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-aquatic-800">
                    <span className="text-slate-400">Form</span>
                    <span className="font-bold text-white">Slow-Sinking Pellets</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-400">Packaging</span>
                    <span className="font-bold text-white">Moisture-Lock Sealed Pouch</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. CUSTOMER REVIEWS */}
      <section className="py-20 border-b border-aquatic-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Trusted by Fish Keepers
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Read real feedback from hobbyists feeding Channa Pellet.
            </p>
          </div>

          {reviews.length === 0 ? (
            <div className="max-w-xl mx-auto p-8 text-center rounded-2xl bg-aquatic-850/70 border border-aquatic-700/60 space-y-3">
              <Star className="w-8 h-8 text-gold-400 mx-auto" />
              <p className="text-sm font-bold text-white">No customer reviews yet</p>
              <p className="text-xs text-slate-400">
                Reviews appear here after they are submitted by verified customers and approved.
                Ordered before?{" "}
                <Link href="/product/channa-pellet" className="text-aqua-neon font-bold hover:underline">
                  Share your experience
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map((rev: any) => (
                <div
                  key={rev._id}
                  className="p-6 rounded-2xl bg-aquatic-850/70 border border-aquatic-700/60 shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-gold-400 mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Number(rev.rating) ? "fill-gold-400" : "text-[#D8CFB9]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-300 italic leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-aquatic-800/80 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{rev.userName}</h4>
                      {rev.verifiedPurchase && (
                        <span className="text-[10px] text-emerald-400 font-semibold">Verified Buyer</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500">Channa Pellet</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. FAQ SECTION */}
      <section className="py-20 bg-aquatic-900/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-white">Frequently Asked Questions</h2>
            <p className="text-sm text-slate-400 mt-2">
              Everything you need to know about feeding Channa Pellet.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="p-5 rounded-xl bg-aquatic-850/80 border border-aquatic-700/60 space-y-2"
              >
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-aqua-neon flex-shrink-0" />
                  {faq.q}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 pl-6 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
