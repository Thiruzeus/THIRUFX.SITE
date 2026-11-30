"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sliders, Copy, Check, Terminal, ExternalLink } from "lucide-react";

export default function DashboardIndicatorsPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const indicators = [
    {
      id: "fvg",
      name: "THIRU Fair Value Gap Matrix v5",
      type: "Overlay Indicator",
      desc: "Institutional 3-candle imbalance detector with multi-timeframe mitigation tracking.",
      code: `//@version=5\nindicator("THIRU FVG Matrix", overlay=true)\nbullishFVG = low > high[2]\nplotshape(bullishFVG, style=shape.triangleup, color=color.green, location=location.belowbar)`,
    },
    {
      id: "ob",
      name: "Institutional Order Block Detector",
      type: "Smart Money Concepts",
      desc: "Displacement candle identifier with mitigation alerts and volume threshold gating.",
      code: `//@version=5\nindicator("THIRU Order Blocks", overlay=true)\nobBull = close > open and (close - open) > (ta.atr(14) * 1.5)\nplotshape(obBull, style=shape.diamond, color=color.blue, location=location.belowbar)`,
    },
    {
      id: "sess",
      name: "Session Range & Killzone Highlighter",
      type: "Market Structure",
      desc: "Asian range boundaries, London sweep zones, and New York Silver Bullet time windows.",
      code: `//@version=5\nindicator("THIRU Session Killzones", overlay=true)\nisLondon = time(timeframe.period, "0700-1000:23456")\nbgcolor(!na(isLondon) ? color.new(color.blue, 90) : na)`,
    },
  ];

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Indicators Repository</h1>
        <p className="text-slate-400">Deploy proprietary Pine Script v5 indicators directly into TradingView or THIRUFX terminal.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {indicators.map((ind) => (
          <div key={ind.id} className="p-5 rounded-xl bg-[#0b0f19] border border-line space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                {ind.type}
              </span>
              <h3 className="font-bold text-white text-sm">{ind.name}</h3>
              <p className="text-slate-400 text-[11px] leading-relaxed">{ind.desc}</p>
              <div className="p-2.5 bg-[#080b12] rounded border border-line text-[10px] text-slate-300 max-h-24 overflow-y-auto">
                <pre>{ind.code}</pre>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-line">
              <button
                onClick={() => handleCopy(ind.id, ind.code)}
                className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                {copiedId === ind.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === ind.id ? "Copied" : "Copy Code"}</span>
              </button>
              <Link
                href="/dashboard/terminal"
                className="px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-colors flex items-center justify-center gap-1"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Test</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
