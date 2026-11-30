"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Check, ShieldAlert, Sparkles, ArrowRight } from "lucide-react";

export default function PricingPublicPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");

  const plans = [
    {
      name: "Free Explorer",
      priceMonthly: "$0",
      priceAnnual: "$0",
      desc: "Essential charting and basic paper trading simulation for developing traders.",
      features: [
        "Interactive Charting (1m to 1D)",
        "3 Standard Indicators (EMA, RSI, MACD)",
        "Single-Chart Layout",
        "100 Paper Trading Trades in Journal",
        "Basic Risk Calculators",
        "Community Read-Only Access",
      ],
      cta: "Start Free",
      href: "/dashboard",
      popular: false,
    },
    {
      name: "Pro Elite Trader",
      priceMonthly: "$49",
      priceAnnual: "$39",
      desc: "Full institutional toolkit: advanced order flow, proprietary indicators, unlimited journal, and LMS courses.",
      features: [
        "Everything in Free, plus:",
        "Unlimited Multi-Timeframe Charting",
        "Full Institutional Indicators Suite (FVG, Order Blocks)",
        "Depth of Market (DOM) & Time & Sales",
        "Unlimited Automated Journal Logging",
        "Deep Expectancy & Heatmap Analytics",
        "Access to All 6 Mastery Courses & Blueprints",
        "THIRU AI Assistant (Unlimited Queries)",
        "Private Trader Community & Leaderboard Access",
      ],
      cta: "Get Pro Access",
      href: "/dashboard/billing",
      popular: true,
    },
    {
      name: "Institutional Desk",
      priceMonthly: "$149",
      priceAnnual: "$119",
      desc: "Engineered for prop firms, trading syndicates, and professional fund managers.",
      features: [
        "Everything in Pro Elite, plus:",
        "Multi-Seat Organization Console (5 Seats)",
        "Real-Time Team Journal Auditing",
        "Custom Script & Strategy Builder API",
        "Dedicated Low-Latency WebSocket Stream",
        "Priority 24/7 Concierge Support",
        "Custom White-Label Indicator Deployment",
      ],
      cta: "Contact Desk",
      href: "/contact",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Transparent Membership
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Invest in Your Edge
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Transparent pricing with zero hidden fees. Upgrade, downgrade, or cancel anytime.
          </p>

          {/* Billing Cycle Switcher */}
          <div className="inline-flex items-center bg-[#0d121e] p-1 rounded-lg border border-line text-xs font-mono">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                billingCycle === "monthly" ? "bg-sky-600 text-white font-bold" : "text-slate-400"
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle("annual")}
              className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
                billingCycle === "annual" ? "bg-sky-600 text-white font-bold" : "text-slate-400"
              }`}
            >
              <span>Annual Billing</span>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1 rounded border border-emerald-800">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((p, idx) => (
            <div
              key={idx}
              className={`relative rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6 ${
                p.popular
                  ? "bg-[#0c1221] border-2 border-sky-500 shadow-2xl shadow-sky-500/10"
                  : "bg-[#0b0f19] border border-line"
              }`}
            >
              {p.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-sky-500 text-slate-950 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Most Popular for Serious Traders
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="font-mono font-bold text-white text-lg">{p.name}</h3>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed">{p.desc}</p>
                </div>

                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-3xl sm:text-4xl font-extrabold text-white">
                    {billingCycle === "annual" ? p.priceAnnual : p.priceMonthly}
                  </span>
                  <span className="text-slate-400 text-xs">/ month</span>
                </div>

                <div className="pt-4 border-t border-line space-y-2.5">
                  {p.features.map((f, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Link
                  href={p.href}
                  className={`w-full block text-center py-2.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    p.popular
                      ? "bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-md"
                      : "bg-[#131926] hover:bg-[#1a2336] text-white border border-line"
                  }`}
                >
                  {p.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
