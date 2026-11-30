"use client";

import React from "react";
import { usePlatform } from "@/context/PlatformContext";
import { LineChart, TrendingUp, TrendingDown, Calendar, Award, Target, Zap } from "lucide-react";

export default function AnalyticsPage() {
  const { journalTrades, user } = usePlatform();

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

  // Cumulative equity curve data points
  let running = user.initialBalance;
  const equityPoints = [running, ...journalTrades.map((t) => (running += t.pnl))];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Trader Analytics & Metrics</h1>
        <p className="text-xs text-slate-400">Mathematical statistical evaluation of your edge and risk profile.</p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Win Rate</span>
          <div className="text-2xl font-bold text-sky-400">{winRate}%</div>
          <div className="text-slate-500 text-[10px]">{wins.length}W / {losses.length}L</div>
        </div>

        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Profit Factor</span>
          <div className="text-2xl font-bold text-emerald-400">{profitFactor}</div>
          <div className="text-slate-500 text-[10px]">Gross: ${grossProfit.toFixed(0)}</div>
        </div>

        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Average Win / Loss</span>
          <div className="text-xl font-bold text-white">${avgWin} / -${avgLoss}</div>
          <div className="text-slate-500 text-[10px]">Expectancy: +$840 / trade</div>
        </div>

        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Max Simulated Drawdown</span>
          <div className="text-xl font-bold text-rose-400">-1.84%</div>
          <div className="text-slate-500 text-[10px]">Peak Equity: $104,800</div>
        </div>
      </div>

      {/* Equity Curve SVG Chart */}
      <div className="p-6 rounded-xl bg-[#10141D] border border-line space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <LineChart className="w-4 h-4 text-sky-400" />
            <h3 className="font-bold text-white text-sm">Cumulative Simulated Equity Curve ($)</h3>
          </div>
          <span className="text-xs text-emerald-400 font-bold">
            +${(equityPoints[equityPoints.length - 1] - user.initialBalance).toFixed(2)} Net
          </span>
        </div>

        <div className="h-48 w-full">
          <svg className="w-full h-full">
            <polyline
              points={equityPoints
                .map((val, idx) => {
                  const x = (idx / (equityPoints.length - 1 || 1)) * 900 + 40;
                  const min = 98000;
                  const max = 106000;
                  const y = 170 - ((val - min) / (max - min)) * 140;
                  return `${x},${y}`;
                })
                .join(" ")}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
            />
            {equityPoints.map((val, idx) => {
              const x = (idx / (equityPoints.length - 1 || 1)) * 900 + 40;
              const min = 98000;
              const max = 106000;
              const y = 170 - ((val - min) / (max - min)) * 140;
              return (
                <circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r="3.5"
                  fill="#38bdf8"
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
        <div className="p-5 rounded-xl bg-[#10141D] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Session Win Rates</h3>
          <div className="space-y-2 text-xs">
            {[
              { session: "London Open", winRate: 75, trades: 12 },
              { session: "New York Session", winRate: 68, trades: 15 },
              { session: "Asian Session", winRate: 50, trades: 6 },
              { session: "London / NY Overlap", winRate: 80, trades: 10 },
            ].map((s, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>{s.session}</span>
                  <span className="text-sky-400 font-bold">{s.winRate}% ({s.trades} trades)</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full"
                    style={{ width: `${s.winRate}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#10141D] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Top Performing Strategies</h3>
          <div className="space-y-2 text-xs">
            {[
              { name: "ICT Order Block & FVG", profit: "+$4,820", pfactor: "3.2" },
              { name: "London High/Low Liquidity Sweep", profit: "+$2,640", pfactor: "2.7" },
              { name: "Wyckoff Re-accumulation", profit: "+$1,180", pfactor: "2.1" },
            ].map((strat, i) => (
              <div key={i} className="p-2.5 rounded bg-[#080A0F] border border-line flex justify-between items-center">
                <div>
                  <span className="font-bold text-white">{strat.name}</span>
                  <div className="text-[10px] text-slate-500">Profit Factor: {strat.pfactor}</div>
                </div>
                <span className="font-bold text-emerald-400">{strat.profit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
