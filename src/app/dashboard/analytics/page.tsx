"use client";

import React from "react";
import { usePlatform } from "@/context/PlatformContext";
import { LineChart, TrendingUp, TrendingDown, Calendar, Award, Target, Zap } from "lucide-react";

export default function AnalyticsPage() {
  const { journalTrades, user, accountSummary } = usePlatform();

  const total = journalTrades.length;
  const wins = journalTrades.filter((t) => t.status === "WIN");
  const losses = journalTrades.filter((t) => t.status === "LOSS");

  const grossProfit = wins.reduce((acc, t) => acc + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((acc, t) => acc + t.pnl, 0));
  const netPnl = grossProfit - grossLoss;
  const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? "MAX" : "0.00";
  const winRate = total > 0 ? ((wins.length / total) * 100).toFixed(1) : "0.0";
  const avgWin = wins.length > 0 ? (grossProfit / wins.length).toFixed(2) : "0.00";
  const avgLoss = losses.length > 0 ? (grossLoss / losses.length).toFixed(2) : "0.00";
  const expectancy = total > 0 ? netPnl / total : 0;

  // Cumulative equity curve data points
  let running = user.initialBalance || 100000;
  const equityPoints = [running, ...journalTrades.map((t) => (running += t.pnl))];
  const eqMin = Math.min(...equityPoints) * 0.995;
  const eqMax = Math.max(...equityPoints) * 1.005;
  const eqRange = eqMax - eqMin || 1;

  const sessionBreakdown = (["London", "New York", "Asian", "Overlap"] as const).map((sess) => {
    const list = journalTrades.filter((t) => t.session === sess);
    const w = list.filter((t) => t.status === "WIN").length;
    const rate = list.length > 0 ? Math.round((w / list.length) * 100) : 0;
    return { session: sess, winRate: rate, trades: list.length };
  });

  const strategyMap = new Map<string, { name: string; profit: number; grossW: number; grossL: number }>();
  for (const t of journalTrades) {
    const key = t.strategy || "Unassigned";
    const cur = strategyMap.get(key) || { name: key, profit: 0, grossW: 0, grossL: 0 };
    cur.profit += t.pnl;
    if (t.pnl > 0) cur.grossW += t.pnl;
    else if (t.pnl < 0) cur.grossL += Math.abs(t.pnl);
    strategyMap.set(key, cur);
  }
  const strategies = Array.from(strategyMap.values()).sort((a, b) => b.profit - a.profit);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Trader Analytics & Metrics</h1>
        <p className="text-xs text-slate-400">Mathematical statistical evaluation computed from your recorded trades and account ledger.</p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div className="p-4 rounded bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Win Rate</span>
          <div className="text-2xl font-bold text-accent">{winRate}%</div>
          <div className="text-slate-500 text-[10px]">{wins.length}W / {losses.length}L</div>
        </div>

        <div className="p-4 rounded bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Profit Factor</span>
          <div className="text-2xl font-bold text-trade-up">{profitFactor}</div>
          <div className="text-slate-500 text-[10px]">Gross: ${grossProfit.toFixed(0)}</div>
        </div>

        <div className="p-4 rounded bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Average Win / Loss</span>
          <div className="text-xl font-bold text-white">${avgWin} / -${avgLoss}</div>
          <div className="text-slate-500 text-[10px]">
            Expectancy: {expectancy >= 0 ? "+" : ""}${expectancy.toFixed(2)} / trade
          </div>
        </div>

        <div className="p-4 rounded bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Max Account Drawdown</span>
          <div className="text-xl font-bold text-trade-down">-{accountSummary.maxDrawdownPercent}%</div>
          <div className="text-slate-500 text-[10px]">
            Peak Equity: ${accountSummary.peakEquity.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Equity Curve SVG Chart */}
      <div className="p-6 rounded bg-[#10141D] border border-line space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <LineChart className="w-4 h-4 text-accent" />
            <h3 className="font-bold text-white text-sm">Cumulative Simulated Equity Curve ($)</h3>
          </div>
          <span className={`text-xs font-bold ${netPnl >= 0 ? "text-trade-up" : "text-trade-down"}`}>
            {netPnl >= 0 ? "+" : ""}${(equityPoints[equityPoints.length - 1] - (user.initialBalance || 100000)).toFixed(2)} Net
          </span>
        </div>

        <div className="h-48 w-full">
          <svg className="w-full h-full" viewBox="0 0 980 180">
            <polyline
              points={equityPoints
                .map((val, idx) => {
                  const x = (idx / (equityPoints.length - 1 || 1)) * 900 + 40;
                  const y = 165 - ((val - eqMin) / eqRange) * 140;
                  return `${x},${y}`;
                })
                .join(" ")}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2"
            />
            {equityPoints.map((val, idx) => {
              const x = (idx / (equityPoints.length - 1 || 1)) * 900 + 40;
              const y = 165 - ((val - eqMin) / eqRange) * 140;
              return (
                <circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r="3.5"
                  fill="#3B82F6"
                  stroke="#080A0F"
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Session Win Rates & Strategy Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded bg-[#10141D] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Session Win Rates</h3>
          <div className="space-y-2 text-xs">
            {sessionBreakdown.map((s, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>{s.session}</span>
                  <span className="text-accent font-bold">{s.winRate}% ({s.trades} trades)</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full btn-primary rounded-full"
                    style={{ width: `${s.winRate}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded bg-[#10141D] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Strategy Performance</h3>
          <div className="space-y-2 text-xs">
            {strategies.map((strat, i) => {
              const pf = strat.grossL > 0 ? (strat.grossW / strat.grossL).toFixed(2) : strat.grossW > 0 ? "MAX" : "0.00";
              return (
                <div key={i} className="p-2.5 rounded bg-[#080A0F] border border-line flex justify-between items-center">
                  <div>
                    <span className="font-bold text-white">{strat.name}</span>
                    <div className="text-[10px] text-slate-500">Profit Factor: {pf}</div>
                  </div>
                  <span className={`font-bold ${strat.profit >= 0 ? "text-trade-up" : "text-trade-down"}`}>
                    {strat.profit >= 0 ? "+" : ""}${strat.profit.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
