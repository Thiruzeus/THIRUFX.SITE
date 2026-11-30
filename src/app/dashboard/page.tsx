"use client";

import React from "react";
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
  Clock,
  Award,
  Zap,
} from "lucide-react";

export default function DashboardHomePage() {
  const { user, positions, journalTrades, instruments, setAiDrawerOpen } = usePlatform();

  const totalTrades = journalTrades.length;
  const wins = journalTrades.filter((t) => t.status === "WIN").length;
  const winRate = totalTrades > 0 ? ((wins / totalTrades) * 100).toFixed(1) : "0.0";
  const netPnl = journalTrades.reduce((acc, t) => acc + t.pnl, 0);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-gradient-to-r from-[#0c1220] to-[#080d17] border border-line">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-mono text-white">
              Welcome back, {user.name}
            </h1>
            <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800 text-[10px] font-mono font-bold">
              {user.plan}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Current Market Phase: <strong className="text-emerald-400">London / New York Session Overlap</strong>. High volatility expected in EUR and Gold pairs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-950 hover:bg-sky-900 border border-sky-800/60 text-sky-300 text-xs font-mono font-semibold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Consult THIRU AI</span>
          </button>
          <Link
            href="/dashboard/terminal"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-mono font-bold shadow-md transition-all"
          >
            <Terminal className="w-4 h-4" />
            <span>Open Terminal</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0b0f19] border border-line space-y-1 font-mono">
          <span className="text-[10px] text-slate-400 uppercase">Simulated Equity</span>
          <div className="text-xl font-bold text-white">
            ${user.paperBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-emerald-400 flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3" /> +$4,095.00 (+4.1%)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f19] border border-line space-y-1 font-mono">
          <span className="text-[10px] text-slate-400 uppercase">Verified Win Rate</span>
          <div className="text-xl font-bold text-sky-400">{winRate}%</div>
          <div className="text-[10px] text-slate-500">{wins} Wins / {totalTrades - wins} Losses</div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f19] border border-line space-y-1 font-mono">
          <span className="text-[10px] text-slate-400 uppercase">Active Positions</span>
          <div className="text-xl font-bold text-white">{positions.length}</div>
          <div className="text-[10px] text-slate-400">
            Floating:{" "}
            <span className="text-emerald-400 font-bold">
              +${positions.reduce((acc, p) => acc + p.pnl, 0).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f19] border border-line space-y-1 font-mono">
          <span className="text-[10px] text-slate-400 uppercase">Trader Level & XP</span>
          <div className="text-xl font-bold text-amber-400">Level {user.level}</div>
          <div className="text-[10px] text-slate-400">{user.xp} XP Points Earned</div>
        </div>
      </div>

      {/* Main Grid: Active Positions & Watchlist Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Positions */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#0b0f19] border border-line space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="font-mono font-bold text-white text-sm flex items-center gap-2">
              <Terminal className="w-4 h-4 text-sky-400" />
              <span>Current Open Positions ({positions.length})</span>
            </h3>
            <Link
              href="/dashboard/terminal"
              className="text-xs text-sky-400 hover:text-sky-300 font-mono font-semibold"
            >
              Full Terminal View →
            </Link>
          </div>

          {positions.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs font-mono">
              No open positions. Enter the Terminal to place paper orders.
            </div>
          ) : (
            <div className="divide-y divide-line/40 font-mono text-xs">
              {positions.map((pos) => {
                const isUp = pos.pnl >= 0;
                return (
                  <div key={pos.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{pos.symbol}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                            pos.type === "BUY"
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                              : "bg-rose-950 text-rose-400 border border-rose-800"
                          }`}
                        >
                          {pos.type}
                        </span>
                        <span className="text-slate-400 text-[11px]">{pos.lots} Lots</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Open: {pos.openPrice} → Cur: {pos.currentPrice}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`font-bold ${isUp ? "text-emerald-400" : "text-rose-400"}`}>
                        {isUp ? "+" : ""}${pos.pnl.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-500">{pos.openTime}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Market Pulse */}
        <div className="p-5 rounded-xl bg-[#0b0f19] border border-line space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="font-mono font-bold text-white text-sm">Market Pulse</h3>
            <span className="text-[10px] font-mono text-emerald-400">Stream OK</span>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            {instruments.slice(0, 5).map((inst) => {
              const isPos = inst.change >= 0;
              return (
                <div key={inst.symbol} className="flex items-center justify-between p-2 rounded bg-[#07090e] border border-line/50">
                  <div>
                    <span className="font-bold text-white">{inst.symbol}</span>
                    <div className="text-[10px] text-slate-500">{inst.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-white">{inst.price.toFixed(inst.digits)}</div>
                    <div className={`text-[10px] ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPos ? "+" : ""}{inst.changePercent}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
