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
    <div className="flex flex-col h-full bg-surface-1 border border-line rounded-sm overflow-hidden text-xs font-mono">
      {/* Header */}
      <div className="p-2.5 border-b border-line bg-surface-2 flex items-center justify-between">
        <span className="font-bold text-text uppercase tracking-wider text-[11px]">
          Watchlist
        </span>
        <span className="text-[10px] text-muted">
          {filtered.length} Pairs
        </span>
      </div>

      {/* Category Tabs */}
      <div className="flex border-b border-line bg-surface-1 p-1 gap-1">
        {["all", "forex", "crypto", "commodities", "indices"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`flex-1 py-1 text-[10px] uppercase rounded-sm text-center transition-colors ${
              filterCategory === cat
                ? "bg-accent text-accent-ink font-bold"
                : "text-muted hover:text-text hover:bg-surface-2"
            }`}
          >
            {cat === "commodities" ? "Cmd" : cat}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="p-2 border-b border-line">
        <div className="flex items-center gap-1.5 bg-surface-2 px-2 py-1 rounded-sm border border-line">
          <Search className="w-3.5 h-3.5 text-muted" />
          <input
            type="text"
            placeholder="Search symbol..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-text text-[11px] focus:outline-none placeholder:text-muted/60"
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
                  ? "bg-surface-3 border-l-2 border-accent"
                  : "hover:bg-surface-2"
              }`}
            >
              <div>
                <div className="font-bold text-text text-[12px] flex items-center gap-1">
                  {inst.symbol}
                  <span className="text-[9px] font-normal text-muted uppercase">
                    {inst.category}
                  </span>
                </div>
                <div className="text-[10px] text-muted truncate max-w-[110px]">
                  {inst.name}
                </div>
              </div>

              <div className="text-right tabular-nums">
                <div className="font-semibold text-text text-[12px]">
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
