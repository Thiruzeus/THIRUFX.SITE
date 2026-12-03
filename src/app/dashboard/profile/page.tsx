"use client";

import React from "react";
import { usePlatformApp } from "@/context/PlatformContext";
import { User, ShieldCheck, Award, Calendar, Mail } from "lucide-react";

export default function ProfilePage() {
  const { user } = usePlatformApp();

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Trader Profile</h1>
        <p className="text-slate-400">Public badges, trading credentials, and verified achievements.</p>
      </div>

      <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-[#242B38] pb-6">
          <div className="w-16 h-16 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent text-2xl font-bold font-display">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-lg font-bold text-[#E8EDF5]">{user.name}</h2>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[#8B95A7]">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> {user.email}
              </span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded bg-[#151A24] text-accent border border-[#242B38] text-[10px] font-bold">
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
              <div key={i} className="p-3 rounded-lg bg-[#080A0F] border border-line space-y-1 text-center">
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
