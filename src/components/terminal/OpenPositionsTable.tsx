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
    <div className="flex flex-col bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono">
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-[#242B38] bg-[#0B0E14] px-3 py-1.5">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("positions")}
            className={`px-3 py-1 text-[11px] font-semibold rounded transition-colors ${
              activeTab === "positions"
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
            }`}
          >
            Open Positions ({positions.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1 text-[11px] font-semibold rounded transition-colors ${
              activeTab === "history"
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
            }`}
          >
            Closed Trade History ({journalTrades.length})
          </button>
        </div>

        <div className="text-[10px] text-[#8B95A7] hidden sm:flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-trade-up"></span>
          <span>Zero-Latency Execution Desk</span>
        </div>
      </div>

      {/* Content */}
      <div className="overflow-x-auto min-h-[140px] max-h-[220px] overflow-y-auto tabular-nums">
        {activeTab === "positions" ? (
          positions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-[#8B95A7] space-y-1">
              <ShieldCheck className="w-6 h-6 text-[#8B95A7]/60" />
              <p>No active positions. Execute a BUY or SELL from the terminal order ticket.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase">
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
              <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
                {positions.map((pos) => {
                  const isUp = pos.pnl >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-[#151A24] transition-colors">
                      <td className="p-2.5 text-[#8B95A7]">{pos.id}</td>
                      <td className="p-2.5 font-bold text-[#E8EDF5]">{pos.symbol}</td>
                      <td className="p-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            pos.type === "BUY"
                              ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                              : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                          }`}
                        >
                          {pos.type}
                        </span>
                      </td>
                      <td className="p-2.5 text-[#E8EDF5] font-bold">{pos.lots}</td>
                      <td className="p-2.5 text-[#8B95A7]">{pos.openPrice}</td>
                      <td className="p-2.5 text-[#8B95A7]">{pos.currentPrice}</td>
                      <td className="p-2.5 text-[#8B95A7] text-[10px]">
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
                          className="px-2 py-1 bg-[#151A24] hover:bg-trade-down hover:text-white text-[#E8EDF5] rounded text-[10px] font-semibold border border-[#242B38] transition-colors"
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
            <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase">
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
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {journalTrades.map((t) => (
                <tr key={t.id} className="hover:bg-[#151A24] transition-colors">
                  <td className="p-2.5 text-[#8B95A7]">{t.date}</td>
                  <td className="p-2.5 font-bold text-[#E8EDF5]">{t.symbol}</td>
                  <td className="p-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        t.type === "BUY"
                          ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                          : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                      }`}
                    >
                      {t.type}
                    </span>
                  </td>
                  <td className="p-2.5 text-[#E8EDF5] font-bold">{t.lots}</td>
                  <td className="p-2.5 text-[#8B95A7]">{t.entryPrice}</td>
                  <td className="p-2.5 text-[#8B95A7]">{t.exitPrice}</td>
                  <td className="p-2.5 text-[#8B95A7]">{t.strategy}</td>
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
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#10141D] border border-[#242B38] rounded p-5 space-y-4 shadow-2xl relative font-mono text-xs">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-2.5">
              <div className="flex items-center gap-2 text-[#E8EDF5] font-bold">
                <AlertCircle className="w-4 h-4 text-accent" />
                <span>Confirm Close Position</span>
              </div>
              <button
                onClick={() => setPendingClosePos(null)}
                className="text-[#8B95A7] hover:text-[#E8EDF5] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 bg-[#151A24] p-3 rounded border border-[#242B38]">
              <div className="flex justify-between">
                <span className="text-[#8B95A7]">Order ID:</span>
                <span className="text-[#E8EDF5] font-bold">{pendingClosePos.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B95A7]">Instrument & Side:</span>
                <span className="text-[#E8EDF5] font-bold">
                  {pendingClosePos.type} {pendingClosePos.lots} Lots {pendingClosePos.symbol}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B95A7]">Open Price:</span>
                <span className="text-[#E8EDF5]">{pendingClosePos.openPrice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B95A7]">Current Market Bid/Ask:</span>
                <span className="text-[#E8EDF5]">{pendingClosePos.currentPrice}</span>
              </div>
              <div className="flex justify-between border-t border-[#242B38] pt-1.5">
                <span className="text-[#8B95A7]">Estimated Realized P&L:</span>
                <span
                  className={`font-bold ${
                    pendingClosePos.pnl >= 0 ? "text-trade-up" : "text-trade-down"
                  }`}
                >
                  {pendingClosePos.pnl >= 0 ? "+" : ""}${pendingClosePos.pnl.toFixed(2)}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#8B95A7] leading-relaxed">
              This simulated market order will be closed immediately. Realized return will be credited to paper equity and archived to your trading journal.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPendingClosePos(null)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={confirmClose}
                className="btn-primary px-3 py-1.5 text-xs font-bold"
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