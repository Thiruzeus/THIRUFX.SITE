"use client";

import React, { useState } from "react";
import {
  Search,
  ChevronDown,
  BarChart2,
  TrendingUp,
  Sliders,
  Bell,
  Play,
  Pause,
  RotateCcw,
  LayoutGrid,
  Save,
  Undo2,
  Redo2,
  Settings,
  Maximize2,
  Minimize2,
  Layers,
  Check,
  X,
  Radio,
  Eye,
  EyeOff,
} from "lucide-react";

export type ChartType = "candle" | "hollow" | "bars" | "line" | "area" | "baseline" | "heikin";

export interface ActiveIndicatorConfig {
  id: string;
  name: string;
  enabled: boolean;
  period?: number;
  period2?: number;
  multiplier?: number;
  color?: string;
  isPane?: boolean;
}

interface TopToolbarProps {
  symbol: string;
  onSelectSymbol: (symbol: string) => void;
  timeframe: string;
  onSelectTimeframe: (tf: string) => void;
  chartType: ChartType;
  onSelectChartType: (ct: ChartType) => void;
  indicators: ActiveIndicatorConfig[];
  onToggleIndicator: (id: string) => void;
  onUpdateIndicator: (id: string, updates: Partial<ActiveIndicatorConfig>) => void;
  chartLayout: "1" | "2h" | "2v" | "4";
  onSelectLayout: (layout: "1" | "2h" | "2v" | "4") => void;
  replayActive: boolean;
  onToggleReplay: () => void;
  onStepReplay: () => void;
  onResetReplay: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSaveWorkspace: () => void;
  feedStatus: string;
  exchange: string;
  instrumentName: string;
}

