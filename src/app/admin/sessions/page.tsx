"use client";

import React from "react";
import { Calendar, Plus, Video } from "lucide-react";

export default function AdminSessionsPage() {
  const webinars = [
    { title: "Weekly London Open Breakdown", host: "Thirumalai FX", time: "Every Monday 06:30 UTC", registered: 412, status: "Active" },
    { title: "NFP Live Execution & Risk Management", host: "Quantitative Desk", time: "Dec 05, 13:00 UTC", registered: 890, status: "Scheduled" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Live Coaching & Webinar Sessions</h1>
          <p className="text-slate-400">Schedule streaming broadcasts, student Q&A desks, and live market webinars.</p>
        </div>

        <button className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit">
          <Plus className="w-4 h-4" />
          <span>Schedule Broadcast</span>
        </button>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Session Title</th>
              <th className="p-3">Host</th>
              <th className="p-3">Scheduled Time</th>
              <th className="p-3">Registered Traders</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {webinars.map((w, idx) => (
              <tr key={idx} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 font-bold text-white">{w.title}</td>
                <td className="p-3 text-slate-300">{w.host}</td>
                <td className="p-3 text-slate-400">{w.time}</td>
                <td className="p-3 text-sky-400 font-bold">{w.registered} Students</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                    {w.status}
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
