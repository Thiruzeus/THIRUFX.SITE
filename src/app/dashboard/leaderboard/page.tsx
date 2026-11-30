"use client";

import React, { useState } from "react";
import { Trophy, Award, TrendingUp, ShieldCheck } from "lucide-react";

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<"weekly" | "monthly" | "allTime">("weekly");

  const leaders = [
    { rank: 1, name: "SovereignFX", returnRate: "+18.4%", winRate: "76%", sharpe: "2.84", trades: 38, xp: "6,420 XP" },
    { rank: 2, name: "Thirumalai (You)", returnRate: "+14.1%", winRate: "75%", sharpe: "2.61", trades: 24, xp: "3,840 XP" },
    { rank: 3, name: "VortexMacro", returnRate: "+12.8%", winRate: "71%", sharpe: "2.35", trades: 42, xp: "5,110 XP" },
    { rank: 4, name: "ApexLiquidity", returnRate: "+10.2%", winRate: "68%", sharpe: "2.12", trades: 29, xp: "4,200 XP" },
    { rank: 5, name: "KestrelQuant", returnRate: "+9.5%", winRate: "65%", sharpe: "1.98", trades: 31, xp: "3,650 XP" },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <span>Trader Performance Leaderboard</span>
          </h1>
          <p className="text-slate-400">Ranked by risk-adjusted return (Sharpe Ratio) and verified journal performance.</p>
        </div>

        <div className="flex bg-[#0d121e] p-1 rounded-lg border border-line text-xs">
          {(["weekly", "monthly", "allTime"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded capitalize transition-colors ${
                period === p ? "bg-sky-600 text-white font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              {p === "allTime" ? "All Time" : `${p}`}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Trader Handle</th>
              <th className="p-3">Simulated Return</th>
              <th className="p-3">Win Rate</th>
              <th className="p-3">Sharpe Ratio</th>
              <th className="p-3">Total Trades</th>
              <th className="p-3 text-right">Ecosystem XP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {leaders.map((lead) => {
              const isUser = lead.name.includes("You");
              return (
                <tr
                  key={lead.rank}
                  className={`transition-colors ${
                    isUser ? "bg-sky-950/40 border-l-2 border-sky-400 font-bold" : "hover:bg-[#121824]"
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
                  </td>
                  <td className="p-3 text-emerald-400 font-bold">{lead.returnRate}</td>
                  <td className="p-3 text-sky-400">{lead.winRate}</td>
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
