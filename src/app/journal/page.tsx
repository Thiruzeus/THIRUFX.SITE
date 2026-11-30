"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { BookMarked, LineChart, Calendar, Award, CheckCircle2, ArrowRight } from "lucide-react";

export default function JournalPublicPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Trader Analytics
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            The THIRUFX Performance Journal
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Eliminate cognitive bias. Track setups, analyze equity growth, evaluate session win rates, and scale your edge with mathematical certainty.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dashboard/journal"
              className="px-6 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs font-mono shadow-md flex items-center gap-2"
            >
              <span>Open Trading Journal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-3">
            <div className="w-10 h-10 rounded-lg bg-sky-950/70 border border-sky-800/60 flex items-center justify-center text-sky-400">
              <BookMarked className="w-5 h-5" />
            </div>
            <h3 className="font-mono font-bold text-white text-base">Comprehensive Execution Logging</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Log instrument, trade side, exact entry, exit, stop loss, take profit, position lots, psychological emotional state, and mistake categories.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-3">
            <div className="w-10 h-10 rounded-lg bg-sky-950/70 border border-sky-800/60 flex items-center justify-center text-sky-400">
              <LineChart className="w-5 h-5" />
            </div>
            <h3 className="font-mono font-bold text-white text-base">Institutional Expectancy Metrics</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Live calculation of Profit Factor, Win Rate %, Average R:R, Expectancy per trade, Maximum Drawdown, and Cumulative Equity Curve.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-3">
            <div className="w-10 h-10 rounded-lg bg-sky-950/70 border border-sky-800/60 flex items-center justify-center text-sky-400">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-mono font-bold text-white text-base">Session & Day Heatmap</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Identify whether London Open or New York Overlap yields your highest profitability, preventing overtrading during dead market windows.
            </p>
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
