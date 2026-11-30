"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { X, TrendingUp, TrendingDown, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function OpenPositionsTable() {
  const { positions, closePosition, journalTrades } = usePlatform();
  const [activeTab, setActiveTab] = useState<"positions" | "history">("positions");

  return (
    <div className="flex flex-col bg-[#0b0f19] border border-line rounded-lg overflow-hidden text-xs">
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-line bg-[#0e1320] px-3 py-1.5">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("positions")}
            className={`px-3 py-1 font-mono text-[11px] font-semibold rounded transition-colors ${
              activeTab === "positions"
                ? "bg-sky-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Open Positions ({positions.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1 font-mono text-[11px] font-semibold rounded transition-colors ${
              activeTab === "history"
                ? "bg-sky-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Closed Trade History ({journalTrades.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="overflow-x-auto min-h-[140px] max-h-[220px] overflow-y-auto">
        {activeTab === "positions" ? (
          positions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-slate-500 space-y-1">
              <ShieldCheck className="w-6 h-6 text-slate-600" />
              <p>No active positions. Execute a BUY or SELL from the terminal order ticket.</p>
            </div>
          ) : (
            <table className="w-full text-left font-mono">
              <thead className="bg-[#090d16] text-[10px] text-slate-400 border-b border-line uppercase">
                <tr>
                  <th className="p-2.5">ID</th>
                  <th className="p-2.5">Symbol</th>
                  <th className="p-2.5">Side</th>
                  <th className="p-2.5">Lots</th>
                  <th className="p-2.5">Entry</th>
                  <th className="p-2.5">Current</th>
                  <th className="p-2.5">SL / TP</th>
                  <th className="p-2.5">Floating P&L</th>
                  <th className="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/40 text-[11px]">
                {positions.map((pos) => {
                  const isUp = pos.pnl >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-[#121824] transition-colors">
                      <td className="p-2.5 text-slate-400">{pos.id}</td>
                      <td className="p-2.5 font-bold text-white">{pos.symbol}</td>
                      <td className="p-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            pos.type === "BUY"
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                              : "bg-rose-950 text-rose-400 border border-rose-800"
                          }`}
                        >
                          {pos.type}
                        </span>
                      </td>
                      <td className="p-2.5 text-white">{pos.lots}</td>
                      <td className="p-2.5 text-slate-300">{pos.openPrice}</td>
                      <td className="p-2.5 text-slate-300">{pos.currentPrice}</td>
                      <td className="p-2.5 text-slate-400 text-[10px]">
                        {pos.sl || "--"} / {pos.tp || "--"}
                      </td>
                      <td className="p-2.5 font-bold">
                        <span className={isUp ? "text-emerald-400" : "text-rose-400"}>
                          {isUp ? "+" : ""}${pos.pnl.toFixed(2)}
                        </span>
                      </td>
                      <td className="p-2.5 text-right">
                        <button
                          onClick={() => closePosition(pos.id)}
                          className="px-2 py-1 bg-slate-800 hover:bg-rose-900/80 hover:text-rose-300 text-slate-300 rounded text-[10px] font-semibold border border-line transition-colors"
                        >
                          Close Pos
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : (
          <table className="w-full text-left font-mono">
            <thead className="bg-[#090d16] text-[10px] text-slate-400 border-b border-line uppercase">
              <tr>
                <th className="p-2.5">Date</th>
                <th className="p-2.5">Symbol</th>
                <th className="p-2.5">Side</th>
                <th className="p-2.5">Lots</th>
                <th className="p-2.5">Entry / Exit</th>
                <th className="p-2.5">Strategy</th>
                <th className="p-2.5 text-right">Realized P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/40 text-[11px]">
              {journalTrades.map((trade) => {
                const isWin = trade.status === "WIN";
                return (
                  <tr key={trade.id} className="hover:bg-[#121824] transition-colors">
                    <td className="p-2.5 text-slate-400">{trade.date}</td>
                    <td className="p-2.5 font-bold text-white">{trade.symbol}</td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          trade.type === "BUY" ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {trade.type}
                      </span>
                    </td>
                    <td className="p-2.5 text-white">{trade.lots}</td>
                    <td className="p-2.5 text-slate-300">
                      {trade.entryPrice} → {trade.exitPrice}
                    </td>
                    <td className="p-2.5 text-slate-400">{trade.strategy}</td>
                    <td className="p-2.5 text-right font-bold">
                      <span className={isWin ? "text-emerald-400" : "text-rose-400"}>
                        {trade.pnl >= 0 ? "+" : ""}${trade.pnl.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
