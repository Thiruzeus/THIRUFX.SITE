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
  const [selectedTf, setSelectedTf] = React.useState("15m");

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
            TradingView-inspired execution workstation powered by BiQuote live SignalR market data, Lightweight Charts, paper simulation, and a modular MT5 broker bridge.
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
              <span className="font-bold text-[#E8EDF5] uppercase">Lightweight Charts &amp; BiQuote Live Stream</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                {["1m", "5m", "15m", "1h", "4h", "1D"].map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setSelectedTf(tf)}
                    className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${
                      selectedTf === tf
                        ? "bg-accent text-white"
                        : "bg-[#151A24] text-[#8B95A7] hover:text-[#E8EDF5]"
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                {["EURUSD", "XAUUSD", "BTCUSD", "ETHUSD", "USTEC"].map((sym) => (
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
          </div>
          <InteractiveChartEngine symbol={selectedSymbol} timeframe={selectedTf} height={480} />
        </div>

        {/* Specs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <div className="w-8 h-8 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent mb-2">
              <Cpu className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-[#E8EDF5] tracking-tight">
              TradingView Lightweight Engine
            </h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              Hardware-accelerated canvas charting with 8 chart styles, 10 calculated technical indicators, 20 coordinate-mapped drawing tools, and multi-chart sync.
            </p>
          </div>

          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <div className="w-8 h-8 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent mb-2">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-[#E8EDF5] tracking-tight">
              BiQuote SignalR &amp; REST Feed
            </h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              Shared SignalR hub streaming indicative Bid/Ask quotes across Forex, Metals, Crypto, Indices, Energy, and Stocks with strict stale/closed status integrity.
            </p>
          </div>

          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <div className="w-8 h-8 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent mb-2">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg uppercase text-[#E8EDF5] tracking-tight">
              Paper Engine &amp; MT5 Bridge
            </h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              Live-quote paper execution with Market/Limit/Stop orders, SL/TP, risk sizing, and a separate authenticated MetaTrader 5 local bridge adapter.
            </p>
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
