"use client";

import React from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AdminNotificationBell from "@/components/AdminNotificationBell";
import { useAuth } from "@/lib/authContext";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-xs text-aquatic-300">
        Authenticating Admin Privileges...
      </div>
    );
  }

  // Route protection
  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-white">Admin Access Restricted</h2>
        <p className="text-xs text-slate-400">
          This dashboard requires administrator credentials. Please sign in as an admin.
        </p>
        <Link href="/login" className="btn-primary py-2.5 px-6 text-xs uppercase tracking-wider font-bold inline-flex">
          Sign In as Admin
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] bg-[#040813]">
      <AdminSidebar />
      <div className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl">
        <div className="flex items-center justify-end mb-6 pb-4 border-b border-aquatic-800/70">
          <AdminNotificationBell />
        </div>
        {children}
      </div>
    </div>
  );
}
