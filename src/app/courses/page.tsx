"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { BookOpen, Award, CheckCircle2, Clock, Users, ArrowRight } from "lucide-react";

export default function CoursesCatalogPage() {
  const allCourses = [
    { id: "c1", title: "Smart Money Concepts & Order Blocks", level: "All Levels", duration: "12 Hours", rating: "4.9/5", students: 1420 },
    { id: "c2", title: "Auction Market Theory & Market Profile", level: "Intermediate", duration: "8 Hours", rating: "4.8/5", students: 980 },
    { id: "c3", title: "Algorithmic Pine Script & Automation", level: "Advanced", duration: "10 Hours", rating: "4.9/5", students: 740 },
    { id: "c4", title: "Forex Risk Architecture & Portfolio Theory", level: "Advanced", duration: "6 Hours", rating: "5.0/5", students: 1150 },
    { id: "c5", title: "Price Action & Candle Delivery Secrets", level: "Beginner", duration: "5 Hours", rating: "4.7/5", students: 2300 },
    { id: "c6", title: "Trading Psychology: Cognitive Mastery", level: "All Levels", duration: "4 Hours", rating: "4.9/5", students: 1800 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Curriculum
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Mastery Course Library
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Rigorous, institutional education designed for real market execution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allCourses.map((c) => (
            <div key={c.id} className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">{c.level}</span>
                  <span>{c.duration}</span>
                </div>
                <h3 className="font-mono font-bold text-white text-base">{c.title}</h3>
                <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                  <span>★ {c.rating}</span>
                  <span>•</span>
                  <span>{c.students} Active Students</span>
                </div>
              </div>
              <Link
                href="/dashboard/education"
                className="w-full text-center py-2 rounded bg-slate-800 hover:bg-sky-600 text-white text-xs font-mono font-semibold transition-colors"
              >
                Enroll Now (Included in Pro)
              </Link>
            </div>
          ))}
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
