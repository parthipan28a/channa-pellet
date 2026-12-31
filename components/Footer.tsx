"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Send,
  CheckCircle2,
  Shield,
  Fish,
  PackageCheck,
  Truck,
  ArrowRight,
  ArrowUpRight,
  Loader2,
  MessageCircle,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

const VALUE_PROPS = [
  {
    icon: PackageCheck,
    title: "250g Moisture Seal",
    desc: "Zip-lock airtight freshness",
  },
  {
    icon: Fish,
    title: "Channa Specific",
    desc: "Predatory fish formula",
  },
  {
    icon: Truck,
    title: "Safe Shipping",
    desc: "Fast pan-India delivery",
  },
  {
    icon: Shield,
    title: "Quality Guarantee",
    desc: "Non-clouding tank formula",
  },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("success");
        setMessage("Thank you for joining our aquarium keepers list!");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Subscription failed. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again later.");
    }
  };

  return (
    <footer className="theme-night relative overflow-hidden bg-night-950 text-ivory-100">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-lagoon-500/15 blur-[120px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 top-40 h-[420px] w-[420px] rounded-full bg-brass-500/15 blur-[130px]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" aria-hidden="true" />

      {/* CTA band */}
      <div className="relative border-b border-white/10">
        <div className="shell grid grid-cols-1 items-center gap-8 py-14 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-8">
            <p className="eyebrow eyebrow-dark">
              <Fish className="h-3.5 w-3.5" /> Ready when your Channa is
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-ivory-50 sm:text-4xl lg:text-[2.75rem]">
              Feed the predator. <span className="italic text-gradient-brass">Keep the water clear.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory-200/70">
              One pouch, 250 grams, 2mm slow-sinking pellets — everything a Channa keeper needs for a
              cleaner, more energetic tank.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
            <Link href="/shop" className="btn-gold px-6 py-3.5 text-sm">
              Shop Channa Pellet
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-outline px-6 py-3.5 text-sm">
              <MessageCircle className="h-4 w-4" />
              Talk to us
            </Link>
          </div>
        </div>
      </div>

      {/* Value props strip */}
      <div className="relative border-b border-white/10 bg-white/[0.02]">
        <div className="shell grid grid-cols-2 gap-x-6 gap-y-6 py-9 md:grid-cols-4">
          {VALUE_PROPS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="group flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-brass-400/25 bg-brass-400/10 text-brass-300 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:border-brass-400/60 group-hover:bg-brass-400/20">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-ivory-50">{title}</h4>
                <p className="text-xs text-ivory-200/60">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="shell relative grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        {/* Brand */}
        <div className="space-y-5 lg:col-span-4">
          <Link href="/" aria-label="Channa Spectrum home" className="inline-flex">
            <BrandLogo />
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-ivory-200/70">
            Premium nutrition formulated specifically for Channa (Snakehead) fish keepers. Engineered for
            healthy growth, natural predator vitality, and optimal water clarity.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ivory-100">
            <span className="text-ivory-200/60">Package Size:</span>
            <span className="rounded-full border border-brass-400/30 bg-brass-400/10 px-3 py-1 font-bold text-brass-300">
              250g Net Weight
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-semibold text-ivory-100/80">
              2mm Pellets
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-4 lg:col-span-2">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.24em] text-brass-300/80">Explore</h4>
          <ul className="space-y-2.5 text-sm text-ivory-100/75">
            {[
              { label: "Home", href: "/" },
              { label: "Shop Products", href: "/shop" },
              { label: "Channa Pellet 250g", href: "/product/channa-pellet" },
              { label: "Nutrition Benefits", href: "/benefits" },
              { label: "Our Brand Story", href: "/about" },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-underline inline-block transition-colors hover:text-brass-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Support */}
        <div className="space-y-4 lg:col-span-2">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.24em] text-brass-300/80">Support &amp; Info</h4>
          <ul className="space-y-2.5 text-sm text-ivory-100/75">
            {[
              { label: "Feeding FAQ", href: "/faq" },
              { label: "Contact Support", href: "/contact" },
              { label: "Track Your Order", href: "/account/orders" },
              { label: "Shipping & Delivery", href: "/shipping" },
              { label: "Account Login", href: "/login" },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-underline inline-block transition-colors hover:text-brass-300">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 font-semibold text-brass-300/80 transition-colors hover:text-brass-300"
              >
                Admin Portal <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="space-y-4 lg:col-span-4">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.24em] text-brass-300/80">Join Aquatic Club</h4>
          <p className="text-sm leading-relaxed text-ivory-200/70">
            Get fish keeping advice, feeding charts, and exclusive product drops directly in your inbox.
          </p>
          <form onSubmit={handleNewsletter} className="space-y-2.5">
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                required
                className="w-full rounded-full border border-white/15 bg-white/[0.05] py-3.5 pl-5 pr-14 text-sm text-ivory-50 placeholder:text-ivory-200/45 transition-colors focus:border-brass-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                aria-label="Subscribe to newsletter"
                className="absolute bottom-1.5 right-1.5 top-1.5 flex w-11 items-center justify-center rounded-full bg-gradient-to-br from-brass-300 to-brass-500 text-night-950 transition-all hover:from-brass-200 hover:to-brass-400 active:scale-95 disabled:opacity-60"
              >
                {status === "loading" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
            {status === "success" && (
              <p className="flex items-start gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {message}
              </p>
            )}
            {status === "error" && <p className="text-xs text-red-300">{message}</p>}
            <p className="text-[11px] text-ivory-200/45">
              No spam. Unsubscribe anytime. We only email when it is worth your fish&apos;s time.
            </p>
          </form>
        </div>
      </div>

      {/* Bottom Legal / Copyright Bar */}
      <div className="relative border-t border-white/10 bg-night-950/80">
        <div className="shell flex flex-col items-center justify-between gap-4 py-6 text-xs text-ivory-200/55 sm:flex-row">
          <div>
            &copy; {new Date().getFullYear()} CHANNA PELLET. All rights reserved. Premium Fish Nutrition.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-brass-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-brass-300">
              Terms of Service
            </Link>
            <Link href="/shipping" className="transition-colors hover:text-brass-300">
              Shipping Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
