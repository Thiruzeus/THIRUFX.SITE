"use client";

import React, { useState } from "react";
import {
  Users,
  Search,
  ShieldCheck,
  UserX,
  UserCheck,
  MoreVertical,
  AlertTriangle,
  X,
  Eye,
  EyeOff,
  ShieldAlert,
} from "lucide-react";

interface UserRecord {
  id: string;
  name: string;
  maskedName: string;
  email: string;
  maskedEmail: string;
  role: "admin" | "pro" | "free";
  plan: string;
  status: "Active" | "Banned";
  joined: string;
}

export default function AdminUsersPage() {
  const [privacyMasking, setPrivacyMasking] = useState(true);
  const [users, setUsers] = useState<UserRecord[]>([
    {
      id: "user_8492",
      name: "Thirumalai Ganesan",
      maskedName: "T*** Ganesan",
      email: "thirumalai@thirufx.site",
      maskedEmail: "t***@thirufx.site",
      role: "admin",
      plan: "Platform Admin Tier",
      status: "Active",
      joined: "2026-01-10",
    },
    {
      id: "user_3914",
      name: "Elena Rostova",
      maskedName: "E*** Rostova",
      email: "elena@trader.io",
      maskedEmail: "e***@trader.io",
      role: "pro",
      plan: "Pro Elite Trader",
      status: "Active",
      joined: "2026-03-14",
    },
    {
      id: "user_7205",
      name: "David Kim",
      maskedName: "D*** Kim",
      email: "kim_quant@seoul.kr",
      maskedEmail: "k***@seoul.kr",
      role: "pro",
      plan: "Institutional Desk",
      status: "Active",
      joined: "2026-05-20",
    },
    {
      id: "user_1092",
      name: "Alexandre Dupont",
      maskedName: "A*** Dupont",
      email: "dupont@paris-desk.fr",
      maskedEmail: "d***@paris-desk.fr",
      role: "free",
      plan: "Free Explorer",
      status: "Active",
      joined: "2026-08-02",
    },
    {
      id: "user_9981",
      name: "Suspicious User",
      maskedName: "S*** Botnet",
      email: "spammer@botnet.org",
      maskedEmail: "s***@botnet.org",
      role: "free",
      plan: "Free Explorer",
      status: "Banned",
      joined: "2026-11-28",
    },
  ]);

  const [search, setSearch] = useState("");
  const [pendingBanUser, setPendingBanUser] = useState<UserRecord | null>(null);

  const handleToggleStatus = (targetUser: UserRecord) => {
    if (targetUser.status === "Active") {
      // Prompt confirmation before banning
      setPendingBanUser(targetUser);
    } else {
      // Unbanning immediately
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, status: "Active" } : u))
      );
    }
  };

  const confirmBan = () => {
    if (!pendingBanUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === pendingBanUser.id ? { ...u, status: "Banned" } : u))
    );
    setPendingBanUser(null);
  };

  const filtered = users.filter((u) => {
    const term = search.toLowerCase();
    return (
      u.id.toLowerCase().includes(term) ||
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.maskedEmail.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Trader User Management</h1>
          <p className="text-slate-400">
            View, audit, grant permissions, and moderate user accounts with RBAC controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setPrivacyMasking(!privacyMasking)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border transition-colors text-xs font-semibold ${
              privacyMasking
                ? "bg-emerald-950/60 text-emerald-400 border-emerald-800"
                : "bg-slate-800 text-slate-300 border-line hover:text-white"
            }`}
            title="Toggle PII Masking for Public Recordings"
          >
            {privacyMasking ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>PII Masking: {privacyMasking ? "ON (Demo Safe)" : "OFF"}</span>
          </button>

          <div className="relative">
            <input
              type="text"
              placeholder="Search user ID, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-[#121824] border border-line rounded px-3 py-1.5 text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {privacyMasking && (
        <div className="p-3 bg-emerald-950/30 border border-emerald-800/40 rounded-lg flex items-center justify-between text-[11px] text-emerald-300">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>
              <strong>PII Protection Active:</strong> Personal details, names, and emails are sanitized for public presentation and recording safety.
            </span>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">User ID</th>
              <th className="p-3">Trader Handle</th>
              <th className="p-3">Sanitized Email</th>
              <th className="p-3">RBAC Role</th>
              <th className="p-3">Subscription</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Moderation Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400 font-bold">{user.id}</td>
                <td className="p-3 font-bold text-white">
                  {privacyMasking ? user.maskedName : user.name}
                </td>
                <td className="p-3 text-slate-300">
                  {privacyMasking ? user.maskedEmail : user.email}
                </td>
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
                    onClick={() => handleToggleStatus(user)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                      user.status === "Active"
                        ? "bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800"
                        : "bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800"
                    }`}
                  >
                    {user.status === "Active" ? "Ban User" : "Unban"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ban User Confirmation Modal */}
      {pendingBanUser && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b0f19] border border-rose-800 rounded-xl p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <ShieldAlert className="w-4 h-4" />
                <span>Confirm User Ban</span>
              </div>
              <button
                onClick={() => setPendingBanUser(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">
              Are you sure you want to suspend trader account{" "}
              <strong className="text-white">
                {privacyMasking ? pendingBanUser.maskedName : pendingBanUser.name}
              </strong>{" "}
              (<code>{pendingBanUser.id}</code>)?
            </p>

            <div className="p-3 bg-rose-950/40 border border-rose-800/50 rounded text-[11px] text-rose-300 space-y-1">
              <div>• Active WebSocket data feeds will be immediately severed.</div>
              <div>• API keys and trading authorization tokens will be revoked.</div>
              <div>• Account status will be set to <strong>BANNED</strong>.</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setPendingBanUser(null)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmBan}
                className="px-4 py-2 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-md"
              >
                Confirm Account Ban
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}