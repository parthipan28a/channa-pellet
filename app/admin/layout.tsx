import React from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AdminNotificationBell from "@/components/AdminNotificationBell";
import { requireAdmin } from "@/lib/admin-auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] bg-[#E9DFC5]">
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
