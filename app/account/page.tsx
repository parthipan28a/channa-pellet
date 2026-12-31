"use client";

import BackButton from "@/components/BackButton";
import React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/authContext";
import {
  User,
  Package,
  Shield,
  LogOut,
  Loader2,
  Mail,
  Phone,
  BadgeCheck,
  ArrowRight,
  ShoppingBag,
  HelpCircle,
  Truck,
} from "lucide-react";

export default function AccountPage() {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-24 text-night-900/60">
        <Loader2 className="h-7 w-7 animate-spin text-brass-600" />
        <p className="text-sm">Loading your account...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="shell max-w-md px-4 py-20">
        <div className="rounded-[32px] border border-night-900/[0.07] bg-white p-9 text-center shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)]">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-brass-400/30 bg-brass-100 text-brass-700">
            <User className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-night-900">
            Please Sign In
          </h1>
          <p className="mt-2 text-sm text-night-900/60">
            You must be logged in to access your profile.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="btn-primary px-6 py-3 text-sm">
              Sign In
            </Link>
            <Link href="/register" className="btn-outline px-6 py-3 text-sm">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const links = [
    {
      href: "/account/orders",
      icon: Package,
      title: "Order History",
      desc: "View status, payment details, tracking and items for all your Channa Pellet orders.",
    },
    ...(user.role === "admin"
      ? [
          {
            href: "/admin",
            icon: Shield,
            title: "Admin Dashboard",
            desc: "Manage products, orders, payments, reviews and customer accounts.",
          },
        ]
      : []),
    {
      href: "/shop",
      icon: ShoppingBag,
      title: "Shop Channa Pellet",
      desc: "Restock the 250g pouch — free shipping on orders over ₹500.",
    },
  ];

  const quickLinks = [
    { href: "/faq", icon: HelpCircle, label: "Feeding FAQ" },
    { href: "/shipping", icon: Truck, label: "Shipping policy" },
    { href: "/contact", icon: Mail, label: "Contact support" },
  ];

  return (
    <div className="shell max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div>
        <BackButton />
      </div>

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-night-900/[0.07] pb-7 sm:flex-row sm:items-end">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-night-700 to-night-950 font-display text-2xl font-bold text-brass-300 shadow-[0_18px_36px_-18px_rgba(8,35,38,0.8)]">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <span className="eyebrow eyebrow-light">Keeper profile</span>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-night-900 sm:text-4xl">
              My <span className="italic text-brass-600">Account</span>
            </h1>
            <p className="mt-1 text-sm text-night-900/60">Manage your customer profile and orders</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition-colors hover:border-red-300 hover:bg-red-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Profile + links */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Profile card */}
        <div className="relative overflow-hidden rounded-[28px] border border-night-900/[0.07] bg-white p-6 shadow-[0_26px_54px_-44px_rgba(8,35,38,0.5)] md:col-span-3">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-brass-300/25 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brass-100 text-brass-700">
                <User className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-night-900">Profile Details</h2>
                <p className="text-xs text-night-900/55">Your saved keeper information</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" />
              {user.role === "admin" ? "Administrator" : "Customer"}
            </span>
          </div>

          <dl className="relative mt-6 grid grid-cols-1 gap-4 border-t border-night-900/[0.07] pt-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">Name</dt>
              <dd className="mt-1 break-words font-semibold text-night-900">{user.name}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">Email</dt>
              <dd className="mt-1 flex items-center gap-1.5 break-all font-semibold text-night-900">
                <Mail className="h-3.5 w-3.5 shrink-0 text-brass-600" /> {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">Phone</dt>
              <dd className="mt-1 flex items-center gap-1.5 font-semibold text-night-900">
                <Phone className="h-3.5 w-3.5 shrink-0 text-brass-600" />
                {user.phone || <span className="font-normal text-night-900/45">Not added</span>}
              </dd>
            </div>
          </dl>
        </div>

        {links.map(({ href, icon: Icon, title, desc }) => (
          <Link
            key={href}
            href={href}
            className="group relative flex flex-col overflow-hidden rounded-[28px] border border-night-900/[0.07] bg-white p-6 shadow-[0_26px_54px_-44px_rgba(8,35,38,0.5)] transition-all duration-500 hover:-translate-y-1.5 hover:border-brass-400/60 hover:shadow-[0_34px_60px_-36px_rgba(177,118,29,0.45)]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brass-100 text-brass-700 transition-transform duration-500 group-hover:scale-105">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold text-night-900">{title}</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-night-900/60">{desc}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brass-700">
              Open <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <div className="flex flex-wrap items-center gap-2.5">
        {quickLinks.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex items-center gap-1.5 rounded-full border border-night-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-night-900/70 transition-colors hover:border-brass-500/60 hover:text-night-900"
          >
            <Icon className="h-3.5 w-3.5 text-brass-600" /> {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
