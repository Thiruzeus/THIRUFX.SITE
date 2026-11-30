"use client";

import React, { useState } from "react";
import { Users, Search, ShieldCheck, UserX, UserCheck, MoreVertical } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([
    { id: "USR-101", name: "Thirumalai Ganesan", email: "thirumalai@thirufx.site", role: "admin", plan: "Pro Elite", status: "Active", joined: "2026-01-10" },
    { id: "USR-102", name: "Elena Rostova", email: "elena@trader.com", role: "pro", plan: "Pro Elite", status: "Active", joined: "2026-03-14" },
    { id: "USR-103", name: "David Kim", email: "kim_quant@seoul.kr", role: "pro", plan: "Institutional", status: "Active", joined: "2026-05-20" },
    { id: "USR-104", name: "Alexandre Dupont", email: "dupont@paris.fr", role: "free", plan: "Free Explorer", status: "Active", joined: "2026-08-02" },
    { id: "USR-105", name: "Suspicious User", email: "spammer@botnet.org", role: "free", plan: "Free Explorer", status: "Banned", joined: "2026-11-28" },
  ]);

  const [search, setSearch] = useState("");

  const toggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          return { ...u, status: u.status === "Active" ? "Banned" : "Active" };
        }
        return u;
      })
    );
  };

  const filtered = users.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Trader User Management</h1>
          <p className="text-slate-400">View, audit, grant permissions, and moderate user accounts.</p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search email or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#121824] border border-line rounded px-3 py-1.5 text-white"
          />
        </div>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">User ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Subscription</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400">{user.id}</td>
                <td className="p-3 font-bold text-white">{user.name}</td>
                <td className="p-3 text-slate-300">{user.email}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      user.role === "admin"
                        ? "bg-amber-950 text-amber-400 border border-amber-800"
                        : user.role === "pro"
                        ? "bg-sky-950 text-sky-400 border border-sky-800"
                        : "bg-slate-900 text-slate-400"
                    }`}
                  >
                    {user.role.toUpperCase()}
                  </span>
                </td>
                <td className="p-3 text-slate-300">{user.plan}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      user.status === "Active"
                        ? "text-emerald-400 bg-emerald-950 border border-emerald-800"
                        : "text-rose-400 bg-rose-950 border border-rose-800"
                    }`}
                  >
                    {user.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => toggleStatus(user.id)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors"
                  >
                    {user.status === "Active" ? "Ban User" : "Unban"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
