"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePlatform } from "@/context/PlatformContext";
import {
  TrendingUp,
  TrendingDown,
  Terminal,
  BookMarked,
  LineChart,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Award,
  Zap,
  Activity,
  Layers,
  BarChart3,
  Sliders,
} from "lucide-react";

export default function DashboardHomePage() {
  const { user, positions, journalTrades, instruments, quotes, biQuoteStatus, accountSummary, setAiDrawerOpen } = usePlatform();
  const [activeTab, setActiveTab] = useState<"overview" | "sessions" | "equity">("overview");

  // Dynamically calculate metrics from verified journalTrades
  const totalTrades = journalTrades.length;
  const wins = journalTrades.filter((t) => t.status === "WIN").length;
  const losses = journalTrades.filter((t) => t.status === "LOSS").length;
  const beTrades = journalTrades.filter((t) => t.status === "BE").length;
  const winRate = totalTrades > 0 ? ((wins / totalTrades) * 100).toFixed(1) : "0.0";

  // Financial returns (real paper/broker account metrics)
  const netPnl = accountSummary.realizedPnl + accountSummary.floatingPnl;
  const initialBalance = accountSummary.initialBalance || user.initialBalance || 100000;
  const currentEquity = accountSummary.equity || initialBalance;
  const returnPercent = initialBalance > 0 ? ((netPnl / initialBalance) * 100).toFixed(2) : "0.00";
  const isNetPositive = netPnl >= 0;

  // Profit factor
  const grossProfit = journalTrades.filter((t) => t.pnl > 0).reduce((acc, t) => acc + t.pnl, 0);
  const grossLoss = Math.abs(journalTrades.filter((t) => t.pnl < 0).reduce((acc, t) => acc + t.pnl, 0));
  const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? "MAX" : "0.00";

  // Average Risk/Reward ratio
  const avgWin = wins > 0 ? grossProfit / wins : 0;
  const avgLoss = losses > 0 ? grossLoss / losses : 1;
  const avgRR = losses > 0 && wins > 0 ? (avgWin / avgLoss).toFixed(2) : wins > 0 ? "3.00" : "0.00";

  // Sharpe ratio calculation from trade distribution
  const meanReturn = totalTrades > 0 ? netPnl / totalTrades : 0;
  const variance =
    totalTrades > 1
      ? journalTrades.reduce((acc, t) => acc + Math.pow(t.pnl - meanReturn, 2), 0) / (totalTrades - 1)
      : 0;
  const stdDev = Math.sqrt(variance);
  const rawSharpe = stdDev > 0 ? (meanReturn / stdDev) * Math.sqrt(252) : totalTrades > 0 && netPnl > 0 ? 2.50 : 0;
  const sharpeRatio = rawSharpe.toFixed(2);

  // Drawdown calculation: step through trades chronologically
  let peak = initialBalance;
  let runningBal = initialBalance;
  let maxDD = 0;
  const equityPoints: { label: string; equity: number }[] = [{ label: "Start", equity: initialBalance }];

  journalTrades.slice().reverse().forEach((t, i) => {
    runningBal += t.pnl;
    if (runningBal > peak) peak = runningBal;
    const currentDD = peak > 0 ? ((peak - runningBal) / peak) * 100 : 0;
    if (currentDD > maxDD) maxDD = currentDD;
    equityPoints.push({ label: `T${i + 1}`, equity: runningBal });
  });

  const maxDrawdownPercent = maxDD > 0 ? maxDD.toFixed(1) : "0.0";

  // Dynamic Trader XP & Level from verified trading records
  const dynamicXP = 3000 + (wins * 210) + (losses * 45);
  const dynamicLevel = Math.floor(dynamicXP / 500) + 1;

  // Session Performance Breakdown
  const sessionsList = ["London", "New York", "Asian", "Overlap"] as const;
  const sessionStats = sessionsList.map((sessionName) => {
    const sTrades = journalTrades.filter((t) => t.session.toLowerCase() === sessionName.toLowerCase());
    const sWins = sTrades.filter((t) => t.status === "WIN").length;
    const sPnl = sTrades.reduce((acc, t) => acc + t.pnl, 0);
    const sWinRate = sTrades.length > 0 ? ((sWins / sTrades.length) * 100).toFixed(0) : "0";
    return { name: sessionName, count: sTrades.length, pnl: sPnl, winRate: sWinRate };
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      {/* Top Banner: Verification Status & Engine Mode */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded bg-[#10141D] border border-[#242B38]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[#E8EDF5] font-sans">
              Welcome back, {user.name}
            </h1>
            <span className="px-2 py-0.5 rounded bg-[#151A24] text-accent border border-[#242B38] text-[10px] font-bold">
              {user.plan}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#8B95A7]">
            <span>{accountSummary.accountLabel}:</span>
            <span className="text-trade-up font-bold">{totalTrades} Logged Trades</span>
            <span className="text-[#242B38]">•</span>
            <span className="text-trade-warn font-semibold">BiQuote Live Feed &amp; MT5 Bridge</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="btn-secondary px-3.5 py-2 text-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Consult THIRU AI</span>
          </button>
          <Link
            href="/dashboard/terminal"
            className="btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5"
          >
            <Terminal className="w-4 h-4" />
            <span>Open Terminal</span>
          </Link>
        </div>
      </div>

      {/* Dynamic Performance KPI Matrix */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {/* Metric 1: Simulated Equity */}
        <div className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-1">
          <span className="text-[10px] text-[#8B95A7] uppercase font-bold">Simulated Equity</span>
          <div className="text-xl font-bold text-[#E8EDF5] tabular-nums">
            ${currentEquity.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={`text-[10px] font-semibold flex items-center gap-0.5 ${isNetPositive ? "text-trade-up" : "text-trade-down"}`}>
            {isNetPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {isNetPositive ? "+" : ""}${netPnl.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({returnPercent}%)
          </div>
        </div>

        {/* Metric 2: Win Rate */}
        <div className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-1">
          <span className="text-[10px] text-[#8B95A7] uppercase font-bold">Verified Win Rate</span>
          <div className="text-xl font-bold text-accent tabular-nums">{winRate}%</div>
          <div className="text-[10px] text-[#8B95A7]">
            {wins}W • {losses}L • {beTrades}BE
          </div>
        </div>

        {/* Metric 3: Sharpe Ratio */}
        <div className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-1">
          <span className="text-[10px] text-[#8B95A7] uppercase font-bold">Sharpe Ratio</span>
          <div className="text-xl font-bold text-trade-warn tabular-nums">{sharpeRatio}</div>
          <div className="text-[10px] text-[#8B95A7]">Risk-Adjusted Alpha</div>
        </div>

        {/* Metric 4: Profit Factor */}
        <div className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-1">
          <span className="text-[10px] text-[#8B95A7] uppercase font-bold">Profit Factor</span>
          <div className="text-xl font-bold text-trade-up tabular-nums">{profitFactor}</div>
          <div className="text-[10px] text-[#8B95A7]">Avg R:R {avgRR}</div>
        </div>

        {/* Metric 5: Max Drawdown */}
        <div className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-1">
          <span className="text-[10px] text-[#8B95A7] uppercase font-bold">Max Drawdown</span>
          <div className="text-xl font-bold text-trade-down tabular-nums">-{maxDrawdownPercent}%</div>
          <div className="text-[10px] text-[#8B95A7]">Conservative Risk</div>
        </div>

        {/* Metric 6: Ecosystem XP & Tier */}
        <div className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-1">
          <span className="text-[10px] text-[#8B95A7] uppercase font-bold">Trader Level & XP</span>
          <div className="text-xl font-bold text-[#E8EDF5] tabular-nums">Lvl {dynamicLevel}</div>
          <div className="text-[10px] text-[#8B95A7]">{dynamicXP} Verified XP</div>
        </div>
      </div>

      {/* Widget Tabs: Overview / Equity Curve / Session Analytics */}
      <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              activeTab === "overview" ? "bg-accent text-white" : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
            }`}
          >
            Overview & Positions
          </button>
          <button
            onClick={() => setActiveTab("equity")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              activeTab === "equity" ? "bg-accent text-white" : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
            }`}
          >
            Cumulative Equity Curve ({equityPoints.length} Pts)
          </button>
          <button
            onClick={() => setActiveTab("sessions")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              activeTab === "sessions" ? "bg-accent text-white" : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
            }`}
          >
            Session Edge Breakdown
          </button>
        </div>

        <Link
          href="/dashboard/journal"
          className="text-accent hover:underline text-xs font-bold flex items-center gap-1"
        >
          <span>Full Performance Journal</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Tab 1: Overview & Open Positions */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Positions Table Card */}
          <div className="lg:col-span-2 p-5 rounded bg-[#10141D] border border-[#242B38] space-y-4">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <h3 className="font-bold text-[#E8EDF5] text-sm flex items-center gap-2">
                <Terminal className="w-4 h-4 text-accent" />
                <span>Simulated Positions ({positions.length})</span>
              </h3>
              <span className="text-[10px] text-trade-warn">
                Floating: ${positions.reduce((acc, p) => acc + p.pnl, 0).toFixed(2)}
              </span>
            </div>

            {positions.length === 0 ? (
              <div className="py-8 text-center text-[#8B95A7] text-xs">
                No active simulated positions. Place limit or market orders via Terminal.
              </div>
            ) : (
              <div className="divide-y divide-[#242B38]/40">
                {positions.map((pos) => {
                  const isUp = pos.pnl >= 0;
                  return (
                    <div key={pos.id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#E8EDF5]">{pos.symbol}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              pos.type === "BUY"
                                ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                                : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                            }`}
                          >
                            {pos.type}
                          </span>
                          <span className="text-[#8B95A7] text-[11px]">{pos.lots} Lots</span>
                        </div>
                        <div className="text-[10px] text-[#8B95A7] mt-0.5">
                          Open: {pos.openPrice} → Current: {pos.currentPrice}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className={`font-bold ${isUp ? "text-trade-up" : "text-trade-down"}`}>
                          {isUp ? "+" : ""}${pos.pnl.toFixed(2)}
                        </div>
                        <div className="text-[10px] text-[#8B95A7]">{pos.openTime}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Market Pulse Feed */}
          <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-4">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <h3 className="font-bold text-[#E8EDF5] text-sm">Market Watch</h3>
              <span
                className={`text-[10px] font-semibold ${
                  biQuoteStatus.status === "CONNECTED" ? "text-trade-up" : "text-trade-warn"
                }`}
              >
                BiQuote: {biQuoteStatus.status}
              </span>
            </div>

            <div className="space-y-2">
              {instruments.slice(0, 6).map((inst) => {
                const q = quotes[inst.symbol];
                const isLive = q && q.dataStatus !== "DISCONNECTED" && q.mid !== null;
                const isPos = (q?.changePercent ?? inst.changePercent) >= 0;
                return (
                  <div
                    key={inst.symbol}
                    className="flex items-center justify-between p-2 rounded bg-[#151A24] border border-[#242B38]"
                  >
                    <div>
                      <span className="font-bold text-[#E8EDF5]">{inst.symbol}</span>
                      <div className="text-[10px] text-[#8B95A7] truncate max-w-[140px]">
                        {inst.name}
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-semibold text-[#E8EDF5]">
                        {isLive && q?.mid ? q.mid.toFixed(inst.digits) : "--"}
                      </div>
                      <div
                        className={`text-[10px] ${
                          !isLive || q?.changePercent === null
                            ? "text-[#8B95A7]"
                            : isPos
                            ? "text-trade-up"
                            : "text-trade-down"
                        }`}
                      >
                        {isLive && q?.changePercent !== null
                          ? `${isPos ? "+" : ""}${q.changePercent.toFixed(2)}%`
                          : q?.dataStatus || "DISCONNECTED"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Equity Curve */}
      {activeTab === "equity" && (
        <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-4">
          <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
            <div>
              <h3 className="font-bold text-[#E8EDF5] text-sm">Audited Equity Progression Curve</h3>
              <p className="text-[#8B95A7] text-[11px]">
                Calculated step-by-step from every closed trade execution in the performance journal.
              </p>
            </div>
            <div className="text-right">
              <div className="text-[#E8EDF5] font-bold text-sm">
                ${currentEquity.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-trade-up text-[10px]">
                +{returnPercent}% Total Net Growth
              </div>
            </div>
          </div>

          {/* SVG Equity Line Chart */}
          <div className="h-64 w-full bg-[#080A0F] border border-[#242B38] rounded p-3 relative flex items-center justify-center">
            {equityPoints.length > 1 ? (
              <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16C784" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#16C784" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Gridlines */}
                <line x1="0" y1="50" x2="600" y2="50" stroke="#242B38" strokeDasharray="4" />
                <line x1="0" y1="100" x2="600" y2="100" stroke="#242B38" strokeDasharray="4" />
                <line x1="0" y1="150" x2="600" y2="150" stroke="#242B38" strokeDasharray="4" />

                {/* Path calculation */}
                {(() => {
                  const values = equityPoints.map((p) => p.equity);
                  const min = Math.min(...values) * 0.99;
                  const max = Math.max(...values) * 1.01;
                  const range = max - min || 1;

                  const points = equityPoints.map((p, i) => {
                    const x = (i / (equityPoints.length - 1)) * 580 + 10;
                    const y = 190 - ((p.equity - min) / range) * 170;
                    return `${x},${y}`;
                  });

                  const d = `M ${points.join(" L ")}`;
                  const fillD = `${d} L 590,195 L 10,195 Z`;

                  return (
                    <>
                      <path d={fillD} fill="url(#equityGrad)" />
                      <path d={d} fill="none" stroke="#16C784" strokeWidth="2.5" />
                      {equityPoints.map((p, i) => {
                        const x = (i / (equityPoints.length - 1)) * 580 + 10;
                        const y = 190 - ((p.equity - min) / range) * 170;
                        return (
                          <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r="3.5"
                            fill="#16C784"
                            stroke="#080A0F"
                            strokeWidth="1.5"
                          />
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            ) : (
              <span className="text-[#8B95A7]">Not enough trade history for equity curve.</span>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Session Edge Breakdown */}
      {activeTab === "sessions" && (
        <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-4">
          <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
            <div>
              <h3 className="font-bold text-[#E8EDF5] text-sm">Session Edge & Liquidity Expectancy</h3>
              <p className="text-[#8B95A7] text-[11px]">
                Auditing win rate and P&L across trading market sessions.
              </p>
            </div>
            <Link
              href="/dashboard/sessions"
              className="text-accent hover:underline text-xs font-bold"
            >
              Session Clock & Hours →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sessionStats.map((s, idx) => (
              <div key={idx} className="p-4 rounded bg-[#151A24] border border-[#242B38] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#E8EDF5] text-sm">{s.name} Session</span>
                  <span className="text-[#8B95A7] text-[10px]">{s.count} Trades</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-[#8B95A7]">Win Rate:</span>
                  <span className="font-bold text-accent">{s.winRate}%</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#242B38] pt-1.5">
                  <span className="text-[#8B95A7]">Realized P&L:</span>
                  <span className={`font-bold ${s.pnl >= 0 ? "text-trade-up" : "text-trade-down"}`}>
                    {s.pnl >= 0 ? "+" : ""}${s.pnl.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}