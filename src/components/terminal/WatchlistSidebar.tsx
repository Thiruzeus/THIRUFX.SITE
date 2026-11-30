"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { Search, Star, Filter, ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function WatchlistSidebar() {
  const { instruments, activeSymbol, setActiveSymbol } = usePlatform();
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = instruments.filter((inst) => {
    const matchesCat = filterCategory === "all" || inst.category === filterCategory;
    const matchesQuery =
      inst.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="flex flex-col h-full bg-[#0b0f19] border border-line rounded-lg overflow-hidden text-xs">
      {/* Header */}
      <div className="p-2.5 border-b border-line bg-[#0e1320] flex items-center justify-between">
        <span className="font-mono font-bold text-white uppercase tracking-wider text-[11px]">
          Watchlist
        </span>
        <span className="text-[10px] text-slate-400 font-mono">
          {filtered.length} Pairs
        </span>
      </div>

      {/* Category Tabs */}
      <div className="flex border-b border-line bg-[#090d16] p-1 gap-1">
        {["all", "forex", "crypto", "commodities", "indices"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`flex-1 py-1 text-[10px] uppercase font-mono rounded text-center transition-colors ${
              filterCategory === cat
                ? "bg-sky-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {cat === "commodities" ? "Cmd" : cat}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="p-2 border-b border-line">
        <div className="flex items-center gap-1.5 bg-[#121826] px-2 py-1 rounded border border-line">
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search pair..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-white text-[11px] focus:outline-none placeholder-slate-500 font-mono"
          />
        </div>
      </div>

      {/* Symbol Table */}
      <div className="flex-1 overflow-y-auto divide-y divide-line/40">
        {filtered.map((inst) => {
          const isSelected = inst.symbol === activeSymbol;
          const isPositive = inst.change >= 0;
          return (
            <div
              key={inst.symbol}
              onClick={() => setActiveSymbol(inst.symbol)}
              className={`p-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                isSelected
                  ? "bg-sky-950/50 border-l-2 border-sky-400"
                  : "hover:bg-[#121824]"
              }`}
            >
              <div>
                <div className="font-mono font-bold text-white text-[12px] flex items-center gap-1">
                  {inst.symbol}
                  <span className="text-[9px] font-normal text-slate-500 uppercase">
                    {inst.category}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 truncate max-w-[110px]">
                  {inst.name}
                </div>
              </div>

              <div className="text-right font-mono">
                <div className="font-semibold text-white text-[12px]">
                  {inst.price.toFixed(inst.digits)}
                </div>
                <div
                  className={`text-[10px] flex items-center justify-end gap-0.5 ${
                    isPositive ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {isPositive ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  <span>
                    {isPositive ? "+" : ""}
                    {inst.changePercent}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
