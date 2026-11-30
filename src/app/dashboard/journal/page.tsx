"use client";

import React, { useState, useRef } from "react";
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
  const [pendingDeleteTrade, setPendingDeleteTrade] = useState<JournalTrade | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New trade modal form state
  const [newTrade, setNewTrade] = useState({
    symbol: "EURUSD",
    type: "BUY" as "BUY" | "SELL",
    lots: 1.0,
    entryPrice: 1.085,
    exitPrice: 1.089,
    sl: 1.082,
    tp: 1.0895,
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

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split("\n");
      // Skip header line
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(",");
        if (cols.length >= 10) {
          addJournalTrade({
            symbol: cols[2] || "EURUSD",
            type: (cols[3]?.toUpperCase() === "SELL" ? "SELL" : "BUY") as "BUY" | "SELL",
            lots: parseFloat(cols[4]) || 1.0,
            entryPrice: parseFloat(cols[5]) || 1.085,
            exitPrice: parseFloat(cols[6]) || 1.088,
            sl: parseFloat(cols[7]) || 1.082,
            tp: parseFloat(cols[8]) || 1.09,
            pnl: parseFloat(cols[9]) || 0,
            pnlPercent: parseFloat(cols[9]) ? (parseFloat(cols[9]) / 100000) * 100 : 0.2,
            date: cols[1] || new Date().toISOString().split("T")[0],
            session: (cols[10]?.trim() as any) || "London",
            strategy: cols[11]?.replace(/"/g, "") || "Imported Strategy",
            notes: cols[12]?.replace(/"/g, "") || "Imported trade via CSV",
            emotions: "Discipline",
            status: parseFloat(cols[9]) > 0 ? "WIN" : parseFloat(cols[9]) < 0 ? "LOSS" : "BE",
          });
        }
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = "";
  };

  const filtered =
    filterSession === "all"
      ? journalTrades
      : journalTrades.filter((t) => t.session.toLowerCase() === filterSession.toLowerCase());

  // Cumulative journal metrics
  const totalTrades = journalTrades.length;
  const wins = journalTrades.filter((t) => t.status === "WIN").length;
  const winRate = totalTrades > 0 ? ((wins / totalTrades) * 100).toFixed(1) : "0";
  const netPnL = journalTrades.reduce((acc, t) => acc + t.pnl, 0);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-tight text-text">
            Performance Journal
          </h1>
          <p className="text-muted text-xs">
            Systematic trade execution auditing, expectancy analysis, and CSV import/export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportCSV}
            accept=".csv"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-sm bg-surface-2 hover:bg-surface-3 border border-line text-text-2 text-xs font-semibold transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-accent" />
            <span>Import CSV</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-sm bg-surface-2 hover:bg-surface-3 border border-line text-text-2 text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-accent" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="btn-primary flex items-center gap-1.5 px-4 py-2 text-xs font-bold shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Log Trade</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-sm bg-surface-1 border border-line">
          <span className="text-[10px] text-muted uppercase">Total Logged Trades</span>
          <div className="text-xl sm:text-2xl font-bold text-text tabular-nums mt-1">
            {totalTrades}
          </div>
        </div>
        <div className="p-4 rounded-sm bg-surface-1 border border-line">
          <span className="text-[10px] text-muted uppercase">Historical Win Rate</span>
          <div className="text-xl sm:text-2xl font-bold text-trade-up tabular-nums mt-1">
            {winRate}%
          </div>
        </div>
        <div className="p-4 rounded-sm bg-surface-1 border border-line">
          <span className="text-[10px] text-muted uppercase">Cumulative Net P&L</span>
          <div
            className={`text-xl sm:text-2xl font-bold tabular-nums mt-1 ${
              netPnL >= 0 ? "text-trade-up" : "text-trade-down"
            }`}
          >
            {netPnL >= 0 ? "+" : ""}${netPnL.toFixed(2)}
          </div>
        </div>
        <div className="p-4 rounded-sm bg-surface-1 border border-line">
          <span className="text-[10px] text-muted uppercase">Account Risk Isolation</span>
          <div className="text-xl sm:text-2xl font-bold text-text tabular-nums mt-1">
            Paper Sim
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-surface-1 p-1 rounded-sm border border-line text-xs w-fit">
        {["all", "London", "New York", "Asian", "Overlap"].map((sess) => (
          <button
            key={sess}
            onClick={() => setFilterSession(sess)}
            className={`px-3 py-1 rounded-sm transition-colors uppercase font-semibold ${
              filterSession.toLowerCase() === sess.toLowerCase()
                ? "bg-accent text-accent-ink"
                : "text-muted hover:text-text"
            }`}
          >
            {sess}
          </button>
        ))}
      </div>

      {/* Trades Table */}
      <div className="border border-line rounded-sm bg-surface-1 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr className="border-b border-line bg-surface-2 text-muted uppercase text-[10px]">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Symbol</th>
              <th className="py-3 px-4">Side</th>
              <th className="py-3 px-4">Lots</th>
              <th className="py-3 px-4">Entry</th>
              <th className="py-3 px-4">Exit</th>
              <th className="py-3 px-4">SL / TP</th>
              <th className="py-3 px-4">Session</th>
              <th className="py-3 px-4">Strategy</th>
              <th className="py-3 px-4 text-right">Net P&L</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-surface-2/60 transition-colors">
                <td className="py-3 px-4 text-muted">{t.date}</td>
                <td className="py-3 px-4 font-bold text-text">{t.symbol}</td>
                <td className="py-3 px-4">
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
                <td className="py-3 px-4 text-text">{t.lots}</td>
                <td className="py-3 px-4 text-text-2">{t.entryPrice}</td>
                <td className="py-3 px-4 text-text-2">{t.exitPrice}</td>
                <td className="py-3 px-4 text-muted text-[11px]">
                  {t.sl} / {t.tp}
                </td>
                <td className="py-3 px-4 text-text-2">{t.session}</td>
                <td className="py-3 px-4 text-text-2">{t.strategy}</td>
                <td
                  className={`py-3 px-4 text-right font-bold ${
                    t.pnl >= 0 ? "text-trade-up" : "text-trade-down"
                  }`}
                >
                  {t.pnl >= 0 ? "+" : ""}${t.pnl.toFixed(2)}
                </td>
                <td className="py-3 px-4 text-center">
                  <button
                    onClick={() => setPendingDeleteTrade(t)}
                    className="p-1 rounded-sm text-muted hover:text-trade-down transition-colors"
                    title="Delete Trade Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Manual Trade Entry Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-surface-1 border border-line-strong rounded-sm p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-xl uppercase tracking-tight text-text">
                Log Executed Trade
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-muted hover:text-text"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-muted text-[10px] uppercase">Symbol</label>
                  <input
                    type="text"
                    value={newTrade.symbol}
                    onChange={(e) => setNewTrade({ ...newTrade, symbol: e.target.value })}
                    className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-muted text-[10px] uppercase">Side</label>
                  <select
                    value={newTrade.type}
                    onChange={(e) => setNewTrade({ ...newTrade, type: e.target.value as any })}
                    className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold"
                  >
                    <option value="BUY">BUY (Long)</option>
                    <option value="SELL">SELL (Short)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-muted text-[10px] uppercase">Lots</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newTrade.lots}
                    onChange={(e) => setNewTrade({ ...newTrade, lots: parseFloat(e.target.value) || 0.1 })}
                    className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-muted text-[10px] uppercase">Entry</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newTrade.entryPrice}
                    onChange={(e) => setNewTrade({ ...newTrade, entryPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-muted text-[10px] uppercase">Exit</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newTrade.exitPrice}
                    onChange={(e) => setNewTrade({ ...newTrade, exitPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-muted text-[10px] uppercase">Net P&L ($)</label>
                  <input
                    type="number"
                    value={newTrade.pnl}
                    onChange={(e) =>
                      setNewTrade({
                        ...newTrade,
                        pnl: parseFloat(e.target.value) || 0,
                        status: parseFloat(e.target.value) > 0 ? "WIN" : "LOSS",
                      })
                    }
                    className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-muted text-[10px] uppercase">Trading Session</label>
                  <select
                    value={newTrade.session}
                    onChange={(e) => setNewTrade({ ...newTrade, session: e.target.value as any })}
                    className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text"
                  >
                    <option value="London">London</option>
                    <option value="New York">New York</option>
                    <option value="Asian">Asian</option>
                    <option value="Overlap">Overlap</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-muted text-[10px] uppercase">Playbook / Strategy</label>
                <input
                  type="text"
                  value={newTrade.strategy}
                  onChange={(e) => setNewTrade({ ...newTrade, strategy: e.target.value })}
                  className="w-full bg-surface-2 border border-line rounded-sm p-2 text-text"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary px-5 py-2 font-bold"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {pendingDeleteTrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-surface-1 border border-line rounded-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="font-bold text-text text-sm flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-trade-down" />
                <span>Confirm Trade Deletion</span>
              </span>
              <button
                onClick={() => setPendingDeleteTrade(null)}
                className="text-muted hover:text-text p-1"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <p className="text-text-2 text-xs leading-relaxed">
              Are you sure you want to delete journal entry{" "}
              <strong className="text-text">
                {pendingDeleteTrade.id} ({pendingDeleteTrade.symbol})
              </strong>{" "}
              logged on {pendingDeleteTrade.date}?
            </p>

            <div className="p-3 bg-surface-2 rounded border border-line text-[11px] space-y-1">
              <div>Type: <strong className="text-text">{pendingDeleteTrade.type} {pendingDeleteTrade.lots} Lots</strong></div>
              <div>Strategy: <span className="text-text-2">{pendingDeleteTrade.strategy}</span></div>
              <div>Realized P&L: <strong className={pendingDeleteTrade.pnl >= 0 ? "text-trade-up" : "text-trade-down"}>${pendingDeleteTrade.pnl.toFixed(2)}</strong></div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteTrade(null)}
                className="px-4 py-1.5 rounded-sm bg-surface-2 hover:bg-surface-3 text-muted hover:text-text text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteJournalTrade(pendingDeleteTrade.id);
                  setPendingDeleteTrade(null);
                }}
                className="px-4 py-1.5 rounded-sm bg-trade-down hover:brightness-110 text-white font-bold text-xs shadow-md"
              >
                Delete Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
