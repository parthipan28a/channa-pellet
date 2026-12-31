import Link from "next/link";
import { Home, ShoppingBag, Fish } from "lucide-react";

export default function NotFound() {
  return (
    <div className="shell relative flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:py-28">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass-300/30 blur-[90px]" aria-hidden="true" />

      <div className="relative">
        <p className="font-display text-[5.5rem] font-semibold italic leading-none tracking-tight text-brass-500/35 sm:text-[7rem]">
          404
        </p>
        <span className="relative -mt-4 inline-flex items-center gap-1.5 rounded-full border border-night-900/10 bg-white/80 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-night-900/55 backdrop-blur">
          <Fish className="h-3.5 w-3.5 text-brass-600" /> Off the map
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-night-900 sm:text-4xl">
          This page swam away
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-night-900/60">
          The page or product you are looking for does not exist, or it may have been moved or
          hidden from the store.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary w-full px-7 py-3.5 text-sm sm:w-auto">
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link href="/shop" className="btn-outline w-full px-7 py-3.5 text-sm sm:w-auto">
            <ShoppingBag className="h-4 w-4" />
            <span>Browse the Shop</span>
          </Link>
        </div>
        <p className="mt-5 text-xs text-night-900/45">
          Looking for a specific product? Check the shop for the current catalogue.
        </p>
      </div>
    </div>
  );
}
