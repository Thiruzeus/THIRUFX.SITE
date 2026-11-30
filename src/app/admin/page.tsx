"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  CreditCard,
  DollarSign,
  Activity,
  ShieldAlert,
  Server,
  ArrowUpRight,
  GraduationCap,
  HelpCircle,
} from "lucide-react";

export default function AdminOverviewPage() {
  const stats = [
    { label: "Total Registered Traders", value: "8,420", change: "+12.4%", icon: Users },
    { label: "Active Pro Subscriptions", value: "2,190", change: "+8.1%", icon: CreditCard },
    { label: "Monthly Recurring Revenue (MRR)", value: "$85,410", change: "+14.2%", icon: DollarSign },
    { label: "Active Live Simulation Sessions", value: "482", change: "Stable", icon: Activity },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      {/* Top Banner */}
      <div className="p-5 rounded-xl bg-amber-950/20 border border-amber-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h1 className="text-lg sm:text-xl font-bold text-white uppercase tracking-tight">
              THIRUFX Platform Administration
            </h1>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Global operational control plane: User RBAC, subscriptions, CMS, scripts, and real-time telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            ALL CLUSTERS OPERATIONAL
          </span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="p-5 rounded-xl bg-[#0b0f19] border border-line space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 uppercase">{s.label}</span>
                <Icon className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-0.5 font-semibold">
                <ArrowUpRight className="w-3 h-3" /> {s.change} vs prior month
              </div>
            </div>
          );
        })}
      </div>

      {/* Operations Quick Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-xl bg-[#0b0f19] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Recent User Audits</h3>
          <div className="space-y-2 text-[11px]">
            {[
              { email: "trader_99@yahoo.com", action: "Upgraded to Pro Elite", time: "12m ago" },
              { email: "quant_fund@desk.co", action: "Requested Desk Seats", time: "44m ago" },
              { email: "novice_fx@gmail.com", action: "Completed SMC Module 1", time: "1h ago" },
            ].map((u, i) => (
              <div key={i} className="p-2.5 rounded bg-[#07090e] border border-line">
                <div className="font-bold text-white">{u.email}</div>
                <div className="text-slate-400 text-[10px] flex justify-between mt-0.5">
                  <span>{u.action}</span>
                  <span className="text-slate-500">{u.time}</span>
                </div>
              </div>
            ))}
          </div>
          <Link href="/admin/users" className="block text-center text-sky-400 hover:text-sky-300 font-bold pt-2">
            View All Users →
          </Link>
        </div>

        <div className="p-5 rounded-xl bg-[#0b0f19] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Script Submissions Pending</h3>
          <div className="space-y-2 text-[11px]">
            {[
              { name: "ICT Fair Value Gap Scanner v3", author: "@dev_mql", status: "Pending Review" },
              { name: "Wyckoff Phase Auto-Annotator", author: "@chart_genius", status: "Security Audit" },
            ].map((sc, i) => (
              <div key={i} className="p-2.5 rounded bg-[#07090e] border border-line">
                <div className="font-bold text-white">{sc.name}</div>
                <div className="text-slate-400 text-[10px] flex justify-between mt-0.5">
                  <span>By {sc.author}</span>
                  <span className="text-amber-400">{sc.status}</span>
                </div>
              </div>
            ))}
          </div>
          <Link href="/admin/scripts" className="block text-center text-sky-400 hover:text-sky-300 font-bold pt-2">
            Audit Scripts →
          </Link>
        </div>

        <div className="p-5 rounded-xl bg-[#0b0f19] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Support Queue Summary</h3>
          <div className="space-y-2 text-[11px]">
            <div className="p-2.5 rounded bg-[#07090e] border border-line flex justify-between items-center">
              <span>Open Support Tickets</span>
              <span className="font-bold text-amber-400">3 Tickets</span>
            </div>
            <div className="p-2.5 rounded bg-[#07090e] border border-line flex justify-between items-center">
              <span>Average Resolution Speed</span>
              <span className="font-bold text-emerald-400">18 Minutes</span>
            </div>
            <div className="p-2.5 rounded bg-[#07090e] border border-line flex justify-between items-center">
              <span>Member Satisfaction Score</span>
              <span className="font-bold text-sky-400">99.4%</span>
            </div>
          </div>
          <Link href="/admin/support" className="block text-center text-sky-400 hover:text-sky-300 font-bold pt-2">
            Open Support Console →
          </Link>
        </div>
      </div>
    </div>
  );
}
