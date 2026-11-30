"use client";

import React, { useState, useEffect } from "react";
import { Clock, Globe, ArrowRight, Zap, ShieldCheck, Calendar, Activity } from "lucide-react";

interface SessionInfo {
  city: string;
  region: string;
  localHours: string;
  openUtcHour: number;
  openUtcMin: number;
  closeUtcHour: number;
  closeUtcMin: number;
  pairs: string;
  color: string;
}

export default function MarketSessionsPage() {
  const [now, setNow] = useState<Date>(new Date());
  const [utcTimeStr, setUtcTimeStr] = useState("");

  useEffect(() => {
    const update = () => {
      const current = new Date();
      setNow(current);
      setUtcTimeStr(
        current.toUTCString().slice(17, 25) + " UTC"
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Determine Daylight Saving Time status dynamically
  const isDateInUkDst = (d: Date): boolean => {
    const year = d.getUTCFullYear();
    // UK DST: Last Sunday in March to Last Sunday in October
    const marchLastSunday = new Date(Date.UTC(year, 2, 31 - (new Date(Date.UTC(year, 2, 31)).getUTCDay()), 1, 0));
    const octoberLastSunday = new Date(Date.UTC(year, 9, 31 - (new Date(Date.UTC(year, 9, 31)).getUTCDay()), 1, 0));
    return d >= marchLastSunday && d < octoberLastSunday;
  };

  const isDateInUsDst = (d: Date): boolean => {
    const year = d.getUTCFullYear();
    // US DST: Second Sunday in March to First Sunday in November
    const marchSecondSunday = new Date(Date.UTC(year, 2, 14 - (new Date(Date.UTC(year, 2, 14)).getUTCDay()), 7, 0));
    const novFirstSunday = new Date(Date.UTC(year, 10, 7 - (new Date(Date.UTC(year, 10, 7)).getUTCDay()), 6, 0));
    return d >= marchSecondSunday && d < novFirstSunday;
  };

  const isUkDst = isDateInUkDst(now);
  const isUsDst = isDateInUsDst(now);

  // Dynamic session open/close in UTC
  // London local is 08:00 - 17:00.
  // In Summer (BST, UTC+1): 07:00 - 16:00 UTC.
  // In Winter (GMT, UTC+0): 08:00 - 17:00 UTC.
  const londonOpen = isUkDst ? 7 : 8;
  const londonClose = isUkDst ? 16 : 17;

  // New York local is 08:00 - 17:00.
  // In Summer (EDT, UTC-4): 12:00 - 21:00 UTC.
  // In Winter (EST, UTC-5): 13:00 - 22:00 UTC.
  const nyOpen = isUsDst ? 12 : 13;
  const nyClose = isUsDst ? 21 : 22;

  // Overlap window: from nyOpen to londonClose
  // In Winter: 13:00 to 17:00 UTC (4-hour overlap)
  // In Summer: 12:00 to 16:00 UTC (4-hour overlap)
  const overlapOpenHour = nyOpen;
  const overlapCloseHour = londonClose;

  const currentUtcHour = now.getUTCHours();
  const currentUtcMin = now.getUTCMinutes();
  const currentUtcDecimal = currentUtcHour + currentUtcMin / 60;

  const isSessionOpen = (open: number, close: number): boolean => {
    if (open < close) {
      return currentUtcDecimal >= open && currentUtcDecimal < close;
    }
    // Overnight session (e.g. Sydney 21:00 to 06:00)
    return currentUtcDecimal >= open || currentUtcDecimal < close;
  };

  const isOverlapActive = currentUtcDecimal >= overlapOpenHour && currentUtcDecimal < overlapCloseHour;

  const sessions: (SessionInfo & { active: boolean; displayHours: string })[] = [
    {
      city: "Sydney",
      region: "Pacific (AEST / AEDT)",
      localHours: "07:00 – 16:00 Local",
      openUtcHour: 21,
      openUtcMin: 0,
      closeUtcHour: 6,
      closeUtcMin: 0,
      pairs: "AUD, NZD, AUDJPY",
      color: "from-blue-900/40 to-slate-900",
      active: isSessionOpen(21, 6),
      displayHours: "21:00 UTC → 06:00 UTC",
    },
    {
      city: "Tokyo",
      region: "Asian (JST UTC+9)",
      localHours: "09:00 – 18:00 Local",
      openUtcHour: 0,
      openUtcMin: 0,
      closeUtcHour: 9,
      closeUtcMin: 0,
      pairs: "USDJPY, EURJPY, AUDJPY",
      color: "from-purple-900/40 to-slate-900",
      active: isSessionOpen(0, 9),
      displayHours: "00:00 UTC → 09:00 UTC",
    },
    {
      city: "London",
      region: `European (${isUkDst ? "BST UTC+1" : "GMT UTC+0"})`,
      localHours: "08:00 – 17:00 Local",
      openUtcHour: londonOpen,
      openUtcMin: 0,
      closeUtcHour: londonClose,
      closeUtcMin: 0,
      pairs: "EURUSD, GBPUSD, EURGBP, Gold",
      color: "from-emerald-900/40 to-slate-900",
      active: isSessionOpen(londonOpen, londonClose),
      displayHours: `${londonOpen.toString().padStart(2, "0")}:00 UTC → ${londonClose.toString().padStart(2, "0")}:00 UTC`,
    },
    {
      city: "New York",
      region: `American (${isUsDst ? "EDT UTC-4" : "EST UTC-5"})`,
      localHours: "08:00 – 17:00 Local",
      openUtcHour: nyOpen,
      openUtcMin: 0,
      closeUtcHour: nyClose,
      closeUtcMin: 0,
      pairs: "EURUSD, USDJPY, USDCAD, XAUUSD",
      color: "from-sky-900/40 to-slate-900",
      active: isSessionOpen(nyOpen, nyClose),
      displayHours: `${nyOpen.toString().padStart(2, "0")}:00 UTC → ${nyClose.toString().padStart(2, "0")}:00 UTC`,
    },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      {/* Page Title & Clock */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Global Forex Market Sessions</h1>
          <p className="text-slate-400">
            Dynamic Daylight Saving Time (DST) session engine with precision liquidity overlaps.
          </p>
        </div>

        <div className="p-3 bg-[#10141D] border border-line rounded-lg flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-sky-400 animate-spin-slow" />
          <div>
            <div className="text-[10px] text-slate-500 uppercase">Synchronized Global Time</div>
            <div className="text-white font-bold text-sm tabular-nums">{utcTimeStr || "12:00:00 UTC"}</div>
          </div>
        </div>
      </div>

      {/* DST Engine Status Notification */}
      <div className="p-4 rounded-xl bg-[#10141D] border border-line flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white flex items-center gap-2">
              <span>Dynamic DST Engine: {isUkDst || isUsDst ? "Summer Mode" : "Winter Standard Time (EST / GMT)"}</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-sky-950 text-sky-400 border border-sky-800">
                Auto-Compensating
              </span>
            </div>
            <p className="text-slate-400 text-[11px] mt-0.5">
              London is in {isUkDst ? "BST (UTC+1)" : "GMT (UTC+0)"}; New York is in {isUsDst ? "EDT (UTC-4)" : "EST (UTC-5)"}.
              London–NY overlap dynamically calculates to <strong>{overlapOpenHour}:00 – {overlapCloseHour}:00 UTC</strong>.
            </p>
          </div>
        </div>

        <div className="text-right text-[11px] text-slate-400 shrink-0">
          <div>UK DST: <strong className={isUkDst ? "text-emerald-400" : "text-amber-400"}>{isUkDst ? "Active" : "Inactive (GMT)"}</strong></div>
          <div>US DST: <strong className={isUsDst ? "text-emerald-400" : "text-amber-400"}>{isUsDst ? "Active" : "Inactive (EST)"}</strong></div>
        </div>
      </div>

      {/* Overlap Status Banner */}
      <div
        className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
          isOverlapActive
            ? "bg-gradient-to-r from-emerald-950/60 to-[#10141D] border-emerald-700/60 shadow-lg shadow-emerald-950/20"
            : "bg-gradient-to-r from-[#10141D] to-[#080A0F] border-line"
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isOverlapActive ? "bg-emerald-400 animate-ping" : "bg-slate-500"
              }`}
            />
            <span
              className={`font-bold text-[10px] uppercase tracking-wide ${
                isOverlapActive ? "text-emerald-400" : "text-slate-400"
              }`}
            >
              {isOverlapActive ? "Peak Volatility Window Currently Active" : "Peak Volatility Window (Standby)"}
            </span>
          </div>
          <h3 className="text-white font-bold text-base">
            London & New York Overlap ({overlapOpenHour}:00 – {overlapCloseHour}:00 UTC)
          </h3>
          <p className="text-slate-400 text-[11px] max-w-2xl">
            The London–New York interbank overlap concentrates roughly 70% of total daily global forex volume.
            Due to standard Daylight Saving Time offsets, this window runs from{" "}
            <strong className="text-white">{overlapOpenHour}:00 to {overlapCloseHour}:00 UTC</strong> during winter.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded text-xs font-bold ${
              isOverlapActive
                ? "bg-emerald-950 text-emerald-400 border border-emerald-800 animate-pulse"
                : "bg-slate-900 text-slate-400 border border-line"
            }`}
          >
            {isOverlapActive ? "OVERLAP OPEN" : `OPENS AT ${overlapOpenHour}:00 UTC`}
          </span>
        </div>
      </div>

      {/* Session Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sessions.map((s, i) => (
          <div
            key={i}
            className={`p-5 rounded-xl border space-y-3 transition-all ${
              s.active
                ? "bg-[#10141D] border-sky-500/60 shadow-lg shadow-sky-500/10"
                : "bg-[#10141D] border-line opacity-75"
            }`}
          >
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <div>
                <span className="font-bold text-white text-sm">{s.city}</span>
                <div className="text-[10px] text-slate-400">{s.region}</div>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  s.active
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                    : "bg-slate-900 text-slate-500 border border-line"
                }`}
              >
                {s.active ? "SESSION OPEN" : "CLOSED"}
              </span>
            </div>

            <div className="space-y-1.5 text-slate-400 text-[11px]">
              <div>
                <span className="text-slate-500">UTC Range:</span>{" "}
                <strong className="text-white">{s.displayHours}</strong>
              </div>
              <div>
                <span className="text-slate-500">Local Desk:</span>{" "}
                <span className="text-slate-300">{s.localHours}</span>
              </div>
              <div>
                <span className="text-slate-500">High Volume:</span>{" "}
                <strong className="text-sky-300">{s.pairs}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}