"use client";

import React from "react";
import Link from "next/link";
import { usePlatform } from "@/context/PlatformContext";
import { Sparkles, ChevronRight, Activity, ShieldCheck, Database } from "lucide-react";

export default function RoleSwitcherBar() {
  const { user, setAiDrawerOpen } = usePlatform();

  return (
    <div className="bg-[#06080d] border-b border-line text-xs py-1.5 px-4 text-muted select-none z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Engine Mode & Data Provider Attribution */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="text-amber-300 font-bold tracking-tight">
              MODE: PAPER TRADING (SIMULATED FEED)
            </span>
          </div>
          <span className="text-line-strong hidden sm:inline">|</span>
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-muted font-mono">
            <Database className="w-3.5 h-3.5 text-accent" />
            <span>Provider: THIRUFX Institutional Simulation Feed</span>
          </div>
        </div>

        {/* Center / Right: Identity Badge, AI Assistant & Secure Navigation */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill bg-surface-2 hover:bg-surface-3 border border-line-strong text-text font-semibold transition-all"
            title="Open THIRU AI Assistant"
          >
            <Sparkles className="w-3 h-3 text-accent" />
            <span>THIRU AI</span>
          </button>

          <span className="text-line-strong hidden md:inline">|</span>

          {/* Authenticated Trader Status */}
          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono">
            <span className="text-text font-semibold">{user.name}</span>
            <span className="px-1.5 py-0.2 rounded-sm bg-accent/20 border border-accent/40 text-accent font-bold text-[10px]">
              {user.plan}
            </span>
          </div>

          <span className="text-line-strong hidden md:inline">|</span>

          {/* Quick Access Links */}
          <div className="flex items-center gap-2.5 text-[11px] font-mono">
            <Link
              href="/dashboard"
              className="flex items-center gap-1 text-accent hover:underline font-bold"
            >
              <span>Portal</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-1 text-trade-warn hover:underline font-bold"
              title="Restricted Admin Control Plane"
            >
              <ShieldCheck className="w-3 h-3 text-trade-warn" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
