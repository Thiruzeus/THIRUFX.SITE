"use client";

import React, { useState } from "react";
import { Calculator, Zap, Shield, DollarSign, Percent, TrendingUp } from "lucide-react";

export default function DashboardToolsPage() {
  const [balance, setBalance] = useState(100000);
  const [riskPercent, setRiskPercent] = useState(1.0);
  const [slPips, setSlPips] = useState(15);
  const [tpPips, setTpPips] = useState(30);
  const [pair, setPair] = useState("EURUSD");

  // Margin Calculator state
  const [leverage, setLeverage] = useState(100);
  const [calcLots, setCalcLots] = useState(1.0);

  // Position sizing logic
  const riskAmount = (balance * riskPercent) / 100;
  const pipValuePerLot = pair === "EURUSD" || pair === "GBPUSD" ? 10 : pair === "USDJPY" ? 6.5 : 10;
  const lots = (riskAmount / (slPips * pipValuePerLot)).toFixed(2);
  const potentialProfit = (parseFloat(lots) * tpPips * pipValuePerLot).toFixed(2);
  const rrRatio = (tpPips / (slPips || 1)).toFixed(1);

  // Margin logic (Standard lot = 100,000 units)
  const requiredMargin = ((calcLots * 100000) / leverage).toFixed(2);

  // Drawdown matrix
  const drawdownLevels = [
    { dd: 10, recovery: 11.1 },
    { dd: 20, recovery: 25.0 },
    { dd: 30, recovery: 42.9 },
    { dd: 50, recovery: 100.0 },
    { dd: 70, recovery: 233.3 },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-tight text-text">
          Trader Calculators & Utilities
        </h1>
        <p className="text-muted text-xs">
          Position sizing, pip valuation, margin requirements, and drawdown recovery mathematics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lot Size & Risk Calculator */}
        <div className="p-6 rounded-sm bg-surface-1 border border-line space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Calculator className="w-5 h-5 text-accent" />
            <h2 className="font-display text-lg uppercase text-text tracking-tight">
              Position Sizing & Risk Calculator
            </h2>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Account Equity ($)</label>
                <input
                  type="number"
                  value={balance}
                  onChange={(e) => setBalance(parseFloat(e.target.value) || 0)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Risk Percentage (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 0)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Stop Loss (Pips)</label>
                <input
                  type="number"
                  value={slPips}
                  onChange={(e) => setSlPips(parseFloat(e.target.value) || 1)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Take Profit (Pips)</label>
                <input
                  type="number"
                  value={tpPips}
                  onChange={(e) => setTpPips(parseFloat(e.target.value) || 1)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Instrument</label>
                <select
                  value={pair}
                  onChange={(e) => setPair(e.target.value)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-semibold"
                >
                  <option value="EURUSD">EUR/USD ($10/pip)</option>
                  <option value="GBPUSD">GBP/USD ($10/pip)</option>
                  <option value="USDJPY">USD/JPY (~$6.5/pip)</option>
                  <option value="XAUUSD">XAU/USD Gold ($10/pip)</option>
                </select>
              </div>
            </div>

            <div className="p-4 bg-surface-2 rounded-sm border border-line space-y-2 mt-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted">Allowed Risk Capital:</span>
                <span className="text-trade-down font-bold">${riskAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Calculated Risk:Reward:</span>
                <span className="text-trade-warn font-bold">1 : {rrRatio}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Potential Target Gain:</span>
                <span className="text-trade-up font-bold">+${potentialProfit}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line text-sm">
                <span className="text-text font-bold">Recommended Position Size:</span>
                <span className="text-accent font-bold">{lots} Lots</span>
              </div>
            </div>
          </div>
        </div>

        {/* Margin Requirement Calculator */}
        <div className="p-6 rounded-sm bg-surface-1 border border-line space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Shield className="w-5 h-5 text-trade-warn" />
            <h2 className="font-display text-lg uppercase text-text tracking-tight">
              Margin & Leverage Calculator
            </h2>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Account Leverage (1:X)</label>
                <select
                  value={leverage}
                  onChange={(e) => setLeverage(parseInt(e.target.value))}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold"
                >
                  <option value="30">1:30 (FCA / ESMA Retail)</option>
                  <option value="50">1:50 (CFTC USA)</option>
                  <option value="100">1:100 (Standard)</option>
                  <option value="200">1:200 (Professional)</option>
                  <option value="500">1:500 (Offshore / Prop)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Trade Size (Lots)</label>
                <input
                  type="number"
                  step="0.1"
                  value={calcLots}
                  onChange={(e) => setCalcLots(parseFloat(e.target.value) || 0.1)}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="p-4 bg-surface-2 rounded-sm border border-line space-y-2 mt-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted">Notional Contract Value:</span>
                <span className="text-text font-bold">${(calcLots * 100000).toLocaleString("en-US")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Effective Margin Requirement:</span>
                <span className="text-accent font-bold">${requiredMargin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Margin Usage on Equity:</span>
                <span className="text-text-2 font-bold">
                  {((parseFloat(requiredMargin) / balance) * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Drawdown Recovery Mathematics */}
        <div className="lg:col-span-2 p-6 rounded-sm bg-surface-1 border border-line space-y-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Percent className="w-5 h-5 text-accent" />
            <h2 className="font-display text-lg uppercase text-text tracking-tight">
              Drawdown Recovery Asymmetry
            </h2>
          </div>
          <p className="text-muted text-xs">
            Understanding mathematical asymmetry: capital losses require exponential gains to return to breakeven.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {drawdownLevels.map((lvl) => (
              <div key={lvl.dd} className="p-3 bg-surface-2 rounded-sm border border-line space-y-1 text-center">
                <span className="text-trade-down font-bold text-sm">-{lvl.dd}% Loss</span>
                <div className="text-muted text-[10px]">Requires</div>
                <div className="text-trade-up font-bold text-sm">+{lvl.recovery}% Gain</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
