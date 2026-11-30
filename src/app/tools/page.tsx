"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Calculator, Zap, Shield, DollarSign, Percent, ArrowRight } from "lucide-react";

export default function ToolsPublicPage() {
  const [balance, setBalance] = useState(100000);
  const [riskPercent, setRiskPercent] = useState(1.0);
  const [stopLossPips, setStopLossPips] = useState(15);
  const [pair, setPair] = useState("EURUSD");

  // Position size logic
  const riskAmount = (balance * riskPercent) / 100;
  const pipValuePerStandardLot = pair === "EURUSD" || pair === "GBPUSD" ? 10 : pair === "USDJPY" ? 6.5 : 10;
  const recommendedLots = (riskAmount / (stopLossPips * pipValuePerStandardLot)).toFixed(2);

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Precision Utilities
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Trader Calculators Suite
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Eliminate guesswork. Calculate exact lot sizing, margin requirements, pip value conversions, and risk/reward distributions.
          </p>
        </div>

        {/* Interactive Live Position Size Calculator */}
        <div className="max-w-2xl mx-auto bg-[#0b0f19] border border-line rounded-xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-sky-400" />
              <h3 className="font-mono font-bold text-white text-base">
                Position Size & Lot Calculator
              </h3>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              Live Formula Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <label className="text-slate-400">ACCOUNT EQUITY ($)</label>
              <input
                type="number"
                value={balance}
                onChange={(e) => setBalance(parseFloat(e.target.value) || 0)}
                className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">RISK PERCENTAGE (%)</label>
              <input
                type="number"
                step="0.1"
                value={riskPercent}
                onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 0)}
                className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">STOP LOSS (PIPS)</label>
              <input
                type="number"
                value={stopLossPips}
                onChange={(e) => setStopLossPips(parseFloat(e.target.value) || 1)}
                className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">INSTRUMENT PAIR</label>
              <select
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500 font-bold"
              >
                <option value="EURUSD">EUR/USD (Pip Value: $10.00)</option>
                <option value="GBPUSD">GBP/USD (Pip Value: $10.00)</option>
                <option value="USDJPY">USD/JPY (Pip Value: ~$6.50)</option>
                <option value="XAUUSD">XAU/USD Gold (Pip Value: $10.00)</option>
              </select>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="p-4 bg-[#080b12] rounded-lg border border-line/60 grid grid-cols-2 gap-4 font-mono">
            <div>
              <span className="text-[10px] text-slate-400 uppercase">Max Capital Risked:</span>
              <div className="text-lg font-bold text-rose-400">
                ${riskAmount.toFixed(2)}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase">Recommended Position Size:</span>
              <div className="text-xl font-bold text-sky-400">
                {recommendedLots} Lots
              </div>
            </div>
          </div>
        </div>

        {/* Suite of other available calculators */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6">
          {[
            { title: "Margin Requirement", desc: "Calculate exact leverage buffer needed per trade." },
            { title: "Pip Value Converter", desc: "Cross-currency exchange normalization in real-time." },
            { title: "Compound Growth", desc: "Simulate equity curve expansions over 100+ trades." },
            { title: "Drawdown Recovery", desc: "Exact % gain required to recover from equity drawdowns." },
          ].map((tool, i) => (
            <div key={i} className="p-4 rounded-lg bg-[#0b0f19] border border-line space-y-2">
              <h4 className="font-mono font-bold text-white text-xs">{tool.title}</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">{tool.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
