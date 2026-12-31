import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BackButton from "@/components/BackButton";

interface PageHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  /** Label shown at the end of the Home / … breadcrumb. */
  breadcrumb?: string;
  showBack?: boolean;
  /** Optional row of chips/links rendered under the description. */
  children?: React.ReactNode;
  align?: "center" | "left";
}

/**
 * Shared dark "Midnight Lagoon" masthead for inner storefront pages.
 * Ends in a soft wave that blends into the ivory page body.
 */
export default function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumb,
  showBack = true,
  children,
  align = "center",
}: PageHeaderProps) {
  const centered = align === "center";

  return (
    <section className="theme-night relative isolate overflow-hidden bg-night-950 text-ivory-50">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-caustics opacity-80" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 top-[-35%] h-[440px] w-[440px] rounded-full bg-brass-500/20 blur-[120px] animate-aurora" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-[20%] h-[380px] w-[380px] rounded-full bg-lagoon-500/20 blur-[120px] animate-aurora [animation-delay:-6s]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />

      <svg
        className="pointer-events-none absolute bottom-0 left-0 h-16 w-full opacity-70"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 44 C 200 10, 380 72, 600 44 S 1000 8, 1200 44 S 1380 66, 1440 40 L1440 80 L0 80 Z"
          fill="#F8F4EA"
        />
        <path
          d="M0 44 C 200 10, 380 72, 600 44 S 1000 8, 1200 44 S 1380 66, 1440 40"
          stroke="#EBC873"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
      </svg>

      <div className="shell relative z-10 pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {showBack ? <BackButton tone="dark" /> : <span />}
          <nav className="flex items-center gap-1.5 text-xs text-ivory-200/60" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-brass-300">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-ivory-100">{breadcrumb || eyebrow}</span>
          </nav>
        </div>

        <div className={`mt-10 ${centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}`}>
          <span className="eyebrow eyebrow-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-brass-400" />
            {eyebrow}
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
            {title}
          </h1>
          {description && (
            <p
              className={`mt-4 text-sm leading-relaxed text-ivory-200/75 sm:text-base ${
                centered ? "mx-auto max-w-2xl" : "max-w-xl"
              }`}
            >
              {description}
            </p>
          )}
          {children && <div className={`mt-7 ${centered ? "flex flex-wrap justify-center gap-2.5" : ""}`}>{children}</div>}
        </div>
      </div>
    </section>
  );
}
