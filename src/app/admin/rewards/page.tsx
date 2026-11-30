"use client";

import React from "react";
import { Gift, Plus, Award, Flame } from "lucide-react";

export default function AdminRewardsPage() {
  const quests = [
    { title: "Log 5 Trades in Journal", xp: "+150 XP", cadence: "Weekly", status: "Active" },
    { title: "Complete SMC Module 1 Quiz", xp: "+200 XP", cadence: "One-Time", status: "Active" },
    { title: "Maintain 1.0% Risk on 10 Trades", xp: "+350 XP", cadence: "Weekly", status: "Active" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Quests & XP Rewards Engine</h1>
          <p className="text-slate-400">Configure gamification rules, daily streaks, and loyalty perks.</p>
        </div>

        <button className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit">
          <Plus className="w-4 h-4" />
          <span>New Quest Mission</span>
        </button>
      </div>

      <div className="rounded-xl bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Mission Name</th>
              <th className="p-3">Cadence</th>
              <th className="p-3">XP Grant</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {quests.map((q, i) => (
              <tr key={i} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 font-bold text-white">{q.title}</td>
                <td className="p-3 text-slate-300">{q.cadence}</td>
                <td className="p-3 font-bold text-amber-400">{q.xp}</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                    {q.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
