"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Star,
  Users,
  ExternalLink,
  Shield,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Products & Price", href: "/admin/products", icon: Package },
    { name: "Orders Management", href: "/admin/orders", icon: ShoppingCart },
    { name: "Reviews Moderation", href: "/admin/reviews", icon: Star },
    { name: "Users & Customers", href: "/admin/users", icon: Users },
  ];

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-full md:w-64 bg-[#173D2B] border-b md:border-b-0 md:border-r border-white/10 flex flex-col flex-shrink-0 md:min-h-[calc(100vh-80px)]">
      {/* Brand Header */}
      <div className="p-5 border-b border-aquatic-800">
        <div className="flex items-center gap-3">
          <BrandLogo size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-gold-400" />
              <h2 className="text-sm font-black uppercase tracking-wider text-white">
                Admin Console
              </h2>
            </div>
            <p className="text-xs text-aquatic-300 mt-1">E-Commerce</p>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="p-3 space-y-1.5 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? "bg-gradient-to-r from-[#1D4B35] to-[#173D2B] text-gold-400 border border-gold-400/30 shadow-md shadow-black/20"
                  : "text-slate-400 hover:text-white hover:bg-aquatic-800/40"
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-aqua-neon" : "text-slate-400"}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer shortcut */}
      <div className="p-4 border-t border-white/10 bg-[#123222]">
        <Link
          href="/"
          className="flex items-center justify-between text-xs font-semibold text-aquatic-300 hover:text-white p-2 rounded-lg hover:bg-aquatic-800 transition-colors"
        >
          <span>Return to Store</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </aside>
  );
}
