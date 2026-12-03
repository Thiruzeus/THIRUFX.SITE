"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import InteractiveChartEngine from "@/components/terminal/InteractiveChartEngine";
import { usePlatformApp } from "@/context/PlatformContext";
import {
  BarChart2,
  LineChart,
  Zap,
  BookOpen,
  ArrowRight,
  Sparkles,
  Sliders,
  ChevronDown,
  Check,
} from "lucide-react";

export default function HomePage() {
  const { setAiDrawerOpen } = usePlatformApp();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const modules = [
    {
      num: "01",
      title: "Advanced Trading Terminal",
      desc: "TradingView-grade multi-timeframe charting engine with customizable candlesticks, Heikin Ashi, integrated order book depth, and interactive drawing tools.",
      href: "/terminal",
      tag: "Flagship",
    },
    {
      num: "02",
      title: "Performance Journal & Audit",
      desc: "Zero-latency trade logging, expectancy analytics, session win rates, drawdown tracking, CSV import/export, and mistake tagging.",
      href: "/journal",
      tag: "Analytics",
    },
    {
      num: "03",
      title: "Institutional Indicators Suite",
      desc: "Fair Value Gaps, Order Blocks, Liquidity Sweeps, and Session Volume Profiles engineered for systematic market structure execution.",
      href: "/indicators",
      tag: "Proprietary",
    },
    {
      num: "04",
      title: "Trader Calculators & Utilities",
      desc: "Instant position sizing, pip value normalization, margin checks, risk-to-reward ratios, and global market session countdowns.",
      href: "/tools",
      tag: "Utilities",
    },
    {
      num: "05",
      title: "LMS Trader Academy",
      desc: "Structured multi-level curriculum covering auction market theory, liquidity concepts, risk psychology, and rule-based playbook execution.",
      href: "/education",
      tag: "Mastery",
    },
    {
      num: "06",
      title: "THIRU AI Assistant",
      desc: "Natural-language trade risk calculation, Pine Script generation, journal review summaries, and market concept breakdowns.",
      href: "#ai",
      onClick: () => setAiDrawerOpen(true),
      tag: "Intelligence",
    },
  ];

  const comparisons = [
    { feature: "Multi-Timeframe Charting Engine", thiru: true, tradingview: true, brokers: false },
    { feature: "Built-in Automated Performance Journal", thiru: true, tradingview: false, brokers: false },
    { feature: "Interactive Trendline & Fibonacci Tools", thiru: true, tradingview: true, brokers: "Limited" },
    { feature: "Integrated Position Sizing Calculators", thiru: true, tradingview: false, brokers: "Limited" },
    { feature: "Embedded Trading AI Assistant", thiru: true, tradingview: false, brokers: false },
    { feature: "Market Structure Indicators (FVG, Order Blocks)", thiru: true, tradingview: "Community scripts", brokers: false },
    { feature: "Structured LMS Trader Academy", thiru: true, tradingview: false, brokers: false },
    { feature: "Paper Execution With Zero Risk", thiru: true, tradingview: true, brokers: "Demo only" },
  ];

  const faqs = [
    {
      q: "What is THIRUFX?",
      a: "THIRUFX is an all-in-one professional trading ecosystem combining a TradingView-inspired charting terminal, automated trading journal, risk calculators, proprietary indicators, and a structured trader education academy in a single unified interface.",
    },
    {
      q: "Is THIRUFX a broker?",
      a: "No. THIRUFX is an analytical software provider and trader education ecosystem. We provide high-fidelity paper trading simulation and market data analytics. All execution on the platform operates in a zero-risk simulated paper trading environment.",
    },
    {
      q: "Can I use THIRUFX on mobile devices?",
      a: "Yes. The THIRUFX platform is responsive and engineered to provide high data density on desktop displays while adapting cleanly to tablets and mobile browsers.",
    },
    {
      q: "What indicators are included?",
      a: "THIRUFX includes classic indicators (EMA, SMA, Bollinger Bands, RSI, MACD, ATR, VWAP) as well as institutional indicators like Fair Value Gaps (FVG), Order Blocks, Session Volume Profiles, and Liquidity Sweeps.",
    },
    {
      q: "How does the built-in Trading Journal work?",
      a: "Every paper trade you execute in the terminal is automatically tracked. You can also manually log external trades with lot size, entry, exit, stop loss, session, emotions, and setup notes with instant P&L analytics, and import or export data via CSV.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5]">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative pt-16 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="max-w-4xl space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#10141D] border border-[#242B38] text-[#8B95A7] text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
              <span>ECOSYSTEM 2.0 &bull; INSTITUTIONAL CME & MULTI-ASSET WORKSTATION</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl md:text-8xl tracking-tight text-[#E8EDF5] uppercase leading-[0.92]">
              Trade Smarter. <br />
              Analyze Deeper. <br />
              <span className="text-accent">Evolve Faster.</span>
            </h1>

            <p className="text-[#8B95A7] text-base sm:text-lg max-w-2xl leading-relaxed">
              Institutional trading ecosystem integrating CME Group Futures, foreign exchange, advanced charting, automated journal audit, and systematic execution tools.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/dashboard"
                className="btn-primary px-8 py-3 text-sm font-bold flex items-center gap-2"
              >
                <span>Explore Platform</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard/terminal"
                className="btn-secondary px-8 py-3 text-sm font-semibold"
              >
                Explore Terminal
              </Link>
            </div>
          </div>

          {/* Interactive Trading Terminal Preview */}
          <div className="mt-14 border border-[#242B38] rounded bg-[#10141D] p-2 sm:p-4">
            <div className="flex items-center justify-between pb-3 px-2 border-b border-[#242B38] mb-3 text-xs text-[#8B95A7] font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-trade-down"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-trade-warn"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-trade-up"></span>
                <span className="ml-2 font-display text-[#E8EDF5] uppercase text-sm tracking-wide">
                  THIRUFX ZEUS TERMINAL WORKSPACE
                </span>
              </div>
              <span className="hidden sm:inline text-accent text-[11px] font-semibold">
                BiQuote Real-Time SignalR &amp; OHLC Market Feed
              </span>
            </div>
            <InteractiveChartEngine symbol="USTEC" timeframe="15m" height={460} />
          </div>
        </section>

        {/* PLATFORM MODULES OVERVIEW */}
        <section className="py-20 bg-[#10141D] border-y border-[#242B38]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2 text-accent text-xs uppercase font-mono font-bold tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
                Platform Architecture
              </div>
              <h2 className="font-display text-3xl sm:text-5xl uppercase text-[#E8EDF5] tracking-tight">
                Engineered for Systematic Performance
              </h2>
              <p className="text-[#8B95A7] text-sm leading-relaxed">
                No disjointed tools. Every component is interconnected to streamline your daily pre-market preparation, live execution, and post-market review.
              </p>
            </div>

            {/* Asymmetric Hairline List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modules.map((m) => {
                const Content = (
                  <div className="p-6 rounded bg-[#151A24] border border-[#242B38] hover:border-[#242B38] transition-colors group space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl text-accent tracking-tight">
                        {m.num}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#151A24] border border-[#242B38] text-[10px] font-mono font-semibold uppercase text-[#8B95A7]">
                        {m.tag}
                      </span>
                    </div>

                    <h3 className="font-display text-xl text-[#E8EDF5] uppercase group-hover:text-accent transition-colors">
                      {m.title}
                    </h3>
                    <p className="text-[#8B95A7] text-xs leading-relaxed">
                      {m.desc}
                    </p>

                    <div className="pt-2 flex items-center gap-1.5 text-xs text-[#E8EDF5] font-semibold group-hover:text-accent transition-colors">
                      <span>Launch module</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                );

                return m.onClick ? (
                  <div key={m.num} onClick={m.onClick} className="cursor-pointer">
                    {Content}
                  </div>
                ) : (
                  <Link key={m.num} href={m.href}>
                    {Content}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* COMPARISON MATRIX SECTION */}
        <section className="py-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-accent text-xs uppercase font-mono font-bold tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
              Platform Comparison
            </div>
            <h2 className="font-display text-3xl sm:text-5xl uppercase text-[#E8EDF5] tracking-tight">
              One Unified Workstation
            </h2>
            <p className="text-[#8B95A7] text-sm leading-relaxed">
              Consolidate your trading stack. Stop paying for fragmented monthly subscriptions across charting tools, journal software, and courses.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#242B38] rounded bg-[#10141D]">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-[#242B38] bg-[#151A24]">
                  <th className="py-3 px-4 text-[#E8EDF5] font-bold uppercase">Capability</th>
                  <th className="py-3 px-4 text-accent font-bold uppercase text-center bg-accent/10">
                    THIRUFX
                  </th>
                  <th className="py-3 px-4 text-[#8B95A7] font-bold uppercase text-center">
                    TradingView
                  </th>
                  <th className="py-3 px-4 text-[#8B95A7] font-bold uppercase text-center">
                    Standard Brokers
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242B38]">
                {comparisons.map((c, i) => (
                  <tr key={i} className="hover:bg-[#151A24]/60 transition-colors">
                    <td className="py-3 px-4 text-[#E8EDF5] font-medium">{c.feature}</td>
                    <td className="py-3 px-4 text-center bg-accent/[0.03]">
                      <span className="inline-flex items-center gap-1 text-trade-up font-bold">
                        <Check className="w-4 h-4" /> Included
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center text-[#8B95A7]">
                      {typeof c.tradingview === "boolean" ? (
                        c.tradingview ? (
                          <span className="text-trade-up font-bold">Yes</span>
                        ) : (
                          <span className="text-[#8B95A7]">No</span>
                        )
                      ) : (
                        <span className="text-[#8B95A7]">{c.tradingview}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center text-[#8B95A7]">
                      {typeof c.brokers === "boolean" ? (
                        c.brokers ? (
                          <span className="text-trade-up font-bold">Yes</span>
                        ) : (
                          <span className="text-[#8B95A7]">No</span>
                        )
                      ) : (
                        <span>{c.brokers}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-[#10141D] border-t border-[#242B38]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-accent text-xs uppercase font-mono font-bold tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
                Frequently Asked Questions
              </div>
              <h2 className="font-display text-3xl sm:text-4xl uppercase text-[#E8EDF5] tracking-tight">
                Clear Answers &bull; Zero Fluff
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="border border-[#242B38] rounded bg-[#151A24] overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left font-display text-base text-[#E8EDF5] uppercase hover:text-accent transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#8B95A7] transition-transform duration-200 ${
                        activeFaq === idx ? "rotate-180 text-accent" : ""
                      }`}
                    />
                  </button>
                  {activeFaq === idx && (
                    <div className="px-4 pb-4 text-[#8B95A7] text-xs leading-relaxed border-t border-[#242B38] pt-3 font-sans">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BOTTOM CTA BANNER */}
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="p-8 sm:p-12 rounded bg-[#10141D] border border-[#242B38] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-accent text-xs font-mono font-bold uppercase tracking-wider">
                Instant Access
              </span>
              <h3 className="font-display text-3xl sm:text-4xl uppercase text-[#E8EDF5] tracking-tight">
                Launch Your Trading Workspace
              </h3>
              <p className="text-[#8B95A7] text-xs sm:text-sm">
                Experience institutional CME Futures and FX multi-asset charting, risk math, and automated performance tracking immediately.
              </p>
            </div>
            <Link
              href="/dashboard/terminal"
              className="btn-primary px-8 py-3 text-sm font-bold shrink-0"
            >
              Enter Terminal
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
      <AIAssistantDrawer />
    </div>
  );
}
