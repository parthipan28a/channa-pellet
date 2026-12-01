"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User as UserIcon, Menu, X, Shield, Sparkles } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { useAuth } from "@/lib/authContext";

export default function Navbar() {
  const pathname = usePathname();
  const { totalCount, openCart } = useCart();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Product (100g)", href: "/product/channa-pellet" },
    { name: "Benefits", href: "/benefits" },
    { name: "About", href: "/about" },
    { name: "FAQ", href: "/faq" },
    { name: "Contact", href: "/contact" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#040a14]/90 border-b border-aquatic-700/60 shadow-lg shadow-black/40">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-aquatic-900 via-aquatic-800 to-aquatic-900 border-b border-aquatic-700/40 py-1.5 px-4 text-center text-xs text-aquatic-200">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-gold-400 animate-pulse" />
          <span>PREMIUM NUTRITION FOR CHANNA SPECIES • 100g MOISTURE-LOCK PACK • FREE SHIPPING OVER ₹500</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-aquatic-500 via-aqua-neon to-gold-500 p-0.5 shadow-md shadow-aqua-neon/20 group-hover:shadow-aqua-neon/50 transition-all">
              <div className="w-full h-full bg-[#050e1a] rounded-[10px] flex items-center justify-center">
                <span className="text-xl font-black text-aqua-neon tracking-tighter">CP</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black tracking-wider text-white flex items-center gap-1.5">
                CHANNA <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-amber-500">PELLET</span>
              </span>
              <span className="text-[10px] tracking-widest text-aquatic-300 font-semibold uppercase -mt-1">
                Aquatic Fish Nutrition
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                prefetch={true}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.href)
                    ? "text-aqua-neon bg-aquatic-800/80 shadow-sm border border-aqua-neon/30"
                    : "text-slate-300 hover:text-white hover:bg-aquatic-800/40"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons: Admin, User, Cart */}
          <div className="flex items-center gap-3">
            {/* Admin Portal Shortcut if Admin */}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-gold-400 border border-gold-500/30 hover:bg-amber-500/20 transition-all"
                title="Admin Control Panel"
              >
                <Shield className="w-3.5 h-3.5 text-gold-400" />
                <span>Admin</span>
              </Link>
            )}

            {/* User Account Dropdown */}
            <div className="relative">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-2 rounded-xl text-slate-300 hover:text-white hover:bg-aquatic-800/60 border border-transparent hover:border-aquatic-700 transition-all text-sm font-medium"
                  >
                    <div className="w-8 h-8 rounded-full bg-aquatic-700 flex items-center justify-center text-aqua-neon font-bold text-xs border border-aqua-neon/40">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden md:inline max-w-[100px] truncate">{user.name}</span>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-xl bg-[#091526] border border-aquatic-700/80 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-3 py-2 border-b border-aquatic-800 mb-1">
                        <p className="text-xs text-aquatic-400">Signed in as</p>
                        <p className="text-sm font-bold text-white truncate">{user.email}</p>
                        {user.role === "admin" && (
                          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] bg-amber-500/20 text-gold-400 rounded font-bold">
                            Administrator
                          </span>
                        )}
                      </div>
                      <Link
                        href="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-slate-300 hover:text-aqua-neon hover:bg-aquatic-800 rounded-lg transition-colors"
                      >
                        Profile &amp; Settings
                      </Link>
                      <Link
                        href="/account/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-slate-300 hover:text-aqua-neon hover:bg-aquatic-800 rounded-lg transition-colors"
                      >
                        Order History
                      </Link>
                      {user.role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-3 py-2 text-sm text-gold-400 hover:bg-amber-500/10 rounded-lg font-semibold transition-colors"
                        >
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors mt-1"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-aquatic-800/60 border border-aquatic-700/60 transition-all"
                >
                  <UserIcon className="w-4 h-4 text-aqua-neon" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={openCart}
              className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-aquatic-800/80 hover:bg-aquatic-700 border border-aqua-neon/30 hover:border-aqua-neon text-white transition-all shadow-md group"
              aria-label="View Cart"
            >
              <ShoppingBag className="w-5 h-5 text-aqua-neon group-hover:scale-110 transition-transform" />
              {totalCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 bg-gradient-to-r from-gold-500 to-amber-500 text-black font-extrabold text-xs rounded-full flex items-center justify-center shadow-lg shadow-gold-500/40 animate-pulse">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl text-slate-300 hover:text-white bg-aquatic-800/60 border border-aquatic-700/60"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#061122] border-b border-aquatic-700 px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-4 py-3 rounded-xl text-base font-medium transition-all ${
                isActive(link.href)
                  ? "text-aqua-neon bg-aquatic-800 border border-aqua-neon/30"
                  : "text-slate-300 hover:text-white hover:bg-aquatic-800/50"
              }`}
            >
              {link.name}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-3 rounded-xl text-base font-bold text-gold-400 bg-amber-500/10 border border-gold-500/30"
            >
              Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
