"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  User as UserIcon,
  Menu,
  X,
  Shield,
  Sparkles,
  Truck,
  PackageCheck,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  History,
} from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { useAuth } from "@/lib/authContext";
import BrandLogo from "@/components/BrandLogo";

const ANNOUNCEMENTS = [
  "Free shipping on orders over ₹500",
  "250g moisture-lock resealable pouch",
  "2mm slow-sinking pellets • Min. 42% protein",
  "Formulated for Channa (snakehead) species",
  "Cash on Delivery & online payments accepted",
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalCount, openCart } = useCart();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Channa Pellet", href: "/product/channa-pellet" },
    { name: "Benefits", href: "/benefits" },
    { name: "About", href: "/about" },
    { name: "FAQ", href: "/faq" },
    { name: "Contact", href: "/contact" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userMenuOpen]);

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement marquee */}
      <div className="relative overflow-hidden border-b border-white/[0.06] bg-night-950 text-ivory-100">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-night-950 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-night-950 to-transparent" />
        <div className="marquee-paused flex py-2">
          <div className="marquee-track-slow items-center gap-10 pr-10 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-ivory-200/75">
            {[0, 1].map((copy) => (
              <React.Fragment key={copy}>
                {ANNOUNCEMENTS.map((text, i) => (
                  <span key={`${copy}-${i}`} className="inline-flex items-center gap-3 whitespace-nowrap">
                    {i % 3 === 0 ? (
                      <Truck className="h-3.5 w-3.5 text-brass-400" />
                    ) : i % 3 === 1 ? (
                      <PackageCheck className="h-3.5 w-3.5 text-brass-400" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-lagoon-400" />
                    )}
                    {text}
                    <span className="ml-7 inline-block h-1 w-1 rounded-full bg-brass-400/70" />
                  </span>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div
        className={`relative border-b bg-night-950/90 text-ivory-50 backdrop-blur-xl transition-all duration-500 ${
          scrolled
            ? "border-white/10 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)]"
            : "border-white/[0.06]"
        }`}
      >
        {/* Thin brass glow line */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-brass-400/50 to-transparent" />

        <div className="shell">
          <div
            className={`flex items-center justify-between gap-4 transition-all duration-500 ${
              scrolled ? "h-[68px]" : "h-[80px]"
            }`}
          >
            {/* Brand Logo */}
            <Link href="/" aria-label="Channa Spectrum home" className="group shrink-0">
              <span className="inline-block transition-transform duration-500 group-hover:-translate-y-0.5">
                <BrandLogo />
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1" aria-label="Primary">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    prefetch={true}
                    aria-current={active ? "page" : undefined}
                    className={`group relative rounded-full px-3 py-2 text-[13.5px] font-semibold tracking-tight transition-colors duration-300 xl:px-3.5 ${
                      active ? "text-brass-300" : "text-ivory-100/80 hover:text-ivory-50"
                    }`}
                  >
                    {link.name}
                    <span
                      className={`absolute inset-x-3.5 -bottom-0.5 h-[2px] origin-left rounded-full bg-gradient-to-r from-brass-300 to-brass-500 transition-transform duration-300 ${
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Icons: Admin, User, Cart */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  className="hidden items-center gap-1.5 rounded-full border border-brass-400/30 bg-brass-400/10 px-3.5 py-2 text-xs font-bold text-brass-300 transition-colors hover:border-brass-400/60 hover:bg-brass-400/20 sm:inline-flex"
                  title="Admin Control Panel"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Admin</span>
                </Link>
              )}

              {/* User Account */}
              <div className="relative" ref={userMenuRef}>
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setUserMenuOpen((open) => !open)}
                      aria-expanded={userMenuOpen}
                      aria-haspopup="menu"
                      className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-2.5 text-sm font-medium text-ivory-100 transition-colors hover:border-brass-400/40 hover:bg-white/[0.08]"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brass-300 to-brass-600 text-xs font-extrabold text-night-950">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="hidden max-w-[92px] truncate md:inline">{user.name}</span>
                      <ChevronDown
                        className={`hidden h-3.5 w-3.5 text-ivory-200/60 transition-transform duration-300 md:inline ${
                          userMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {userMenuOpen && (
                      <div
                        role="menu"
                        className="animate-pop-in absolute right-0 z-50 mt-3 w-60 origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-night-900/95 p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
                      >
                        <div className="mb-1 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brass-300/80">
                            Signed in as
                          </p>
                          <p className="mt-0.5 truncate text-sm font-bold text-ivory-50">{user.email}</p>
                          {user.role === "admin" && (
                            <span className="mt-1.5 inline-block rounded-full bg-brass-400/15 px-2 py-0.5 text-[10px] font-bold text-brass-300">
                              Administrator
                            </span>
                          )}
                        </div>
                        <Link
                          href="/account"
                          role="menuitem"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ivory-100/85 transition-colors hover:bg-white/[0.07] hover:text-brass-300"
                        >
                          <UserIcon className="h-4 w-4" />
                          Profile &amp; Settings
                        </Link>
                        <Link
                          href="/account/orders"
                          role="menuitem"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ivory-100/85 transition-colors hover:bg-white/[0.07] hover:text-brass-300"
                        >
                          <History className="h-4 w-4" />
                          Order History
                        </Link>
                        {user.role === "admin" && (
                          <Link
                            href="/admin"
                            role="menuitem"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-brass-300 transition-colors hover:bg-brass-400/10"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            Admin Dashboard
                          </Link>
                        )}
                        <div className="my-1 h-px bg-white/[0.07]" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setUserMenuOpen(false);
                            logout();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-sm font-semibold text-ivory-100 transition-all hover:border-brass-400/50 hover:bg-white/[0.06] hover:text-white"
                  >
                    <UserIcon className="h-4 w-4 text-brass-300" />
                    <span className="hidden sm:inline">Sign In</span>
                  </Link>
                )}
              </div>

              {/* Shopping Cart Button */}
              <button
                type="button"
                onClick={openCart}
                className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-brass-400/40 bg-gradient-to-br from-brass-400/20 to-white/[0.04] text-ivory-50 shadow-[0_10px_24px_-14px_rgba(227,172,69,0.8)] transition-all hover:border-brass-300 hover:from-brass-400/30 hover:shadow-[0_14px_28px_-12px_rgba(227,172,69,0.9)] active:scale-95"
                aria-label="View Cart"
              >
                <ShoppingBag className="h-[18px] w-[18px] text-brass-300 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
                {totalCount > 0 && (
                  <span
                    key={totalCount}
                    className="animate-pop-in absolute -right-1 -top-1 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-gradient-to-br from-brass-300 to-brass-500 px-1 text-[11px] font-extrabold text-night-950 shadow-[0_6px_14px_-4px_rgba(227,172,69,0.9)] ring-2 ring-night-950"
                  >
                    {totalCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-ivory-100 transition-colors hover:border-brass-400/40 hover:bg-white/[0.08] lg:hidden"
                aria-label="Toggle Navigation"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="animate-fade-in fixed inset-0 top-[110px] z-30 bg-night-950/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="animate-fade-down absolute inset-x-0 top-full z-40 max-h-[calc(100vh-110px)] overflow-y-auto border-b border-white/10 bg-night-950/98 px-4 pb-7 pt-4 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl lg:hidden">
            <nav className="space-y-1.5" aria-label="Mobile">
              {navLinks.map((link, i) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ animationDelay: `${i * 35}ms` }}
                  className={`animate-fade-down flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-semibold transition-all ${
                    isActive(link.href)
                      ? "border border-brass-400/35 bg-brass-400/10 text-brass-300"
                      : "border border-transparent text-ivory-100/85 hover:bg-white/[0.05] hover:text-ivory-50"
                  }`}
                >
                  {link.name}
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-ivory-200/30">0{i + 1}</span>
                </Link>
              ))}
              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-2xl border border-brass-400/30 bg-brass-400/10 px-4 py-3.5 text-base font-bold text-brass-300"
                >
                  <Shield className="h-4 w-4" /> Admin Dashboard
                </Link>
              )}
            </nav>
            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brass-300/80">Need help?</p>
                <p className="text-sm font-semibold text-ivory-100">support@channapellet.com</p>
              </div>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-gold px-4 py-2.5 text-xs"
              >
                Contact
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
