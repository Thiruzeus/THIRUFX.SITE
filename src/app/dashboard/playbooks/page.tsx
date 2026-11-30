"use client";

import React, { useState } from "react";
import { BookOpen, CheckCircle2, AlertTriangle, Plus, ChevronRight } from "lucide-react";

export default function PlaybooksPage() {
  const [playbooks, setPlaybooks] = useState([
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
  ]);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Strategy Playbooks</h1>
          <p className="text-slate-400">Systematized execution rules, entry checklists, and invalidation criteria.</p>
        </div>

        <button className="flex items-center gap-1.5 px-3 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold shadow-md transition-colors w-fit">
          <Plus className="w-4 h-4" />
          <span>New Playbook</span>
        </button>
      </div>

      <div className="space-y-6">
        {playbooks.map((pb) => (
          <div key={pb.id} className="p-6 rounded-xl bg-[#10141D] border border-line space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sky-400" />
                  <span>{pb.title}</span>
                </h2>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Timeframe: {pb.timeframe} | Session: {pb.session}
                </div>
              </div>
              <div className="flex gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px]">
                  Historical Win Rate: {pb.winRate}
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800 text-[10px]">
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
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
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
          </div>
        ))}
      </div>
    </div>
  );
}
