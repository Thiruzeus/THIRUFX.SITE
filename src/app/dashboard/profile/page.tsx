"use client";

import React from "react";
import { usePlatform } from "@/context/PlatformContext";
import { User, ShieldCheck, Award, Calendar, Mail } from "lucide-react";

export default function ProfilePage() {
  const { user } = usePlatform();

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Trader Profile</h1>
        <p className="text-slate-400">Public badges, trading credentials, and verified achievements.</p>
      </div>

      <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-line pb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-xl">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-lg font-bold text-white">{user.name}</h2>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-slate-400">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> {user.email}
              </span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800 text-[10px] font-bold">
                {user.plan}
              </span>
            </div>
          </div>
        </div>

        {/* Badges Showcase */}
        <div className="space-y-3">
          <h3 className="font-bold text-white text-sm">Earned Platform Badges</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { name: "SMC Certified", desc: "Completed Academy Course" },
              { name: "Risk Master", desc: "100+ Trades under 1% risk" },
              { name: "14-Day Streak", desc: "Active daily journaling" },
              { name: "Top 5 Leaderboard", desc: "Top Sharpe performer" },
            ].map((b, i) => (
              <div key={i} className="p-3 rounded-lg bg-[#07090e] border border-line space-y-1 text-center">
                <Award className="w-5 h-5 text-amber-400 mx-auto" />
                <div className="font-bold text-white text-[11px]">{b.name}</div>
                <div className="text-[9px] text-slate-500">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
