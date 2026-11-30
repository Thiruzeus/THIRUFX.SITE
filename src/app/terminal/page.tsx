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
  const [selectedSymbol, setSelectedSymbol] = React.useState("BTCUSD");

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5]">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2 text-accent text-xs uppercase font-mono font-bold tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
            ZEUS Trading Terminal
          </div>
          <h1 className="font-display text-4xl sm:text-6xl uppercase tracking-tight text-[#E8EDF5]">
            The THIRUFX Trading Terminal
          </h1>
          <p className="text-[#8B95A7] text-sm leading-relaxed">
            Institutional browser-based execution environment integrating genuine CME Group Futures, spot forex, and crypto order flow.
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              href="/dashboard/terminal"
              className="btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
            >
              <span>Launch Full Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard/connections"
              className="btn-secondary px-5 py-2.5 text-xs font-semibold"
            >
              Market Data Connections
            </Link>
          </div>
        </div>

        {/* Embedded Interactive Chart */}
        <div className="border border-[#242B38] rounded bg-[#10141D] p-3 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 px-1 border-b border-[#242B38] mb-3 text-xs text-[#8B95A7] font-mono gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-trade-up"></span>
              <span className="font-bold text-[#E8EDF5] uppercase">TradingView Engine & Genuine Market Feed</span>
            </div>
            <div className="flex items-center gap-1.5">
              {["BTCUSD", "ETHUSD", "EURUSD", "NQ"].map((sym) => (
                <button
                  key={sym}
                  onClick={() => setSelectedSymbol(sym)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded transition-colors ${
                    selectedSymbol === sym
                      ? "bg-accent text-white"
                      : "bg-[#151A24] text-[#8B95A7] hover:text-[#E8EDF5]"
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>
          <InteractiveChartEngine symbol={selectedSymbol} height={480} showControls={true} />
        </div>

        {/* Specs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <div className="w-8 h-8 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent mb-2">
              <Cpu className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-[#E8EDF5] tracking-tight">
              Hardware-Accelerated Engine
            </h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              Custom SVG and Canvas pipeline guarantees fluid crosshair tracking, real-time tick streaming, and instantaneous timeframe changes.
            </p>
          </div>

          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <div className="w-8 h-8 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent mb-2">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-[#E8EDF5] tracking-tight">
              CME Market Data Feed
            </h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              Native CME Group MDP 3.0 protocol mapping supporting NQ, ES, MNQ, MES, GC, and CL contracts with accurate exchange timestamps.
            </p>
          </div>

          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <div className="w-8 h-8 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent mb-2">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-[#E8EDF5] tracking-tight">
              Order Flow & DOM Depth
            </h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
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
