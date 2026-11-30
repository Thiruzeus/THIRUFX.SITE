"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { BookOpen, Award, CheckCircle2, Video, FileText, ArrowRight, Clock } from "lucide-react";

export default function EducationPublicPage() {
  const courses = [
    {
      title: "Foundations of Systematic Forex",
      level: "Beginner",
      modules: 6,
      duration: "4.5 Hours",
      desc: "Auction market structure, currency pairs, pip calculations, margin mechanics, and broker execution types.",
      lessons: ["Understanding Market Liquidity", "Forex Order Types & Spreads", "Risk Management Fundamentals"],
    },
    {
      title: "Institutional Order Flow & Smart Money",
      level: "Intermediate",
      modules: 8,
      duration: "8.0 Hours",
      desc: "Fair Value Gaps, Order Blocks, Liquidity Sweeps, and multi-timeframe market structure shifts.",
      lessons: ["Liquidity Engineering & Stop Runs", "Mitigation & Inversion Blocks", "London Open Manipulation"],
    },
    {
      title: "Professional Risk Engineering & Mindset",
      level: "Advanced",
      modules: 5,
      duration: "5.2 Hours",
      desc: "Risk of ruin mathematics, equity curve management, cognitive bias mitigation, and trade journal optimization.",
      lessons: ["Kelly Criterion in Discretionary Trading", "Drawdown Protocols", "Building a Scalable Playbook"],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Academy LMS
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Trader Education System
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            From auction market mechanics to institutional order flow. Structured video lessons, PDF blueprints, quizzes, and execution frameworks.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dashboard/education"
              className="px-6 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs font-mono shadow-md flex items-center gap-2"
            >
              <span>Explore Student Academy</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Course Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((c, i) => (
            <div
              key={i}
              className="flex flex-col justify-between rounded-xl bg-[#0b0f19] border border-line p-6 space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                    {c.level}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{c.duration}</span>
                  </div>
                </div>
                <h3 className="font-mono font-bold text-white text-base">{c.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{c.desc}</p>

                <div className="pt-2 border-t border-line space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Core Syllabus:</span>
                  {c.lessons.map((lesson, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[11px] text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{lesson}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-line">
                <Link
                  href="/dashboard/education"
                  className="w-full block text-center py-2 rounded bg-slate-800 hover:bg-sky-600 hover:text-white text-slate-200 text-xs font-mono font-semibold transition-colors"
                >
                  Start Course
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
