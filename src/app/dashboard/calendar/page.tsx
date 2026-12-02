"use client";

import React, { useState, useEffect } from "react";
import { biQuoteProvider } from "@/services/biquote-provider";
import { RefreshCw } from "lucide-react";

interface CalendarItem {
  id?: string;
  time?: string;
  date?: string;
  timestamp?: string;
  currency?: string;
  country?: string;
  countryCode?: string;
  impact?: string;
  importance?: string;
  title?: string;
  event?: string;
  name?: string;
  forecast?: string | number | null;
  previous?: string | number | null;
  actual?: string | number | null;
}

export default function CalendarPage() {
  const [filterImpact, setFilterImpact] = useState<"all" | "high">("all");
  const [events, setEvents] = useState<CalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCalendar = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await biQuoteProvider.getEconomicCalendar({
        importance: filterImpact === "high" ? "high" : undefined,
        limit: 50,
      });
      setEvents(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to fetch BiQuote economic calendar.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendar();
  }, [filterImpact]);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Economic & Market Calendar</h1>
          <p className="text-slate-400">
            Live macro releases sourced from BiQuote (/api/calendar).
          </p>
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
          <button
            onClick={loadCalendar}
            className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded bg-trade-down/10 border border-trade-down/30 text-trade-down">
          {error}
        </div>
      )}

      <div className="rounded bg-[#10141D] border border-line overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Time</th>
              <th className="p-3">Currency / Country</th>
              <th className="p-3">Impact</th>
              <th className="p-3">Economic Event</th>
              <th className="p-3">Forecast</th>
              <th className="p-3">Previous</th>
              <th className="p-3">Actual</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-[#8B95A7]">
                  Loading BiQuote economic calendar...
                </td>
              </tr>
            ) : events.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-[#8B95A7]">
                  No calendar events returned by BiQuote for this filter.
                </td>
              </tr>
            ) : (
              events.map((item, idx) => {
                const imp = String(item.impact || item.importance || "MEDIUM").toUpperCase();
                const ts = item.timestamp || item.date || item.time || "--";
                return (
                  <tr key={item.id || idx} className="hover:bg-[#151A24] transition-colors">
                    <td className="p-3 text-slate-300 font-semibold">{ts}</td>
                    <td className="p-3 font-bold text-white">
                      {item.currency || item.country || item.countryCode || "--"}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          imp.includes("HIGH")
                            ? "bg-trade-down/10 text-trade-down border border-trade-down/30"
                            : "bg-amber-950 text-amber-400 border border-amber-800"
                        }`}
                      >
                        {imp}
                      </span>
                    </td>
                    <td className="p-3 text-white font-medium">
                      {item.title || item.event || item.name || "Macro Event"}
                    </td>
                    <td className="p-3 text-slate-400">{item.forecast ?? "--"}</td>
                    <td className="p-3 text-slate-400">{item.previous ?? "--"}</td>
                    <td className="p-3 text-accent font-bold">{item.actual ?? "--"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
