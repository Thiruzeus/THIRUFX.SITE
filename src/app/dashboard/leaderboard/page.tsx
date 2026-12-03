"use client";

import React, { useState } from "react";
import { usePlatformApp } from "@/context/PlatformContext";
import { Trophy, Award, TrendingUp, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function LeaderboardPage() {
  const { user, journalTrades } = usePlatformApp();
  const [period, setPeriod] = useState<"weekly" | "monthly" | "allTime">("weekly");

  // Dynamically compute user stats from actual journal trades
  const totalTrades = journalTrades.length;
  const wins = journalTrades.filter((t) => t.status === "WIN").length;
  const userWinRateNum = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
  const userWinRateStr = `${userWinRateNum.toFixed(0)}%`;

  const initialBalance = user.initialBalance || 100000;
  const netPnl = journalTrades.reduce((acc, t) => acc + t.pnl, 0);
  const userReturnNum = (netPnl / initialBalance) * 100;
  const userReturnStr = `${userReturnNum >= 0 ? "+" : ""}${userReturnNum.toFixed(1)}%`;

  const mean = totalTrades > 0 ? netPnl / totalTrades : 0;
  const variance =
    totalTrades > 1
      ? journalTrades.reduce((acc, t) => acc + Math.pow(t.pnl - mean, 2), 0) / (totalTrades - 1)
      : 0;
  const stdDev = Math.sqrt(variance);
  const userSharpeNum =
    stdDev > 0 ? (mean / stdDev) * Math.sqrt(252) : totalTrades > 0 && netPnl > 0 ? 2.50 : 0;
  const userSharpeStr = userSharpeNum.toFixed(2);

  const userDynamicXP = 3000 + (wins * 210) + ((totalTrades - wins) * 45);

  const rawLeaders = [
    { name: "SovereignFX", returnNum: 18.4, returnRate: "+18.4%", winRate: "76%", sharpeNum: 2.84, sharpe: "2.84", trades: 38, xp: "6,420 XP", isUser: false },
    {
      name: `${user.name} (You)`,
      returnNum: userReturnNum,
      returnRate: userReturnStr,
      winRate: userWinRateStr,
      sharpeNum: userSharpeNum,
      sharpe: userSharpeStr,
      trades: totalTrades,
      xp: `${userDynamicXP.toLocaleString("en-US")} XP`,
      isUser: true,
    },
    { name: "VortexMacro", returnNum: 12.8, returnRate: "+12.8%", winRate: "71%", sharpeNum: 2.35, sharpe: "2.35", trades: 42, xp: "5,110 XP", isUser: false },
    { name: "ApexLiquidity", returnNum: 10.2, returnRate: "+10.2%", winRate: "68%", sharpeNum: 2.12, sharpe: "2.12", trades: 29, xp: "4,200 XP", isUser: false },
    { name: "KestrelQuant", returnNum: 9.5, returnRate: "+9.5%", winRate: "65%", sharpeNum: 1.98, sharpe: "1.98", trades: 31, xp: "3,650 XP", isUser: false },
  ];

  // Re-rank based on risk-adjusted Sharpe ratio
  const sortedLeaders = [...rawLeaders]
    .sort((a, b) => b.sharpeNum - a.sharpeNum)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
    }));

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <span>Trader Performance Leaderboard</span>
          </h1>
          <p className="text-slate-400">
            Dynamically ranked by risk-adjusted return (Sharpe Ratio) and verified trade journal executions.
          </p>
        </div>

        <div className="flex bg-[#10141D] p-1 rounded-lg border border-line text-xs">
          {(["weekly", "monthly", "allTime"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded capitalize transition-colors ${
                period === p ? "btn-primary text-white font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              {p === "allTime" ? "All Time" : `${p}`}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 rounded-lg bg-trade-up/10/30 border border-trade-up/30/40 text-trade-up flex items-center gap-2 text-[11px]">
        <CheckCircle2 className="w-4 h-4 text-trade-up shrink-0" />
        <span>
          Your rankings update dynamically in real time as you log trades or close terminal paper positions.
        </span>
      </div>

      <div className="rounded bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Trader Handle</th>
              <th className="p-3">Verified Return</th>
              <th className="p-3">Win Rate</th>
              <th className="p-3">Sharpe Ratio</th>
              <th className="p-3">Total Trades</th>
              <th className="p-3 text-right">Ecosystem XP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {sortedLeaders.map((lead) => {
              return (
                <tr
                  key={lead.name}
                  className={`transition-colors ${
                    lead.isUser
                      ? "bg-[#151A24]/40 border-l-2 border-[#242B38] font-bold"
                      : "hover:bg-[#151A24]"
                  }`}
                >
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                        lead.rank === 1
                          ? "bg-amber-500 text-slate-950"
                          : lead.rank === 2
                          ? "bg-slate-300 text-slate-950"
                          : lead.rank === 3
                          ? "bg-amber-700 text-white"
                          : "text-slate-400"
                      }`}
                    >
                      {lead.rank}
                    </span>
                  </td>
                  <td className="p-3 text-white flex items-center gap-1.5">
                    <span>{lead.name}</span>
                    {lead.rank <= 3 && <Award className="w-3.5 h-3.5 text-amber-400" />}
                    {lead.isUser && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#151A24] text-accent border border-[#242B38]">
                        AUDITED
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-trade-up font-bold">{lead.returnRate}</td>
                  <td className="p-3 text-accent">{lead.winRate}</td>
                  <td className="p-3 text-slate-300">{lead.sharpe}</td>
                  <td className="p-3 text-slate-400">{lead.trades}</td>
                  <td className="p-3 text-right text-amber-300 font-semibold">{lead.xp}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}