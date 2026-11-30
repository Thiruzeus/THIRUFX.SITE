"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { Search, ArrowUpRight, ArrowDownRight } from "lucide-react";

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
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono">
      {/* Header */}
      <div className="p-2.5 border-b border-[#242B38] bg-[#0B0E14] flex items-center justify-between">
        <span className="font-bold text-[#E8EDF5] uppercase tracking-wider text-[11px]">
          Watchlist
        </span>
        <span className="text-[10px] text-[#8B95A7]">
          {filtered.length} Instruments
        </span>
      </div>

      {/* Category Tabs */}
      <div className="flex border-b border-[#242B38] bg-[#10141D] p-1 gap-1">
        {["all", "indices", "commodities", "forex", "crypto"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`flex-1 py-1 text-[10px] uppercase rounded text-center transition-colors ${
              filterCategory === cat
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
            }`}
          >
            {cat === "commodities" ? "Cmd" : cat === "indices" ? "Idx" : cat}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="p-2 border-b border-[#242B38]">
        <div className="flex items-center gap-1.5 bg-[#151A24] px-2 py-1 rounded border border-[#242B38]">
          <Search className="w-3.5 h-3.5 text-[#8B95A7]" />
          <input
            type="text"
            placeholder="Search symbol (NQ, ES, GC)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-[#E8EDF5] text-[11px] focus:outline-none placeholder:text-[#8B95A7]/60"
          />
        </div>
      </div>

      {/* Symbol Table */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/60">
        {filtered.map((inst) => {
          const isSelected = inst.symbol === activeSymbol;
          const isPositive = inst.change >= 0;
          return (
            <div
              key={inst.symbol}
              onClick={() => setActiveSymbol(inst.symbol)}
              className={`p-2 flex items-center justify-between cursor-pointer transition-colors ${
                isSelected
                  ? "bg-[#151A24] border-l-2 border-accent"
                  : "hover:bg-[#151A24]/60"
              }`}
            >
              <div>
                <div className="font-bold text-[#E8EDF5] text-[12px] flex items-center gap-1">
                  {inst.symbol}
                  {inst.exchange && (
                    <span className="text-[9px] px-1 py-0.2 rounded bg-[#080A0F] text-accent font-semibold border border-[#242B38]">
                      {inst.exchange}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-[#8B95A7] truncate max-w-[110px]">
                  {inst.name}
                </div>
              </div>

              <div className="text-right tabular-nums">
                <div className="font-semibold text-[#E8EDF5] text-[12px]">
                  {inst.price.toFixed(inst.digits)}
                </div>
                <div
                  className={`text-[10px] flex items-center justify-end gap-0.5 ${
                    isPositive ? "text-trade-up" : "text-trade-down"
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
