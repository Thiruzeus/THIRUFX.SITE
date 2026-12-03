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
      <div className="p-5 rounded bg-[#10141D] border border-[#242B38] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-accent" />
            <h1 className="text-lg sm:text-xl font-bold text-[#E8EDF5] uppercase tracking-tight font-sans">
              THIRUFX Platform Administration
            </h1>
          </div>
          <p className="text-[#8B95A7] text-xs mt-1">
            Global operational control plane: User RBAC, subscriptions, CME data telemetry, and system audits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#151A24] text-trade-up border border-trade-up/30 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-trade-up"></span>
            ALL CLUSTERS OPERATIONAL
          </span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#8B95A7] uppercase font-bold">{s.label}</span>
                <Icon className="w-4 h-4 text-accent" />
              </div>
              <div className="text-2xl font-bold text-[#E8EDF5] tabular-nums">{s.value}</div>
              <div className="text-[10px] text-trade-up flex items-center gap-0.5 font-semibold">
                <ArrowUpRight className="w-3 h-3" /> {s.change} vs prior month
              </div>
            </div>
          );
        })}
      </div>

      {/* Operations Quick Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-3">
          <h3 className="font-bold text-[#E8EDF5] text-sm">Recent User Audits</h3>
          <div className="space-y-2 text-[11px]">
            {[
              { email: "t***99@example.com", action: "Upgraded to Pro Trader", time: "12m ago" },
              { email: "q***fund@desk.co", action: "Requested Desk Seats", time: "44m ago" },
              { email: "n***fx@example.com", action: "Completed SMC Module 1", time: "1h ago" },
            ].map((u, i) => (
              <div key={i} className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <div className="font-bold text-[#E8EDF5]">{u.email}</div>
                <div className="text-[#8B95A7] text-[10px] flex justify-between mt-0.5">
                  <span>{u.action}</span>
                  <span>{u.time}</span>
                </div>
              </div>
            ))}
          </div>
          <Link href="/admin/users" className="block text-center text-accent hover:underline font-bold pt-2">
            View All Users →
          </Link>
        </div>

        <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-3">
          <h3 className="font-bold text-[#E8EDF5] text-sm">Script Submissions Pending</h3>
          <div className="space-y-2 text-[11px]">
            {[
              { name: "ICT Fair Value Gap Scanner v3", author: "@dev_mql", status: "Pending Review" },
              { name: "Wyckoff Phase Auto-Annotator", author: "@chart_genius", status: "Security Audit" },
            ].map((sc, i) => (
              <div key={i} className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
                <div className="font-bold text-[#E8EDF5]">{sc.name}</div>
                <div className="text-[#8B95A7] text-[10px] flex justify-between mt-0.5">
                  <span>By {sc.author}</span>
                  <span className="text-trade-warn font-semibold">{sc.status}</span>
                </div>
              </div>
            ))}
          </div>
          <Link href="/admin/scripts" className="block text-center text-accent hover:underline font-bold pt-2">
            Audit Scripts →
          </Link>
        </div>

        <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-3">
          <h3 className="font-bold text-[#E8EDF5] text-sm">Support Queue Summary</h3>
          <div className="space-y-2 text-[11px]">
            <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38] flex justify-between items-center text-[#E8EDF5]">
              <span>Open Support Tickets</span>
              <span className="font-bold text-trade-warn">3 Tickets</span>
            </div>
            <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38] flex justify-between items-center text-[#E8EDF5]">
              <span>Average Resolution Speed</span>
              <span className="font-bold text-trade-up">18 Minutes</span>
            </div>
            <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38] flex justify-between items-center text-[#E8EDF5]">
              <span>Member Satisfaction Score</span>
              <span className="font-bold text-accent">99.4%</span>
            </div>
          </div>
          <Link href="/admin/support" className="block text-center text-accent hover:underline font-bold pt-2">
            Open Support Console →
          </Link>
        </div>
      </div>
    </div>
  );
}
