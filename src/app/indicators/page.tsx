"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Sliders, Copy, Check, Download, ExternalLink, Code2 } from "lucide-react";

export default function IndicatorsPublicPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const indicators = [
    {
      id: "ind-1",
      name: "THIRU Fair Value Gap Matrix",
      category: "Smart Money Concepts",
      badge: "Institutional",
      desc: "Detects 3-candle imbalance anomalies across multi-timeframe price delivery. Automatically flags unmitigated fair value gaps and inversion zones.",
      code: `//@version=5
indicator("THIRU Fair Value Gap Matrix", overlay=true)
threshold = input.float(0.0003, "Min Gap Size")
bullishFVG = low > high[2] and (low - high[2]) > threshold
bearishFVG = high < low[2] and (low[2] - high) > threshold
plotshape(bullishFVG, title="Bullish FVG", style=shape.triangleup, location=location.belowbar, color=color.green, size=size.tiny)
plotshape(bearishFVG, title="Bearish FVG", style=shape.triangledown, location=location.abovebar, color=color.red, size=size.tiny)`,
    },
    {
      id: "ind-2",
      name: "Institutional Order Block Sweeper",
      category: "Order Flow",
      badge: "Proprietary",
      desc: "Identifies the final expansion candle preceding explosive market structure shift. Distinguishes high-probability mitigation blocks.",
      code: `//@version=5
indicator("THIRU Order Block Sweeper", overlay=true)
atrLen = input.int(14, "ATR Period")
atrVal = ta.atr(atrLen)
isImpulsive = math.abs(close - open) > (atrVal * 1.5)
plotchar(isImpulsive and close > open, "Bullish OB", "▲", location.belowbar, color=color.blue)`,
    },
    {
      id: "ind-3",
      name: "Session Range & Killzone Profile",
      category: "Market Sessions",
      badge: "Core",
      desc: "Plots Asian range highs/lows, London Open manipulation expansion boundaries, and New York overlap killzones with automated pip range measurements.",
      code: `//@version=5
indicator("THIRU Session Killzones", overlay=true)
asianTime = time(timeframe.period, "0000-0700:23456")
londonTime = time(timeframe.period, "0700-1100:23456")
bgcolor(!na(asianTime) ? color.new(color.blue, 90) : na)
bgcolor(!na(londonTime) ? color.new(color.green, 90) : na)`,
    },
  ];

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Algorithmic Indicators
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Proprietary Indicators Suite
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Engineered in Pine Script v5 and MQL5. Zero repainting, tested across 5 years of tick data.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {indicators.map((ind) => (
            <div
              key={ind.id}
              className="flex flex-col rounded-xl bg-[#10141D] border border-line p-5 space-y-4 justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                    {ind.badge}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">{ind.category}</span>
                </div>
                <h3 className="font-mono font-bold text-white text-base">{ind.name}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{ind.desc}</p>
                <div className="bg-[#080A0F] rounded p-3 font-mono text-[11px] text-slate-300 border border-line/60 overflow-x-auto max-h-36">
                  <pre>{ind.code}</pre>
                </div>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between">
                <button
                  onClick={() => handleCopy(ind.id, ind.code)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white font-mono transition-colors"
                >
                  {copiedId === ind.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy Pine Script</span>
                    </>
                  )}
                </button>
                <Link
                  href="/dashboard/indicators"
                  className="text-xs text-sky-400 hover:text-sky-300 font-mono font-semibold"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
