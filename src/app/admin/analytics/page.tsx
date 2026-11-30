"use client";

import React from "react";
import { BarChart3, Activity, Server, Users, ArrowUpRight } from "lucide-react";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl font-bold text-white">System Telemetry & Platform Analytics</h1>
        <p className="text-slate-400">Real-time WebSocket throughput, server loads, and subscriber retention.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Peak WebSocket Connections</span>
          <div className="text-2xl font-bold text-white">12,480</div>
          <div className="text-[10px] text-emerald-400">Active Node Pool: 6 / 6</div>
        </div>

        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Tick Latency (p99)</span>
          <div className="text-2xl font-bold text-sky-400">4.2 ms</div>
          <div className="text-[10px] text-slate-500">Global edge routing</div>
        </div>

        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">Daily Simulated Volume</span>
          <div className="text-2xl font-bold text-emerald-400">$48.2M</div>
          <div className="text-[10px] text-slate-500">14,210 Paper Orders</div>
        </div>

        <div className="p-4 rounded-xl bg-[#10141D] border border-line space-y-1">
          <span className="text-slate-400 text-[10px] uppercase">90-Day Retention</span>
          <div className="text-2xl font-bold text-amber-400">89.4%</div>
          <div className="text-[10px] text-slate-500">Top decile fintech SaaS</div>
        </div>
      </div>
    </div>
  );
}
