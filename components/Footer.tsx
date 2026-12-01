"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Send, CheckCircle2, Shield, Heart, Fish, PackageCheck, Truck } from "lucide-react";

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
    <footer className="bg-[#02050b] border-t border-aquatic-800 text-slate-300 relative overflow-hidden">
      {/* Top Value Badges Banner */}
      <div className="border-b border-aquatic-800/80 bg-aquatic-900/40 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aquatic-800 border border-aqua-neon/30 flex items-center justify-center text-aqua-neon">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">100g Moisture Seal</h4>
              <p className="text-xs text-slate-400">Zip-lock airtight freshness</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aquatic-800 border border-gold-400/30 flex items-center justify-center text-gold-400">
              <Fish className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Channa Specific</h4>
              <p className="text-xs text-slate-400">Predatory fish formula</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aquatic-800 border border-aqua-neon/30 flex items-center justify-center text-aqua-neon">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Safe Shipping</h4>
              <p className="text-xs text-slate-400">Fast pan-India delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aquatic-800 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Quality Guarantee</h4>
              <p className="text-xs text-slate-400">Non-clouding tank formula</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        
        {/* Brand Information */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-aquatic-500 to-gold-500 p-0.5">
              <div className="w-full h-full bg-[#050e1a] rounded-[10px] flex items-center justify-center">
                <span className="text-lg font-black text-aqua-neon">CP</span>
              </div>
            </div>
            <span className="text-2xl font-black tracking-wider text-white">
              CHANNA <span className="text-gold-400">PELLET</span>
            </span>
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
            Premium nutrition formulated specifically for Channa (Snakehead) fish keepers. Engineered for healthy growth, natural predator vitality, and optimal water clarity.
          </p>
          <div className="flex items-center gap-2 text-xs text-aquatic-300">
            <span>Package Size:</span>
            <span className="px-2 py-0.5 rounded bg-aquatic-800 text-white font-bold border border-aquatic-700">100g Net Weight</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-aqua-neon transition-colors">Home</Link></li>
            <li><Link href="/shop" className="hover:text-aqua-neon transition-colors">Shop Products</Link></li>
            <li><Link href="/product/channa-pellet" className="hover:text-aqua-neon transition-colors">Channa Pellet 100g</Link></li>
            <li><Link href="/benefits" className="hover:text-aqua-neon transition-colors">Nutrition Benefits</Link></li>
            <li><Link href="/about" className="hover:text-aqua-neon transition-colors">Our Brand Story</Link></li>
          </ul>
        </div>

        {/* Customer Support */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Support &amp; Info</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/faq" className="hover:text-aqua-neon transition-colors">Feeding FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-aqua-neon transition-colors">Contact Support</Link></li>
            <li><Link href="/account/orders" className="hover:text-aqua-neon transition-colors">Track Your Order</Link></li>
            <li><Link href="/login" className="hover:text-aqua-neon transition-colors">Account Login</Link></li>
            <li><Link href="/admin" className="text-gold-400/80 hover:text-gold-400 transition-colors font-medium">Admin Portal</Link></li>
          </ul>
        </div>

        {/* Newsletter Subscription */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Join Aquatic Club</h4>
          <p className="text-xs text-slate-400">
            Get fish keeping advice, feeding charts, and exclusive product drops directly in your inbox.
          </p>
          <form onSubmit={handleNewsletter} className="space-y-2">
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="w-full bg-[#081426] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-aqua-neon transition-colors pr-10"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="absolute right-1 top-1 bottom-1 px-3 bg-aqua-neon text-black rounded-lg flex items-center justify-center hover:bg-cyan-300 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            {status === "success" && (
              <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {message}
              </p>
            )}
            {status === "error" && (
              <p className="text-[11px] text-red-400">{message}</p>
            )}
          </form>
        </div>
      </div>

      {/* Bottom Legal / Copyright Bar */}
      <div className="border-t border-aquatic-800/80 bg-[#010307] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} CHANNA PELLET. All rights reserved. Premium Fish Nutrition.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/faq" className="hover:text-slate-300">Privacy Policy</Link>
            <Link href="/faq" className="hover:text-slate-300">Terms of Service</Link>
            <Link href="/contact" className="hover:text-slate-300">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
