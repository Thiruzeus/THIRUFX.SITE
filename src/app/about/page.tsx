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
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Our Mission & DNA
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            About THIRUFX
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-2xl mx-auto">
            Built from scratch to empower systematic, disciplined traders with institutional-grade technology, rigorous analytics, and zero marketing fluff.
          </p>
        </div>

        {/* Narrative */}
        <div className="p-8 rounded-xl bg-[#0b0f19] border border-line space-y-6 text-sm text-slate-300 leading-relaxed font-sans">
          <h2 className="text-xl font-bold font-mono text-white">Why THIRUFX Was Created</h2>
          <p>
            The retail trading industry has long been broken. Traders are routinely sold miraculous get-rich-quick indicator gizmos, forced to pay 5 separate subscriptions for charting, journal spreadsheets, and market news, and steered toward high-spread brokers without systematic risk management.
          </p>
          <p>
            THIRUFX was born out of a simple engineering conviction: <strong className="text-white">a trader’s longevity is determined by math, execution discipline, and feedback loops</strong>. By unifying institutional charting, an automated trade journal, risk calculators, and real market education into a single cohesive interface, THIRUFX provides the infrastructure necessary to develop true market mastery.
          </p>
        </div>

        {/* Engineering Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#0c111c] border border-line space-y-2">
            <h3 className="font-mono font-bold text-white text-sm">Truth & Transparency</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Zero fake profit screenshots, no guaranteed signal claims, and zero marketing gimmicks. Everything is mathematically verified.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-[#0c111c] border border-line space-y-2">
            <h3 className="font-mono font-bold text-white text-sm">Institutional Speed</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Every millisecond counts. Our custom charting engine renders at 60 FPS with native tabular price readouts and instant trade simulation.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-[#0c111c] border border-line space-y-2">
            <h3 className="font-mono font-bold text-white text-sm">Empowerment</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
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
