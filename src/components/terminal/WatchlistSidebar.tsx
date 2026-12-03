"use client";

import React, { useState, useEffect, useMemo } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { marketDataService } from "@/services/market-data-service";
import { BiQuoteSymbolMeta, InstrumentCategory } from "@/services/biquote-provider";
import { apiClient } from "@/services/api-client";
import {
  Search,
  Plus,
  Trash2,
  ArrowUpDown,
  Edit2,
  Check,
  X,
  GripVertical,
} from "lucide-react";

type SortField = "custom" | "symbol" | "price" | "changePercent" | "spread";
type SortOrder = "asc" | "desc";

interface WatchlistGroup {
  id: string;
  name: string;
  symbols: string[];
}

const WATCHLISTS_KEY = "thirufx_watchlists_v2";

const DEFAULT_WATCHLISTS: WatchlistGroup[] = [
  {
    id: "wl-core",
    name: "Core Markets",
    symbols: [
      "EURUSD",
      "GBPUSD",
      "USDJPY",
      "AUDUSD",
      "USDCAD",
      "USDCHF",
      "XAUUSD",
      "XAGUSD",
      "BTCUSD",
      "ETHUSD",
      "SOLUSD",
      "USTEC",
      "US500",
      "US30",
      "NZDUSD",
    ],
  },
  {
    id: "wl-fx",
    name: "FX Majors",
    symbols: ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD", "USDCHF", "NZDUSD", "EURJPY", "GBPJPY"],
  },
  {
    id: "wl-crypto",
    name: "Crypto & Metals",
    symbols: ["BTCUSD", "ETHUSD", "SOLUSD", "XAUUSD", "XAGUSD"],
  },
];

