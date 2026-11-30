"use client";

import React from "react";
import Link from "next/link";
import { usePlatform, UserRole } from "@/context/PlatformContext";
import { Sparkles, ChevronRight, Activity } from "lucide-react";

export default function RoleSwitcherBar() {
  const { user, switchRole, setAiDrawerOpen } = usePlatform();

  const roles: { id: UserRole; label: string }[] = [
    { id: "visitor", label: "Visitor" },
    { id: "free", label: "Free Member" },
    { id: "pro", label: "Pro Trader" },
    { id: "admin", label: "Platform Admin" },
  ];

  return (
    <div className="bg-[#08080a] border-b border-line text-xs py-1 px-4 text-muted select-none z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Engine & Market Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-trade-up animate-pulse"></span>
            <span className="text-text font-semibold">THIRUFX ENGINE: LIVE</span>
          </div>
          <span className="text-line-strong">|</span>
          <div className="hidden sm:flex items-center gap-1 text-[11px] text-muted font-mono">
            <Activity className="w-3.5 h-3.5 text-accent" />
            <span>Feed: Multi-Asset Simulated Paper Feed</span>
          </div>
        </div>

        {/* Center / Right: Interactive Role Tester & AI trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill bg-surface-2 hover:bg-surface-3 border border-line-strong text-text font-semibold transition-all"
          >
            <Sparkles className="w-3 h-3 text-accent" />
            <span>THIRU AI Assistant</span>
          </button>

          <span className="text-line-strong hidden md:inline">|</span>

          {/* Quick Role Switcher */}
          <div className="flex items-center gap-1 text-[11px] font-mono">
            <span className="text-muted hidden lg:inline">Role:</span>
            <div className="flex bg-surface-1 p-0.5 rounded-sm border border-line">
              {roles.map((r) => (
                <button
                  key={r.id}
                  onClick={() => switchRole(r.id)}
                  className={`px-2 py-0.5 rounded-sm transition-all ${
                    user.role === r.id
                      ? "bg-accent text-accent-ink font-bold shadow-sm"
                      : "text-muted hover:text-text"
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
              className="hidden sm:flex items-center gap-1 text-trade-warn hover:underline font-mono font-bold"
            >
              <span>Admin</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          ) : (
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1 text-accent hover:underline font-mono font-bold"
            >
              <span>Portal</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
