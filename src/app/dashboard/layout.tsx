"use client";

import React, { useState } from "react";
import Link from "next/link";
import TraderSidebar from "@/components/dashboard/TraderSidebar";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Menu, Zap } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5] overflow-x-hidden max-w-full">
      <RoleSwitcherBar />

      {/* Mobile Portal Header */}
      <div className="md:hidden h-11 bg-[#0B0E14] border-b border-[#242B38] px-3 flex items-center justify-between shrink-0 z-30">
        <button
          onClick={() => setMobileNavOpen(true)}
          className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#E8EDF5] flex items-center gap-1.5 text-xs font-mono"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>

        <Link href="/dashboard" className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-sm bg-accent flex items-center justify-center text-white">
            <Zap className="w-3 h-3 fill-current stroke-none" />
          </div>
          <span className="font-display text-base tracking-tight uppercase text-[#E8EDF5]">
            THIRU<span className="text-accent">FX</span>
          </span>
        </Link>

        <Link
          href="/dashboard/terminal"
          className="px-2.5 py-1 rounded bg-accent text-white text-[10px] font-mono font-bold"
        >
          Terminal
        </Link>
      </div>

      <div className="flex-1 flex min-w-0 overflow-hidden">
        <TraderSidebar
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-[#080A0F]">
          {children}
        </main>
      </div>
      <AIAssistantDrawer />
    </div>
  );
}
