"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { ShieldCheck, Cpu, Terminal, Users, Award, ArrowRight } from "lucide-react";

export default function AboutPublicPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5]">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-4xl mx-auto space-y-12 font-mono">
        <div className="text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">
            Our Mission & DNA
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#E8EDF5] uppercase font-display tracking-tight">
            About THIRUFX
          </h1>
          <p className="text-[#8B95A7] text-sm leading-relaxed max-w-2xl mx-auto font-sans">
            Built from scratch to empower systematic, disciplined traders with institutional-grade technology, rigorous analytics, and zero marketing fluff.
          </p>
        </div>

        {/* Narrative */}
        <div className="p-8 rounded bg-[#10141D] border border-[#242B38] space-y-6 text-sm text-[#8B95A7] leading-relaxed font-sans">
          <h2 className="text-xl font-bold font-mono text-[#E8EDF5]">Why THIRUFX Was Created</h2>
          <p>
            The retail trading industry has long been broken. Traders are routinely sold miraculous get-rich-quick indicator gizmos, forced to pay 5 separate subscriptions for charting, journal spreadsheets, and market news, and steered toward high-spread brokers without systematic risk management.
          </p>
          <p>
            THIRUFX was born out of a simple engineering conviction: <strong className="text-[#E8EDF5]">a trader’s longevity is determined by math, execution discipline, and feedback loops</strong>. By unifying institutional charting, genuine CME Group futures integration, an automated trade journal, risk calculators, and real market education into a single cohesive interface, THIRUFX provides the infrastructure necessary to develop true market mastery.
          </p>
        </div>

        {/* Engineering Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <h3 className="font-mono font-bold text-[#E8EDF5] text-sm">Truth & Transparency</h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              Zero fake profit screenshots, no guaranteed signal claims, and zero marketing gimmicks. Everything is mathematically verified.
            </p>
          </div>
          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <h3 className="font-mono font-bold text-[#E8EDF5] text-sm">Institutional Speed</h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              Every millisecond counts. Our custom charting engine renders with native tabular price readouts and instant multi-asset execution.
            </p>
          </div>
          <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-2">
            <h3 className="font-mono font-bold text-[#E8EDF5] text-sm">Empowerment</h3>
            <p className="text-[#8B95A7] text-xs leading-relaxed font-sans">
              We do not sell fish; we teach traders how to navigate the ocean with institutional tools, strict risk parameters, and continuous journaling.
            </p>
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
