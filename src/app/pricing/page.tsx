"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Check, ArrowRight } from "lucide-react";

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
        "Standard Indicators (EMA, RSI, MACD)",
        "Single-Chart Layout",
        "Paper Trading Simulation Account",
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
        "Institutional Indicators Suite (FVG, Order Blocks)",
        "Depth of Market (DOM) & Time & Sales",
        "Automated Performance Journal Logging",
        "Interactive Trendline & Fibonacci Drawing Tools",
        "Access to All 6 Mastery LMS Courses",
        "THIRU AI Assistant Queries",
        "Trader Community & Leaderboards",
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
        "Team Performance Journal Auditing",
        "Custom Script & Strategy Builder API",
        "Dedicated Low-Latency WebSocket Stream",
        "Priority Support Channel",
        "Custom White-Label Indicator Deployment",
      ],
      cta: "Contact Desk",
      href: "/contact",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#08080a] text-text">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2 text-accent text-xs uppercase font-mono font-bold tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
            Membership Tiers
          </div>
          <h1 className="font-display text-4xl sm:text-6xl uppercase tracking-tight text-text">
            Transparent Membership
          </h1>
          <p className="text-text-2 text-sm leading-relaxed">
            Predictable pricing with zero hidden fees. Upgrade, downgrade, or cancel anytime. All simulated paper trading is always included.
          </p>

          {/* Billing Switcher */}
          <div className="inline-flex items-center bg-surface-1 p-1 rounded-sm border border-line text-xs font-mono">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-3 py-1.5 rounded-sm transition-colors ${
                billingCycle === "monthly" ? "bg-accent text-accent-ink font-bold" : "text-muted hover:text-text"
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle("annual")}
              className={`px-3 py-1.5 rounded-sm transition-colors flex items-center gap-1.5 ${
                billingCycle === "annual" ? "bg-accent text-accent-ink font-bold" : "text-muted hover:text-text"
              }`}
            >
              <span>Annual Billing</span>
              <span className="text-[10px] px-1 bg-surface-3 text-text rounded">Save 20%</span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <div
              key={i}
              className={`p-6 rounded-sm bg-surface-1 border flex flex-col justify-between space-y-6 transition-all ${
                p.popular
                  ? "border-accent bg-surface-2/80 shadow-2xl relative"
                  : "border-line hover:border-line-strong"
              }`}
            >
              {p.popular && (
                <div className="absolute -top-3 right-6 bg-accent text-accent-ink text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-sm">
                  Recommended
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-2xl uppercase tracking-tight text-text">
                    {p.name}
                  </h3>
                  <p className="text-muted text-xs mt-1 leading-relaxed">{p.desc}</p>
                </div>

                <div className="pt-2 border-t border-line">
                  <span className="font-display text-4xl text-text">
                    {billingCycle === "annual" ? p.priceAnnual : p.priceMonthly}
                  </span>
                  <span className="text-muted text-xs font-mono ml-1">/ month</span>
                </div>

                <ul className="space-y-2.5 text-xs font-mono pt-4 border-t border-line">
                  {p.features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-text-2">
                      <Check className="w-4 h-4 text-trade-up shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={p.href}
                className={`w-full py-3 text-center text-xs font-bold rounded-sm flex items-center justify-center gap-2 transition-all ${
                  p.popular
                    ? "btn-primary shadow-lg"
                    : "btn-secondary"
                }`}
              >
                <span>{p.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </main>

      <PublicFooter />
      <AIAssistantDrawer />
    </div>
  );
}
