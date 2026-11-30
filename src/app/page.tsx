"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import InteractiveChartEngine from "@/components/terminal/InteractiveChartEngine";
import { usePlatform } from "@/context/PlatformContext";
import {
  TrendingUp,
  BarChart2,
  LineChart,
  ShieldCheck,
  Zap,
  Cpu,
  BookOpen,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  ChevronDown,
  Lock,
  Globe,
  Sliders,
  Award,
} from "lucide-react";

export default function HomePage() {
  const { setAiDrawerOpen } = usePlatform();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const modules = [
    {
      title: "Trading Terminal",
      desc: "TradingView-grade multi-timeframe charting engine with custom indicators, DOM order flow, and instant paper simulation.",
      href: "/terminal",
      icon: BarChart2,
      tag: "Flagship",
    },
    {
      title: "Performance Journal",
      desc: "Automated trade logging, R:R analytics, session win rates, drawdown tracking, and CSV import/export.",
      href: "/journal",
      icon: LineChart,
      tag: "Analytics",
    },
    {
      title: "Institutional Indicators",
      desc: "Fair Value Gaps, Order Blocks, Liquidity Sweeps, and Session Profiles engineered for high-confluence execution.",
      href: "/indicators",
      icon: Sliders,
      tag: "Proprietary",
    },
    {
      title: "Trader Calculators",
      desc: "Instant position sizing, pip value normalization, margin checks, risk-to-reward ratios, and compound curves.",
      href: "/tools",
      icon: Zap,
      tag: "Utilities",
    },
    {
      title: "LMS Education Academy",
      desc: "Structured multi-level curriculum covering market mechanics, auction market theory, risk psychology, and execution rules.",
      href: "/education",
      icon: BookOpen,
      tag: "Mastery",
    },
    {
      title: "THIRU AI Assistant",
      desc: "Real-time trade risk calculation, Pine Script generation, journal review, and concept explanations.",
      href: "#ai",
      onClick: () => setAiDrawerOpen(true),
      icon: Sparkles,
      tag: "Intelligence",
    },
  ];

  const comparisons = [
    { feature: "Multi-Timeframe Charting", thiru: true, tradingview: true, brokers: false },
    { feature: "Built-in Performance Journal", thiru: true, tradingview: false, brokers: false },
    { feature: "Order Flow & DOM Footprint", thiru: true, tradingview: "Paid addon", brokers: false },
    { feature: "Integrated Risk & Lot Calculators", thiru: true, tradingview: false, brokers: "Limited" },
    { feature: "Integrated AI Trading Assistant", thiru: true, tradingview: false, brokers: false },
    { feature: "Institutional Indicators Suite", thiru: true, tradingview: "Community only", brokers: false },
    { feature: "Comprehensive LMS Academy", thiru: true, tradingview: false, brokers: false },
    { feature: "Trader Leaderboards & XP Rewards", thiru: true, tradingview: false, brokers: false },
  ];

  const faqs = [
    {
      q: "What is THIRUFX?",
      a: "THIRUFX is an all-in-one professional trading ecosystem combining a TradingView-inspired charting terminal, automated trading journal, risk calculators, proprietary indicators, and a trader education academy in a single unified interface.",
    },
    {
      q: "Is THIRUFX a broker?",
      a: "No. THIRUFX is a software analytics and trading education provider. We provide high-fidelity paper trading simulation and market data analytics. All execution on the platform operates in a zero-risk simulated paper trading environment.",
    },
    {
      q: "Can I use THIRUFX on mobile devices?",
      a: "Yes. The THIRUFX platform is fully responsive and engineered to provide high data density on desktop displays while adapting cleanly to tablets and mobile browsers.",
    },
    {
      q: "What indicators are included?",
      a: "THIRUFX includes classic indicators (EMA, SMA, Bollinger Bands, RSI, MACD, ATR, VWAP) as well as institutional indicators like Fair Value Gaps (FVG), Order Blocks, Session Volume Profiles, and Liquidity Sweeps.",
    },
    {
      q: "How does the built-in Trading Journal work?",
      a: "Every paper trade you execute in the terminal is automatically tracked. You can also manually log external trades with lot size, entry, exit, stop loss, session, emotions, and setup notes with instant P&L analytics.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative pt-12 pb-20 px-4 sm:px-6 max-w-7xl mx-auto overflow-hidden">
          {/* Background Ambient Glow */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-sky-500/10 blur-[120px] rounded-full pointer-events-none -z-10"></div>

          <div className="text-center max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-950/60 border border-sky-800/60 text-sky-300 text-xs font-mono font-medium">
              <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping"></span>
              THIRUFX ECOSYSTEM 2.0 IS LIVE
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white uppercase font-mono leading-[1.05]">
              Trade Smarter. <br />
              <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                Analyze Deeper.
              </span>{" "}
              <br />
              Evolve Faster.
            </h1>

            <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              One powerful ecosystem for traders. Advanced charting, market intelligence, trading analytics, education and professional tools — all in one place.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="px-6 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-lg shadow-sky-500/25 transition-all hover:translate-y-[-2px] flex items-center gap-2"
              >
                <span>Explore Platform</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard/terminal"
                className="px-6 py-3 rounded-lg bg-[#121824] hover:bg-[#1a2336] border border-line text-slate-200 font-semibold text-sm transition-all hover:translate-y-[-2px]"
              >
                Launch Terminal
              </Link>
            </div>
          </div>

          {/* Interactive Trading Terminal Preview */}
          <div className="mt-12 border border-line-strong rounded-xl bg-[#0b0f19] shadow-2xl p-2 sm:p-4">
            <div className="flex items-center justify-between pb-3 px-2 border-b border-line mb-3 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="ml-2 font-mono font-semibold text-white">
                  THIRUFX TERMINAL WORKSPACE
                </span>
              </div>
              <span className="hidden sm:inline font-mono text-[11px] text-sky-400">
                Interactive Preview — Test Buy/Sell Execution
              </span>
            </div>
            <InteractiveChartEngine symbol="EURUSD" height={440} showControls={true} />
          </div>
        </section>

        {/* PLATFORM MODULES OVERVIEW */}
        <section className="py-20 bg-[#090d16] border-y border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <div className="text-sky-400 text-xs uppercase font-mono font-bold tracking-widest">
                Comprehensive Modules
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-mono uppercase">
                Engineered for Systematic Performance
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm">
                No disjointed tools. Every component is interconnected to streamline your daily pre-market preparation, live execution, and post-market review.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modules.map((m, idx) => {
                const Icon = m.icon;
                const Content = (
                  <div className="p-6 rounded-xl bg-[#0d121e] border border-line hover:border-sky-500/50 transition-all hover:translate-y-[-2px] group space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-lg bg-sky-950/80 border border-sky-800/60 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                        {m.tag}
                      </span>
                    </div>
                    <h3 className="font-mono font-bold text-white text-base group-hover:text-sky-300 transition-colors">
                      {m.title}
                    </h3>
                    <p className="text-slate-400 text-xs leading-relaxed">
                      {m.desc}
                    </p>
                  </div>
                );

                if (m.onClick) {
                  return (
                    <button key={idx} onClick={m.onClick} className="text-left w-full">
                      {Content}
                    </button>
                  );
                }

                return (
                  <Link key={idx} href={m.href}>
                    {Content}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* COMPARISON TABLE */}
        <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-3 mb-12">
            <span className="text-sky-400 text-xs uppercase font-mono font-bold tracking-widest">
              Why THIRUFX
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-mono uppercase">
              The Modern Trading Architecture
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm">
              How THIRUFX replaces fragmented multi-subscription toolchains.
            </p>
          </div>

          <div className="overflow-x-auto border border-line rounded-xl bg-[#0b0f19]">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[#0e1320] text-slate-400 uppercase text-[11px] border-b border-line">
                <tr>
                  <th className="p-4">Feature / Capability</th>
                  <th className="p-4 text-sky-400 font-bold">THIRUFX</th>
                  <th className="p-4 text-slate-400">Legacy Charting</th>
                  <th className="p-4 text-slate-400">Standard Brokers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/40 text-slate-300">
                {comparisons.map((c, i) => (
                  <tr key={i} className="hover:bg-[#121824] transition-colors">
                    <td className="p-4 font-medium text-white">{c.feature}</td>
                    <td className="p-4 text-emerald-400 font-bold">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Included</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-400">
                      {c.tradingview === true ? "Yes" : c.tradingview === false ? "No" : c.tradingview}
                    </td>
                    <td className="p-4 text-slate-400">
                      {c.brokers === true ? "Yes" : c.brokers === false ? "No" : c.brokers}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-[#090d16] border-t border-line">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center space-y-3 mb-12">
              <span className="text-sky-400 text-xs uppercase font-mono font-bold tracking-widest">
                Common Questions
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-mono uppercase">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((f, i) => {
                const isOpen = activeFaq === i;
                return (
                  <div
                    key={i}
                    className="border border-line rounded-lg bg-[#0c111c] overflow-hidden transition-all"
                  >
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between p-4 text-left font-mono font-semibold text-xs sm:text-sm text-white hover:text-sky-300 transition-colors"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform ${
                          isOpen ? "rotate-180 text-sky-400" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-slate-400 text-xs leading-relaxed border-t border-line/40 pt-3">
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION */}
        <section className="py-20 text-center px-4 max-w-4xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Ready to Elevate Your Edge?
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Experience the institutional trading suite built by traders, for traders. No setup fees, instant browser access.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dashboard"
              className="px-8 py-3.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-lg shadow-sky-500/25 transition-all hover:translate-y-[-2px]"
            >
              Start Free Simulation
            </Link>
          </div>
        </section>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
