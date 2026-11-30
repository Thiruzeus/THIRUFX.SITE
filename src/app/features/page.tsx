"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import {
  TrendingUp,
  BarChart2,
  LineChart,
  Sliders,
  Zap,
  BookOpen,
  Users,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Layers,
  Activity,
  ArrowRight,
} from "lucide-react";

export default function FeaturesPage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const categories = [
    { id: "all", label: "All Capabilities" },
    { id: "charting", label: "Charting Engine" },
    { id: "journal", label: "Journal & Analytics" },
    { id: "indicators", label: "Institutional Indicators" },
    { id: "tools", label: "Trader Utilities" },
    { id: "ai", label: "AI Intelligence" },
  ];

  const features = [
    {
      category: "charting",
      title: "TradingView-Grade Interactive Charting",
      desc: "Full SVG & Canvas rendering engine with millisecond tick streaming, multi-timeframe synchronization (1m through 1D), and zero lag.",
      highlights: ["Candlestick, Heikin-Ashi, Line, Area", "EMA 9/21/50, Bollinger Bands, RSI, MACD", "Crosshair with continuous price projection"],
    },
    {
      category: "charting",
      title: "DOM & Order Flow Footprints",
      desc: "Institutional Depth of Market visualizer and real-time Time & Sales tape to monitor liquidity imbalances and resting orders.",
      highlights: ["5-level Bid/Ask book spread", "Instant live order matching simulation", "Execution latency monitoring"],
    },
    {
      category: "journal",
      title: "Automated & Manual Trade Logging",
      desc: "Track every paper order automatically, or log outside broker executions with entry, exit, stop loss, lot size, session, and psychological tags.",
      highlights: ["P&L tracking in cash and %", "R:R ratio verification", "CSV trade history export and import"],
    },
    {
      category: "journal",
      title: "Deep Performance Analytics",
      desc: "Win rate distributions, profit factor, maximum drawdown curve, and session-by-session breakdown (London, New York, Asian).",
      highlights: ["Expectancy and average win/loss ratio", "Calendar heatmap of daily profitability", "Mistake and discipline audit tracker"],
    },
    {
      category: "indicators",
      title: "Fair Value Gaps & Order Blocks",
      desc: "Smart money concept algorithms that highlight institutional liquidity imbalances and high-probability reversal zones.",
      highlights: ["Automatic mitigation detection", "Multi-timeframe displacement flags", "Pine Script and MQL5 exportable code"],
    },
    {
      category: "tools",
      title: "Suite of 8 Precision Calculators",
      desc: "Never miscalculate lot sizes again. Live pip value converter, lot size normalization, margin leverage check, and drawdown recovery models.",
      highlights: ["Account risk % lot calculator", "Pip value for cross-pairs & Gold", "Compounding exponential projection table"],
    },
    {
      category: "ai",
      title: "THIRU AI Assistant",
      desc: "Embedded trading co-pilot capable of auditing your recent trade setups, formulating Pine Script indicators, and diagnosing risk mistakes.",
      highlights: ["Instant natural language interaction", "Journal performance summarization", "Risk sanity check before trade entry"],
    },
  ];

  const filtered = activeCategory === "all" ? features : features.filter((f) => f.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Platform Capabilities
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Built for Systematic Traders
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Explore the complete feature stack engineered to eliminate friction from your trading process.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap justify-center gap-2 pt-4">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors ${
                  activeCategory === c.id
                    ? "bg-sky-500 text-slate-950 font-bold"
                    : "bg-[#151A24] text-slate-400 hover:text-white border border-line"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl bg-[#10141D] border border-line hover:border-sky-500/50 transition-all space-y-4"
            >
              <div className="w-10 h-10 rounded-lg bg-sky-950/70 border border-sky-800/60 flex items-center justify-center text-sky-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-mono font-bold text-white text-base">{item.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
              <div className="pt-2 border-t border-line/50 space-y-1.5">
                {item.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-[11px] text-slate-300 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="p-8 rounded-xl bg-gradient-to-r from-sky-950/40 to-[#10141D] border border-sky-800/40 text-center space-y-4">
          <h2 className="text-2xl font-bold font-mono text-white">Experience All Features Live</h2>
          <p className="text-slate-400 text-xs max-w-lg mx-auto">
            Test the entire platform in full paper trading simulation mode. Zero account deposits required.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dashboard"
              className="px-6 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs font-mono shadow-md transition-all"
            >
              Enter Trader Dashboard
            </Link>
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
