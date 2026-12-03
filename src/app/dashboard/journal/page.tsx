"use client";

import React, { useState, useRef } from "react";
import { usePlatformApp, JournalTrade } from "@/context/PlatformContext";
import { apiClient } from "@/services/api-client";
import {
  Plus,
  Download,
  Upload,
  Trash2,
  XCircle,
  Image as ImageIcon,
  Columns,
  SlidersHorizontal,
  X,
  Camera,
} from "lucide-react";

async function compressImageFile(file: File, maxWidth = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new window.Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function JournalPage() {
  const { journalTrades, addJournalTrade, updateJournalTrade, deleteJournalTrade } = usePlatformApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [filterSession, setFilterSession] = useState("all");
  const [pendingDeleteTrade, setPendingDeleteTrade] = useState<JournalTrade | null>(null);
  const [compareTradeId, setCompareTradeId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState<"side" | "slider">("side");
  const [sliderPercent, setSliderPercent] = useState(50);
  const [uploadingField, setUploadingField] = useState<"before" | "after" | null>(null);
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
    session: "London" as "London" | "New York" | "Asian" | "Overlap",
    strategy: "Order Block & FVG",
    emotions: "Patient, followed rules",
    notes: "15m sweep followed by market structure shift.",
    status: "WIN" as "WIN" | "LOSS" | "BE",
    beforeScreenshot: "",
    afterScreenshot: "",
  });

  const compareTrade = journalTrades.find((t) => t.id === compareTradeId) || null;

  const handleUploadNewTradeImage = async (
    file: File | undefined,
    slot: "beforeScreenshot" | "afterScreenshot"
  ) => {
    if (!file) return;
    setUploadingField(slot === "beforeScreenshot" ? "before" : "after");
    try {
      const compressed = await compressImageFile(file);
      const storedUrl = await apiClient.uploadJournalScreenshot(compressed, file.name);
      setNewTrade((prev) => ({ ...prev, [slot]: storedUrl }));
    } finally {
      setUploadingField(null);
    }
  };

  const handleUploadExistingTradeImage = async (
    trade: JournalTrade,
    file: File | undefined,
    slot: "beforeScreenshot" | "afterScreenshot"
  ) => {
    if (!file) return;
    setUploadingField(slot === "beforeScreenshot" ? "before" : "after");
    try {
      const compressed = await compressImageFile(file);
      const storedUrl = await apiClient.uploadJournalScreenshot(compressed, file.name);
      updateJournalTrade(trade.id, { [slot]: storedUrl });
    } finally {
      setUploadingField(null);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addJournalTrade({
      ...newTrade,
      beforeScreenshot: newTrade.beforeScreenshot.trim() || undefined,
      afterScreenshot: newTrade.afterScreenshot.trim() || undefined,
    });
    setModalOpen(false);
    setNewTrade((prev) => ({ ...prev, beforeScreenshot: "", afterScreenshot: "" }));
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
            session: (cols[10]?.trim() as JournalTrade["session"]) || "London",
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
            Systematic trade execution auditing, before/after chart review, and CSV/Cloud sync.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            className="btn-primary flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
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
          <span className="text-[10px] text-muted uppercase">Cumulative Net P&amp;L</span>
          <div
            className={`text-xl sm:text-2xl font-bold tabular-nums mt-1 ${
              netPnL >= 0 ? "text-trade-up" : "text-trade-down"
            }`}
          >
            {netPnL >= 0 ? "+" : ""}${netPnL.toFixed(2)}
          </div>
        </div>
        <div className="p-4 rounded-sm bg-surface-1 border border-line">
          <span className="text-[10px] text-muted uppercase">Visual Chart Audits</span>
          <div className="text-xl sm:text-2xl font-bold text-text tabular-nums mt-1">
            {journalTrades.filter((t) => t.beforeScreenshot || t.afterScreenshot).length}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-surface-1 p-1 rounded-sm border border-line text-xs w-fit">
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
              <th className="py-3 px-4">Before / After</th>
              <th className="py-3 px-4 text-right">Net P&amp;L</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((t) => {
              const hasBefore = Boolean(t.beforeScreenshot);
              const hasAfter = Boolean(t.afterScreenshot);
              return (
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
                  <td className="py-3 px-4">
                    <button
                      onClick={() => setCompareTradeId(t.id)}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#151A24] hover:border-accent border border-[#242B38] text-[10px] font-semibold text-[#E8EDF5] transition-colors"
                      title="Compare Before & After Trade Screenshots"
                    >
                      <Camera className="w-3 h-3 text-accent" />
                      <span>
                        {hasBefore && hasAfter
                          ? "2/2 Charts"
                          : hasBefore || hasAfter
                          ? "1/2 Charts"
                          : "Add Charts"}
                      </span>
                    </button>
                  </td>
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
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Manual Trade Entry Modal (with Before/After Screenshots) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-surface-1 border border-line-strong rounded-sm p-6 space-y-4 my-auto">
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
                    onChange={(e) => setNewTrade({ ...newTrade, type: e.target.value as "BUY" | "SELL" })}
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
                  <label className="text-muted text-[10px] uppercase">Net P&amp;L ($)</label>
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
                    onChange={(e) => setNewTrade({ ...newTrade, session: e.target.value as JournalTrade["session"] })}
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

              {/* Before & After Screenshot Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded bg-surface-2 border border-line space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase text-muted font-bold">
                      Before Setup Chart
                    </span>
                    <label className="text-[10px] text-accent hover:underline cursor-pointer font-semibold">
                      {uploadingField === "before" ? "Uploading..." : "Upload File"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadNewTradeImage(e.target.files?.[0], "beforeScreenshot")
                        }
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    placeholder="Or paste screenshot URL..."
                    value={newTrade.beforeScreenshot}
                    onChange={(e) =>
                      setNewTrade({ ...newTrade, beforeScreenshot: e.target.value })
                    }
                    className="w-full bg-[#0B0E14] border border-line rounded px-2 py-1 text-[10px] text-text"
                  />
                  {newTrade.beforeScreenshot && (
                    <img
                      src={newTrade.beforeScreenshot}
                      alt="Before setup preview"
                      className="w-full h-24 object-cover rounded border border-line"
                    />
                  )}
                </div>

                <div className="p-3 rounded bg-surface-2 border border-line space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase text-muted font-bold">
                      After Execution Chart
                    </span>
                    <label className="text-[10px] text-accent hover:underline cursor-pointer font-semibold">
                      {uploadingField === "after" ? "Uploading..." : "Upload File"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadNewTradeImage(e.target.files?.[0], "afterScreenshot")
                        }
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    placeholder="Or paste screenshot URL..."
                    value={newTrade.afterScreenshot}
                    onChange={(e) =>
                      setNewTrade({ ...newTrade, afterScreenshot: e.target.value })
                    }
                    className="w-full bg-[#0B0E14] border border-line rounded px-2 py-1 text-[10px] text-text"
                  />
                  {newTrade.afterScreenshot && (
                    <img
                      src={newTrade.afterScreenshot}
                      alt="After execution preview"
                      className="w-full h-24 object-cover rounded border border-line"
                    />
                  )}
                </div>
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

      {/* Before / After Screenshot Comparison Modal */}
      {compareTrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-5xl bg-[#10141D] border border-[#242B38] rounded p-4 sm:p-6 space-y-4 my-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242B38] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-accent" />
                  <h2 className="font-display text-lg sm:text-xl uppercase text-[#E8EDF5] tracking-tight">
                    Before / After Chart Audit — {compareTrade.symbol} ({compareTrade.type})
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      compareTrade.pnl >= 0
                        ? "bg-trade-up/15 text-trade-up"
                        : "bg-trade-down/15 text-trade-down"
                    }`}
                  >
                    {compareTrade.pnl >= 0 ? "+" : ""}${compareTrade.pnl.toFixed(2)}
                  </span>
                </div>
                <p className="text-[11px] text-[#8B95A7] mt-0.5">
                  {compareTrade.date} · {compareTrade.session} · Entry {compareTrade.entryPrice} → Exit {compareTrade.exitPrice} · {compareTrade.strategy}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-[#151A24] p-0.5 rounded border border-[#242B38]">
                  <button
                    onClick={() => setCompareMode("side")}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 ${
                      compareMode === "side" ? "bg-accent text-white" : "text-[#8B95A7]"
                    }`}
                  >
                    <Columns className="w-3 h-3" />
                    <span>Side-by-Side</span>
                  </button>
                  <button
                    onClick={() => setCompareMode("slider")}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 ${
                      compareMode === "slider" ? "bg-accent text-white" : "text-[#8B95A7]"
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>Split Slider</span>
                  </button>
                </div>

                <button
                  onClick={() => setCompareTradeId(null)}
                  className="p-1.5 rounded bg-[#151A24] text-[#8B95A7] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {compareMode === "side" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* BEFORE CARD */}
                <div className="p-3 rounded bg-[#0B0E14] border border-[#242B38] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-trade-warn uppercase">
                      BEFORE — Pre-Entry Setup
                    </span>
                    <label className="px-2 py-1 rounded bg-[#151A24] border border-[#242B38] hover:border-accent text-[10px] text-[#E8EDF5] cursor-pointer">
                      {uploadingField === "before" ? "Uploading..." : compareTrade.beforeScreenshot ? "Replace" : "Upload Before"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadExistingTradeImage(
                            compareTrade,
                            e.target.files?.[0],
                            "beforeScreenshot"
                          )
                        }
                      />
                    </label>
                  </div>
                  {compareTrade.beforeScreenshot ? (
                    <img
                      src={compareTrade.beforeScreenshot}
                      alt="Before setup chart"
                      className="w-full h-64 sm:h-80 object-contain rounded bg-[#080A0F] border border-[#242B38]"
                    />
                  ) : (
                    <div className="w-full h-64 sm:h-80 rounded bg-[#080A0F] border border-dashed border-[#242B38] flex flex-col items-center justify-center text-[#8B95A7] gap-2 p-4 text-center">
                      <Camera className="w-6 h-6 text-[#8B95A7]/60" />
                      <span>No pre-entry screenshot uploaded yet.</span>
                    </div>
                  )}
                </div>

                {/* AFTER CARD */}
                <div className="p-3 rounded bg-[#0B0E14] border border-[#242B38] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-trade-up uppercase">
                      AFTER — Post-Trade Outcome
                    </span>
                    <label className="px-2 py-1 rounded bg-[#151A24] border border-[#242B38] hover:border-accent text-[10px] text-[#E8EDF5] cursor-pointer">
                      {uploadingField === "after" ? "Uploading..." : compareTrade.afterScreenshot ? "Replace" : "Upload After"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadExistingTradeImage(
                            compareTrade,
                            e.target.files?.[0],
                            "afterScreenshot"
                          )
                        }
                      />
                    </label>
                  </div>
                  {compareTrade.afterScreenshot ? (
                    <img
                      src={compareTrade.afterScreenshot}
                      alt="After execution chart"
                      className="w-full h-64 sm:h-80 object-contain rounded bg-[#080A0F] border border-[#242B38]"
                    />
                  ) : (
                    <div className="w-full h-64 sm:h-80 rounded bg-[#080A0F] border border-dashed border-[#242B38] flex flex-col items-center justify-center text-[#8B95A7] gap-2 p-4 text-center">
                      <Camera className="w-6 h-6 text-[#8B95A7]/60" />
                      <span>No post-trade outcome screenshot uploaded yet.</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {compareTrade.beforeScreenshot && compareTrade.afterScreenshot ? (
                  <>
                    <div className="relative w-full h-72 sm:h-96 bg-[#080A0F] border border-[#242B38] rounded overflow-hidden select-none">
                      <img
                        src={compareTrade.afterScreenshot}
                        alt="After execution chart"
                        className="absolute inset-0 w-full h-full object-contain"
                      />
                      <div
                        className="absolute inset-0 overflow-hidden"
                        style={{ clipPath: `inset(0 ${100 - sliderPercent}% 0 0)` }}
                      >
                        <img
                          src={compareTrade.beforeScreenshot}
                          alt="Before setup chart"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div
                        className="absolute inset-y-0 w-0.5 bg-accent shadow-[0_0_8px_#E53935]"
                        style={{ left: `${sliderPercent}%` }}
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0B0E14]/90 border border-[#242B38] text-[10px] font-bold text-trade-warn">
                        BEFORE
                      </span>
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#0B0E14]/90 border border-[#242B38] text-[10px] font-bold text-trade-up">
                        AFTER
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-trade-warn font-bold">BEFORE</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={sliderPercent}
                        onChange={(e) => setSliderPercent(Number(e.target.value))}
                        className="flex-1 accent-[#E53935] cursor-pointer"
                        aria-label="Before and After Comparison Slider"
                      />
                      <span className="text-[10px] text-trade-up font-bold">AFTER</span>
                    </div>
                  </>
                ) : (
                  <div className="p-8 rounded bg-[#0B0E14] border border-dashed border-[#242B38] text-center text-[#8B95A7] space-y-2">
                    <p>Upload both Before and After screenshots (in Side-by-Side view) to use the Split Slider.</p>
                    <button
                      onClick={() => setCompareMode("side")}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Switch to Side-by-Side Upload
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="p-3 rounded bg-[#151A24] border border-[#242B38] text-[11px] text-[#8B95A7]">
              <strong className="text-[#E8EDF5]">Execution Notes:</strong> {compareTrade.notes || "No notes recorded."}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDeleteTrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm bg-surface-1 border border-line rounded-sm p-5 space-y-4">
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
              <div>Realized P&amp;L: <strong className={pendingDeleteTrade.pnl >= 0 ? "text-trade-up" : "text-trade-down"}>${pendingDeleteTrade.pnl.toFixed(2)}</strong></div>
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
                className="px-4 py-1.5 rounded-sm bg-trade-down hover:brightness-110 text-white font-bold text-xs"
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
