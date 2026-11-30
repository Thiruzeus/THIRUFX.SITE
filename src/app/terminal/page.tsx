"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import InteractiveChartEngine from "@/components/terminal/InteractiveChartEngine";
import { Cpu, Zap, Layers, ArrowRight } from "lucide-react";

export default function TerminalOverviewPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#08080a] text-text">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2 text-accent text-xs uppercase font-mono font-bold tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
            Flagship Terminal
          </div>
          <h1 className="font-display text-4xl sm:text-6xl uppercase tracking-tight text-text">
            The THIRUFX Trading Terminal
          </h1>
          <p className="text-text-2 text-sm leading-relaxed">
            A high-speed browser-based execution environment inspired by TradingView and institutional order flow workstations.
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              href="/dashboard/terminal"
              className="btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2 shadow-md"
            >
              <span>Launch Full Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Embedded Interactive Chart */}
        <div className="border border-line rounded-sm bg-surface-1 p-3 sm:p-5 shadow-2xl">
          <div className="flex items-center justify-between pb-3 px-1 border-b border-line mb-3 text-xs text-muted font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-trade-up animate-pulse"></span>
              <span className="font-bold text-text uppercase">Live Simulation Workspace</span>
            </div>
            <span className="text-[11px] text-accent font-semibold">
              Interactive Drawing Tools & Bull/Bear Simulation Active
            </span>
          </div>
          <InteractiveChartEngine symbol="EURUSD" height={480} showControls={true} />
        </div>

        {/* Specs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
          <div className="p-6 rounded-sm bg-surface-1 border border-line space-y-2">
            <div className="w-8 h-8 rounded-sm bg-surface-2 flex items-center justify-center text-accent mb-2">
              <Cpu className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-text tracking-tight">
              Hardware-Accelerated Canvas
            </h3>
            <p className="text-muted text-xs leading-relaxed font-sans">
              Custom SVG and Canvas pipeline guarantees fluid crosshair tracking, real-time tick streaming, and instantaneous timeframe changes.
            </p>
          </div>

          <div className="p-6 rounded-sm bg-surface-1 border border-line space-y-2">
            <div className="w-8 h-8 rounded-sm bg-surface-2 flex items-center justify-center text-accent mb-2">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-text tracking-tight">
              Zero-Risk Paper Trading
            </h3>
            <p className="text-muted text-xs leading-relaxed font-sans">
              Instant market order simulation with customizable lots, stop loss, and take profit without risking personal capital.
            </p>
          </div>

          <div className="p-6 rounded-sm bg-surface-1 border border-line space-y-2">
            <div className="w-8 h-8 rounded-sm bg-surface-2 flex items-center justify-center text-accent mb-2">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-text tracking-tight">
              Order Flow & DOM Depth
            </h3>
            <p className="text-muted text-xs leading-relaxed font-sans">
              Depth of Market bid/ask spread ladders and real-time Time & Sales stream reveal resting volume and aggressor trade flow.
            </p>
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
