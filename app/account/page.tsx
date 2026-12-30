"use client";

import BackButton from "@/components/BackButton";
import React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/authContext";
import { User, Package, Shield, LogOut, Loader2 } from "lucide-react";

export default function AccountPage() {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 flex flex-col items-center gap-3 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-aqua-neon" />
        <p className="text-xs">Loading your account...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Please Sign In</h2>
        <p className="text-xs text-slate-400">You must be logged in to access your profile.</p>
        <div className="flex justify-center gap-3">
          <Link href="/login" className="btn-primary py-2.5 px-6 text-xs font-bold uppercase tracking-wider inline-flex">
            Sign In
          </Link>
          <Link href="/register" className="btn-outline py-2.5 px-6 text-xs font-bold uppercase tracking-wider inline-flex">
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div>
        <BackButton />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-aquatic-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white">My Account</h1>
          <p className="text-xs text-slate-400 mt-1">Manage your customer profile and orders</p>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 text-xs font-bold hover:bg-red-500/20 transition-colors w-fit"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-aquatic-800 text-aqua-neon flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Profile Details</h3>
          <div className="text-xs text-slate-300 space-y-1 break-words">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            {user.phone && <p><strong>Phone:</strong> {user.phone}</p>}
            <p><strong>Role:</strong> {user.role === "admin" ? "Administrator" : "Customer"}</p>
          </div>
        </div>

        <Link
          href="/account/orders"
          className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 hover:border-aqua-neon/50 transition-colors space-y-3 block"
        >
          <div className="w-10 h-10 rounded-xl bg-aquatic-800 text-gold-400 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Order History</h3>
          <p className="text-xs text-slate-400">
            View status, payment details, tracking and items for all your Channa Pellet orders.
          </p>
        </Link>

        {user.role === "admin" && (
          <Link
            href="/admin"
            className="p-6 rounded-2xl bg-amber-500/10 border border-gold-500/30 hover:border-gold-500/60 transition-colors space-y-3 block"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-gold-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Admin Dashboard</h3>
            <p className="text-xs text-slate-400">
              Manage products, orders, payments, reviews and customer accounts.
            </p>
          </Link>
        )}
      </div>
    </div>
  );
}
