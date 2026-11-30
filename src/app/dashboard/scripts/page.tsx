"use client";

import React from "react";
import { Code2, Star, Download, ShieldCheck, Tag } from "lucide-react";

export default function ScriptMarketplacePage() {
  const scripts = [
    { title: "ICT London Sweep Auto-Executor", author: "Algorithm Desk", price: "Free (Pro)", rating: "4.9", downloads: 840, category: "Automation" },
    { title: "Dynamic Volume Profile & POC Engine", author: "QuantCore", price: "Free (Pro)", rating: "4.8", downloads: 620, category: "Volume Flow" },
    { title: "Risk of Ruin Backtester (Python)", author: "ThiruFX Lab", price: "Free (Pro)", rating: "5.0", downloads: 1250, category: "Backtesting" },
    { title: "Multi-Timeframe MSS Matrix (MQL5)", author: "Apex Trader", price: "Free (Pro)", rating: "4.7", downloads: 410, category: "EA Script" },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Scripts & Strategies Marketplace</h1>
        <p className="text-slate-400">Verified trading scripts, automated trading templates, and backtesting utilities.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {scripts.map((s, idx) => (
          <div key={idx} className="p-5 rounded bg-[#10141D] border border-line space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#151A24] text-accent border border-[#242B38]">
                {s.category}
              </span>
              <h3 className="font-bold text-white text-sm">{s.title}</h3>
              <div className="text-[11px] text-slate-400">By {s.author}</div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>★ {s.rating}</span>
                <span>{s.downloads} Downloads</span>
              </div>
            </div>

            <button
              onClick={() => alert(`Accessing script: ${s.title}`)}
              className="w-full py-2 rounded bg-slate-800 hover:btn-primary text-white font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Get Script ({s.price})</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
