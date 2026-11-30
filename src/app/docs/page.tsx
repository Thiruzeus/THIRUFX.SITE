"use client";

import React, { useState } from "react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Book, Code, Terminal, Sliders, Shield, FileText } from "lucide-react";

export default function DocsPublicPage() {
  const [activeTab, setActiveTab] = useState<string>("intro");

  const sections = [
    { id: "intro", title: "1. Introduction & Architecture", icon: Book },
    { id: "terminal", title: "2. Terminal Engine & Charting", icon: Terminal },
    { id: "journal", title: "3. Trade Journaling & Analytics", icon: FileText },
    { id: "indicators", title: "4. Indicators & Pine Script", icon: Sliders },
    { id: "risk", title: "5. Risk Management Standards", icon: Shield },
    { id: "api", title: "6. REST & WebSocket Protocols", icon: Code },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Developer & Trader Reference
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-mono uppercase mt-1">
            THIRUFX Documentation
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Docs Sidebar */}
          <div className="space-y-1 bg-[#0b0f19] p-3 rounded-xl border border-line h-fit">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveTab(s.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left text-xs font-mono transition-colors ${
                    activeTab === s.id
                      ? "bg-sky-600 text-white font-bold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{s.title}</span>
                </button>
              );
            })}
          </div>

          {/* Docs Content Body */}
          <div className="md:col-span-3 p-6 sm:p-8 rounded-xl bg-[#0b0f19] border border-line space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
            {activeTab === "intro" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-mono text-white">System Architecture & Overview</h2>
                <p>
                  The THIRUFX platform is structured into three unified operational layers: the <strong>Presentation Engine</strong> (HTML5 Canvas + SVG with 60 FPS hardware acceleration), the <strong>Analytics Core</strong> (Expectancy, Monte Carlo risk engines, and session heatmaps), and the <strong>Simulated Execution Gateway</strong>.
                </p>
                <div className="p-4 bg-[#080b12] rounded border border-line/60 font-mono text-xs text-sky-300">
                  Client → Unified State Provider → Canvas Rendering Loop → Execution Ticket Simulator
                </div>
              </div>
            )}

            {activeTab === "terminal" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-mono text-white">Terminal Engine & Charting</h2>
                <p>
                  The charting engine supports multiple price representations: Candlestick, Heikin-Ashi, Line, Area, and Bar. Custom timeframes range from 1 minute (1m) for micro-structure confirmation to Daily (1D) for high-timeframe bias determination.
                </p>
                <p>
                  Crosshair synchronization projects instant price, timestamp, and pip distance calculations onto the dual vertical and horizontal axes.
                </p>
              </div>
            )}

            {activeTab === "journal" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-mono text-white">Trade Journaling & Analytics</h2>
                <p>
                  Every simulated trade executed inside the terminal is automatically transcribed into the journal with entry timestamp, open price, exit price, lot size, and realized P&L.
                </p>
                <p>
                  You can attach notes, setup playbooks (e.g., Fair Value Gap + London Open Sweep), and cognitive emotional tags to audit your psychological discipline.
                </p>
              </div>
            )}

            {activeTab === "indicators" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-mono text-white">Indicators & Pine Script Integration</h2>
                <p>
                  THIRUFX provides native open-source Pine Script v5 code snippets for proprietary Smart Money Concepts (SMC) indicators. All indicators are strictly non-repainting.
                </p>
              </div>
            )}

            {activeTab === "risk" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-mono text-white">Risk Management Standards</h2>
                <p>
                  Professional capital preservation rules mandate that discretionary traders never exceed 1.0% to 2.0% equity risk per trade idea. Use the built-in lot size calculators to normalize stop-loss distances across varying asset volatilities.
                </p>
              </div>
            )}

            {activeTab === "api" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-mono text-white">REST & WebSocket Protocols</h2>
                <p>
                  THIRUFX provides streaming WebSocket endpoints for real-time tick dissemination, alongside JSON REST endpoints for journal telemetry, user settings, and paper trade reconciliation.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
