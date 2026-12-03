"use client";

import React, { useState } from "react";
import { Code2, Star, Download, ShieldCheck, Tag, X, Copy, Check } from "lucide-react";

type ScriptItem = {
  title: string;
  author: string;
  price: string;
  rating: string;
  downloads: number;
  category: string;
};

export default function ScriptMarketplacePage() {
  const [selectedScript, setSelectedScript] = useState<ScriptItem | null>(null);
  const [copied, setCopied] = useState(false);

  const scripts: ScriptItem[] = [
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
              type="button"
              onClick={() => {
                setCopied(false);
                setSelectedScript(s);
              }}
              className="w-full py-2 rounded bg-slate-800 hover:btn-primary text-white font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Get Script ({s.price})</span>
            </button>
          </div>
        ))}
      </div>

      {selectedScript && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setSelectedScript(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div>
                <span className="text-[10px] text-accent">{selectedScript.category} • {selectedScript.price}</span>
                <h3 className="font-bold text-white text-sm">{selectedScript.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScript(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="p-3 rounded bg-[#080A0F] border border-[#242B38] text-[11px] text-slate-300 overflow-x-auto">{`// ${selectedScript.title} (${selectedScript.author})\n//@version=5\nindicator("${selectedScript.title}", overlay=true)\nemaFast = ta.ema(close, 21)\nemaSlow = ta.ema(close, 50)\nplot(emaFast, color=color.aqua)\nplot(emaSlow, color=color.orange)`}</pre>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const code = `// ${selectedScript.title} (${selectedScript.author})\nindicator("${selectedScript.title}", overlay=true)\n`;
                  navigator.clipboard?.writeText(code).catch(() => {});
                  setCopied(true);
                }}
                className="btn-secondary px-3 py-2 text-xs font-semibold flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Source"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const code = `// ${selectedScript.title} (${selectedScript.author})\n//@version=5\nindicator("${selectedScript.title}", overlay=true)\nemaFast = ta.ema(close, 21)\nemaSlow = ta.ema(close, 50)\nplot(emaFast, color=color.aqua)\nplot(emaSlow, color=color.orange)\n`;
                  const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${selectedScript.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pine`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                }}
                className="btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Script</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
