"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePlatform } from "@/context/PlatformContext";
import { Search, Star, ArrowUpRight, ArrowDownRight, Terminal } from "lucide-react";

export default function WatchlistPage() {
  const { instruments, setActiveSymbol } = usePlatform();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = instruments.filter((i) => {
    const matchesFilter = filter === "all" || i.category === filter;
    const matchesSearch = i.symbol.toLowerCase().includes(search.toLowerCase()) || i.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-mono text-white">Market Watchlists</h1>
          <p className="text-xs text-slate-400">Stream multi-asset prices, spreads, and high/low ranges.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-[#10141D] p-1 rounded border border-line text-xs font-mono">
            {["all", "forex", "crypto", "commodities", "indices"].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1 rounded uppercase ${
                  filter === cat ? "bg-sky-600 text-white font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Instruments Table */}
      <div className="rounded-xl bg-[#10141D] border border-line overflow-hidden font-mono text-xs">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Symbol</th>
              <th className="p-3">Asset Name</th>
              <th className="p-3">Category</th>
              <th className="p-3">Live Price</th>
              <th className="p-3">24h Change</th>
              <th className="p-3">Day High</th>
              <th className="p-3">Day Low</th>
              <th className="p-3">Volume</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {filtered.map((inst) => {
              const isPos = inst.change >= 0;
              return (
                <tr key={inst.symbol} className="hover:bg-[#151A24] transition-colors">
                  <td className="p-3 font-bold text-white">{inst.symbol}</td>
                  <td className="p-3 text-slate-300">{inst.name}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700 text-[10px] uppercase">
                      {inst.category}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-white">{inst.price.toFixed(inst.digits)}</td>
                  <td className={`p-3 font-semibold ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                    <div className="flex items-center gap-0.5">
                      {isPos ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      <span>{isPos ? "+" : ""}{inst.changePercent}%</span>
                    </div>
                  </td>
                  <td className="p-3 text-slate-400">{inst.high.toFixed(inst.digits)}</td>
                  <td className="p-3 text-slate-400">{inst.low.toFixed(inst.digits)}</td>
                  <td className="p-3 text-slate-400">{inst.volume}</td>
                  <td className="p-3 text-right">
                    <Link
                      href="/dashboard/terminal"
                      onClick={() => setActiveSymbol(inst.symbol)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-950 hover:bg-sky-900 border border-sky-800 text-sky-300 text-[10px] font-semibold transition-colors"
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
