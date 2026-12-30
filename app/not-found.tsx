import Link from "next/link";
import { ArrowLeft, Home, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center space-y-6">
      <p className="text-7xl font-black text-white tracking-tight">404</p>
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-white">This page swam away</h1>
        <p className="text-sm text-slate-300 max-w-md mx-auto">
          The page or product you are looking for does not exist, or it may have been moved or
          hidden from the store.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link href="/" className="btn-primary text-sm w-full sm:w-auto">
          <Home className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <Link href="/shop" className="btn-outline text-sm w-full sm:w-auto">
          <ShoppingBag className="w-4 h-4" />
          <span>Browse the Shop</span>
        </Link>
      </div>
      <p className="text-xs text-slate-400 pt-2 inline-flex items-center gap-1.5">
        <ArrowLeft className="w-3.5 h-3.5" />
        Looking for a specific product? Check the shop for the current catalogue.
      </p>
    </div>
  );
}
