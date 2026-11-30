"use client";

import React, { useState, useEffect } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { marketDataService, SymbolTickerInfo } from "@/services/market-data-service";
import {
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  Plus,
  Trash2,
  ArrowUpDown,
  Filter,
  Check,
  Radio,
  Wifi,
  WifiOff,
} from "lucide-react";

type SortField = "symbol" | "price" | "changePercent" | "volume" | "spread";
type SortOrder = "asc" | "desc";

export default function WatchlistSidebar() {
  const { instruments, activeSymbol, setActiveSymbol } = usePlatform();
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>(["BTCUSD", "ETHUSD", "EURUSD"]);
  const [sortField, setSortField] = useState<SortField>("symbol");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [liveTickers, setLiveTickers] = useState<Record<string, SymbolTickerInfo>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSymbolInput, setNewSymbolInput] = useState("");
  const [isDetailedView, setIsDetailedView] = useState(false);
  const [customSymbols, setCustomSymbols] = useState<string[]>([]);

  // Load saved favorites & custom symbols
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedFavs = localStorage.getItem("thirufx_watchlist_favs");
        if (savedFavs) setFavorites(JSON.parse(savedFavs));
        const savedCustom = localStorage.getItem("thirufx_custom_symbols");
        if (savedCustom) setCustomSymbols(JSON.parse(savedCustom));
      } catch {}
    }
  }, []);

  // Subscribe to genuine market tickers
  useEffect(() => {
    const unsub = marketDataService.subscribeTickers((tickers) => {
      setLiveTickers(tickers);
    });
    return () => unsub();
  }, []);

  const toggleFavorite = (sym: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym];
      if (typeof window !== "undefined") {
        localStorage.setItem("thirufx_watchlist_favs", JSON.stringify(next));
      }
      return next;
    });
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  // Merge context instruments with live genuine tickers
  const mergedInstruments = instruments.map((inst) => {
    const live = liveTickers[inst.symbol];
    if (live) {
      return {
        ...inst,
        price: live.price,
        change: live.change,
        changePercent: live.changePercent,
        bid: live.bid,
        ask: live.ask,
        spread: live.spread,
        volume: live.volume || inst.volume,
        providerName: live.provider,
        feedStatus: live.status as any,
      };
    }
    return inst;
  });

  const filtered = mergedInstruments.filter((inst) => {
    if (filterCategory === "favorites") {
      if (!favorites.includes(inst.symbol)) return false;
    } else if (filterCategory !== "all" && inst.category !== filterCategory) {
      return false;
    }

    const q = searchQuery.toLowerCase();
    return inst.symbol.toLowerCase().includes(q) || inst.name.toLowerCase().includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    let aVal: any = a[sortField as keyof typeof a];
    let bVal: any = b[sortField as keyof typeof b];

    if (typeof aVal === "string") {
      return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortOrder === "asc" ? (aVal || 0) - (bVal || 0) : (bVal || 0) - (aVal || 0);
  });

  return (
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono select-none">
      {/* Header */}
      <div className="p-2 border-b border-[#242B38] bg-[#0B0E14] flex items-center justify-between">
        <span className="font-bold text-[#E8EDF5] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          <span>Watchlist</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#151A24] text-[#8B95A7]">
            {sorted.length}
          </span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsDetailedView(!isDetailedView)}
            className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition-colors ${
              isDetailedView
                ? "bg-accent text-white border-accent"
                : "bg-[#151A24] text-[#8B95A7] border-[#242B38] hover:text-[#E8EDF5]"
            }`}
            title="Toggle Detailed Columns"
          >
            {isDetailedView ? "Compact" : "Details"}
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="p-1 rounded text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24] transition-colors"
            title="Add Instrument"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex border-b border-[#242B38] bg-[#10141D] p-1 gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: "all", label: "All" },
          { id: "favorites", label: "Favs" },
          { id: "crypto", label: "Crypto" },
          { id: "forex", label: "Forex" },
          { id: "indices", label: "Futures" },
          { id: "commodities", label: "Cmdty" },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(cat.id)}
            className={`px-2 py-1 text-[10px] uppercase rounded font-semibold transition-colors shrink-0 ${
              filterCategory === cat.id
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="p-1.5 border-b border-[#242B38]">
        <div className="flex items-center gap-1.5 bg-[#151A24] px-2 py-1 rounded border border-[#242B38]">
          <Search className="w-3.5 h-3.5 text-[#8B95A7]" />
          <input
            type="text"
            placeholder="Search symbol (BTC, NQ, EUR)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-[#E8EDF5] text-[11px] focus:outline-none placeholder:text-[#8B95A7]/60"
          />
        </div>
      </div>

      {/* Table Column Headers */}
      <div className="grid grid-cols-12 px-2 py-1 text-[9px] font-bold text-[#8B95A7] uppercase border-b border-[#242B38] bg-[#0B0E14]">
        <div
          onClick={() => handleSort("symbol")}
          className="col-span-5 cursor-pointer hover:text-[#E8EDF5] flex items-center gap-1"
        >
          <span>Symbol</span>
          <ArrowUpDown className="w-2.5 h-2.5" />
        </div>
        <div
          onClick={() => handleSort("price")}
          className="col-span-4 text-right cursor-pointer hover:text-[#E8EDF5] flex items-center justify-end gap-1"
        >
          <span>Last</span>
          <ArrowUpDown className="w-2.5 h-2.5" />
        </div>
        <div
          onClick={() => handleSort("changePercent")}
          className="col-span-3 text-right cursor-pointer hover:text-[#E8EDF5] flex items-center justify-end gap-1"
        >
          <span>Chg%</span>
          <ArrowUpDown className="w-2.5 h-2.5" />
        </div>
      </div>

      {/* Symbol List Rows */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/50 tabular-nums">
        {sorted.map((inst) => {
          const isSelected = inst.symbol === activeSymbol;
          const isFav = favorites.includes(inst.symbol);
          const isPos = inst.change >= 0;
          const isDisconnected = inst.feedStatus === "DISCONNECTED" || inst.price === 0;

          return (
            <div
              key={inst.symbol}
              onClick={() => setActiveSymbol(inst.symbol)}
              className={`px-2 py-2 cursor-pointer transition-colors ${
                isSelected ? "bg-[#151A24] border-l-2 border-accent" : "hover:bg-[#151A24]/60"
              }`}
            >
              <div className="grid grid-cols-12 items-center">
                {/* Symbol & Exchange */}
                <div className="col-span-5 flex items-center gap-1">
                  <button
                    onClick={(e) => toggleFavorite(inst.symbol, e)}
                    className="p-0.5 text-[#8B95A7] hover:text-trade-warn"
                  >
                    <Star
                      className={`w-3 h-3 ${isFav ? "fill-trade-warn text-trade-warn" : ""}`}
                    />
                  </button>
                  <div className="truncate">
                    <div className="font-bold text-[#E8EDF5] text-[11px] leading-tight">
                      {inst.symbol}
                    </div>
                    <div className="text-[9px] text-[#8B95A7] truncate">
                      {inst.exchange || inst.category}
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="col-span-4 text-right font-semibold text-[#E8EDF5] text-[11px]">
                  {isDisconnected ? (
                    <span className="text-[#8B95A7] text-[10px]">--</span>
                  ) : (
                    inst.price.toFixed(inst.digits)
                  )}
                </div>

                {/* Change % */}
                <div
                  className={`col-span-3 text-right text-[10px] font-semibold flex items-center justify-end gap-0.5 ${
                    isDisconnected
                      ? "text-[#8B95A7]"
                      : isPos
                      ? "text-trade-up"
                      : "text-trade-down"
                  }`}
                >
                  {isDisconnected ? (
                    <span className="text-[9px]">OFF</span>
                  ) : (
                    <>
                      {isPos ? "+" : ""}
                      {inst.changePercent.toFixed(2)}%
                    </>
                  )}
                </div>
              </div>

              {/* Sub-row: Data Source & Spread */}
              <div className="flex items-center justify-between text-[8px] text-[#8B95A7] mt-0.5 pl-4">
                <span className="truncate max-w-[130px]">
                  {inst.providerName || "Market Feed"}
                </span>
                <span>
                  Sprd: {inst.spread !== undefined ? inst.spread : inst.tickSize || "0.2"}
                </span>
              </div>

              {/* Detailed View Expanded Columns (Bid, Ask, Spread, Volume, Feed State) */}
              {isDetailedView && (
                <div className="grid grid-cols-4 gap-1 text-[8px] text-[#8B95A7] mt-1 pt-1 border-t border-[#242B38]/40 pl-4">
                  <div>
                    <span className="block text-[#8B95A7]/70">BID</span>
                    <span className="text-[#E8EDF5] font-semibold">
                      {isDisconnected ? "--" : inst.bid?.toFixed(inst.digits) || "--"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#8B95A7]/70">ASK</span>
                    <span className="text-[#E8EDF5] font-semibold">
                      {isDisconnected ? "--" : inst.ask?.toFixed(inst.digits) || "--"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#8B95A7]/70">VOL</span>
                    <span className="text-[#E8EDF5] font-semibold">{inst.volume || "--"}</span>
                  </div>
                  <div>
                    <span className="block text-[#8B95A7]/70">FEED</span>
                    <span
                      className={`font-bold ${
                        isDisconnected
                          ? "text-trade-warn"
                          : inst.feedStatus === "BROKER LIVE" || inst.feedStatus === "CME REAL-TIME"
                          ? "text-trade-up"
                          : "text-accent"
                      }`}
                    >
                      {inst.feedStatus || (isDisconnected ? "OFF" : "LIVE")}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Symbol Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded-lg max-w-xs w-full shadow-2xl p-4 space-y-3">
            <span className="font-bold text-[#E8EDF5] text-xs uppercase block">Add Custom Symbol</span>
            <input
              type="text"
              placeholder="e.g. SOLUSD, AAPL, NQ..."
              value={newSymbolInput}
              onChange={(e) => setNewSymbolInput(e.target.value.toUpperCase())}
              className="w-full bg-[#151A24] border border-[#242B38] rounded p-2 text-white text-xs font-mono"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1 rounded bg-[#151A24] text-[#8B95A7] text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (newSymbolInput) {
                    setActiveSymbol(newSymbolInput);
                    setShowAddModal(false);
                    setNewSymbolInput("");
                  }
                }}
                className="btn-primary px-3 py-1 text-xs font-bold"
              >
                Add & Switch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
