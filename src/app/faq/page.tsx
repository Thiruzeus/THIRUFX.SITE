"use client";

import React, { useState } from "react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { ChevronDown, HelpCircle } from "lucide-react";

export default function FaqPublicPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: "What makes THIRUFX different from TradingView?",
      a: "TradingView is primarily a charting tool. THIRUFX is an end-to-end trading ecosystem that combines multi-timeframe charting with an automated performance journal, built-in risk calculators, proprietary institutional indicators, and an academy LMS without requiring 4 distinct third-party subscriptions.",
    },
    {
      q: "Is there a free tier available?",
      a: "Yes! The Free Explorer tier gives permanent access to the interactive terminal, standard technical indicators, single-chart layouts, up to 100 journal trade logs, and basic risk calculators with zero credit card required.",
    },
    {
      q: "Can I connect my live MetaTrader 5 or broker account?",
      a: "THIRUFX provides verified zero-risk paper trading simulation right inside the browser. We provide automated trade import/export via CSV for external broker records, with direct broker API bridges currently in audited testing.",
    },
    {
      q: "How does the THIRU AI Assistant help me?",
      a: "THIRU AI helps you analyze your recent journal statistics, compute precise lot sizing according to your account equity, debug or generate Pine Script code, and explain institutional auction market concepts in plain language.",
    },
    {
      q: "Are the proprietary indicators repainting?",
      a: "No. All THIRUFX indicators (Fair Value Gaps, Order Blocks, Liquidity Sweeps) are engineered in Pine Script v5 with strict barstate confirmation rules that strictly forbid retroactive bar recalculations.",
    },
    {
      q: "Can I cancel my Pro subscription anytime?",
      a: "Yes, you can cancel your subscription with 1 click directly inside your billing portal. Your Pro benefits remain active until the end of your billing cycle.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-3xl mx-auto space-y-10">
        <div className="text-center space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-accent">
            Support Knowledgebase
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Frequently Asked Questions
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Everything you need to know about the THIRUFX platform, features, and subscriptions.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((f, i) => {
            const isOpen = openIdx === i;
            return (
              <div
                key={i}
                className="border border-line rounded-lg bg-[#080A0F] overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left font-mono font-semibold text-xs sm:text-sm text-white hover:text-[#E8EDF5] transition-colors"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180 text-accent" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-slate-400 text-xs leading-relaxed border-t border-line/40 pt-3">
                    {f.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
