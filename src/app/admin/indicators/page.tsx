"use client";

import React from "react";
import { Sliders, Plus, CheckCircle2 } from "lucide-react";

export default function AdminIndicatorsPage() {
  const indicators = [
    { name: "THIRU Fair Value Gap Matrix v5", version: "v5.2", language: "Pine Script v5", access: "Pro Members", status: "Active" },
    { name: "Institutional Order Block Sweeper", version: "v3.1", language: "Pine Script v5", access: "Pro Members", status: "Active" },
    { name: "Session Killzones & Overlap", version: "v4.0", language: "Pine Script v5", access: "All Members", status: "Active" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Indicators Administration</h1>
          <p className="text-slate-400">Manage proprietary indicators, access permissions, and release versions.</p>
        </div>

        <button className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit">
          <Plus className="w-4 h-4" />
          <span>Deploy Indicator</span>
        </button>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Indicator Name</th>
              <th className="p-3">Version</th>
              <th className="p-3">Codebase</th>
              <th className="p-3">Access Tier</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {indicators.map((ind, i) => (
              <tr key={i} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 font-bold text-white">{ind.name}</td>
                <td className="p-3 text-slate-300">{ind.version}</td>
                <td className="p-3 text-slate-400">{ind.language}</td>
                <td className="p-3 text-sky-400 font-semibold">{ind.access}</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                    {ind.status}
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
