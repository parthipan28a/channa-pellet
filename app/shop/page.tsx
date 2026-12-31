import React from "react";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import ShopClient from "@/components/ShopClient";
import { getAllProducts } from "@/lib/store";
import { withChannaPelletDetails } from "@/lib/product-details";
import { Sparkles, ChevronRight, Truck, ShieldCheck, Fish } from "lucide-react";

// Inventory, prices and ratings are live data, so never serve a cached page.
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = (await getAllProducts(false)).map(withChannaPelletDetails);

  return (
    <div>
      {/* Shop hero header */}
      <section className="theme-night relative isolate overflow-hidden bg-night-950 text-ivory-50">
        <div className="pointer-events-none absolute inset-0 bg-caustics opacity-80" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-[-30%] h-[420px] w-[420px] rounded-full bg-brass-500/20 blur-[120px] animate-aurora" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />
        <svg
          className="pointer-events-none absolute bottom-0 left-0 h-16 w-full opacity-60"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 44 C 200 10, 380 72, 600 44 S 1000 8, 1200 44 S 1380 66, 1440 40 L1440 80 L0 80 Z"
            fill="#F8F4EA"
          />
        </svg>

        <div className="shell relative z-10 pb-20 pt-8 sm:pb-24 sm:pt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <BackButton tone="dark" />
            <nav className="flex items-center gap-1.5 text-xs text-ivory-200/60" aria-label="Breadcrumb">
              <Link href="/" className="transition-colors hover:text-brass-300">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-ivory-100">Shop</span>
            </nav>
          </div>

          <div className="mt-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="eyebrow eyebrow-dark">
                <Sparkles className="h-3.5 w-3.5" /> Authentic fish nutrition
              </span>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-[3.6rem]">
                Shop <span className="italic text-gradient-brass">Channa food</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory-200/75 sm:text-base">
                Explore Channa Spectrum Channa Pellet: 250g of 2mm fish food pellets for Channa —
                built for strike response, growth and clearer water.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-ivory-200/70">
                <span className="inline-flex items-center gap-1.5">
                  <Fish className="h-4 w-4 text-brass-300" /> For all Channa species
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-brass-300" /> Free shipping over ₹500
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-lagoon-400" /> COD &amp; online payments
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 lg:justify-self-end">
              <div className="glass-dark flex items-center gap-4 rounded-3xl px-5 py-4">
                <span className="font-display text-4xl font-semibold text-brass-300">
                  {String(products.length).padStart(2, "0")}
                </span>
                <span className="text-xs leading-snug text-ivory-200/70">
                  {products.length === 1 ? "Signature product" : "Products"} in the
                  <br />
                  Channa Spectrum range
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <div className="shell relative py-12 sm:py-16">
        <ShopClient products={products} />
      </div>
    </div>
  );
}
