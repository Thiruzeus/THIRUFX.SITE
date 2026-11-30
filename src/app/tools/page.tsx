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

  const drawdownLevels = [
    { dd: 10, recovery: 11.1 },
    { dd: 20, recovery: 25.0 },
    { dd: 30, recovery: 42.9 },
    { dd: 50, recovery: 100.0 },
    { dd: 70, recovery: 233.3 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#08080a] text-text">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2 text-accent text-xs uppercase font-mono font-bold tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
            Precision Utilities
          </div>
          <h1 className="font-display text-4xl sm:text-6xl uppercase tracking-tight text-text">
            Trader Calculators Suite
          </h1>
          <p className="text-text-2 text-sm leading-relaxed">
            Eliminate guesswork. Calculate exact lot sizing, margin requirements, pip value conversions, and risk/reward distributions.
          </p>
        </div>

        {/* Live Position Size Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="bg-surface-1 border border-line rounded-sm p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-accent" />
                <h3 className="font-display text-lg uppercase text-text tracking-tight">
                  Position Size & Lot Calculator
                </h3>
              </div>
              <span className="text-[10px] font-mono text-trade-up bg-trade-up/10 px-2 py-0.5 rounded-sm border border-trade-up/30 font-semibold">
                Live Formula Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="space-y-1.5">
                <label className="text-muted uppercase text-[10px]">Account Equity ($)</label>
                <input
                  type="number"
                  value={balance}
                  onChange={(e) => setBalance(parseFloat(e.target.value) || 0)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2.5 text-text font-bold tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted uppercase text-[10px]">Risk Percentage (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 0)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2.5 text-text font-bold tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted uppercase text-[10px]">Stop Loss (Pips)</label>
                <input
                  type="number"
                  value={stopLossPips}
                  onChange={(e) => setStopLossPips(parseFloat(e.target.value) || 1)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2.5 text-text font-bold tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-muted uppercase text-[10px]">Instrument Pair</label>
                <select
                  value={pair}
                  onChange={(e) => setPair(e.target.value)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2.5 text-text font-bold"
                >
                  <option value="EURUSD">EUR/USD ($10.00/pip)</option>
                  <option value="GBPUSD">GBP/USD ($10.00/pip)</option>
                  <option value="USDJPY">USD/JPY (~$6.50/pip)</option>
                  <option value="XAUUSD">XAU/USD Gold ($10.00/pip)</option>
                </select>
              </div>
            </div>

            <div className="p-4 bg-surface-2 rounded-sm border border-line space-y-2 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted">Capital at Risk:</span>
                <span className="text-trade-down font-bold">${riskAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Calculated Pip Value:</span>
                <span className="text-text font-bold">${pipValuePerStandardLot.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line text-sm">
                <span className="text-text font-bold">Recommended Position Size:</span>
                <span className="text-accent font-bold">{recommendedLots} Standard Lots</span>
              </div>
            </div>

            <Link
              href="/dashboard/terminal"
              className="btn-primary w-full py-3 text-center text-xs font-bold flex items-center justify-center gap-2"
            >
              <span>Execute Order in Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Drawdown Recovery Table */}
          <div className="bg-surface-1 border border-line rounded-sm p-6 shadow-2xl space-y-4 font-mono text-xs">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <Percent className="w-5 h-5 text-trade-warn" />
              <h3 className="font-display text-lg uppercase text-text tracking-tight">
                Drawdown Recovery Asymmetry
              </h3>
            </div>
            <p className="text-muted text-xs leading-relaxed font-sans">
              Why capital preservation is the first rule of professional trading: recovery percentages scale exponentially after drawdown.
            </p>

            <div className="space-y-2 pt-2">
              {drawdownLevels.map((lvl) => (
                <div key={lvl.dd} className="p-3 bg-surface-2 rounded-sm border border-line flex items-center justify-between tabular-nums">
                  <span className="text-trade-down font-bold">-{lvl.dd}% Account Drawdown</span>
                  <div className="text-muted">Requires</div>
                  <span className="text-trade-up font-bold">+{lvl.recovery}% Gain to Breakeven</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
      <AIAssistantDrawer />
    </div>
  );
}