export default function WatchlistSidebar({
  onSymbolSelect,
}: {
  onSymbolSelect?: (sym: string) => void;
}) {
  const {
    instruments,
    catalogue,
    quotes,
    activeSymbol,
    setActiveSymbol,
    biQuoteStatus,
  } = usePlatform();

  const [watchlists, setWatchlists] = useState<WatchlistGroup[]>(DEFAULT_WATCHLISTS);
  const [activeListId, setActiveListId] = useState<string>("wl-core");
  const [filterCategory, setFilterCategory] = useState<"ALL" | InstrumentCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("custom");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [isDetailedView, setIsDetailedView] = useState(true);

  // Create / Rename watchlist UI
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [isRenamingList, setIsRenamingList] = useState(false);
  const [listNameInput, setListNameInput] = useState("");

  // Add symbol modal via BiQuote search
  const [showAddModal, setShowAddModal] = useState(false);
  const [addSearch, setAddSearch] = useState("");
  const [remoteResults, setRemoteResults] = useState<BiQuoteSymbolMeta[] | null>(null);
  const [draggedSymbol, setDraggedSymbol] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(WATCHLISTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.lists) && parsed.lists.length > 0) {
          setWatchlists(parsed.lists);
          if (parsed.activeId) setActiveListId(parsed.activeId);
        }
      }
    } catch {}

    let active = true;
    apiClient.getWatchlists<WatchlistGroup>().then((remote) => {
      if (!active || !remote || !Array.isArray(remote.lists) || remote.lists.length === 0) return;
      setWatchlists(remote.lists);
      setActiveListId(remote.activeId);
      try {
        localStorage.setItem(
          WATCHLISTS_KEY,
          JSON.stringify({ lists: remote.lists, activeId: remote.activeId })
        );
      } catch {}
    }).catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const persistWatchlists = (lists: WatchlistGroup[], activeId: string) => {
    setWatchlists(lists);
    setActiveListId(activeId);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(WATCHLISTS_KEY, JSON.stringify({ lists, activeId }));
      } catch {}
    }
    apiClient.saveWatchlists(activeId, lists).catch(() => {});
  };

  const currentList = useMemo(
    () => watchlists.find((w) => w.id === activeListId) || watchlists[0],
    [watchlists, activeListId]
  );

  // Subscribe symbols of active watchlist to SignalR + REST batch
  useEffect(() => {
    if (currentList?.symbols?.length) {
      marketDataService.ensureSymbolsSubscribed(currentList.symbols);
    }
  }, [currentList]);

  // Debounced BiQuote /api/symbols/search for Add Symbol modal
  useEffect(() => {
    if (!showAddModal) return;
    const q = addSearch.trim();
    if (!q) {
      setRemoteResults(null);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await marketDataService.searchCatalogue(q, false);
        setRemoteResults(res);
      } catch {
        setRemoteResults(null);
      }
    }, 220);
    return () => clearTimeout(t);
  }, [addSearch, showAddModal]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortOrder === "desc") {
        setSortField("custom");
        setSortOrder("asc");
      } else {
        setSortOrder("desc");
      }
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const rows = useMemo(() => {
    const instMap = new Map(instruments.map((i) => [i.symbol, i]));
    const catMap = new Map(catalogue.map((c) => [c.name, c]));

    const list = (currentList?.symbols || []).map((sym) => {
      const upper = sym.toUpperCase();
      const q = quotes[upper];
      const inst = instMap.get(upper);
      const meta = catMap.get(upper);

      const category: InstrumentCategory =
        q?.category || inst?.bqCategory || meta?.category || "OTHER";
      const digits = meta?.digits ?? inst?.digits ?? (upper.includes("JPY") ? 3 : 2);
      const price = q?.mid ?? q?.bid ?? q?.ask ?? (inst?.price || null);
      const bid = q?.bid ?? null;
      const ask = q?.ask ?? null;
      const spread = q?.spread ?? null;
      const change = q?.change ?? null;
      const changePercent = q?.changePercent ?? null;
      const source = q?.source || meta?.source || inst?.source || "BiQuote";
      const description = q?.description || meta?.description || inst?.name || upper;
      const status =
        biQuoteStatus.status === "DISCONNECTED" || biQuoteStatus.status === "ERROR"
          ? "DISCONNECTED"
          : q?.dataStatus || "DISCONNECTED";

      return {
        symbol: upper,
        description,
        category,
        digits,
        price,
        bid,
        ask,
        spread,
        change,
        changePercent,
        source,
        status,
      };
    });

    const filtered = list.filter((row) => {
      if (filterCategory !== "ALL" && row.category !== filterCategory) return false;
      if (searchQuery.trim()) {
        const s = searchQuery.toLowerCase();
        return (
          row.symbol.toLowerCase().includes(s) ||
          row.description.toLowerCase().includes(s)
        );
      }
      return true;
    });

    if (sortField === "custom") return filtered;

    return [...filtered].sort((a, b) => {
      let av: any = a[sortField];
      let bv: any = b[sortField];
      if (typeof av === "string" || typeof bv === "string") {
        return sortOrder === "asc"
          ? String(av || "").localeCompare(String(bv || ""))
          : String(bv || "").localeCompare(String(av || ""));
      }
      return sortOrder === "asc" ? (av ?? -Infinity) - (bv ?? -Infinity) : (bv ?? -Infinity) - (av ?? -Infinity);
    });
  }, [
    currentList,
    instruments,
    catalogue,
    quotes,
    biQuoteStatus.status,
    filterCategory,
    searchQuery,
    sortField,
    sortOrder,
  ]);

  const handleAddSymbolToCurrent = (sym: string) => {
    const upper = sym.toUpperCase().trim();
    if (!upper || !currentList) return;
    if (!currentList.symbols.includes(upper)) {
      const next = watchlists.map((w) =>
        w.id === currentList.id ? { ...w, symbols: [...w.symbols, upper] } : w
      );
      persistWatchlists(next, currentList.id);
      marketDataService.ensureSymbolsSubscribed([upper]);
    }
    if (onSymbolSelect) onSymbolSelect(upper);
    else setActiveSymbol(upper);
  };

  const handleRemoveSymbol = (sym: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentList) return;
    const next = watchlists.map((w) =>
      w.id === currentList.id
        ? { ...w, symbols: w.symbols.filter((s) => s !== sym) }
        : w
    );
    persistWatchlists(next, currentList.id);
  };

  const handleDropOnSymbol = (targetSym: string) => {
    if (!draggedSymbol || draggedSymbol === targetSym || !currentList) return;
    const arr = [...currentList.symbols];
    const fromIdx = arr.indexOf(draggedSymbol);
    const toIdx = arr.indexOf(targetSym);
    if (fromIdx < 0 || toIdx < 0) return;
    arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, draggedSymbol);
    const next = watchlists.map((w) =>
      w.id === currentList.id ? { ...w, symbols: arr } : w
    );
    persistWatchlists(next, currentList.id);
    setDraggedSymbol(null);
  };

  const addCandidates = useMemo(() => {
    const src = remoteResults !== null ? remoteResults : catalogue;
    const q = addSearch.trim().toLowerCase();
    return src
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
      .slice(0, 50);
  }, [remoteResults, catalogue, addSearch]);

  return (
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono select-none">
      {/* Header: Watchlist Switcher + Actions */}
      <div className="p-2 border-b border-[#242B38] bg-[#0B0E14] flex items-center justify-between gap-1 shrink-0">
        {isCreatingList || isRenamingList ? (
          <div className="flex items-center gap-1 flex-1">
            <input
              type="text"
              value={listNameInput}
              onChange={(e) => setListNameInput(e.target.value)}
              placeholder={isCreatingList ? "New list name..." : "Rename list..."}
              className="flex-1 bg-[#151A24] border border-[#242B38] rounded px-1.5 py-0.5 text-[11px] text-white focus:outline-none"
              autoFocus
            />
            <button
              onClick={() => {
                const name = listNameInput.trim();
                if (name) {
                  if (isCreatingList) {
                    const id = `wl-${Date.now()}`;
                    persistWatchlists(
                      [...watchlists, { id, name, symbols: ["EURUSD", "XAUUSD", "BTCUSD"] }],
                      id
                    );
                  } else if (currentList) {
                    persistWatchlists(
                      watchlists.map((w) =>
                        w.id === currentList.id ? { ...w, name } : w
                      ),
                      currentList.id
                    );
                  }
                }
                setIsCreatingList(false);
                setIsRenamingList(false);
                setListNameInput("");
              }}
              className="p-1 text-trade-up"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setIsCreatingList(false);
                setIsRenamingList(false);
              }}
              className="p-1 text-[#8B95A7]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <select
              value={currentList?.id || ""}
              onChange={(e) => persistWatchlists(watchlists, e.target.value)}
              className="bg-[#151A24] border border-[#242B38] rounded px-1.5 py-0.5 text-[11px] font-bold text-[#E8EDF5] max-w-[125px] truncate"
            >
              {watchlists.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.symbols.length})
                </option>
              ))}
            </select>
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => {
                  setListNameInput(currentList?.name || "");
                  setIsRenamingList(true);
                }}
                className="p-1 rounded text-[#8B95A7] hover:text-white"
                title="Rename Watchlist"
              >
                <Edit2 className="w-3 h-3" />
              </button>
              <button
                onClick={() => {
                  setListNameInput("");
                  setIsCreatingList(true);
                }}
                className="px-1 py-0.5 rounded text-[9px] bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-white"
                title="Create New Watchlist"
              >
                New
              </button>
              <button
                onClick={() => setIsDetailedView((v) => !v)}
                className={`px-1 py-0.5 rounded text-[9px] font-bold border ${
                  isDetailedView
                    ? "bg-accent text-white border-accent"
                    : "bg-[#151A24] text-[#8B95A7] border-[#242B38]"
                }`}
                title="Toggle Bid/Ask/Spread/Source Details"
              >
                {isDetailedView ? "Full" : "Min"}
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="p-1 rounded text-[#8B95A7] hover:text-white hover:bg-[#151A24]"
                title="Add Symbol from BiQuote Catalogue"
              >
                <Plus className="w-3.5 h-3.5 text-accent" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex border-b border-[#242B38] bg-[#10141D] p-1 gap-1 overflow-x-auto no-scrollbar shrink-0">
        {(["ALL", "FOREX", "METALS", "CRYPTO", "INDICES", "ENERGY", "STOCKS"] as const).map(
          (cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-1.5 py-0.5 text-[9px] uppercase rounded font-semibold transition-colors shrink-0 ${
                filterCategory === cat
                  ? "bg-accent text-white font-bold"
                  : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {/* Filter Input */}
      <div className="p-1.5 border-b border-[#242B38] shrink-0">
        <div className="flex items-center gap-1.5 bg-[#151A24] px-2 py-1 rounded border border-[#242B38]">
          <Search className="w-3 h-3 text-[#8B95A7]" />
          <input
            type="text"
            placeholder="Filter watchlist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-[#E8EDF5] text-[11px] focus:outline-none placeholder:text-[#8B95A7]/60"
          />
        </div>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-12 px-2 py-1 text-[9px] font-bold text-[#8B95A7] uppercase border-b border-[#242B38] bg-[#0B0E14] shrink-0">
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
          <span>Mid</span>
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

      {/* Rows */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/50 tabular-nums">
        {rows.map((row) => {
          const isSelected = row.symbol === activeSymbol;
          const isDisconnected = row.status === "DISCONNECTED" || row.price === null;
          const isPos = (row.changePercent ?? 0) >= 0;

          return (
            <div
              key={row.symbol}
              draggable
              onDragStart={() => setDraggedSymbol(row.symbol)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDropOnSymbol(row.symbol)}
              onClick={() => {
                if (onSymbolSelect) onSymbolSelect(row.symbol);
                else setActiveSymbol(row.symbol);
              }}
              className={`px-2 py-1.5 cursor-pointer transition-colors group ${
                isSelected ? "bg-[#151A24] border-l-2 border-accent" : "hover:bg-[#151A24]/60"
              }`}
            >
              <div className="grid grid-cols-12 items-center">
                <div className="col-span-5 flex items-center gap-1 min-w-0">
                  <GripVertical className="w-2.5 h-2.5 text-[#8B95A7]/40 shrink-0 cursor-grab" />
                  <div className="min-w-0">
                    <div className="font-bold text-[#E8EDF5] text-[11px] leading-tight truncate">
                      {row.symbol}
                    </div>
                    <div className="text-[8px] text-[#8B95A7] truncate">
                      {row.description}
                    </div>
                  </div>
                </div>

                <div className="col-span-4 text-right font-semibold text-[#E8EDF5] text-[11px]">
                  {isDisconnected || row.price === null ? (
                    <span className="text-[#8B95A7] text-[10px]">--</span>
                  ) : (
                    row.price.toFixed(row.digits)
                  )}
                </div>

                <div className="col-span-3 text-right flex items-center justify-end gap-1">
                  <span
                    className={`text-[10px] font-semibold ${
                      row.status === "DISCONNECTED"
                        ? "text-trade-down"
                        : row.status === "MARKET_CLOSED" || row.changePercent === null
                        ? "text-[#8B95A7]"
                        : isPos
                        ? "text-trade-up"
                        : "text-trade-down"
                    }`}
                  >
                    {row.status === "DISCONNECTED"
                      ? "OFF"
                      : row.status === "MARKET_CLOSED"
                      ? "CLSD"
                      : row.changePercent !== null
                      ? `${isPos ? "+" : ""}${row.changePercent.toFixed(2)}%`
                      : "--"}
                  </span>
                  <button
                    onClick={(e) => handleRemoveSymbol(row.symbol, e)}
                    className="opacity-0 group-hover:opacity-100 text-[#8B95A7] hover:text-trade-down p-0.5"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {isDetailedView && (
                <div className="grid grid-cols-4 gap-1 text-[8px] text-[#8B95A7] mt-1 pt-1 border-t border-[#242B38]/40 pl-3">
                  <div>
                    <span className="block text-[#8B95A7]/60">BID</span>
                    <span className="text-[#E8EDF5]">
                      {row.bid !== null && row.status !== "DISCONNECTED"
                        ? row.bid.toFixed(row.digits)
                        : "--"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#8B95A7]/60">ASK</span>
                    <span className="text-[#E8EDF5]">
                      {row.ask !== null && row.status !== "DISCONNECTED"
                        ? row.ask.toFixed(row.digits)
                        : "--"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#8B95A7]/60">SPRD</span>
                    <span className="text-[#E8EDF5]">
                      {row.spread !== null && row.status !== "DISCONNECTED"
                        ? row.spread.toFixed(row.digits)
                        : "--"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[#8B95A7]/60 truncate">{row.source}</span>
                    <span
                      className={`font-bold ${
                        row.status === "LIVE"
                          ? "text-trade-up"
                          : row.status === "STALE" || row.status === "MARKET_CLOSED"
                          ? "text-trade-warn"
                          : "text-trade-down"
                      }`}
                    >
                      {row.status === "MARKET_CLOSED" ? "CLOSED" : row.status}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Symbol Modal (Live BiQuote Catalogue Search) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
            <div className="p-3 border-b border-[#242B38] flex items-center justify-between bg-[#0B0E14]">
              <span className="font-bold text-[#E8EDF5] text-xs uppercase">
                Add to {currentList?.name}
              </span>
              <button onClick={() => setShowAddModal(false)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-2.5 border-b border-[#242B38]">
              <input
                type="text"
                placeholder="Search BiQuote symbols (e.g. XAUUSD, NVDA, GBPJPY)..."
                value={addSearch}
                onChange={(e) => setAddSearch(e.target.value)}
                className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-accent"
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/50">
              {addCandidates.map((c) => {
                const already = currentList?.symbols.includes(c.name);
                return (
                  <div
                    key={c.name}
                    onClick={() => {
                      handleAddSymbolToCurrent(c.name);
                      setShowAddModal(false);
                      setAddSearch("");
                    }}
                    className="px-3 py-2 hover:bg-[#151A24] cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-[#E8EDF5] text-xs">
                        {c.name}{" "}
                        <span className="text-[9px] text-accent font-normal">{c.category}</span>
                      </div>
                      <div className="text-[10px] text-[#8B95A7]">
                        {c.description} · {c.source}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-accent">
                      {already ? "Added" : "+ Add"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
