"use client";

import React, { useState, useEffect } from "react";
import { Clock, Globe, ArrowRight } from "lucide-react";

export default function MarketSessionsPage() {
  const [utcTime, setUtcTime] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().slice(17, 25) + " UTC");
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const sessions = [
    { city: "Sydney", open: "21:00 UTC", close: "06:00 UTC", active: false, pairs: "AUD, NZD" },
    { city: "Tokyo (Asian)", open: "00:00 UTC", close: "09:00 UTC", active: false, pairs: "JPY, AUD" },
    { city: "London (European)", open: "07:00 UTC", close: "16:00 UTC", active: true, pairs: "EUR, GBP, CHF" },
    { city: "New York (American)", open: "12:00 UTC", close: "21:00 UTC", active: true, pairs: "USD, CAD, Gold" },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Global Forex Market Sessions</h1>
          <p className="text-slate-400">Live operational hours, volatility volume windows, and interbank overlaps.</p>
        </div>

        <div className="p-3 bg-[#0c1220] border border-line rounded-lg flex items-center gap-2">
          <Clock className="w-4 h-4 text-sky-400 animate-spin-slow" />
          <span className="text-white font-bold text-sm">{utcTime || "12:00:00 UTC"}</span>
        </div>
      </div>

      {/* Overlap Status Banner */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-emerald-950/40 to-[#0e1624] border border-emerald-800/40 flex items-center justify-between">
        <div>
          <span className="text-emerald-400 font-bold text-[10px] uppercase">Peak Volatility Window Active</span>
          <h3 className="text-white font-bold text-base mt-0.5">London & New York Overlap (12:00 - 16:00 UTC)</h3>
          <p className="text-slate-400 text-[11px] mt-1">
            Highest liquidity volume of the global 24-hour cycle. 70% of daily FX volume transacts during this 4-hour window.
          </p>
        </div>
      </div>

      {/* Session Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {sessions.map((s, i) => (
          <div
            key={i}
            className={`p-5 rounded-xl border space-y-3 ${
              s.active
                ? "bg-[#0c1322] border-sky-500/60 shadow-lg shadow-sky-500/10"
                : "bg-[#0b0f19] border-line opacity-70"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm">{s.city}</span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  s.active ? "bg-emerald-950 text-emerald-400 border border-emerald-800" : "bg-slate-900 text-slate-500"
                }`}
              >
                {s.active ? "OPEN" : "CLOSED"}
              </span>
            </div>

            <div className="space-y-1 text-slate-400 text-[11px]">
              <div>Hours: {s.open} → {s.close}</div>
              <div>Key Currencies: <strong className="text-white">{s.pairs}</strong></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
