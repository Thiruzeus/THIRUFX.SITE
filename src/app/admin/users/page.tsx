"use client";

import React, { useState, useEffect } from "react";
import { apiClient } from "@/services/api-client";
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

  useEffect(() => {
    let active = true;
    apiClient.listAdminUsers().then((res) => {
      if (!active || !res.ok || res.users.length === 0) return;
      setUsers(
        res.users.map((u) => {
          const [localPart, domain] = (u.email || "user@thirufx.site").split("@");
          const maskedEmail = `${localPart.slice(0, 1)}***@${domain || "thirufx.site"}`;
          const parts = (u.name || "Trader").split(" ");
          const maskedName = parts.length > 1 ? `${parts[0].slice(0, 1)}*** ${parts.slice(1).join(" ")}` : `${parts[0].slice(0, 1)}***`;
          return {
            id: u.id,
            name: u.name,
            maskedName,
            email: u.email,
            maskedEmail,
            role: (u.role === "visitor" ? "free" : u.role) as "admin" | "pro" | "free",
            plan: u.plan,
            status: u.status || "Active",
            joined: u.createdAt ? u.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
          };
        })
      );
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleToggleStatus = async (targetUser: UserRecord) => {
    if (targetUser.status === "Active") {
      // Prompt confirmation before banning
      setPendingBanUser(targetUser);
    } else {
      // Unbanning immediately
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, status: "Active" } : u))
      );
      await apiClient.updateAdminUser(targetUser.id, { status: "Active" }).catch(() => {});
    }
  };

  const confirmBan = async () => {
    if (!pendingBanUser) return;
    const targetId = pendingBanUser.id;
    setUsers((prev) =>
      prev.map((u) => (u.id === targetId ? { ...u, status: "Banned" } : u))
    );
    setPendingBanUser(null);
    await apiClient.updateAdminUser(targetId, { status: "Banned" }).catch(() => {});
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
                ? "bg-trade-up/15 text-trade-up border-trade-up/30"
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
              className="bg-[#151A24] border border-line rounded px-3 py-1.5 text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {privacyMasking && (
        <div className="p-3 bg-trade-up/10 border border-trade-up/30 rounded-lg flex items-center justify-between text-[11px] text-trade-up">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-trade-up" />
            <span>
              <strong>PII Protection Active:</strong> Personal details, names, and emails are sanitized for public presentation and recording safety.
            </span>
          </div>
        </div>
      )}

      <div className="rounded bg-[#10141D] border border-[#242B38] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0B0E14] text-[#8B95A7] text-[10px] uppercase border-b border-[#242B38]">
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
          <tbody className="divide-y divide-[#242B38]/60 text-[11px]">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 text-[#8B95A7] font-bold">{user.id}</td>
                <td className="p-3 font-bold text-[#E8EDF5]">
                  {privacyMasking ? user.maskedName : user.name}
                </td>
                <td className="p-3 text-[#8B95A7]">
                  {privacyMasking ? user.maskedEmail : user.email}
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      user.role === "admin"
                        ? "bg-[#151A24] text-trade-warn border border-[#242B38]"
                        : user.role === "pro"
                        ? "bg-[#151A24] text-accent border border-[#242B38]"
                        : "bg-[#151A24] text-[#8B95A7] border border-[#242B38]"
                    }`}
                  >
                    {user.role.toUpperCase()}
                  </span>
                </td>
                <td className="p-3 text-[#8B95A7]">{user.plan}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      user.status === "Active"
                        ? "text-trade-up bg-trade-up/10 border border-trade-up/30"
                        : "text-trade-down bg-trade-down/10 border border-trade-down/30"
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
                        ? "btn-danger text-xs px-2.5 py-1"
                        : "btn-secondary text-xs px-2.5 py-1 text-trade-up"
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
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#10141D] border border-trade-down/50 rounded p-6 space-y-4 relative">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-trade-down font-bold text-sm">
                <ShieldAlert className="w-4 h-4" />
                <span>Confirm User Ban</span>
              </div>
              <button
                onClick={() => setPendingBanUser(null)}
                className="text-[#8B95A7] hover:text-[#E8EDF5] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[#8B95A7] text-xs leading-relaxed">
              Are you sure you want to suspend trader account{" "}
              <strong className="text-[#E8EDF5]">
                {privacyMasking ? pendingBanUser.maskedName : pendingBanUser.name}
              </strong>{" "}
              (<code>{pendingBanUser.id}</code>)?
            </p>

            <div className="p-3 bg-trade-down/10 border border-trade-down/30 rounded text-[11px] text-trade-down space-y-1">
              <div>• Active WebSocket data feeds will be immediately severed.</div>
              <div>• API keys and trading authorization tokens will be revoked.</div>
              <div>• Account status will be set to <strong>BANNED</strong>.</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setPendingBanUser(null)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmBan}
                className="btn-danger px-4 py-2 text-xs font-bold"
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