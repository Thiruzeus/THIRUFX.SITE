"use client";

import React from "react";
import Link from "next/link";
import { usePlatformApp } from "@/context/PlatformContext";
import { Sparkles, ChevronRight, ShieldCheck, Radio } from "lucide-react";

export default function RoleSwitcherBar() {
  const { user, isAuthenticated, setAiDrawerOpen, biQuoteHubStatus } = usePlatformApp();

  return (
    <div className="bg-[#0B0E14] border-b border-[#252B36] text-xs py-1 px-2 sm:px-4 text-[#939BAA] select-none z-50 max-w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Left: Feed Status & Connections Hub Link */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                biQuoteHubStatus === "CONNECTED"
                  ? "bg-trade-up"
                  : biQuoteHubStatus === "CONNECTING" || biQuoteHubStatus === "RECONNECTING"
                  ? "bg-trade-warn"
                  : "bg-trade-down"
              }`}
            ></span>
            <span className="text-[#F1F3F6] font-semibold tracking-tight">
              BIQUOTE SIGNALR: {biQuoteHubStatus}
            </span>
          </div>
          {isAuthenticated && (
            <>
              <span className="text-[#252B36] hidden sm:inline">|</span>
              <Link
                href="/dashboard/connections"
                className="hidden sm:flex items-center gap-1 text-[11px] text-[#939BAA] hover:text-[#F1F3F6] font-mono transition-colors"
              >
                <Radio className="w-3 h-3 text-[#E53935]" />
                <span>Connections Hub</span>
              </Link>
            </>
          )}
        </div>

        {/* Right: AI Assistant & Authenticated Links */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#10141D] hover:bg-[#151A24] border border-[#252B36] text-[#F1F3F6] text-[11px] font-semibold transition-colors"
            title="Open THIRU AI Assistant"
          >
            <Sparkles className="w-3 h-3 text-[#E53935]" />
            <span>THIRU AI</span>
          </button>

          {isAuthenticated && (
            <>
              <span className="text-[#252B36] hidden md:inline">|</span>
              <div className="hidden md:flex items-center gap-2 text-[11px] font-mono">
                <span className="text-[#F1F3F6] font-medium">{user.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-[#10141D] border border-[#252B36] text-[#F1F3F6] font-semibold text-[10px]">
                  {user.plan}
                </span>
              </div>
              <span className="text-[#252B36] hidden md:inline">|</span>
              <div className="flex items-center gap-2.5 text-[11px] font-mono">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1 text-[#F1F3F6] hover:text-[#E53935] font-semibold transition-colors"
                >
                  <span>Portal</span>
                  <ChevronRight className="w-3 h-3 text-[#939BAA]" />
                </Link>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 text-trade-warn hover:underline font-semibold"
                    title="Restricted Admin Control Plane"
                  >
                    <ShieldCheck className="w-3 h-3 text-trade-warn" />
                    <span>Admin</span>
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
