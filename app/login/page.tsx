"use client";

import BackButton from "@/components/BackButton";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authContext";
import { Lock, Mail, AlertCircle, ArrowRight, ShieldCheck, Truck, PackageCheck, Star, Loader2 } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import AquaticHeroBackground from "@/components/AquaticHeroBackground";

const PERKS = [
  { icon: PackageCheck, title: "Track every order", desc: "Live status from confirmation to delivery." },
  { icon: Truck, title: "Faster checkout", desc: "Saved details for the next pouch." },
  { icon: Star, title: "Share reviews", desc: "Tell other keepers how your Channa responded." },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      let nextPath = "";
      if (typeof window !== "undefined") {
        const next = new URLSearchParams(window.location.search).get("next");
        // Only allow same-origin relative paths to avoid open redirects.
        if (next && next.startsWith("/") && !next.startsWith("//")) {
          nextPath = next;
        }
      }
      router.push(nextPath || (res.user?.role === "admin" ? "/admin" : "/account"));
    } else {
      setError(res.error || "Invalid email or password.");
    }
  };

  const inputClasses =
    "w-full rounded-2xl border border-night-900/10 bg-white py-3 pl-11 pr-4 text-sm text-night-900 placeholder:text-night-900/35 transition-all focus:outline-none focus:ring-4 focus:ring-brass-400/20";

  return (
    <div className="grid min-h-[calc(100vh-120px)] grid-cols-1 lg:grid-cols-12">
      {/* Brand panel */}
      <aside className="theme-night relative hidden overflow-hidden bg-night-950 p-10 text-ivory-50 lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <AquaticHeroBackground />
        <div className="relative z-10">
          <Link href="/" aria-label="Channa Spectrum home">
            <BrandLogo />
          </Link>
        </div>

        <div className="relative z-10 space-y-7">
          <div>
            <span className="eyebrow eyebrow-dark">Keeper account</span>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white xl:text-[2.9rem]">
              Welcome back, <span className="italic text-gradient-brass">keeper.</span>
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory-200/75">
              Sign in to follow your orders, reorder your Channa&apos;s favourite pouch and share
              reviews with the community.
            </p>
          </div>

          <ul className="space-y-3.5">
            {PERKS.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-brass-400/25 bg-brass-400/10 text-brass-300">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-ivory-50">{title}</span>
                  <span className="block text-xs text-ivory-200/60">{desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 flex items-center gap-2 text-[11px] text-ivory-200/50">
          <ShieldCheck className="h-4 w-4 text-lagoon-400" />
          Secure sign-in · Passwords are hashed and never stored in plain text
        </p>
      </aside>

      {/* Form panel */}
      <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:col-span-7 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <BackButton className="mb-6" />

          <div className="mb-7 flex justify-center lg:hidden">
            <BrandLogo tone="dark" />
          </div>

          <div className="rounded-[32px] border border-night-900/[0.07] bg-white p-7 shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)] sm:p-9">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-night-900">
                Sign In to Your Account
              </h1>
              <p className="mt-1.5 text-sm text-night-900/60">
                Access orders, tracking, and keeper profile
              </p>
            </div>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-night-900/55">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-900/35" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={inputClasses}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-night-900/55">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-900/35" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClasses}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-4 text-sm font-bold disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Signing In...
                  </>
                ) : (
                  <>
                    Sign In <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-night-900/[0.07] pt-5 text-center text-sm text-night-900/60">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4 hover:text-brass-700">
                Register here
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
