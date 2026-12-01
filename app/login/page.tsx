"use client";

import BackButton from "@/components/BackButton";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authContext";
import { Lock, Mail, AlertCircle, Shield } from "lucide-react";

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
      if (email.toLowerCase().includes("admin")) {
        router.push("/admin");
      } else {
        router.push("/account");
      }
    } else {
      setError(res.error || "Invalid email or password.");
    }
  };

  const handleAdminDemo = () => {
    setEmail("admin@channapellet.com");
    setPassword("Admin@ChannaPellet2026!");
  };

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mb-4">
        <BackButton />
      </div>
      <div className="max-w-md w-full space-y-8 p-8 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 shadow-2xl">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-aquatic-500 to-gold-500 p-0.5 mx-auto mb-3">
            <div className="w-full h-full bg-[#050e1a] rounded-[10px] flex items-center justify-center font-black text-aqua-neon">
              CP
            </div>
          </div>
          <h2 className="text-2xl font-black text-white">Sign In to Your Account</h2>
          <p className="text-xs text-slate-400 mt-1">Access orders, tracking, and keeper profile</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl pl-10 pr-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl pl-10 pr-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 rounded-xl font-bold uppercase tracking-wider text-xs shadow-lg shadow-aqua-neon/20 disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Demo Admin Helper */}
        <div className="p-3.5 rounded-xl bg-aquatic-900 border border-aquatic-700/60 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gold-400 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" />
              Default Admin Credentials:
            </span>
            <button
              onClick={handleAdminDemo}
              className="text-[10px] text-aqua-neon hover:underline font-bold"
            >
              Fill Admin
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Email: <code className="text-white">admin@channapellet.com</code> <br />
            Pass: <code className="text-white">Admin@ChannaPellet2026!</code>
          </p>
        </div>

        <div className="text-center text-xs text-slate-400">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-aqua-neon font-bold hover:underline">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