export default function TopToolbar({
  symbol,
  onSelectSymbol,
  timeframe,
  onSelectTimeframe,
  chartType,
  onSelectChartType,
  indicators,
  onToggleIndicator,
  onUpdateIndicator,
  chartLayout,
  onSelectLayout,
  replayActive,
  onToggleReplay,
  onStepReplay,
  onResetReplay,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onSaveWorkspace,
  feedStatus,
  exchange,
  instrumentName,
}: TopToolbarProps) {
  const [showSymbolSearch, setShowSymbolSearch] = useState(false);
  const [showIndicatorsModal, setShowIndicatorsModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchFilter, setSearchFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [alertPrice, setAlertPrice] = useState("");
  const [alertType, setAlertType] = useState<"CROSSING_UP" | "CROSSING_DOWN">("CROSSING_UP");

  const symbolsList = [
    { symbol: "BTCUSD", name: "Bitcoin / USD Tether", exchange: "BINANCE", category: "crypto", verified: true },
    { symbol: "ETHUSD", name: "Ethereum / USD Tether", exchange: "BINANCE", category: "crypto", verified: true },
    { symbol: "SOLUSD", name: "Solana / USD Tether", exchange: "BINANCE", category: "crypto", verified: true },
    { symbol: "EURUSD", name: "Euro / US Dollar", exchange: "LMAX", category: "forex", verified: true },
    { symbol: "GBPUSD", name: "British Pound / US Dollar", exchange: "LMAX", category: "forex", verified: true },
    { symbol: "USDJPY", name: "US Dollar / Japanese Yen", exchange: "LMAX", category: "forex", verified: true },
    { symbol: "NQ", name: "E-mini Nasdaq-100 Futures", exchange: "CME", category: "futures", verified: false },
    { symbol: "MNQ", name: "Micro E-mini Nasdaq-100", exchange: "CME", category: "futures", verified: false },
    { symbol: "ES", name: "E-mini S&P 500 Futures", exchange: "CME", category: "futures", verified: false },
    { symbol: "MES", name: "Micro E-mini S&P 500", exchange: "CME", category: "futures", verified: false },
    { symbol: "GC", name: "Gold Futures", exchange: "COMEX", category: "commodities", verified: false },
    { symbol: "MGC", name: "Micro Gold Futures", exchange: "COMEX", category: "commodities", verified: false },
    { symbol: "SI", name: "Silver Futures", exchange: "COMEX", category: "commodities", verified: false },
    { symbol: "CL", name: "Crude Oil Futures", exchange: "NYMEX", category: "commodities", verified: false },
  ];

  const timeframes = [
    { id: "1s", label: "1s", supported: true },
    { id: "5s", label: "5s", supported: false },
    { id: "15s", label: "15s", supported: false },
    { id: "30s", label: "30s", supported: false },
    { id: "1m", label: "1m", supported: true },
    { id: "3m", label: "3m", supported: true },
    { id: "5m", label: "5m", supported: true },
    { id: "15m", label: "15m", supported: true },
    { id: "30m", label: "30m", supported: true },
    { id: "45m", label: "45m", supported: false },
    { id: "1h", label: "1h", supported: true },
    { id: "2h", label: "2h", supported: true },
    { id: "4h", label: "4h", supported: true },
    { id: "1D", label: "1D", supported: true },
    { id: "1W", label: "1W", supported: true },
    { id: "1M", label: "1M", supported: true },
  ];

  const chartTypes: { id: ChartType; label: string }[] = [
    { id: "candle", label: "Candlestick" },
    { id: "hollow", label: "Hollow Candles" },
    { id: "bars", label: "Bars" },
    { id: "line", label: "Line" },
    { id: "area", label: "Area" },
    { id: "baseline", label: "Baseline" },
    { id: "heikin", label: "Heikin Ashi" },
  ];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  const filteredSymbols = symbolsList.filter((s) => {
    const matchesCat = searchFilter === "all" || s.category === searchFilter;
    const matchesQ =
      s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQ;
  });

  return (
    <div className="h-10 bg-[#10141D] border-b border-[#242B38] flex items-center justify-between px-2 text-xs font-mono select-none shrink-0 z-30">
      {/* Left: Symbol Search, Exchange Tag, Timeframe Selector */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Symbol Button */}
        <button
          onClick={() => setShowSymbolSearch(true)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#E8EDF5] hover:border-accent transition-colors font-bold text-xs"
        >
          <Search className="w-3.5 h-3.5 text-accent" />
          <span>{symbol}</span>
          <span className="text-[10px] px-1 py-0.2 rounded bg-[#080A0F] text-[#8B95A7] font-semibold border border-[#242B38]">
            {exchange}
          </span>
          <ChevronDown className="w-3 h-3 text-[#8B95A7]" />
        </button>

        {/* Feed Status Indicator */}
        <div className="hidden md:flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-[#151A24] border border-[#242B38]">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              feedStatus === "LIVE" ? "bg-trade-up" : "bg-trade-down"
            }`}
          />
          <span className="text-[#8B95A7]">{feedStatus}</span>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center bg-[#151A24] p-0.5 rounded border border-[#242B38] overflow-x-auto no-scrollbar">
          {timeframes.map((tf) => {
            const isSelected = timeframe === tf.id;
            return (
              <button
                key={tf.id}
                onClick={() => onSelectTimeframe(tf.id)}
                title={tf.supported ? `Switch to ${tf.label}` : `${tf.label} aggregated feed`}
                className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                  isSelected
                    ? "bg-accent text-white font-bold"
                    : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#1A2230]"
                }`}
              >
                {tf.label}
              </button>
            );
          })}
        </div>

        {/* Chart Type Selector */}
        <div className="relative group">
          <button className="flex items-center gap-1 px-2 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#E8EDF5] hover:text-white transition-colors text-[11px]">
            <BarChart2 className="w-3.5 h-3.5 text-accent" />
            <span className="hidden sm:inline capitalize">{chartType}</span>
            <ChevronDown className="w-3 h-3 text-[#8B95A7]" />
          </button>
          <div className="absolute top-full left-0 mt-1 w-36 bg-[#151A24] border border-[#242B38] rounded shadow-xl py-1 hidden group-hover:block z-50">
            {chartTypes.map((ct) => (
              <button
                key={ct.id}
                onClick={() => onSelectChartType(ct.id)}
                className={`w-full text-left px-3 py-1.5 text-[11px] transition-colors flex items-center justify-between ${
                  chartType === ct.id ? "bg-accent/20 text-accent font-bold" : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#1A2230]"
                }`}
              >
                <span>{ct.label}</span>
                {chartType === ct.id && <Check className="w-3 h-3 text-accent" />}
              </button>
            ))}
          </div>
        </div>

        {/* Indicators Dialog Button */}
        <button
          onClick={() => setShowIndicatorsModal(true)}
          className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#E8EDF5] hover:border-accent transition-colors text-[11px]"
        >
          <TrendingUp className="w-3.5 h-3.5 text-accent" />
          <span className="hidden sm:inline">Indicators</span>
          <span className="text-[10px] px-1 rounded bg-accent/20 text-accent font-bold">
            {indicators.filter((i) => i.enabled).length}
          </span>
        </button>

        {/* Alert Button */}
        <button
          onClick={() => setShowAlertModal(true)}
          className="hidden lg:flex items-center gap-1 px-2 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] hover:border-accent transition-colors text-[11px]"
          title="Create Price Alert"
        >
          <Bell className="w-3.5 h-3.5 text-trade-warn" />
          <span>Alert</span>
        </button>

        {/* Replay Controls */}
        <div className="hidden xl:flex items-center gap-1 bg-[#151A24] p-0.5 rounded border border-[#242B38]">
          <button
            onClick={onToggleReplay}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
              replayActive ? "bg-trade-warn text-white" : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
            title="Toggle Historical Bar Replay"
          >
            {replayActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>Replay</span>
          </button>
          {replayActive && (
            <>
              <button
                onClick={onStepReplay}
                className="px-1.5 py-0.5 text-[10px] text-[#8B95A7] hover:text-[#E8EDF5]"
                title="Step 1 bar forward"
              >
                Step &gt;
              </button>
              <button
                onClick={onResetReplay}
                className="px-1.5 py-0.5 text-[10px] text-[#8B95A7] hover:text-[#E8EDF5]"
                title="Reset Replay"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Right: Layout, Save, Undo/Redo, Settings, Fullscreen */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Multi-Chart Layout */}
        <div className="relative">
          <button
            onClick={() => setShowLayoutMenu(!showLayoutMenu)}
            className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] transition-colors"
            title="Multi-Chart Layout"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          {showLayoutMenu && (
            <div className="absolute top-full right-0 mt-1 w-36 bg-[#151A24] border border-[#242B38] rounded shadow-xl p-1 z-50 flex flex-col gap-1">
              <button
                onClick={() => {
                  onSelectLayout("1");
                  setShowLayoutMenu(false);
                }}
                className={`w-full text-left px-2 py-1 text-[11px] rounded transition-colors ${
                  chartLayout === "1" ? "bg-accent text-white font-bold" : "text-[#8B95A7] hover:bg-[#1A2230]"
                }`}
              >
                1 Chart
              </button>
              <button
                onClick={() => {
                  onSelectLayout("2h");
                  setShowLayoutMenu(false);
                }}
                className={`w-full text-left px-2 py-1 text-[11px] rounded transition-colors ${
                  chartLayout === "2h" ? "bg-accent text-white font-bold" : "text-[#8B95A7] hover:bg-[#1A2230]"
                }`}
              >
                2 Charts (Horizontal)
              </button>
              <button
                onClick={() => {
                  onSelectLayout("2v");
                  setShowLayoutMenu(false);
                }}
                className={`w-full text-left px-2 py-1 text-[11px] rounded transition-colors ${
                  chartLayout === "2v" ? "bg-accent text-white font-bold" : "text-[#8B95A7] hover:bg-[#1A2230]"
                }`}
              >
                2 Charts (Vertical)
              </button>
              <button
                onClick={() => {
                  onSelectLayout("4");
                  setShowLayoutMenu(false);
                }}
                className={`w-full text-left px-2 py-1 text-[11px] rounded transition-colors ${
                  chartLayout === "4" ? "bg-accent text-white font-bold" : "text-[#8B95A7] hover:bg-[#1A2230]"
                }`}
              >
                4 Charts (Grid)
              </button>
            </div>
          )}
        </div>

        {/* Undo / Redo */}
        <div className="hidden md:flex items-center gap-0.5 bg-[#151A24] p-0.5 rounded border border-[#242B38]">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="p-1 rounded text-[#8B95A7] hover:text-[#E8EDF5] disabled:opacity-30 disabled:pointer-events-none"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="p-1 rounded text-[#8B95A7] hover:text-[#E8EDF5] disabled:opacity-30 disabled:pointer-events-none"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Save Workspace */}
        <button
          onClick={onSaveWorkspace}
          className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] hover:border-accent transition-colors"
          title="Save Workspace"
        >
          <Save className="w-3.5 h-3.5 text-accent" />
        </button>

        {/* Settings */}
        <button
          onClick={() => setShowSettingsModal(true)}
          className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] transition-colors"
          title="Chart Settings"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        {/* Fullscreen */}
        <button
          onClick={toggleFullscreen}
          className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] transition-colors"
          title="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Symbol Search Modal */}
      {showSymbolSearch && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded-lg max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-3 border-b border-[#242B38] flex items-center justify-between bg-[#0B0E14]">
              <span className="font-bold text-[#E8EDF5] text-sm uppercase">Symbol Search</span>
              <button
                onClick={() => setShowSymbolSearch(false)}
                className="text-[#8B95A7] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-[#242B38]">
              <div className="flex items-center gap-2 bg-[#151A24] px-3 py-2 rounded border border-[#242B38]">
                <Search className="w-4 h-4 text-accent" />
                <input
                  type="text"
                  placeholder="Search symbol (BTCUSD, NQ, EURUSD)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-white text-xs w-full focus:outline-none placeholder:text-[#8B95A7]/60"
                  autoFocus
                />
              </div>

              <div className="flex gap-1 mt-2">
                {["all", "futures", "crypto", "forex", "commodities"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSearchFilter(cat)}
                    className={`px-2 py-1 text-[10px] rounded uppercase font-semibold transition-colors ${
                      searchFilter === cat ? "bg-accent text-white" : "text-[#8B95A7] hover:bg-[#151A24]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/60">
              {filteredSymbols.map((item) => (
                <div
                  key={item.symbol}
                  onClick={() => {
                    onSelectSymbol(item.symbol);
                    setShowSymbolSearch(false);
                  }}
                  className="p-3 hover:bg-[#151A24] cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div>
                    <div className="font-bold text-[#E8EDF5] text-xs flex items-center gap-1.5">
                      <span>{item.symbol}</span>
                      <span className="text-[9px] px-1 py-0.2 rounded bg-[#080A0F] text-accent border border-[#242B38]">
                        {item.exchange}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#8B95A7]">{item.name}</div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                        item.verified
                          ? "text-trade-up bg-trade-up/10 border-trade-up/30"
                          : "text-trade-warn bg-trade-warn/10 border-trade-warn/30"
                      }`}
                    >
                      {item.verified ? "LIVE STREAM" : "CME AUTH REQ"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Indicators Modal */}
      {showIndicatorsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded-lg max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-3 border-b border-[#242B38] flex items-center justify-between bg-[#0B0E14]">
              <span className="font-bold text-[#E8EDF5] text-sm uppercase">Technical Indicators Manager</span>
              <button
                onClick={() => setShowIndicatorsModal(false)}
                className="text-[#8B95A7] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {indicators.map((ind) => (
                <div
                  key={ind.id}
                  className="p-2.5 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggleIndicator(ind.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                        ind.enabled
                          ? "bg-accent border-accent text-white"
                          : "border-[#8B95A7]/40 text-transparent"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <div>
                      <div className="font-bold text-[#E8EDF5]">{ind.name}</div>
                      <div className="text-[10px] text-[#8B95A7]">
                        {ind.isPane ? "Separate Sub-Pane" : "Main Overlay"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {ind.period !== undefined && (
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-[#8B95A7]">Period:</span>
                        <input
                          type="number"
                          value={ind.period}
                          onChange={(e) =>
                            onUpdateIndicator(ind.id, { period: parseInt(e.target.value) || 1 })
                          }
                          className="w-14 bg-[#0B0E14] border border-[#242B38] rounded px-1.5 py-0.5 text-[#E8EDF5] text-[11px] text-center"
                        />
                      </div>
                    )}
                    {ind.color && (
                      <input
                        type="color"
                        value={ind.color}
                        onChange={(e) => onUpdateIndicator(ind.id, { color: e.target.value })}
                        className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                        title="Indicator Color"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[#242B38] bg-[#0B0E14] text-right">
              <button
                onClick={() => setShowIndicatorsModal(false)}
                className="btn-primary px-4 py-1.5 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded-lg max-w-sm w-full shadow-2xl p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
              <span className="font-bold text-[#E8EDF5] text-sm uppercase">Create Price Alert</span>
              <button onClick={() => setShowAlertModal(false)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[#8B95A7] text-[10px] uppercase font-bold block mb-1">
                  Symbol: {symbol}
                </label>
              </div>
              <div>
                <label className="text-[#8B95A7] text-[10px] uppercase font-bold block mb-1">Condition</label>
                <select
                  value={alertType}
                  onChange={(e: any) => setAlertType(e.target.value)}
                  className="w-full bg-[#151A24] border border-[#242B38] rounded p-2 text-white"
                >
                  <option value="CROSSING_UP">Crossing Up</option>
                  <option value="CROSSING_DOWN">Crossing Down</option>
                </select>
              </div>
              <div>
                <label className="text-[#8B95A7] text-[10px] uppercase font-bold block mb-1">Trigger Price</label>
                <input
                  type="number"
                  placeholder="Enter target price..."
                  value={alertPrice}
                  onChange={(e) => setAlertPrice(e.target.value)}
                  className="w-full bg-[#151A24] border border-[#242B38] rounded p-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAlertModal(false)}
                className="px-3 py-1.5 rounded bg-[#151A24] text-[#8B95A7] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (alertPrice) {
                    if (typeof window !== "undefined") {
                      try {
                        const existing = JSON.parse(localStorage.getItem("thirufx_price_alerts") || "[]");
                        existing.push({
                          id: `alt-${Date.now()}`,
                          symbol,
                          type: alertType,
                          price: parseFloat(alertPrice),
                          createdAt: new Date().toISOString(),
                        });
                        localStorage.setItem("thirufx_price_alerts", JSON.stringify(existing));
                      } catch {}
                    }
                  }
                  setShowAlertModal(false);
                }}
                className="btn-primary px-4 py-1.5 text-xs font-bold"
              >
                Create Alert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#10141D] border border-[#242B38] rounded-lg max-w-sm w-full shadow-2xl p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
              <span className="font-bold text-[#E8EDF5] text-sm uppercase">Chart Preferences</span>
              <button onClick={() => setShowSettingsModal(false)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#E8EDF5]">Dark Theme</span>
                <span className="text-accent text-[10px] font-bold">ACTIVE</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#E8EDF5]">Crosshair Labels</span>
                <span className="text-accent text-[10px] font-bold">ENABLED</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#E8EDF5]">Grid Lines</span>
                <span className="text-[#8B95A7] text-[10px]">SUBTLE</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#E8EDF5]">Auto Price Scale</span>
                <span className="text-accent text-[10px] font-bold">ON</span>
              </div>
            </div>
            <div className="text-right pt-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="btn-primary px-4 py-1.5 text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
