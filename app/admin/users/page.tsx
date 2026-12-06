import React from "react";
import { getAllUsers } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await getAllUsers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Registered Users</h1>
        <p className="text-xs text-slate-400 mt-1">Customer profiles and administrator roster</p>
      </div>

      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 overflow-hidden">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-[#F5F0E4] border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Role</th>
              <th className="p-4">Created Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-aquatic-800">
            {users.map((u: any) => (
              <tr key={u._id || u.email} className="hover:bg-aquatic-800/40">
                <td className="p-4 font-bold text-white">{u.name}</td>
                <td className="p-4">{u.email}</td>
                <td className="p-4 text-slate-400">{u.phone || "—"}</td>
                <td className="p-4">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      u.role === "admin"
                        ? "bg-amber-500/20 text-gold-400 border border-gold-500/30"
                        : "bg-aquatic-800 text-slate-300"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="p-4 text-slate-500">
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
