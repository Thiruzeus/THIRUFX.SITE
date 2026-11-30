"use client";

import React from "react";
import Link from "next/link";
import { usePlatform, UserRole } from "@/context/PlatformContext";
import { ShieldAlert, Activity, Sparkles, UserCheck, ChevronRight } from "lucide-react";

export default function RoleSwitcherBar() {
  const { user, switchRole, setAiDrawerOpen } = usePlatform();

  const roles: { id: UserRole; label: string }[] = [
    { id: "visitor", label: "Visitor" },
    { id: "free", label: "Free Member" },
    { id: "pro", label: "Pro Trader" },
    { id: "admin", label: "Platform Admin" },
  ];

  return (
    <div className="bg-[#05070a] border-b border-line text-xs py-1.5 px-4 text-slate-400 select-none z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Engine & Market Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-mono text-slate-300 font-medium">THIRUFX ENGINE: LIVE</span>
          </div>
          <span className="text-slate-600">|</span>
          <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400">
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            <span>Feed: Multi-Asset Simulated | Latency: 4ms</span>
          </div>
        </div>

        {/* Center / Right: Interactive Role Tester & AI trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-sky-950/80 hover:bg-sky-900 border border-sky-800/60 text-sky-300 font-medium transition-colors"
          >
            <Sparkles className="w-3 h-3 text-sky-400" />
            <span>THIRU AI Assistant</span>
          </button>

          <span className="text-slate-600 hidden md:inline">|</span>

          {/* Quick Role Switcher */}
          <div className="flex items-center gap-1 text-[11px]">
            <span className="text-slate-400 hidden lg:inline">Test Role:</span>
            <div className="flex bg-[#0d121d] p-0.5 rounded border border-line">
              {roles.map((r) => (
                <button
                  key={r.id}
                  onClick={() => switchRole(r.id)}
                  className={`px-2 py-0.5 rounded transition-all font-mono ${
                    user.role === r.id
                      ? "bg-sky-600 text-white font-semibold shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Portal Direct Link */}
          {user.role === "admin" ? (
            <Link
              href="/admin"
              className="hidden sm:flex items-center gap-1 text-amber-400 hover:text-amber-300 font-mono font-semibold"
            >
              <span>Admin Portal</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          ) : (
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1 text-sky-400 hover:text-sky-300 font-mono font-semibold"
            >
              <span>Trader Portal</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
