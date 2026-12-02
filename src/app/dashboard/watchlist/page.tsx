"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePlatform } from "@/context/PlatformContext";
import { biQuoteProvider } from "@/services/biquote-provider";
import { Search, ArrowUpRight, ArrowDownRight, Terminal } from "lucide-react";

export default function WatchlistPage() {
  const { instruments, quotes, setActiveSymbol, biQuoteStatus } = usePlatform();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      instruments
        .filter((i) => {
          const matchesFilter = filter === "all" || i.category === filter;
          const matchesSearch =
            i.symbol.toLowerCase().includes(search.toLowerCase()) ||
            i.name.toLowerCase().includes(search.toLowerCase());
          return matchesFilter && matchesSearch;
        })
        .slice(0, 120),
    [instruments, filter, search]
  );

  // Batch fetch latest quotes for currently visible symbols via /api/latest
  useEffect(() => {
    const syms = filtered.map((i) => i.symbol).slice(0, 60);
    if (syms.length > 0) {
      biQuoteProvider.getLatestBatch(syms, true).catch(() => {});
    }
  }, [filtered]);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-mono text-white">
            BiQuote Market Watchlists ({instruments.length} Instruments)
          </h1>
          <p className="text-xs text-slate-400">
            Real-time indicative Bid/Ask quotes, spreads, and source attribution via BiQuote ({biQuoteStatus.status}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-[#10141D] px-2.5 py-1 rounded border border-[#242B38]">
            <Search className="w-3.5 h-3.5 text-[#8B95A7]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search symbol..."
              className="bg-transparent text-xs text-white focus:outline-none w-32"
            />
          </div>
          <div className="flex flex-wrap bg-[#10141D] p-1 rounded border border-[#242B38] text-[10px] font-mono">
            {["all", "forex", "metals", "crypto", "indices", "energy", "stocks"].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-2.5 py-1 rounded uppercase transition-colors ${
                  filter === cat
                    ? "bg-accent text-white font-bold"
                    : "text-[#8B95A7] hover:text-[#E8EDF5]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Instruments Table */}
      <div className="rounded bg-[#10141D] border border-[#242B38] overflow-x-auto font-mono text-xs">
        <table className="w-full text-left">
          <thead className="bg-[#0B0E14] text-[#8B95A7] text-[10px] uppercase border-b border-[#242B38]">
            <tr>
              <th className="p-3">Symbol</th>
              <th className="p-3">Description</th>
              <th className="p-3">Category</th>
              <th className="p-3">Mid</th>
              <th className="p-3">Bid / Ask</th>
              <th className="p-3">Spread</th>
              <th className="p-3">Chg%</th>
              <th className="p-3">Source</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242B38]/60 text-[11px] tabular-nums">
            {filtered.map((inst) => {
              const q = quotes[inst.symbol];
              const status = q?.dataStatus || inst.feedStatus || "DISCONNECTED";
              const isOff = status === "DISCONNECTED" || !q?.mid;
              const isPos = (q?.changePercent ?? inst.changePercent ?? 0) >= 0;

              return (
                <tr key={inst.symbol} className="hover:bg-[#151A24] transition-colors">
                  <td className="p-3 font-bold text-[#E8EDF5]">{inst.symbol}</td>
                  <td className="p-3 text-[#E8EDF5] max-w-[180px] truncate">{inst.name}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-[#151A24] text-[#8B95A7] border border-[#242B38] text-[10px] uppercase">
                      {inst.bqCategory || inst.category}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-[#E8EDF5]">
                    {isOff || !q?.mid ? "--" : q.mid.toFixed(inst.digits)}
                  </td>
                  <td className="p-3 text-[#8B95A7]">
                    {q?.bid && q?.ask && status !== "DISCONNECTED"
                      ? `${q.bid.toFixed(inst.digits)} / ${q.ask.toFixed(inst.digits)}`
                      : "-- / --"}
                  </td>
                  <td className="p-3 text-[#8B95A7]">
                    {q?.spread !== null && q?.spread !== undefined && status !== "DISCONNECTED"
                      ? q.spread.toFixed(inst.digits)
                      : "--"}
                  </td>
                  <td
                    className={`p-3 font-semibold ${
                      q?.changePercent === null || q?.changePercent === undefined
                        ? "text-[#8B95A7]"
                        : isPos
                        ? "text-trade-up"
                        : "text-trade-down"
                    }`}
                  >
                    {q?.changePercent !== null && q?.changePercent !== undefined ? (
                      <div className="flex items-center gap-0.5">
                        {isPos ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isPos ? "+" : ""}
                          {q.changePercent.toFixed(2)}%
                        </span>
                      </div>
                    ) : (
                      "--"
                    )}
                  </td>
                  <td className="p-3 text-[#8B95A7]">{q?.source || inst.source || "BiQuote"}</td>
                  <td className="p-3">
                    <span
                      className={`text-[10px] font-bold ${
                        status === "LIVE"
                          ? "text-trade-up"
                          : status === "MARKET_CLOSED" || status === "STALE"
                          ? "text-trade-warn"
                          : "text-trade-down"
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Link
                      href="/dashboard/terminal"
                      onClick={() => setActiveSymbol(inst.symbol)}
                      className="btn-secondary px-2.5 py-1 text-[10px] inline-flex items-center gap-1 font-semibold"
                    >
                      <Terminal className="w-3 h-3" />
                      <span>Chart</span>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
