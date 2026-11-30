"use client";

import React, { useState } from "react";
import { Calculator, Zap, Shield, DollarSign } from "lucide-react";

export default function DashboardToolsPage() {
  const [balance, setBalance] = useState(100000);
  const [riskPercent, setRiskPercent] = useState(1.0);
  const [slPips, setSlPips] = useState(15);
  const [tpPips, setTpPips] = useState(30);

  const riskAmount = (balance * riskPercent) / 100;
  const lots = (riskAmount / (slPips * 10)).toFixed(2);
  const potentialProfit = (parseFloat(lots) * tpPips * 10).toFixed(2);
  const rrRatio = (tpPips / (slPips || 1)).toFixed(1);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Trader Calculators & Utilities</h1>
        <p className="text-slate-400">Position sizing, risk mitigation, and mathematical margin checks.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lot Size Calculator */}
        <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Calculator className="w-5 h-5 text-sky-400" />
            <h2 className="font-bold text-white text-sm">Position Sizing & Lot Calculator</h2>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">ACCOUNT EQUITY ($)</label>
                <input
                  type="number"
                  value={balance}
                  onChange={(e) => setBalance(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#121824] border border-line rounded p-2 text-white font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">RISK PERCENT (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#121824] border border-line rounded p-2 text-white font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">STOP LOSS (PIPS)</label>
                <input
                  type="number"
                  value={slPips}
                  onChange={(e) => setSlPips(parseFloat(e.target.value) || 1)}
                  className="w-full bg-[#121824] border border-line rounded p-2 text-white font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">TAKE PROFIT (PIPS)</label>
                <input
                  type="number"
                  value={tpPips}
                  onChange={(e) => setTpPips(parseFloat(e.target.value) || 1)}
                  className="w-full bg-[#121824] border border-line rounded p-2 text-white font-bold"
                />
              </div>
            </div>

            <div className="p-4 bg-[#080b12] rounded border border-line space-y-2 mt-4">
              <div className="flex justify-between">
                <span className="text-slate-400">Allowed Risk Amount:</span>
                <span className="text-rose-400 font-bold">${riskAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Risk/Reward:</span>
                <span className="text-sky-300 font-bold">1 : {rrRatio}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Potential Target Profit:</span>
                <span className="text-emerald-400 font-bold">+${potentialProfit}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line text-sm">
                <span className="text-white font-bold">Recommended Position Size:</span>
                <span className="text-sky-400 font-bold">{lots} Lots</span>
              </div>
            </div>
          </div>
        </div>

        {/* Compounding Projection Calculator */}
        <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Zap className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-white text-sm">Compounding Growth Projection</h2>
          </div>

          <p className="text-slate-400 text-[11px] leading-relaxed">
            Projecting 50 consecutive trades at an average 1.5% net return per trade on your current ${balance.toLocaleString()} equity:
          </p>

          <div className="space-y-2">
            {[10, 20, 30, 40, 50].map((t) => {
              const comp = (balance * Math.pow(1 + 0.015, t)).toFixed(2);
              return (
                <div key={t} className="p-2.5 rounded bg-[#080b12] border border-line flex justify-between">
                  <span className="text-slate-400">After {t} Trades:</span>
                  <span className="text-emerald-400 font-bold">${Number(comp).toLocaleString()}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
