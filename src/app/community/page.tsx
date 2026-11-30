"use client";

import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Users, MessageSquare, TrendingUp, ShieldCheck, Trophy, ArrowRight } from "lucide-react";

export default function CommunityPublicPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Collective Edge
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            The THIRUFX Trader Community
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Collaborate with systematic traders worldwide. Share validated trade setups, exchange charting layouts, and participate in weekly leaderboard challenges.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dashboard/community"
              className="px-6 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs font-mono shadow-md flex items-center gap-2"
            >
              <span>Join Discussion Forum</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#10141D] border border-line space-y-3">
            <MessageSquare className="w-8 h-8 text-sky-400" />
            <h3 className="font-mono font-bold text-white text-base">Verified Trade Setups</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Every shared chart links directly to terminal interactive drawings with clear invalidation levels. No unverified signal spam.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-[#10141D] border border-line space-y-3">
            <Trophy className="w-8 h-8 text-amber-400" />
            <h3 className="font-mono font-bold text-white text-base">Weekly Paper Leaderboard</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Compete on risk-adjusted metrics like Sharpe and maximum drawdown rather than sheer gambling leverage. Earn XP and unlock pro badges.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-[#10141D] border border-line space-y-3">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
            <h3 className="font-mono font-bold text-white text-base">Strict Moderation</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Zero tolerance for toxic hype, financial advisory solicitation, or fake broker affiliate links. A professional atmosphere.
            </p>
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
