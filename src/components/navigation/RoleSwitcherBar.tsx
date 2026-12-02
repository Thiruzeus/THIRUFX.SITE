"use client";

import React from "react";
import Link from "next/link";
import { usePlatform } from "@/context/PlatformContext";
import { Sparkles, ChevronRight, ShieldCheck, Database, Radio } from "lucide-react";

export default function RoleSwitcherBar() {
  const { user, setAiDrawerOpen, biQuoteStatus } = usePlatform();

  return (
    <div className="bg-[#0B0E14] border-b border-[#242B38] text-xs py-1 px-2 sm:px-4 text-[#8B95A7] select-none z-50 max-w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Left: Feed Status & Connections Hub Link */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                biQuoteStatus.status === "CONNECTED"
                  ? "bg-trade-up"
                  : biQuoteStatus.status === "CONNECTING" || biQuoteStatus.status === "RECONNECTING"
                  ? "bg-trade-warn"
                  : "bg-trade-down"
              }`}
            ></span>
            <span className="text-[#E8EDF5] font-semibold tracking-tight">
              BIQUOTE SIGNALR: {biQuoteStatus.status}
            </span>
          </div>
          <span className="text-[#242B38] hidden sm:inline">|</span>
          <Link
            href="/dashboard/connections"
            className="hidden sm:flex items-center gap-1 text-[11px] text-[#8B95A7] hover:text-[#E8EDF5] font-mono transition-colors"
          >
            <Radio className="w-3 h-3 text-accent" />
            <span>Connections Hub</span>
          </Link>
        </div>

        {/* Right: AI Assistant & User Badge */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#151A24] hover:bg-[#151A24] border border-[#242B38] text-[#E8EDF5] text-[11px] font-semibold transition-colors"
            title="Open THIRU AI Assistant"
          >
            <Sparkles className="w-3 h-3 text-accent" />
            <span>THIRU AI</span>
          </button>

          <span className="text-[#242B38] hidden md:inline">|</span>

          {/* Authenticated Trader Status */}
          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono">
            <span className="text-[#E8EDF5] font-medium">{user.name}</span>
            <span className="px-1.5 py-0.5 rounded bg-[#151A24] border border-[#242B38] text-accent font-semibold text-[10px]">
              {user.plan}
            </span>
          </div>

          <span className="text-[#242B38] hidden md:inline">|</span>

          {/* Quick Access Links */}
          <div className="flex items-center gap-2.5 text-[11px] font-mono">
            <Link
              href="/dashboard"
              className="flex items-center gap-1 text-[#E8EDF5] hover:text-accent font-semibold transition-colors"
            >
              <span>Portal</span>
              <ChevronRight className="w-3 h-3 text-[#8B95A7]" />
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-1 text-trade-warn hover:underline font-semibold"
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
