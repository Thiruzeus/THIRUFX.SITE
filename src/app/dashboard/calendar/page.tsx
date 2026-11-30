"use client";

import React, { useState } from "react";
import { Calendar, Clock, AlertCircle, Filter } from "lucide-react";

export default function CalendarPage() {
  const [filterImpact, setFilterImpact] = useState<"all" | "high">("all");

  const events = [
    { time: "08:30 UTC", cur: "USD", impact: "HIGH", event: "US Non-Farm Payrolls (NFP)", forecast: "185K", previous: "150K", actual: "--" },
    { time: "08:30 UTC", cur: "USD", impact: "HIGH", event: "Unemployment Rate", forecast: "4.1%", previous: "4.1%", actual: "--" },
    { time: "09:30 UTC", cur: "GBP", impact: "MEDIUM", event: "BoE MPC Member Speech", forecast: "--", previous: "--", actual: "--" },
    { time: "13:00 UTC", cur: "EUR", impact: "HIGH", event: "ECB President Lagarde Speaks", forecast: "--", previous: "--", actual: "--" },
    { time: "15:00 UTC", cur: "USD", impact: "HIGH", event: "ISM Services PMI", forecast: "53.2", previous: "52.8", actual: "--" },
    { time: "23:30 UTC", cur: "JPY", impact: "MEDIUM", event: "Tokyo Core CPI YoY", forecast: "2.3%", previous: "2.4%", actual: "--" },
  ];

  const filtered = filterImpact === "all" ? events : events.filter((e) => e.impact === "HIGH");

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Economic & Market Calendar</h1>
          <p className="text-slate-400">High-impact macro catalysts, central bank releases, and session countdowns.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setFilterImpact(filterImpact === "all" ? "high" : "all")}
            className={`px-3 py-1.5 rounded border text-xs ${
              filterImpact === "high"
                ? "bg-trade-down/10 text-trade-down border-trade-down/30"
                : "bg-slate-800 text-slate-300 border-line"
            }`}
          >
            {filterImpact === "high" ? "High Impact Only (Active)" : "Filter High Impact"}
          </button>
        </div>
      </div>

      <div className="rounded bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Time</th>
              <th className="p-3">Currency</th>
              <th className="p-3">Impact</th>
              <th className="p-3">Economic Catalyst Event</th>
              <th className="p-3">Forecast</th>
              <th className="p-3">Previous</th>
              <th className="p-3">Actual Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {filtered.map((item, idx) => (
              <tr key={idx} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 text-slate-300 font-semibold">{item.time}</td>
                <td className="p-3 font-bold text-white">{item.cur}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.impact === "HIGH"
                        ? "bg-trade-down/10 text-trade-down border border-trade-down/30"
                        : "bg-amber-950 text-amber-400 border border-amber-800"
                    }`}
                  >
                    {item.impact}
                  </span>
                </td>
                <td className="p-3 text-white font-medium">{item.event}</td>
                <td className="p-3 text-slate-400">{item.forecast}</td>
                <td className="p-3 text-slate-400">{item.previous}</td>
                <td className="p-3 text-accent font-bold">{item.actual}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
