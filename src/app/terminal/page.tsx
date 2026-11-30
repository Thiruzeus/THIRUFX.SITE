"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import InteractiveChartEngine from "@/components/terminal/InteractiveChartEngine";
import { Terminal, Cpu, Zap, Layers, BarChart2, ShieldCheck, ArrowRight } from "lucide-react";

export default function TerminalOverviewPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Flagship Product
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            The THIRUFX Trading Terminal
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            A high-speed browser-based execution environment inspired by TradingView and institutional order flow terminals.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dashboard/terminal"
              className="px-6 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs font-mono shadow-md flex items-center gap-2"
            >
              <span>Launch Full Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Embedded Interactive Chart */}
        <div className="border border-line rounded-xl bg-[#0b0f19] p-3 sm:p-5 shadow-2xl">
          <div className="flex items-center justify-between pb-3 px-1 border-b border-line mb-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-mono font-bold text-white">LIVE ENGINE DEMO</span>
            </div>
            <span className="font-mono text-[11px] text-sky-400">Real-Time Canvas Stream</span>
          </div>
          <InteractiveChartEngine symbol="EURUSD" height={480} showControls={true} />
        </div>

        {/* Technical Architecture Specs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#0c111c] border border-line space-y-2">
            <div className="w-8 h-8 rounded bg-sky-950 flex items-center justify-center text-sky-400 mb-2">
              <Cpu className="w-4 h-4" />
            </div>
            <h3 className="font-mono font-bold text-white text-sm">60 FPS Hardware Acceleration</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Custom SVG and HTML5 Canvas pipeline guarantees fluid panning, crosshair alignment, and instantaneous timeframe changes.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#0c111c] border border-line space-y-2">
            <div className="w-8 h-8 rounded bg-sky-950 flex items-center justify-center text-sky-400 mb-2">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-mono font-bold text-white text-sm">Zero-Risk Paper Trading</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Instant buy and sell order execution with customizable lots, stop loss, and take profit without exposing real broker capital.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#0c111c] border border-line space-y-2">
            <div className="w-8 h-8 rounded bg-sky-950 flex items-center justify-center text-sky-400 mb-2">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-mono font-bold text-white text-sm">Order Flow & DOM</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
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
