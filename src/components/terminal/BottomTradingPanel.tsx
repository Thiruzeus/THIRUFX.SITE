"use client";

import React, { useState } from "react";
import { usePlatform, Position, JournalTrade } from "@/context/PlatformContext";
import { ShieldCheck, X, Check, Clock, DollarSign, Activity, FileText } from "lucide-react";

export type BottomPanelTab =
  | "positions"
  | "orders"
  | "order_history"
  | "trade_history"
  | "account_summary"
  | "executions"
  | "transaction_history";

export default function BottomTradingPanel() {
  const { positions, closePosition, journalTrades, user, instruments, isSimulationMode } = usePlatform();
  const [activeTab, setActiveTab] = useState<BottomPanelTab>("positions");
  const [pendingClosePos, setPendingClosePos] = useState<Position | null>(null);

  const confirmClose = () => {
    if (pendingClosePos) {
      closePosition(pendingClosePos.id);
      setPendingClosePos(null);
    }
  };

  // Calculate live floating P&L
  const totalFloatingPnl = positions.reduce((acc, p) => acc + (p.pnl || 0), 0);
  const totalMarginUsed = positions.reduce((acc, p) => acc + p.lots * 1000, 0);
  const equity = user.paperBalance + totalFloatingPnl;
  const freeMargin = equity - totalMarginUsed;
  const marginLevel = totalMarginUsed > 0 ? ((equity / totalMarginUsed) * 100).toFixed(1) : "N/A";

  const tabs: { id: BottomPanelTab; label: string; count?: number }[] = [
    { id: "positions", label: "Positions", count: positions.length },
    { id: "orders", label: "Working Orders", count: 0 },
    { id: "order_history", label: "Order History", count: positions.length + journalTrades.length },
    { id: "trade_history", label: "Trade History", count: journalTrades.length },
    { id: "account_summary", label: "Account Summary" },
    { id: "executions", label: "Executions", count: positions.length + journalTrades.length },
    { id: "transaction_history", label: "Transaction History" },
  ];

  return (
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono select-none">
      {/* Header Tabs & Mode Tag */}
      <div className="flex items-center justify-between border-b border-[#242B38] bg-[#0B0E14] px-2 py-1.5 shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1">
          {tabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  isActive
                    ? "bg-accent text-white font-bold"
                    : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
                }`}
              >
                <span>{t.label}</span>
                {t.count !== undefined && (
                  <span
                    className={`text-[9px] px-1 py-0.2 rounded ${
                      isActive ? "bg-white/20 text-white" : "bg-[#151A24] text-[#8B95A7]"
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Account Mode Distinction */}
        <div className="hidden sm:flex items-center gap-3 text-[10px] tabular-nums pl-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#151A24] border border-[#242B38]">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="font-bold text-accent">PAPER TRADING ACCOUNT</span>
          </div>

          <div className="flex items-center gap-2 text-[#8B95A7]">
            <span>
              Eq: <span className="text-[#E8EDF5] font-bold">${equity.toFixed(2)}</span>
            </span>
            <span>
              P&L:{" "}
              <span
                className={`font-bold ${
                  totalFloatingPnl >= 0 ? "text-trade-up" : "text-trade-down"
                }`}
              >
                {totalFloatingPnl >= 0 ? "+" : ""}${totalFloatingPnl.toFixed(2)}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Tab Views */}
      <div className="flex-1 overflow-x-auto overflow-y-auto tabular-nums min-h-0">
        {/* 1. POSITIONS */}
        {activeTab === "positions" && (
          positions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-[#8B95A7] space-y-1">
              <ShieldCheck className="w-6 h-6 text-[#8B95A7]/60" />
              <p>No open positions. Use the order ticket on the right to enter a position.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
                <tr>
                  <th className="p-2">ID</th>
                  <th className="p-2">Symbol</th>
                  <th className="p-2">Side</th>
                  <th className="p-2">Quantity</th>
                  <th className="p-2">Entry Price</th>
                  <th className="p-2">Current Price</th>
                  <th className="p-2">SL / TP</th>
                  <th className="p-2">Commission</th>
                  <th className="p-2">Floating P&L</th>
                  <th className="p-2">Status</th>
                  <th className="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
                {positions.map((pos) => {
                  const isUp = pos.pnl >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-[#151A24] transition-colors">
                      <td className="p-2 text-[#8B95A7]">{pos.id}</td>
                      <td className="p-2 font-bold text-[#E8EDF5]">{pos.symbol}</td>
                      <td className="p-2">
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
                      <td className="p-2 text-[#E8EDF5] font-bold">{pos.lots}</td>
                      <td className="p-2 text-[#8B95A7]">{pos.openPrice}</td>
                      <td className="p-2 text-[#8B95A7]">{pos.currentPrice}</td>
                      <td className="p-2 text-[#8B95A7] text-[10px]">
                        {pos.sl || "--"} / {pos.tp || "--"}
                      </td>
                      <td className="p-2 text-[#8B95A7]">$0.00</td>
                      <td className="p-2 font-bold">
                        <span className={isUp ? "text-trade-up" : "text-trade-down"}>
                          {isUp ? "+" : ""}${pos.pnl.toFixed(2)}
                        </span>
                      </td>
                      <td className="p-2 text-[#8B95A7]">OPEN</td>
                      <td className="p-2 text-right">
                        <button
                          onClick={() => setPendingClosePos(pos)}
                          className="px-2 py-0.5 rounded bg-trade-down/10 text-trade-down hover:bg-trade-down hover:text-white transition-colors text-[10px] font-bold border border-trade-down/30"
                        >
                          Close
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        )}

        {/* 2. WORKING ORDERS */}
        {activeTab === "orders" && (
          <div className="flex flex-col items-center justify-center p-8 text-[#8B95A7] space-y-1">
            <Clock className="w-6 h-6 text-[#8B95A7]/60" />
            <p>No active working limit or stop orders.</p>
          </div>
        )}

        {/* 3. ORDER HISTORY */}
        {activeTab === "order_history" && (
          <table className="w-full text-left">
            <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
              <tr>
                <th className="p-2">Order ID</th>
                <th className="p-2">Symbol</th>
                <th className="p-2">Type</th>
                <th className="p-2">Side</th>
                <th className="p-2">Lots</th>
                <th className="p-2">Price</th>
                <th className="p-2">Status</th>
                <th className="p-2">Account</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {positions.map((p) => (
                <tr key={`ord-${p.id}`} className="hover:bg-[#151A24] transition-colors">
                  <td className="p-2 text-[#8B95A7]">ORD-{p.id}</td>
                  <td className="p-2 font-bold text-[#E8EDF5]">{p.symbol}</td>
                  <td className="p-2 text-[#8B95A7]">MARKET</td>
                  <td className="p-2 font-semibold text-trade-up">{p.type}</td>
                  <td className="p-2 text-[#E8EDF5]">{p.lots}</td>
                  <td className="p-2 text-[#8B95A7]">{p.openPrice}</td>
                  <td className="p-2 text-trade-up font-bold">FILLED</td>
                  <td className="p-2 text-[#8B95A7]">PAPER</td>
                </tr>
              ))}
              {journalTrades.map((t) => (
                <tr key={`ord-hist-${t.id}`} className="hover:bg-[#151A24] transition-colors">
                  <td className="p-2 text-[#8B95A7]">{t.id}</td>
                  <td className="p-2 font-bold text-[#E8EDF5]">{t.symbol}</td>
                  <td className="p-2 text-[#8B95A7]">MARKET</td>
                  <td className={`p-2 font-semibold ${t.type === "BUY" ? "text-trade-up" : "text-trade-down"}`}>
                    {t.type}
                  </td>
                  <td className="p-2 text-[#E8EDF5]">{t.lots}</td>
                  <td className="p-2 text-[#8B95A7]">{t.entryPrice}</td>
                  <td className="p-2 text-[#8B95A7]">CLOSED</td>
                  <td className="p-2 text-[#8B95A7]">PAPER</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 4. TRADE HISTORY */}
        {activeTab === "trade_history" && (
          <table className="w-full text-left">
            <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
              <tr>
                <th className="p-2">Trade ID</th>
                <th className="p-2">Symbol</th>
                <th className="p-2">Side</th>
                <th className="p-2">Lots</th>
                <th className="p-2">Entry</th>
                <th className="p-2">Exit</th>
                <th className="p-2">Date</th>
                <th className="p-2">Realized P&L</th>
                <th className="p-2">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {journalTrades.map((trade) => {
                const isWin = trade.status === "WIN";
                return (
                  <tr key={trade.id} className="hover:bg-[#151A24] transition-colors">
                    <td className="p-2 text-[#8B95A7]">{trade.id}</td>
                    <td className="p-2 font-bold text-[#E8EDF5]">{trade.symbol}</td>
                    <td className="p-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          trade.type === "BUY"
                            ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                            : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                        }`}
                      >
                        {trade.type}
                      </span>
                    </td>
                    <td className="p-2 text-[#E8EDF5] font-bold">{trade.lots}</td>
                    <td className="p-2 text-[#8B95A7]">{trade.entryPrice}</td>
                    <td className="p-2 text-[#8B95A7]">{trade.exitPrice}</td>
                    <td className="p-2 text-[#8B95A7]">{trade.date}</td>
                    <td className={`p-2 font-bold ${isWin ? "text-trade-up" : "text-trade-down"}`}>
                      {isWin ? "+" : ""}${trade.pnl.toFixed(2)}
                    </td>
                    <td className="p-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          isWin
                            ? "bg-trade-up text-white"
                            : trade.status === "LOSS"
                            ? "bg-trade-down text-white"
                            : "bg-slate-700 text-white"
                        }`}
                      >
                        {trade.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* 5. ACCOUNT SUMMARY */}
        {activeTab === "account_summary" && (
          <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-3 rounded bg-[#151A24] border border-[#242B38] space-y-1">
              <span className="text-[10px] text-[#8B95A7] uppercase block">Balance</span>
              <span className="text-base font-bold text-[#E8EDF5]">
                ${user.paperBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-3 rounded bg-[#151A24] border border-[#242B38] space-y-1">
              <span className="text-[10px] text-[#8B95A7] uppercase block">Equity</span>
              <span className="text-base font-bold text-[#E8EDF5]">
                ${equity.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-3 rounded bg-[#151A24] border border-[#242B38] space-y-1">
              <span className="text-[10px] text-[#8B95A7] uppercase block">Margin Used</span>
              <span className="text-base font-bold text-[#E8EDF5]">${totalMarginUsed.toFixed(2)}</span>
            </div>
            <div className="p-3 rounded bg-[#151A24] border border-[#242B38] space-y-1">
              <span className="text-[10px] text-[#8B95A7] uppercase block">Margin Level %</span>
              <span className="text-base font-bold text-accent">{marginLevel}%</span>
            </div>
          </div>
        )}

        {/* 6. EXECUTIONS */}
        {activeTab === "executions" && (
          <table className="w-full text-left">
            <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
              <tr>
                <th className="p-2">Fill ID</th>
                <th className="p-2">Symbol</th>
                <th className="p-2">Side</th>
                <th className="p-2">Fill Price</th>
                <th className="p-2">Quantity</th>
                <th className="p-2">Fee / Comm</th>
                <th className="p-2">Exchange Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {positions.map((p) => (
                <tr key={`exec-${p.id}`} className="hover:bg-[#151A24] transition-colors">
                  <td className="p-2 text-[#8B95A7]">EXEC-{p.id}</td>
                  <td className="p-2 font-bold text-[#E8EDF5]">{p.symbol}</td>
                  <td className="p-2 font-semibold text-trade-up">{p.type}</td>
                  <td className="p-2 text-[#E8EDF5]">{p.openPrice}</td>
                  <td className="p-2 text-[#E8EDF5]">{p.lots}</td>
                  <td className="p-2 text-[#8B95A7]">$0.00</td>
                  <td className="p-2 text-[#8B95A7]">{p.openTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 7. TRANSACTION HISTORY */}
        {activeTab === "transaction_history" && (
          <table className="w-full text-left">
            <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
              <tr>
                <th className="p-2">Tx ID</th>
                <th className="p-2">Type</th>
                <th className="p-2">Amount</th>
                <th className="p-2">Balance After</th>
                <th className="p-2">Note</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              <tr className="hover:bg-[#151A24] transition-colors">
                <td className="p-2 text-[#8B95A7]">TX-INITIAL</td>
                <td className="p-2 text-trade-up font-bold">PAPER DEPOSIT</td>
                <td className="p-2 text-trade-up font-bold">+$100,000.00</td>
                <td className="p-2 text-[#E8EDF5]">$100,000.00</td>
                <td className="p-2 text-[#8B95A7]">Initial Simulation Balance Allocation</td>
                <td className="p-2 text-trade-up font-bold">SETTLED</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>

      {/* Confirmation Modal for Closing Position */}
      {pendingClosePos && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded-lg max-w-sm w-full p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
              <span className="font-bold text-[#E8EDF5] text-sm uppercase">Close Position</span>
              <button onClick={() => setPendingClosePos(null)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p className="text-[#8B95A7]">
                Are you sure you want to close position{" "}
                <span className="font-bold text-[#E8EDF5]">{pendingClosePos.id}</span> (
                {pendingClosePos.symbol} {pendingClosePos.type} {pendingClosePos.lots} Lots)?
              </p>
              <div className="p-2 rounded bg-[#151A24] border border-[#242B38] flex justify-between">
                <span className="text-[#8B95A7]">Realized P&L:</span>
                <span
                  className={`font-bold ${
                    pendingClosePos.pnl >= 0 ? "text-trade-up" : "text-trade-down"
                  }`}
                >
                  {pendingClosePos.pnl >= 0 ? "+" : ""}${pendingClosePos.pnl.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPendingClosePos(null)}
                className="px-3 py-1.5 rounded bg-[#151A24] text-[#8B95A7] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmClose}
                className="btn-primary px-4 py-1.5 text-xs font-bold"
              >
                Confirm Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
