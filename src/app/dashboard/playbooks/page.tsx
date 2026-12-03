"use client";

import React, { useState, useEffect } from "react";
import { BookOpen, CheckCircle2, AlertTriangle, Plus, Trash2, X } from "lucide-react";

type Playbook = {
  id: string;
  title: string;
  timeframe: string;
  session: string;
  winRate: string;
  targetRR: string;
  rules: string[];
  invalidations: string[];
  custom?: boolean;
};

const STORAGE_KEY = "thirufx_playbooks_v1";

const DEFAULT_PLAYBOOKS: Playbook[] = [
    {
      id: "pb-1",
      title: "London Open Liquidity Sweep (LOLS)",
      timeframe: "15m Setup / 1m Execution",
      session: "London (07:00 - 10:00 UTC)",
      winRate: "72%",
      targetRR: "1 : 3.5",
      rules: [
        "Identify Asian Session high & low range during Tokyo session.",
        "Wait for London open (07:00 UTC) to aggressively pierce Asian high/low.",
        "Observe 1m or 5m market structure shift (MSS) leaving a Fair Value Gap.",
        "Limit order on FVG retracement with Stop Loss 2 pips beyond sweep wick.",
        "Take Profit 1 at opposing Asian range boundary; scale remaining 50% at daily low.",
      ],
      invalidations: [
        "Price closes beyond sweep without aggressive rejection within 3 candles.",
        "High-impact red folder news event occurring within 15 minutes of entry.",
      ],
    },
    {
      id: "pb-2",
      title: "New York Silver Bullet FVG Reversal",
      timeframe: "5m Setup / 1m Execution",
      session: "New York (14:00 - 15:00 UTC)",
      winRate: "68%",
      targetRR: "1 : 2.5",
      rules: [
        "Time window strictly confined to 14:00 - 15:00 UTC.",
        "Clear raid of previous hour high or low.",
        "Displacement candle creating a minimum 1.5 ATR Fair Value Gap.",
        "Direct market or limit entry inside the FVG body.",
        "SL above displacement candle origin; TP at internal buy-side/sell-side liquidity.",
      ],
      invalidations: [
        "Consolidation exceeding 6 candles inside the FVG without upward thrust.",
      ],
    },
];

export default function PlaybooksPage() {
  const [playbooks, setPlaybooks] = useState<Playbook[]>(DEFAULT_PLAYBOOKS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [timeframe, setTimeframe] = useState("15m Setup / 1m Execution");
  const [session, setSession] = useState("London / NY Overlap");
  const [targetRR, setTargetRR] = useState("1 : 3.0");
  const [rulesText, setRulesText] = useState("");
  const [invalidationText, setInvalidationText] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPlaybooks(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistPlaybooks = (next: Playbook[]) => {
    setPlaybooks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleCreatePlaybook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const rules = rulesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const invalidations = invalidationText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const created: Playbook = {
      id: `pb-${Date.now()}`,
      title: title.trim(),
      timeframe: timeframe.trim() || "15m / 1m",
      session: session.trim() || "London",
      winRate: "New",
      targetRR: targetRR.trim() || "1 : 2.5",
      rules: rules.length > 0 ? rules : ["Confirm HTF bias and liquidity sweep prior to entry."],
      invalidations: invalidations.length > 0 ? invalidations : ["Close beyond invalidation swing."],
      custom: true,
    };
    persistPlaybooks([created, ...playbooks]);
    setTitle("");
    setRulesText("");
    setInvalidationText("");
    setShowCreateModal(false);
  };

  const handleDeletePlaybook = (id: string) => {
    persistPlaybooks(playbooks.filter((pb) => pb.id !== id));
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Strategy Playbooks</h1>
          <p className="text-slate-400">Systematized execution rules, entry checklists, and invalidation criteria.</p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded btn-primary hover:btn-primary text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>New Playbook</span>
        </button>
      </div>

      <div className="space-y-6">
        {playbooks.map((pb) => (
          <div key={pb.id} className="p-6 rounded bg-[#10141D] border border-line space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-accent" />
                  <span>{pb.title}</span>
                </h2>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Timeframe: {pb.timeframe} | Session: {pb.session}
                </div>
              </div>
              <div className="flex gap-2">
                <span className="px-2 py-0.5 rounded bg-trade-up/10 text-trade-up border border-trade-up/30 text-[10px]">
                  Historical Win Rate: {pb.winRate}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#151A24] text-accent border border-[#242B38] text-[10px]">
                  Avg Target: {pb.targetRR}
                </span>
              </div>
            </div>

            {/* Execution Checklist */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                Systematic Entry Checklist:
              </span>
              <div className="space-y-1.5">
                {pb.rules.map((rule, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-trade-up shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Invalidation Rules */}
            <div className="p-3 bg-amber-950/20 rounded border border-amber-800/40 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Strict Invalidation Rules (Immediate Exit/No Trade):</span>
              </div>
              {pb.invalidations.map((inv, idx) => (
                <div key={idx} className="text-slate-400 pl-5 text-[11px]">
                  • {inv}
                </div>
              ))}
            </div>

            {pb.custom && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => handleDeletePlaybook(pb.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-rose-950/30 border border-rose-800/40 text-rose-400 hover:text-rose-300 text-[11px] font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Playbook</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleCreatePlaybook}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <BookOpen className="w-4 h-4 text-accent" />
                <span>Create Strategy Playbook</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close playbook modal"
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Playbook Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Asian Range Sweep Continuation"
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Timeframe</label>
                  <input
                    type="text"
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Session</label>
                  <input
                    type="text"
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Target R:R</label>
                  <input
                    type="text"
                    value={targetRR}
                    onChange={(e) => setTargetRR(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Entry Rules (one per line)</label>
                <textarea
                  rows={3}
                  value={rulesText}
                  onChange={(e) => setRulesText(e.target.value)}
                  placeholder="Wait for liquidity sweep&#10;Enter on FVG retracement"
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Invalidation Rules (one per line)</label>
                <textarea
                  rows={2}
                  value={invalidationText}
                  onChange={(e) => setInvalidationText(e.target.value)}
                  placeholder="Candle closes outside sweep wick"
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary px-4 py-2 text-xs font-bold">
                Save Playbook
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
