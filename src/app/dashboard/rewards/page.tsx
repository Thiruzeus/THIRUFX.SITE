"use client";

import React from "react";
import { usePlatform } from "@/context/PlatformContext";
import { Gift, Zap, Award, CheckCircle2, Flame, Star } from "lucide-react";

export default function RewardsPage() {
  const { user } = usePlatform();

  const quests = [
    { title: "Log 5 Trades in Journal", xp: 150, progress: "4 / 5", completed: false },
    { title: "Complete SMC Module 1 Quiz", xp: 200, progress: "Completed", completed: true },
    { title: "Maintain 1.0% Risk on 10 Trades", xp: 350, progress: "8 / 10", completed: false },
    { title: "Publish 1 Validated Setup to Community", xp: 100, progress: "Completed", completed: true },
  ];

  const redeemable = [
    { title: "1 Month Pro Elite Subscription Extension", cost: "5,000 XP", available: false },
    { title: "Exclusive Institutional Order Flow Video Vault", cost: "3,000 XP", available: true },
    { title: "Custom Discord Pro Trader Role & Channel", cost: "1,500 XP", available: true },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <Gift className="w-6 h-6 text-sky-400" />
          <span>Rewards & Quests Center</span>
        </h1>
        <p className="text-slate-400">Complete discipline missions, gain trader XP, and redeem perks.</p>
      </div>

      {/* Status Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-[10px] text-slate-400 uppercase">Current Trader XP</span>
          <div className="text-2xl font-bold text-amber-400">{user.xp} XP</div>
          <div className="text-[10px] text-slate-500">1,160 XP to Level {user.level + 1}</div>
        </div>

        <div className="p-5 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-[10px] text-slate-400 uppercase">Trader Discipline Level</span>
          <div className="text-2xl font-bold text-sky-400">Level {user.level}</div>
          <div className="text-[10px] text-slate-500">Title: Systematic Specialist</div>
        </div>

        <div className="p-5 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-[10px] text-slate-400 uppercase">Active Daily Streak</span>
          <div className="text-2xl font-bold text-rose-400 flex items-center gap-1.5">
            <Flame className="w-5 h-5 fill-rose-500" />
            <span>14 Days</span>
          </div>
          <div className="text-[10px] text-slate-500">2x XP Multiplier Active</div>
        </div>
      </div>

      {/* Quests & Missions */}
      <div className="p-5 rounded-xl bg-[#10141D] border border-line space-y-4">
        <h3 className="font-bold text-white text-sm">Active Weekly Quests</h3>
        <div className="space-y-2">
          {quests.map((q, i) => (
            <div
              key={i}
              className="p-3 rounded-lg bg-[#080A0F] border border-line flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                {q.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Star className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <div>
                  <span className={`font-semibold ${q.completed ? "line-through text-slate-500" : "text-white"}`}>
                    {q.title}
                  </span>
                  <div className="text-[10px] text-slate-500">Reward: +{q.xp} XP</div>
                </div>
              </div>
              <span className="font-bold text-slate-300">{q.progress}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Redeemable Perks */}
      <div className="p-5 rounded-xl bg-[#10141D] border border-line space-y-4">
        <h3 className="font-bold text-white text-sm">Redeem Rewards</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {redeemable.map((r, i) => (
            <div key={i} className="p-4 rounded-lg bg-[#080A0F] border border-line space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-white text-xs">{r.title}</h4>
                <div className="text-amber-400 font-bold mt-1">{r.cost}</div>
              </div>
              <button
                disabled={!r.available}
                onClick={() => alert(`Redeeming: ${r.title}`)}
                className="w-full py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold transition-colors"
              >
                {r.available ? "Redeem Reward" : "Locked (Insufficient XP)"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
