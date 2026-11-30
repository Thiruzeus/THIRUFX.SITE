"use client";

import React, { useState } from "react";
import { usePlatform, JournalTrade } from "@/context/PlatformContext";
import {
  BookMarked,
  Plus,
  Download,
  Upload,
  Trash2,
  Filter,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
} from "lucide-react";

export default function JournalPage() {
  const { journalTrades, addJournalTrade, deleteJournalTrade } = usePlatform();
  const [modalOpen, setModalOpen] = useState(false);
  const [filterSession, setFilterSession] = useState("all");

  // New trade modal form state
  const [newTrade, setNewTrade] = useState({
    symbol: "EURUSD",
    type: "BUY" as "BUY" | "SELL",
    lots: 1.0,
    entryPrice: 1.08500,
    exitPrice: 1.08900,
    sl: 1.08200,
    tp: 1.08950,
    pnl: 400.0,
    pnlPercent: 0.4,
    date: new Date().toISOString().split("T")[0],
    session: "London" as const,
    strategy: "Order Block & FVG",
    emotions: "Patient, followed rules",
    notes: "15m sweep followed by market structure shift.",
    status: "WIN" as "WIN" | "LOSS" | "BE",
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addJournalTrade(newTrade);
    setModalOpen(false);
  };

  const handleExportCSV = () => {
    const headers = "ID,Date,Symbol,Side,Lots,Entry,Exit,SL,TP,PnL,Session,Strategy,Notes\n";
    const rows = journalTrades
      .map(
        (t) =>
          `${t.id},${t.date},${t.symbol},${t.type},${t.lots},${t.entryPrice},${t.exitPrice},${t.sl},${t.tp},${t.pnl},${t.session},"${t.strategy}","${t.notes}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thirufx-journal-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const filtered =
    filterSession === "all"
      ? journalTrades
      : journalTrades.filter((t) => t.session.toLowerCase() === filterSession.toLowerCase());

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-mono text-white">Performance Journal</h1>
          <p className="text-xs text-slate-400">Record, categorize, and mathematically audit your trade executions.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-mono font-bold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Log Trade</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-[#0d121e] p-1 rounded-lg border border-line text-xs font-mono w-fit">
        {["all", "London", "New York", "Asian", "Overlap"].map((sess) => (
          <button
            key={sess}
            onClick={() => setFilterSession(sess)}
            className={`px-3 py-1 rounded transition-colors ${
              filterSession === sess
                ? "bg-sky-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {sess === "all" ? "All Sessions" : `${sess} Session`}
          </button>
        ))}
      </div>

      {/* Trades Table */}
      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden font-mono text-xs">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Trade ID</th>
              <th className="p-3">Date</th>
              <th className="p-3">Symbol</th>
              <th className="p-3">Side</th>
              <th className="p-3">Lots</th>
              <th className="p-3">Entry → Exit</th>
              <th className="p-3">Session</th>
              <th className="p-3">Strategy</th>
              <th className="p-3">Realized P&L</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {filtered.map((trade) => {
              const isWin = trade.status === "WIN";
              return (
                <tr key={trade.id} className="hover:bg-[#121824] transition-colors">
                  <td className="p-3 text-slate-400">{trade.id}</td>
                  <td className="p-3 text-slate-300">{trade.date}</td>
                  <td className="p-3 font-bold text-white">{trade.symbol}</td>
                  <td className="p-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        trade.type === "BUY"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : "bg-rose-950 text-rose-400 border border-rose-800"
                      }`}
                    >
                      {trade.type}
                    </span>
                  </td>
                  <td className="p-3 text-white">{trade.lots}</td>
                  <td className="p-3 text-slate-300">
                    {trade.entryPrice} → {trade.exitPrice}
                  </td>
                  <td className="p-3 text-slate-400">{trade.session}</td>
                  <td className="p-3 text-slate-300 truncate max-w-[150px]">{trade.strategy}</td>
                  <td className="p-3 font-bold">
                    <span className={isWin ? "text-emerald-400" : "text-rose-400"}>
                      {trade.pnl >= 0 ? "+" : ""}${trade.pnl.toFixed(2)} ({trade.pnlPercent}%)
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => deleteJournalTrade(trade.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      title="Delete trade"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Trade Entry Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0c111c] border border-line-strong rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl font-mono text-xs">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-bold text-white text-sm">Log New Journal Trade</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">SYMBOL</label>
                  <input
                    type="text"
                    value={newTrade.symbol}
                    onChange={(e) => setNewTrade({ ...newTrade, symbol: e.target.value.toUpperCase() })}
                    className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">SIDE</label>
                  <select
                    value={newTrade.type}
                    onChange={(e) => setNewTrade({ ...newTrade, type: e.target.value as any })}
                    className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                  >
                    <option value="BUY">BUY / LONG</option>
                    <option value="SELL">SELL / SHORT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">LOTS</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newTrade.lots}
                    onChange={(e) => setNewTrade({ ...newTrade, lots: parseFloat(e.target.value) || 0.1 })}
                    className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">ENTRY PRICE</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newTrade.entryPrice}
                    onChange={(e) => setNewTrade({ ...newTrade, entryPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">EXIT PRICE</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newTrade.exitPrice}
                    onChange={(e) => setNewTrade({ ...newTrade, exitPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">NET P&L ($)</label>
                  <input
                    type="number"
                    value={newTrade.pnl}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setNewTrade({ ...newTrade, pnl: val, status: val >= 0 ? "WIN" : "LOSS" });
                    }}
                    className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">SESSION</label>
                  <select
                    value={newTrade.session}
                    onChange={(e) => setNewTrade({ ...newTrade, session: e.target.value as any })}
                    className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                  >
                    <option value="London">London Session</option>
                    <option value="New York">New York Session</option>
                    <option value="Asian">Asian Session</option>
                    <option value="Overlap">London / NY Overlap</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">STRATEGY SETUP</label>
                <input
                  type="text"
                  value={newTrade.strategy}
                  onChange={(e) => setNewTrade({ ...newTrade, strategy: e.target.value })}
                  className="w-full bg-[#131926] border border-line rounded p-2 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">EXECUTION NOTES & CONTEXT</label>
                <textarea
                  rows={2}
                  value={newTrade.notes}
                  onChange={(e) => setNewTrade({ ...newTrade, notes: e.target.value })}
                  className="w-full bg-[#131926] border border-line rounded p-2 text-white resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
