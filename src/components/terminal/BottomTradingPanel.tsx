"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { ExecutionPosition } from "@/services/execution/types";
import {
  ShieldCheck,
  X,
  Clock,
  Edit3,
  RotateCcw,
} from "lucide-react";

export type BottomPanelTab =
  | "positions"
  | "orders"
  | "order_history"
  | "trade_history"
  | "account_summary"
  | "executions"
  | "transaction_history";

export default function BottomTradingPanel() {
  const {
    accountMode,
    setAccountMode,
    accountSummary,
    execPositions,
    workingOrders,
    orderHistory,
    executions,
    closedTrades,
    transactions,
    modifyExecPosition,
    closeExecPosition,
    cancelWorkingOrder,
    resetPaperAccount,
    setPaperCommission,
    setPaperLeverage,
    mt5Status,
    setActiveSymbol,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<BottomPanelTab>("positions");
  const [pendingClosePos, setPendingClosePos] = useState<ExecutionPosition | null>(null);
  const [editingPos, setEditingPos] = useState<ExecutionPosition | null>(null);
  const [editSlStr, setEditSlStr] = useState("");
  const [editTpStr, setEditTpStr] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const handleConfirmClose = async () => {
    if (!pendingClosePos) return;
    const res = await closeExecPosition(pendingClosePos.id);
    setActionMsg(res.message);
    setTimeout(() => setActionMsg(null), 4000);
    setPendingClosePos(null);
  };

  const handleSaveSlTp = async () => {
    if (!editingPos) return;
    const slVal = editSlStr.trim() ? parseFloat(editSlStr) : null;
    const tpVal = editTpStr.trim() ? parseFloat(editTpStr) : null;
    const res = await modifyExecPosition(editingPos.id, slVal, tpVal);
    setActionMsg(res.message);
    setTimeout(() => setActionMsg(null), 4000);
    setEditingPos(null);
  };

  const tabs: { id: BottomPanelTab; label: string; count?: number }[] = [
    { id: "positions", label: "Positions", count: execPositions.length },
    { id: "orders", label: "Working Orders", count: workingOrders.length },
    { id: "order_history", label: "Order History", count: orderHistory.length },
    { id: "trade_history", label: "Trade History", count: closedTrades.length },
    { id: "account_summary", label: "Account Summary" },
    { id: "executions", label: "Executions", count: executions.length },
    { id: "transaction_history", label: "Transactions", count: transactions.length },
  ];

  return (
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono select-none">
      {/* Header Tabs & Account Strip */}
      <div className="flex items-center justify-between border-b border-[#242B38] bg-[#0B0E14] px-2 py-1 shrink-0 overflow-x-auto no-scrollbar gap-2">
        <div className="flex items-center gap-1">
          {tabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-2 py-1 text-[10px] font-semibold rounded transition-colors whitespace-nowrap flex items-center gap-1 ${
                  isActive
                    ? "bg-accent text-white font-bold"
                    : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
                }`}
              >
                <span>{t.label}</span>
                {t.count !== undefined && (
                  <span
                    className={`text-[9px] px-1 rounded ${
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

        {/* Account Mode + Metrics */}
        <div className="hidden lg:flex items-center gap-2.5 text-[10px] tabular-nums shrink-0">
          {actionMsg && (
            <span className="text-trade-warn font-semibold max-w-[220px] truncate">
              {actionMsg}
            </span>
          )}
          <div className="flex items-center bg-[#151A24] p-0.5 rounded border border-[#242B38]">
            <button
              onClick={() => setAccountMode("PAPER")}
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                accountMode === "PAPER" ? "bg-accent text-white" : "text-[#8B95A7]"
              }`}
            >
              PAPER
            </button>
            <button
              onClick={() => setAccountMode("LIVE_MT5")}
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                accountMode === "LIVE_MT5" ? "bg-trade-up text-black" : "text-[#8B95A7]"
              }`}
            >
              LIVE MT5 {mt5Status.connected ? "●" : "○"}
            </button>
          </div>
          <span className="text-[#8B95A7]">
            Bal: <span className="text-[#E8EDF5] font-bold">${accountSummary.balance.toFixed(2)}</span>
          </span>
          <span className="text-[#8B95A7]">
            Eq: <span className="text-[#E8EDF5] font-bold">${accountSummary.equity.toFixed(2)}</span>
          </span>
          <span className="text-[#8B95A7]">
            Float:{" "}
            <span
              className={`font-bold ${
                accountSummary.floatingPnl >= 0 ? "text-trade-up" : "text-trade-down"
              }`}
            >
              {accountSummary.floatingPnl >= 0 ? "+" : ""}${accountSummary.floatingPnl.toFixed(2)}
            </span>
          </span>
        </div>
      </div>

      {/* Main Tab Views */}
      <div className="flex-1 overflow-x-auto overflow-y-auto tabular-nums min-h-0">
        {/* 1. POSITIONS */}
        {activeTab === "positions" && (
          execPositions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-[#8B95A7] space-y-1">
              <ShieldCheck className="w-5 h-5 text-[#8B95A7]/60" />
              <p className="text-[11px]">
                No open positions on {accountSummary.accountLabel}.
              </p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
                <tr>
                  <th className="p-2">ID</th>
                  <th className="p-2">Account</th>
                  <th className="p-2">Symbol</th>
                  <th className="p-2">Side</th>
                  <th className="p-2">Lots</th>
                  <th className="p-2">Entry</th>
                  <th className="p-2">Current</th>
                  <th className="p-2">SL / TP</th>
                  <th className="p-2">Comm</th>
                  <th className="p-2">Margin</th>
                  <th className="p-2">Floating P&L</th>
                  <th className="p-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
                {execPositions.map((pos) => {
                  const isUp = pos.pnl >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-[#151A24] transition-colors">
                      <td className="p-2 text-[#8B95A7] text-[10px]">{pos.id}</td>
                      <td className="p-2">
                        <span
                          className={`text-[9px] px-1 py-0.5 rounded font-bold ${
                            pos.accountMode === "LIVE_MT5"
                              ? "bg-trade-up/15 text-trade-up"
                              : "bg-accent/15 text-accent"
                          }`}
                        >
                          {pos.accountMode}
                        </span>
                      </td>
                      <td
                        onClick={() => setActiveSymbol(pos.symbol)}
                        className="p-2 font-bold text-[#E8EDF5] cursor-pointer hover:text-accent"
                      >
                        {pos.symbol}
                      </td>
                      <td className="p-2">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            pos.side === "BUY"
                              ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                              : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                          }`}
                        >
                          {pos.side}
                        </span>
                      </td>
                      <td className="p-2 text-[#E8EDF5] font-bold">{pos.volume}</td>
                      <td className="p-2 text-[#8B95A7]">{pos.openPrice}</td>
                      <td className="p-2 text-[#E8EDF5]">{pos.currentPrice}</td>
                      <td className="p-2 text-[#8B95A7] text-[10px]">
                        {pos.sl || "--"} / {pos.tp || "--"}
                      </td>
                      <td className="p-2 text-[#8B95A7]">${pos.commission.toFixed(2)}</td>
                      <td className="p-2 text-[#8B95A7]">${pos.marginUsed.toFixed(2)}</td>
                      <td className="p-2 font-bold">
                        <span className={isUp ? "text-trade-up" : "text-trade-down"}>
                          {isUp ? "+" : ""}${pos.pnl.toFixed(2)}
                        </span>
                      </td>
                      <td className="p-2 text-right space-x-1">
                        <button
                          onClick={() => {
                            setEditingPos(pos);
                            setEditSlStr(pos.sl ? String(pos.sl) : "");
                            setEditTpStr(pos.tp ? String(pos.tp) : "");
                          }}
                          className="px-2 py-0.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-white text-[10px] inline-flex items-center gap-1"
                          title="Modify SL/TP"
                        >
                          <Edit3 className="w-2.5 h-2.5" />
                          <span>SL/TP</span>
                        </button>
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
          workingOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-[#8B95A7] space-y-1">
              <Clock className="w-5 h-5 text-[#8B95A7]/60" />
              <p className="text-[11px]">No pending Limit or Stop orders.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
                <tr>
                  <th className="p-2">Order ID</th>
                  <th className="p-2">Symbol</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Side</th>
                  <th className="p-2">Lots</th>
                  <th className="p-2">Trigger Price</th>
                  <th className="p-2">SL / TP</th>
                  <th className="p-2">Created</th>
                  <th className="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
                {workingOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#151A24]">
                    <td className="p-2 text-[#8B95A7] text-[10px]">{o.id}</td>
                    <td className="p-2 font-bold text-[#E8EDF5]">{o.symbol}</td>
                    <td className="p-2 text-trade-warn font-bold">{o.orderType}</td>
                    <td
                      className={`p-2 font-bold ${
                        o.side === "BUY" ? "text-trade-up" : "text-trade-down"
                      }`}
                    >
                      {o.side}
                    </td>
                    <td className="p-2 text-[#E8EDF5]">{o.volume}</td>
                    <td className="p-2 text-[#E8EDF5] font-bold">{o.triggerPrice}</td>
                    <td className="p-2 text-[#8B95A7]">
                      {o.sl || "--"} / {o.tp || "--"}
                    </td>
                    <td className="p-2 text-[#8B95A7] text-[10px]">
                      {new Date(o.createdAt).toLocaleTimeString("en-US")}
                    </td>
                    <td className="p-2 text-right">
                      <button
                        onClick={async () => {
                          const res = await cancelWorkingOrder(o.id);
                          setActionMsg(res.message);
                          setTimeout(() => setActionMsg(null), 3000);
                        }}
                        className="px-2 py-0.5 rounded bg-trade-down/10 text-trade-down hover:bg-trade-down hover:text-white text-[10px] font-bold border border-trade-down/30"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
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
                <th className="p-2">Req / Fill</th>
                <th className="p-2">Status</th>
                <th className="p-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {orderHistory.map((o) => (
                <tr key={o.id} className="hover:bg-[#151A24]">
                  <td className="p-2 text-[#8B95A7] text-[10px]">{o.id}</td>
                  <td className="p-2 font-bold text-[#E8EDF5]">{o.symbol}</td>
                  <td className="p-2 text-[#8B95A7]">{o.orderType}</td>
                  <td
                    className={`p-2 font-bold ${
                      o.side === "BUY" ? "text-trade-up" : "text-trade-down"
                    }`}
                  >
                    {o.side}
                  </td>
                  <td className="p-2 text-[#E8EDF5]">{o.volume}</td>
                  <td className="p-2 text-[#8B95A7]">
                    {o.requestedPrice} {o.fillPrice ? `→ ${o.fillPrice}` : ""}
                  </td>
                  <td className="p-2">
                    <span
                      className={`text-[10px] font-bold ${
                        o.status === "FILLED"
                          ? "text-trade-up"
                          : o.status === "REJECTED"
                          ? "text-trade-down"
                          : "text-trade-warn"
                      }`}
                    >
                      {o.status}
                    </span>
                    {o.rejectionReason && (
                      <span className="block text-[9px] text-trade-down">{o.rejectionReason}</span>
                    )}
                  </td>
                  <td className="p-2 text-[#8B95A7] text-[10px]">
                    {new Date(o.timestamp).toLocaleString("en-US")}
                  </td>
                </tr>
              ))}
              {orderHistory.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-[#8B95A7]">
                    No order history recorded yet.
                  </td>
                </tr>
              )}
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
                <th className="p-2">Reason</th>
                <th className="p-2">Comm</th>
                <th className="p-2">Net P&L</th>
                <th className="p-2">Closed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {closedTrades.map((t) => {
                const isWin = t.pnl >= 0;
                return (
                  <tr key={t.id} className="hover:bg-[#151A24]">
                    <td className="p-2 text-[#8B95A7] text-[10px]">{t.id}</td>
                    <td className="p-2 font-bold text-[#E8EDF5]">{t.symbol}</td>
                    <td
                      className={`p-2 font-bold ${
                        t.side === "BUY" ? "text-trade-up" : "text-trade-down"
                      }`}
                    >
                      {t.side}
                    </td>
                    <td className="p-2 text-[#E8EDF5]">{t.volume}</td>
                    <td className="p-2 text-[#8B95A7]">{t.entryPrice}</td>
                    <td className="p-2 text-[#8B95A7]">{t.exitPrice}</td>
                    <td className="p-2 text-trade-warn text-[10px]">{t.closeReason}</td>
                    <td className="p-2 text-[#8B95A7]">${t.commission.toFixed(2)}</td>
                    <td className={`p-2 font-bold ${isWin ? "text-trade-up" : "text-trade-down"}`}>
                      {isWin ? "+" : ""}${t.pnl.toFixed(2)}
                    </td>
                    <td className="p-2 text-[#8B95A7] text-[10px]">
                      {new Date(t.closeTime).toLocaleString("en-US")}
                    </td>
                  </tr>
                );
              })}
              {closedTrades.length === 0 && (
                <tr>
                  <td colSpan={10} className="p-6 text-center text-[#8B95A7]">
                    No closed trades yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {/* 5. ACCOUNT SUMMARY */}
        {activeTab === "account_summary" && (
          <div className="p-3 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
              <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <span className="text-[9px] text-[#8B95A7] uppercase block">Account</span>
                <span className="font-bold text-accent text-[11px]">{accountSummary.accountLabel}</span>
              </div>
              <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <span className="text-[9px] text-[#8B95A7] uppercase block">Balance</span>
                <span className="font-bold text-[#E8EDF5]">${accountSummary.balance.toFixed(2)}</span>
              </div>
              <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <span className="text-[9px] text-[#8B95A7] uppercase block">Equity</span>
                <span className="font-bold text-[#E8EDF5]">${accountSummary.equity.toFixed(2)}</span>
              </div>
              <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <span className="text-[9px] text-[#8B95A7] uppercase block">Margin / Free</span>
                <span className="font-bold text-[#E8EDF5]">
                  ${accountSummary.marginUsed.toFixed(2)} / ${accountSummary.freeMargin.toFixed(2)}
                </span>
              </div>
              <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <span className="text-[9px] text-[#8B95A7] uppercase block">Margin Level</span>
                <span className="font-bold text-accent">
                  {accountSummary.marginLevel !== null ? `${accountSummary.marginLevel}%` : "N/A"}
                </span>
              </div>
              <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <span className="text-[9px] text-[#8B95A7] uppercase block">Drawdown / Max</span>
                <span className="font-bold text-trade-down">
                  -{accountSummary.drawdownPercent}% / -{accountSummary.maxDrawdownPercent}%
                </span>
              </div>
            </div>

            {accountMode === "PAPER" && (
              <div className="flex flex-wrap items-center gap-3 p-2.5 rounded bg-[#0B0E14] border border-[#242B38] text-[10px]">
                <label className="flex items-center gap-1.5 text-[#8B95A7]">
                  <span>Commission $/lot:</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={accountSummary.commissionPerLot}
                    onChange={(e) => setPaperCommission(parseFloat(e.target.value) || 0)}
                    className="w-16 bg-[#151A24] border border-[#242B38] rounded px-1.5 py-0.5 text-white"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-[#8B95A7]">
                  <span>Leverage:</span>
                  <select
                    value={accountSummary.leverage}
                    onChange={(e) => setPaperLeverage(Number(e.target.value))}
                    className="bg-[#151A24] border border-[#242B38] rounded px-1.5 py-0.5 text-white"
                  >
                    {[10, 20, 30, 50, 100, 200, 500].map((l) => (
                      <option key={l} value={l}>
                        1:{l}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  onClick={() => resetPaperAccount(100000)}
                  className="btn-secondary px-2.5 py-1 text-[10px] flex items-center gap-1 text-trade-warn"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Paper ($100k)</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6. EXECUTIONS */}
        {activeTab === "executions" && (
          <table className="w-full text-left">
            <thead className="bg-[#151A24] text-[10px] text-[#8B95A7] border-b border-[#242B38] uppercase sticky top-0">
              <tr>
                <th className="p-2">Fill ID</th>
                <th className="p-2">Symbol</th>
                <th className="p-2">Action</th>
                <th className="p-2">Side</th>
                <th className="p-2">Fill Price</th>
                <th className="p-2">Lots</th>
                <th className="p-2">Comm</th>
                <th className="p-2">Realized P&L</th>
                <th className="p-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {executions.map((ex) => (
                <tr key={ex.id} className="hover:bg-[#151A24]">
                  <td className="p-2 text-[#8B95A7] text-[10px]">{ex.id}</td>
                  <td className="p-2 font-bold text-[#E8EDF5]">{ex.symbol}</td>
                  <td className="p-2 text-accent font-bold">{ex.action}</td>
                  <td className={`p-2 font-bold ${ex.side === "BUY" ? "text-trade-up" : "text-trade-down"}`}>
                    {ex.side}
                  </td>
                  <td className="p-2 text-[#E8EDF5]">{ex.fillPrice}</td>
                  <td className="p-2 text-[#E8EDF5]">{ex.volume}</td>
                  <td className="p-2 text-[#8B95A7]">${ex.commission.toFixed(2)}</td>
                  <td className="p-2 font-bold">
                    {ex.realizedPnl !== undefined ? (
                      <span className={ex.realizedPnl >= 0 ? "text-trade-up" : "text-trade-down"}>
                        {ex.realizedPnl >= 0 ? "+" : ""}${ex.realizedPnl.toFixed(2)}
                      </span>
                    ) : (
                      "--"
                    )}
                  </td>
                  <td className="p-2 text-[#8B95A7] text-[10px]">
                    {new Date(ex.timestamp).toLocaleString("en-US")}
                  </td>
                </tr>
              ))}
              {executions.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-[#8B95A7]">
                    No execution fills recorded yet.
                  </td>
                </tr>
              )}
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
                <th className="p-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242B38]/40 text-[11px]">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#151A24]">
                  <td className="p-2 text-[#8B95A7] text-[10px]">{tx.id}</td>
                  <td className="p-2 font-bold text-[#E8EDF5]">{tx.type}</td>
                  <td
                    className={`p-2 font-bold ${
                      tx.amount >= 0 ? "text-trade-up" : "text-trade-down"
                    }`}
                  >
                    {tx.amount >= 0 ? "+" : ""}${tx.amount.toFixed(2)}
                  </td>
                  <td className="p-2 text-[#E8EDF5]">${tx.balanceAfter.toFixed(2)}</td>
                  <td className="p-2 text-[#8B95A7]">{tx.note}</td>
                  <td className="p-2 text-[#8B95A7] text-[10px]">
                    {new Date(tx.timestamp).toLocaleString("en-US")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Close Position Confirmation Modal */}
      {pendingClosePos && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded max-w-sm w-full p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
              <span className="font-bold text-[#E8EDF5] text-xs uppercase">Close Position</span>
              <button onClick={() => setPendingClosePos(null)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[#8B95A7] text-xs">
              Close {pendingClosePos.symbol} {pendingClosePos.side} {pendingClosePos.volume} lots on{" "}
              <span className="text-[#E8EDF5] font-bold">{pendingClosePos.accountMode}</span>?
            </p>
            <div className="p-2 rounded bg-[#151A24] border border-[#242B38] flex justify-between">
              <span className="text-[#8B95A7]">Estimated P&L:</span>
              <span className={`font-bold ${pendingClosePos.pnl >= 0 ? "text-trade-up" : "text-trade-down"}`}>
                {pendingClosePos.pnl >= 0 ? "+" : ""}${pendingClosePos.pnl.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPendingClosePos(null)}
                className="px-3 py-1 rounded bg-[#151A24] text-[#8B95A7] text-xs"
              >
                Cancel
              </button>
              <button onClick={handleConfirmClose} className="btn-primary px-3 py-1 text-xs">
                Confirm Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modify SL/TP Modal */}
      {editingPos && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded max-w-sm w-full p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
              <span className="font-bold text-[#E8EDF5] text-xs uppercase">
                Modify SL / TP ({editingPos.symbol})
              </span>
              <button onClick={() => setEditingPos(null)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-[#8B95A7] uppercase block mb-1">Stop Loss</label>
                <input
                  type="number"
                  step="any"
                  value={editSlStr}
                  onChange={(e) => setEditSlStr(e.target.value)}
                  className="w-full bg-[#151A24] border border-[#242B38] rounded px-2 py-1.5 text-white text-xs"
                  placeholder="Blank to clear"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#8B95A7] uppercase block mb-1">Take Profit</label>
                <input
                  type="number"
                  step="any"
                  value={editTpStr}
                  onChange={(e) => setEditTpStr(e.target.value)}
                  className="w-full bg-[#151A24] border border-[#242B38] rounded px-2 py-1.5 text-white text-xs"
                  placeholder="Blank to clear"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingPos(null)}
                className="px-3 py-1 rounded bg-[#151A24] text-[#8B95A7] text-xs"
              >
                Cancel
              </button>
              <button onClick={handleSaveSlTp} className="btn-primary px-3 py-1 text-xs">
                Save SL/TP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
