"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import { LineChart, Calculator, BookOpen, Layers, GraduationCap, ArrowRight } from "lucide-react";

export default function ProductsPage() {
  const products = [
    {
      icon: LineChart,
      title: "ZEUS Terminal",
      desc: "Multi-timeframe charting workstation powered by Lightweight Charts and live BiQuote market data, with 20 drawing tools and simulated paper execution.",
      href: "/terminal",
      cta: "Open Terminal Overview",
      secondaryHref: "/dashboard/terminal",
      secondaryCta: "Launch Workspace",
    },
    {
      icon: Calculator,
      title: "Trading Tools",
      desc: "Position sizing, pip value conversion, margin calculation, risk-to-reward ratios, and global market session timers.",
      href: "/tools",
      cta: "Explore Trading Tools",
      secondaryHref: "/dashboard/tools",
      secondaryCta: "Open in Portal",
    },
    {
      icon: BookOpen,
      title: "Trading Journal",
      desc: "Automated paper execution logging and manual trade tracking with expectancy analytics, session breakdowns, and CSV import/export.",
      href: "/journal",
      cta: "Explore Trading Journal",
      secondaryHref: "/dashboard/journal",
      secondaryCta: "Open in Portal",
    },
    {
      icon: Layers,
      title: "Institutional Indicators",
      desc: "Standard technical oscillators alongside market structure indicators including Fair Value Gaps, Order Blocks, and Session Volume Profiles.",
      href: "/indicators",
      cta: "View Indicators",
      secondaryHref: "/dashboard/indicators",
      secondaryCta: "Open in Portal",
    },
    {
      icon: GraduationCap,
      title: "LMS Trader Academy",
      desc: "Structured curriculum covering market structure, liquidity concepts, risk management, and systematic playbook execution.",
      href: "/education",
      cta: "View Academy",
      secondaryHref: "/courses",
      secondaryCta: "Browse Courses",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F1F3F6]">
      <PublicNavbar />

      <main className="flex-1 py-16 px-4 sm:px-6 max-w-6xl mx-auto w-full space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
            Products
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#F1F3F6]">
            The THIRUFX Product Suite
          </h1>
          <p className="text-sm sm:text-base text-[#939BAA] leading-relaxed">
            Every module is built to connect seamlessly across market analysis, risk sizing, simulated execution, and post-trade review.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-sm bg-[#10141D] border border-[#252B36] flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-sm bg-[#080A0F] border border-[#252B36] flex items-center justify-center text-[#E53935]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h2 className="font-display text-xl text-[#F1F3F6]">{item.title}</h2>
                  <p className="text-sm text-[#939BAA] leading-relaxed">{item.desc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#252B36]">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#E53935] hover:bg-[#D32F2F] text-white text-xs font-semibold transition-colors"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={item.secondaryHref}
                    className="px-4 py-2 rounded-sm bg-[#080A0F] hover:bg-[#161B26] border border-[#252B36] text-[#F1F3F6] text-xs font-medium transition-colors"
                  >
                    {item.secondaryCta}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
