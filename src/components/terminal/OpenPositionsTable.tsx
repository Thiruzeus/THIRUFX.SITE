"use client";

import React, { useState } from "react";
import { usePlatform, Position } from "@/context/PlatformContext";
import { ShieldCheck, AlertCircle, X, Check } from "lucide-react";

export default function OpenPositionsTable() {
  const { positions, closePosition, journalTrades } = usePlatform();
  const [activeTab, setActiveTab] = useState<"positions" | "history">("positions");
  const [pendingClosePos, setPendingClosePos] = useState<Position | null>(null);

  const confirmClose = () => {
    if (pendingClosePos) {
      closePosition(pendingClosePos.id);
      setPendingClosePos(null);
    }
  };

  return (
    <div className="flex flex-col bg-surface-1 border border-line rounded-sm overflow-hidden text-xs font-mono">
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-line bg-surface-2 px-3 py-1.5">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("positions")}
            className={`px-3 py-1 text-[11px] font-semibold rounded-sm transition-colors ${
              activeTab === "positions"
                ? "bg-accent text-accent-ink font-bold"
                : "text-muted hover:text-text hover:bg-surface-3"
            }`}
          >
            Open Positions ({positions.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1 text-[11px] font-semibold rounded-sm transition-colors ${
              activeTab === "history"
                ? "bg-accent text-accent-ink font-bold"
                : "text-muted hover:text-text hover:bg-surface-3"
            }`}
          >
            Closed Trade History ({journalTrades.length})
          </button>
        </div>

        <div className="text-[10px] text-muted hidden sm:flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span>Paper Execution Desk</span>
        </div>
      </div>

      {/* Content */}
      <div className="overflow-x-auto min-h-[140px] max-h-[220px] overflow-y-auto tabular-nums">
        {activeTab === "positions" ? (
          positions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-muted space-y-1">
              <ShieldCheck className="w-6 h-6 text-muted/60" />
              <p>No active positions. Execute a BUY or SELL from the terminal order ticket.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-surface-2 text-[10px] text-muted border-b border-line uppercase">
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
                    <tr key={pos.id} className="hover:bg-surface-2 transition-colors">
                      <td className="p-2.5 text-muted">{pos.id}</td>
                      <td className="p-2.5 font-bold text-text">{pos.symbol}</td>
                      <td className="p-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded-sm text-[10px] font-bold ${
                            pos.type === "BUY"
                              ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                              : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                          }`}
                        >
                          {pos.type}
                        </span>
                      </td>
                      <td className="p-2.5 text-text font-bold">{pos.lots}</td>
                      <td className="p-2.5 text-text-2">{pos.openPrice}</td>
                      <td className="p-2.5 text-text-2">{pos.currentPrice}</td>
                      <td className="p-2.5 text-muted text-[10px]">
                        {pos.sl || "--"} / {pos.tp || "--"}
                      </td>
                      <td className="p-2.5 font-bold">
                        <span className={isUp ? "text-trade-up" : "text-trade-down"}>
                          {isUp ? "+" : ""}${pos.pnl.toFixed(2)}
                        </span>
                      </td>
                      <td className="p-2.5 text-right">
                        <button
                          onClick={() => setPendingClosePos(pos)}
                          className="px-2 py-1 bg-surface-2 hover:bg-trade-down hover:text-accent-ink text-text-2 rounded-sm text-[10px] font-semibold border border-line transition-colors"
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
          <table className="w-full text-left">
            <thead className="bg-surface-2 text-[10px] text-muted border-b border-line uppercase">
              <tr>
                <th className="p-2.5">Date</th>
                <th className="p-2.5">Symbol</th>
                <th className="p-2.5">Side</th>
                <th className="p-2.5">Lots</th>
                <th className="p-2.5">Entry</th>
                <th className="p-2.5">Exit</th>
                <th className="p-2.5">Strategy</th>
                <th className="p-2.5 text-right">Realized P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/40 text-[11px]">
              {journalTrades.map((t) => (
                <tr key={t.id} className="hover:bg-surface-2 transition-colors">
                  <td className="p-2.5 text-muted">{t.date}</td>
                  <td className="p-2.5 font-bold text-text">{t.symbol}</td>
                  <td className="p-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded-sm text-[10px] font-bold ${
                        t.type === "BUY"
                          ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                          : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                      }`}
                    >
                      {t.type}
                    </span>
                  </td>
                  <td className="p-2.5 text-text font-bold">{t.lots}</td>
                  <td className="p-2.5 text-text-2">{t.entryPrice}</td>
                  <td className="p-2.5 text-text-2">{t.exitPrice}</td>
                  <td className="p-2.5 text-muted">{t.strategy}</td>
                  <td className="p-2.5 text-right font-bold">
                    <span className={t.pnl >= 0 ? "text-trade-up" : "text-trade-down"}>
                      {t.pnl >= 0 ? "+" : ""}${t.pnl.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Close Position Confirmation Modal */}
      {pendingClosePos && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-surface-1 border border-line rounded-sm p-5 space-y-4 shadow-2xl relative font-mono text-xs">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <div className="flex items-center gap-2 text-text font-bold">
                <AlertCircle className="w-4 h-4 text-accent" />
                <span>Confirm Close Position</span>
              </div>
              <button
                onClick={() => setPendingClosePos(null)}
                className="text-muted hover:text-text p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 bg-surface-2 p-3 rounded-sm border border-line">
              <div className="flex justify-between">
                <span className="text-muted">Order ID:</span>
                <span className="text-text font-bold">{pendingClosePos.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Instrument & Side:</span>
                <span className="text-text font-bold">
                  {pendingClosePos.type} {pendingClosePos.lots} Lots {pendingClosePos.symbol}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Open Price:</span>
                <span className="text-text">{pendingClosePos.openPrice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Current Market Bid/Ask:</span>
                <span className="text-text">{pendingClosePos.currentPrice}</span>
              </div>
              <div className="flex justify-between border-t border-line/50 pt-1.5">
                <span className="text-muted">Estimated Realized P&L:</span>
                <span
                  className={`font-bold ${
                    pendingClosePos.pnl >= 0 ? "text-trade-up" : "text-trade-down"
                  }`}
                >
                  {pendingClosePos.pnl >= 0 ? "+" : ""}${pendingClosePos.pnl.toFixed(2)}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-muted leading-relaxed">
              This simulated market order will be closed immediately. Realized return will be credited to paper equity and archived to your trading journal.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPendingClosePos(null)}
                className="px-3 py-1.5 rounded-sm bg-surface-2 hover:bg-surface-3 text-muted hover:text-text text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmClose}
                className="btn-primary px-3 py-1.5 text-xs font-bold transition-colors"
              >
                Confirm Close Trade
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}