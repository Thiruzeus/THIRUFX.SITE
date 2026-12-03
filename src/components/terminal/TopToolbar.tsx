"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  ChevronDown,
  BarChart2,
  TrendingUp,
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
  Check,
  X,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  SkipBack,
  SkipForward,
  Link2,
  Bookmark,
  Zap,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { marketDataService } from "@/services/market-data-service";
import { BiQuoteSymbolMeta, InstrumentCategory } from "@/services/biquote-provider";
import {
  alertsService,
  AlertConditionType,
  MarketAlert,
  AlertTriggerEvent,
} from "@/services/alerts-service";

export type ChartType =
  | "candle"
  | "hollow"
  | "bars"
  | "line"
  | "area"
  | "baseline"
  | "histogram"
  | "heikin";

export type ChartLayoutType = "1" | "2h" | "2v" | "4" | "6" | "8" | "12";

export type IndicatorKind =
  | "ema"
  | "sma"
  | "wma"
  | "vwap"
  | "bb"
  | "supertrend"
  | "rsi"
  | "macd"
  | "atr"
  | "stoch";

export interface ActiveIndicatorConfig {
  id: string;
  type?: IndicatorKind;
  name: string;
  enabled: boolean;
  visible?: boolean;
  period?: number;
  period2?: number;
  period3?: number;
  multiplier?: number;
  color?: string;
  isPane?: boolean;
}

export interface ChartSettingsState {
  showGrid: boolean;
  crosshairLabels: boolean;
  autoScale: boolean;
  scaleMode: "normal" | "logarithmic" | "percentage";
  showVolume: boolean;
  showBidAskLines: boolean;
}

interface IndicatorTemplate {
  id: string;
  name: string;
  indicators: ActiveIndicatorConfig[];
}

interface TopToolbarProps {
  symbol: string;
  onSelectSymbol: (symbol: string) => void;
  timeframe: string;
  onSelectTimeframe: (tf: string) => void;
  chartType: ChartType;
  onSelectChartType: (ct: ChartType) => void;
  indicators: ActiveIndicatorConfig[];
  onSetIndicators: (next: ActiveIndicatorConfig[]) => void;
  onToggleIndicator: (id: string) => void;
  onUpdateIndicator: (id: string, updates: Partial<ActiveIndicatorConfig>) => void;
  chartLayout: ChartLayoutType;
  onSelectLayout: (layout: ChartLayoutType) => void;
  syncCrosshair: boolean;
  onToggleSyncCrosshair: () => void;
  syncTimeRange: boolean;
  onToggleSyncTimeRange: () => void;
  linkSymbol: boolean;
  onToggleLinkSymbol: () => void;
  replayActive: boolean;
  replayPlaying: boolean;
  replaySpeed: number;
  replayBarIndex: number | null;
  replayTotalBars: number;
  onToggleReplay: () => void;
  onToggleReplayPlay: () => void;
  onChangeReplaySpeed: (speed: number) => void;
  onStepReplay: (delta: number) => void;
  onSeekReplay: (idx: number) => void;
  onResetReplay: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSaveWorkspace: () => void;
  chartSettings: ChartSettingsState;
  onUpdateChartSettings: (updates: Partial<ChartSettingsState>) => void;
  feedStatus: string;
  exchange: string;
  instrumentName: string;
}

const TEMPLATES_KEY = "thirufx_indicator_templates_v1";

const INDICATOR_CATALOG: {
  type: IndicatorKind;
  name: string;
  isPane: boolean;
  defaultPeriod?: number;
  defaultPeriod2?: number;
  defaultPeriod3?: number;
  defaultMultiplier?: number;
  defaultColor: string;
}[] = [
  { type: "ema", name: "EMA", isPane: false, defaultPeriod: 20, defaultColor: "#3B82F6" },
  { type: "sma", name: "SMA", isPane: false, defaultPeriod: 50, defaultColor: "#F59E0B" },
  { type: "wma", name: "WMA", isPane: false, defaultPeriod: 20, defaultColor: "#8B5CF6" },
  { type: "vwap", name: "VWAP", isPane: false, defaultColor: "#EC4899" },
  { type: "bb", name: "Bollinger Bands", isPane: false, defaultPeriod: 20, defaultMultiplier: 2, defaultColor: "#6366F1" },
  { type: "supertrend", name: "Supertrend", isPane: false, defaultPeriod: 10, defaultMultiplier: 3, defaultColor: "#16C784" },
  { type: "rsi", name: "RSI", isPane: true, defaultPeriod: 14, defaultColor: "#A855F7" },
  { type: "macd", name: "MACD", isPane: true, defaultPeriod: 12, defaultPeriod2: 26, defaultPeriod3: 9, defaultColor: "#3B82F6" },
  { type: "atr", name: "ATR", isPane: true, defaultPeriod: 14, defaultColor: "#F59E0B" },
  { type: "stoch", name: "Stochastic", isPane: true, defaultPeriod: 14, defaultPeriod2: 3, defaultColor: "#3B82F6" },
];

export default function TopToolbar({
  symbol,
  onSelectSymbol,
  timeframe,
  onSelectTimeframe,
  chartType,
  onSelectChartType,
  indicators,
  onSetIndicators,
  onToggleIndicator,
  onUpdateIndicator,
  chartLayout,
  onSelectLayout,
  syncCrosshair,
  onToggleSyncCrosshair,
  syncTimeRange,
  onToggleSyncTimeRange,
  linkSymbol,
  onToggleLinkSymbol,
  replayActive,
  replayPlaying,
  replaySpeed,
  replayBarIndex,
  replayTotalBars,
  onToggleReplay,
  onToggleReplayPlay,
  onChangeReplaySpeed,
  onStepReplay,
  onSeekReplay,
  onResetReplay,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onSaveWorkspace,
  chartSettings,
  onUpdateChartSettings,
  feedStatus,
  exchange,
}: TopToolbarProps) {
  const { catalogue, quotes } = usePlatform();

  const [showSymbolSearch, setShowSymbolSearch] = useState(false);
  const [showIndicatorsModal, setShowIndicatorsModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const [showChartTypeMenu, setShowChartTypeMenu] = useState(false);
  const [chartTypeMenuPos, setChartTypeMenuPos] = useState<{ top: number; left: number }>({ top: 44, left: 8 });
  const [layoutMenuPos, setLayoutMenuPos] = useState<{ top: number; right: number }>({ top: 44, right: 8 });
  const chartTypeWrapRef = useRef<HTMLDivElement>(null);
  const layoutWrapRef = useRef<HTMLDivElement>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!showChartTypeMenu && !showLayoutMenu && !showSymbolSearch && !showIndicatorsModal && !showAlertModal && !showSettingsModal) {
      return;
    }
    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (showChartTypeMenu && chartTypeWrapRef.current && !chartTypeWrapRef.current.contains(target)) {
        setShowChartTypeMenu(false);
      }
      if (showLayoutMenu && layoutWrapRef.current && !layoutWrapRef.current.contains(target)) {
        setShowLayoutMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowChartTypeMenu(false);
        setShowLayoutMenu(false);
        setShowSymbolSearch(false);
        setShowIndicatorsModal(false);
        setShowAlertModal(false);
        setShowSettingsModal(false);
      }
    };
    document.addEventListener("mousedown", onDocDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showChartTypeMenu, showLayoutMenu, showSymbolSearch, showIndicatorsModal, showAlertModal, showSettingsModal]);

  // Symbol Search state
  const [searchFilter, setSearchFilter] = useState<"ALL" | InstrumentCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [remoteSearchResults, setRemoteSearchResults] = useState<BiQuoteSymbolMeta[] | null>(null);
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);

  // Indicator templates state
  const [templates, setTemplates] = useState<IndicatorTemplate[]>([]);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [addKind, setAddKind] = useState<IndicatorKind>("ema");

  // Alerts state (hydrated in useEffect to avoid SSR/localStorage mismatch)
  const [alertsList, setAlertsList] = useState<MarketAlert[]>([]);
  const [alertHistory, setAlertHistory] = useState<AlertTriggerEvent[]>([]);
  const [alertTab, setAlertTab] = useState<"create" | "active" | "history">("create");
  const [alertType, setAlertType] = useState<AlertConditionType>("PRICE_CROSSING");
  const [alertTargetVal, setAlertTargetVal] = useState("");
  const [alertNote, setAlertNote] = useState("");
  const [alertRepeat, setAlertRepeat] = useState(false);

  useEffect(() => {
    setAlertsList([...alertsService.getAlerts()]);
    setAlertHistory([...alertsService.getHistory()]);
    const unsub = alertsService.subscribe(() => {
      setAlertsList([...alertsService.getAlerts()]);
      setAlertHistory([...alertsService.getHistory()]);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(TEMPLATES_KEY);
      if (saved) setTemplates(JSON.parse(saved));
    } catch {}
  }, []);

  // Debounced live BiQuote /api/symbols/search
  useEffect(() => {
    if (!showSymbolSearch) return;
    const q = searchQuery.trim();
    if (!q) {
      setRemoteSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingRemote(true);
      try {
        const res = await marketDataService.searchCatalogue(q, false);
        setRemoteSearchResults(res);
      } catch {
        setRemoteSearchResults(null);
      } finally {
        setIsSearchingRemote(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, showSymbolSearch]);

  const timeframes = [
    { id: "5s", label: "5s", note: "Tick-Aggregated (Session)" },
    { id: "1m", label: "1m", note: "BiQuote Native 1m OHLC" },
    { id: "5m", label: "5m", note: "BiQuote Native 5m OHLC" },
    { id: "15m", label: "15m", note: "BiQuote Native 15m OHLC" },
    { id: "30m", label: "30m", note: "BiQuote Native 30m OHLC" },
    { id: "1h", label: "1h", note: "BiQuote Native 1h OHLC" },
    { id: "4h", label: "4h", note: "BiQuote Native 4h OHLC" },
    { id: "1D", label: "1D", note: "BiQuote Native 1D OHLC" },
  ];

  const chartTypes: { id: ChartType; label: string }[] = [
    { id: "candle", label: "Candlestick" },
    { id: "hollow", label: "Hollow Candles" },
    { id: "bars", label: "Bars" },
    { id: "line", label: "Line" },
    { id: "area", label: "Area" },
    { id: "baseline", label: "Baseline" },
    { id: "histogram", label: "Histogram" },
    { id: "heikin", label: "Heikin Ashi" },
  ];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const baseSearchList: BiQuoteSymbolMeta[] =
    remoteSearchResults !== null ? remoteSearchResults : catalogue;

  const filteredSymbols = baseSearchList
    .filter((s) => {
      const catMatch = searchFilter === "ALL" || s.category === searchFilter;
      if (!catMatch) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.exchange.toLowerCase().includes(q)
      );
    })
    .slice(0, 80);

  const handleAddIndicatorInstance = () => {
    const def = INDICATOR_CATALOG.find((c) => c.type === addKind);
    if (!def) return;
    const id = `${def.type}_${Date.now().toString().slice(-5)}`;
    const next: ActiveIndicatorConfig = {
      id,
      type: def.type,
      name: def.defaultPeriod ? `${def.name} (${def.defaultPeriod})` : def.name,
      enabled: true,
      visible: true,
      period: def.defaultPeriod,
      period2: def.defaultPeriod2,
      period3: def.defaultPeriod3,
      multiplier: def.defaultMultiplier,
      color: def.defaultColor,
      isPane: def.isPane,
    };
    onSetIndicators([...indicators, next]);
  };

  const handleSaveTemplate = () => {
    const name = newTemplateName.trim();
    if (!name) return;
    const nextTemplates = [
      ...templates,
      { id: `tpl-${Date.now()}`, name, indicators },
    ];
    setTemplates(nextTemplates);
    setNewTemplateName("");
    if (typeof window !== "undefined") {
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(nextTemplates));
    }
  };

  const handleCreateAlert = () => {
    const val = parseFloat(alertTargetVal);
    if (!Number.isFinite(val)) return;
    const curQ = quotes[symbol.toUpperCase()];
    alertsService.createAlert({
      symbol,
      type: alertType,
      targetValue: val,
      note: alertNote.trim() || undefined,
      repeat: alertRepeat,
      currentPrice: curQ?.mid ?? undefined,
    });
    setAlertTargetVal("");
    setAlertNote("");
    setAlertTab("active");
  };

  return (
    <div className="h-10 bg-[#10141D] border-b border-[#242B38] flex items-center justify-between px-2 text-xs font-mono select-none shrink-0 z-30 gap-1 max-w-full overflow-visible">
      {/* Left: Brand + Symbol + Timeframes + Chart Type + Indicators + Alerts + Replay */}
      <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar min-w-0 flex-1">
        {/* Compact Brand Mark */}
        <div className="hidden lg:flex items-center gap-1 pr-2 mr-1 border-r border-[#242B38]">
          <div className="w-5 h-5 rounded-sm bg-accent flex items-center justify-center text-white">
            <Zap className="w-3 h-3 fill-current stroke-none" />
          </div>
          <span className="font-display text-sm tracking-tight text-[#E8EDF5] uppercase">
            ZEUS
          </span>
        </div>

        {/* Symbol Search Trigger */}
        <button
          onClick={() => setShowSymbolSearch(true)}
          className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#E8EDF5] hover:border-accent transition-colors font-bold text-xs shrink-0"
          title="Search BiQuote Instruments"
        >
          <Search className="w-3.5 h-3.5 text-accent" />
          <span>{symbol}</span>
          <span className="text-[9px] px-1 rounded bg-[#080A0F] text-[#8B95A7] border border-[#242B38]">
            {exchange}
          </span>
          <ChevronDown className="w-3 h-3 text-[#8B95A7]" />
        </button>

        {/* Feed Status */}
        <div className="hidden xl:flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-[#151A24] border border-[#242B38] shrink-0">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              feedStatus === "LIVE"
                ? "bg-trade-up"
                : feedStatus === "MARKET_CLOSED" || feedStatus === "STALE"
                ? "bg-trade-warn"
                : "bg-trade-down"
            }`}
          />
          <span className="text-[#8B95A7]">{feedStatus}</span>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center bg-[#151A24] p-0.5 rounded border border-[#242B38] shrink-0">
          {timeframes.map((tf) => (
            <button
              key={tf.id}
              onClick={() => onSelectTimeframe(tf.id)}
              title={tf.note}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                timeframe === tf.id
                  ? "bg-accent text-white font-bold"
                  : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#1A2230]"
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        {/* Chart Type Menu */}
        <div ref={chartTypeWrapRef} className="relative shrink-0">
          <button
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setChartTypeMenuPos({
                top: Math.round(rect.bottom + 4),
                left: Math.max(8, Math.min(window.innerWidth - 168, Math.round(rect.left))),
              });
              setShowLayoutMenu(false);
              setShowChartTypeMenu((v) => !v);
            }}
            className="flex items-center gap-1 px-2 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#E8EDF5] hover:border-accent transition-colors text-[11px]"
          >
            <BarChart2 className="w-3.5 h-3.5 text-accent" />
            <span className="hidden sm:inline capitalize">{chartType}</span>
            <ChevronDown className="w-3 h-3 text-[#8B95A7]" />
          </button>
          {showChartTypeMenu && (
            <div
              style={{ top: chartTypeMenuPos.top, left: chartTypeMenuPos.left }}
              className="fixed w-40 bg-[#151A24] border border-[#242B38] rounded shadow-xl py-1 z-50"
            >
              {chartTypes.map((ct) => (
                <button
                  key={ct.id}
                  onClick={() => {
                    onSelectChartType(ct.id);
                    setShowChartTypeMenu(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-[11px] flex items-center justify-between ${
                    chartType === ct.id
                      ? "bg-accent/20 text-accent font-bold"
                      : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#1A2230]"
                  }`}
                >
                  <span>{ct.label}</span>
                  {chartType === ct.id && <Check className="w-3 h-3 text-accent" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Indicators */}
        <button
          onClick={() => setShowIndicatorsModal(true)}
          className="flex items-center gap-1 px-2 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#E8EDF5] hover:border-accent transition-colors text-[11px] shrink-0"
        >
          <TrendingUp className="w-3.5 h-3.5 text-accent" />
          <span className="hidden sm:inline">Indicators</span>
          <span className="text-[10px] px-1 rounded bg-accent/20 text-accent font-bold">
            {indicators.filter((i) => i.enabled && i.visible !== false).length}
          </span>
        </button>

        {/* Alerts */}
        <button
          onClick={() => {
            const q = quotes[symbol.toUpperCase()];
            if (q?.mid && !alertTargetVal) setAlertTargetVal(String(q.mid));
            setShowAlertModal(true);
          }}
          className="flex items-center gap-1 px-2 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] hover:border-accent transition-colors text-[11px] shrink-0"
          title="Price & Indicator Alerts"
        >
          <Bell className="w-3.5 h-3.5 text-trade-warn" />
          <span className="hidden md:inline">Alerts</span>
          {alertsList.filter((a) => a.active).length > 0 && (
            <span className="text-[9px] px-1 rounded bg-trade-warn/20 text-trade-warn font-bold">
              {alertsList.filter((a) => a.active).length}
            </span>
          )}
        </button>

        {/* Historical Candle Replay Bar */}
        <div className="hidden lg:flex items-center gap-1 bg-[#151A24] p-0.5 rounded border border-[#242B38] shrink-0">
          <button
            onClick={onToggleReplay}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
              replayActive
                ? "bg-trade-warn text-black"
                : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
            title="Toggle Historical Candle Replay"
          >
            {replayActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>Replay</span>
          </button>

          {replayActive && (
            <>
              <button
                onClick={() => onStepReplay(-1)}
                className="p-0.5 text-[#8B95A7] hover:text-white"
                title="Step Back 1 Candle"
              >
                <SkipBack className="w-3 h-3" />
              </button>
              <button
                onClick={onToggleReplayPlay}
                className="px-1.5 py-0.5 rounded bg-accent text-white text-[10px] font-bold"
                title={replayPlaying ? "Pause Playback" : "Resume Playback"}
              >
                {replayPlaying ? "Pause" : "Play"}
              </button>
              <button
                onClick={() => onStepReplay(1)}
                className="p-0.5 text-[#8B95A7] hover:text-white"
                title="Step Forward 1 Candle"
              >
                <SkipForward className="w-3 h-3" />
              </button>
              <select
                value={replaySpeed}
                onChange={(e) => onChangeReplaySpeed(Number(e.target.value))}
                className="bg-[#0B0E14] text-[#E8EDF5] text-[10px] border border-[#242B38] rounded px-1 py-0.5"
                title="Playback Speed"
              >
                <option value={0.5}>0.5x</option>
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={5}>5x</option>
                <option value={10}>10x</option>
              </select>
              <input
                type="range"
                min={5}
                max={Math.max(10, replayTotalBars - 1)}
                value={replayBarIndex ?? 20}
                onChange={(e) => onSeekReplay(Number(e.target.value))}
                className="w-16 accent-[#E53935] cursor-pointer"
                title="Replay Timeline Position"
              />
              <button
                onClick={onResetReplay}
                className="p-0.5 text-[#8B95A7] hover:text-white"
                title="Reset Replay"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Right: Undo/Redo, Layout, Save, Settings, Fullscreen */}
      <div className="flex items-center gap-1 shrink-0">
        <div className="hidden md:flex items-center gap-0.5 bg-[#151A24] p-0.5 rounded border border-[#242B38]">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="p-1 rounded text-[#8B95A7] hover:text-[#E8EDF5] disabled:opacity-30"
            title="Undo Drawing (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="p-1 rounded text-[#8B95A7] hover:text-[#E8EDF5] disabled:opacity-30"
            title="Redo Drawing (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Multi-Chart Layout Selector */}
        <div ref={layoutWrapRef} className="relative">
          <button
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setLayoutMenuPos({
                top: Math.round(rect.bottom + 4),
                right: Math.max(8, Math.round(window.innerWidth - rect.right)),
              });
              setShowChartTypeMenu(false);
              setShowLayoutMenu((v) => !v);
            }}
            className="flex items-center gap-1 px-2 py-1 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5]"
            title="Multi-Chart Layout"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase">{chartLayout}</span>
          </button>
          {showLayoutMenu && (
            <div
              style={{ top: layoutMenuPos.top, right: layoutMenuPos.right }}
              className="fixed w-52 bg-[#151A24] border border-[#242B38] rounded shadow-xl p-1.5 z-50 space-y-1"
            >
              <div className="text-[9px] text-[#8B95A7] uppercase px-1.5 py-0.5 font-bold">
                Chart Grid Layout
              </div>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    { id: "1", label: "1 Chart" },
                    { id: "2h", label: "2 Horiz" },
                    { id: "2v", label: "2 Vert" },
                    { id: "4", label: "4 Charts" },
                    { id: "6", label: "6 Charts" },
                    { id: "8", label: "8 Charts" },
                    { id: "12", label: "12 Charts" },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      onSelectLayout(l.id);
                      setShowLayoutMenu(false);
                    }}
                    className={`px-2 py-1 text-[10px] rounded text-left ${
                      chartLayout === l.id
                        ? "bg-accent text-white font-bold"
                        : "text-[#8B95A7] hover:bg-[#1A2230] hover:text-[#E8EDF5]"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="border-t border-[#242B38] pt-1.5 space-y-1 text-[10px]">
                <button
                  onClick={onToggleSyncCrosshair}
                  className="w-full flex items-center justify-between px-1.5 py-1 rounded hover:bg-[#1A2230] text-[#E8EDF5]"
                >
                  <span>Sync Crosshair</span>
                  <span className={syncCrosshair ? "text-trade-up font-bold" : "text-[#8B95A7]"}>
                    {syncCrosshair ? "ON" : "OFF"}
                  </span>
                </button>
                <button
                  onClick={onToggleSyncTimeRange}
                  className="w-full flex items-center justify-between px-1.5 py-1 rounded hover:bg-[#1A2230] text-[#E8EDF5]"
                >
                  <span>Sync Time Axis</span>
                  <span className={syncTimeRange ? "text-trade-up font-bold" : "text-[#8B95A7]"}>
                    {syncTimeRange ? "ON" : "OFF"}
                  </span>
                </button>
                <button
                  onClick={onToggleLinkSymbol}
                  className="w-full flex items-center justify-between px-1.5 py-1 rounded hover:bg-[#1A2230] text-[#E8EDF5]"
                >
                  <span className="flex items-center gap-1">
                    <Link2 className="w-3 h-3" /> Link Symbol
                  </span>
                  <span className={linkSymbol ? "text-trade-up font-bold" : "text-[#8B95A7]"}>
                    {linkSymbol ? "ON" : "OFF"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onSaveWorkspace}
          className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] hover:border-accent"
          title="Save Workspace Layout"
        >
          <Save className="w-3.5 h-3.5 text-accent" />
        </button>

        <button
          onClick={() => setShowSettingsModal(true)}
          className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5]"
          title="Chart Settings"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={toggleFullscreen}
          className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5]"
          title="Fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* SYMBOL SEARCH MODAL (Dynamic BiQuote Catalogue + /api/symbols/search) */}
      {showSymbolSearch && (
        <div
          className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4"
          onClick={() => setShowSymbolSearch(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10141D] border border-[#242B38] rounded max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
          >
            <div className="p-3 border-b border-[#242B38] flex items-center justify-between bg-[#0B0E14]">
              <span className="font-bold text-[#E8EDF5] text-xs uppercase">
                BiQuote Instrument Search ({catalogue.length} instruments)
              </span>
              <button onClick={() => setShowSymbolSearch(false)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-[#242B38] space-y-2">
              <div className="flex items-center gap-2 bg-[#151A24] px-3 py-2 rounded border border-[#242B38]">
                <Search className="w-4 h-4 text-accent" />
                <input
                  type="text"
                  placeholder="Search symbol or description (EURUSD, Gold, BTC, USTEC)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-white text-xs w-full focus:outline-none"
                  autoFocus
                />
                {isSearchingRemote && <span className="text-[10px] text-[#8B95A7]">Searching...</span>}
              </div>

              <div className="flex flex-wrap gap-1">
                {(["ALL", "FOREX", "METALS", "CRYPTO", "INDICES", "ENERGY", "STOCKS"] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSearchFilter(cat)}
                    className={`px-2 py-1 text-[10px] rounded uppercase font-semibold ${
                      searchFilter === cat
                        ? "bg-accent text-white"
                        : "text-[#8B95A7] bg-[#151A24] hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/60">
              {filteredSymbols.map((item) => {
                const liveQ = quotes[item.name];
                const isLive = liveQ ? liveQ.dataStatus === "LIVE" : item.hasData;
                return (
                  <div
                    key={item.name}
                    onClick={() => {
                      onSelectSymbol(item.name);
                      setShowSymbolSearch(false);
                    }}
                    className="px-3 py-2.5 hover:bg-[#151A24] cursor-pointer flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#E8EDF5] text-xs flex items-center gap-1.5">
                        <span>{item.name}</span>
                        <span className="text-[9px] px-1 rounded bg-[#080A0F] text-accent border border-[#242B38]">
                          {item.category}
                        </span>
                        <span className="text-[9px] text-[#8B95A7]">{item.exchange}</span>
                      </div>
                      <div className="text-[10px] text-[#8B95A7] truncate">
                        {item.description} · Source: {item.source}
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      {liveQ?.mid ? (
                        <div className="text-[11px] font-bold text-[#E8EDF5] tabular-nums">
                          {liveQ.mid.toFixed(item.digits)}
                        </div>
                      ) : null}
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                          isLive
                            ? "text-trade-up bg-trade-up/10 border-trade-up/30"
                            : "text-[#8B95A7] bg-[#151A24] border-[#242B38]"
                        }`}
                      >
                        {liveQ ? liveQ.dataStatus : item.hasData ? "DATA AVAIL" : "NO RECENT DATA"}
                      </span>
                    </div>
                  </div>
                );
              })}
              {filteredSymbols.length === 0 && (
                <div className="p-6 text-center text-[#8B95A7] text-xs">
                  No instruments matched &quot;{searchQuery}&quot;.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INDICATORS & TEMPLATES MODAL */}
      {showIndicatorsModal && (
        <div
          className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4"
          onClick={() => setShowIndicatorsModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10141D] border border-[#242B38] rounded max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="p-3 border-b border-[#242B38] flex items-center justify-between bg-[#0B0E14]">
              <span className="font-bold text-[#E8EDF5] text-xs uppercase">
                Technical Indicators & Templates
              </span>
              <button onClick={() => setShowIndicatorsModal(false)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Add Indicator Instance Bar */}
            <div className="p-3 border-b border-[#242B38] bg-[#0B0E14]/50 flex flex-wrap items-center gap-2">
              <select
                value={addKind}
                onChange={(e) => setAddKind(e.target.value as IndicatorKind)}
                className="bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-xs text-[#E8EDF5]"
              >
                {INDICATOR_CATALOG.map((c) => (
                  <option key={c.type} value={c.type}>
                    {c.name} ({c.isPane ? "Oscillator Pane" : "Overlay"})
                  </option>
                ))}
              </select>
              <button
                onClick={handleAddIndicatorInstance}
                className="btn-primary px-3 py-1.5 text-xs flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Instance</span>
              </button>

              <div className="flex-1" />

              {/* Save Template */}
              <input
                type="text"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="Template name..."
                className="bg-[#151A24] border border-[#242B38] rounded px-2 py-1 text-[11px] text-white w-32"
              />
              <button
                onClick={handleSaveTemplate}
                className="btn-secondary px-2.5 py-1 text-[11px] flex items-center gap-1"
              >
                <Bookmark className="w-3 h-3 text-accent" />
                <span>Save Template</span>
              </button>
            </div>

            {/* Saved Templates Strip */}
            {templates.length > 0 && (
              <div className="px-3 py-2 border-b border-[#242B38] flex flex-wrap items-center gap-1.5 bg-[#0B0E14]">
                <span className="text-[10px] text-[#8B95A7] uppercase">Templates:</span>
                {templates.map((tpl) => (
                  <div key={tpl.id} className="flex items-center gap-1 bg-[#151A24] border border-[#242B38] rounded px-2 py-0.5 text-[10px]">
                    <button
                      onClick={() => onSetIndicators(tpl.indicators)}
                      className="text-[#E8EDF5] hover:text-accent font-semibold"
                    >
                      {tpl.name}
                    </button>
                    <button
                      onClick={() => {
                        const next = templates.filter((t) => t.id !== tpl.id);
                        setTemplates(next);
                        localStorage.setItem(TEMPLATES_KEY, JSON.stringify(next));
                      }}
                      className="text-[#8B95A7] hover:text-trade-down"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Active Indicators List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {indicators.map((ind) => (
                <div
                  key={ind.id}
                  className="p-2.5 rounded bg-[#151A24] border border-[#242B38] flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggleIndicator(ind.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center ${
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
                        {ind.isPane ? "Sub-Pane" : "Main Overlay"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {ind.period !== undefined && (
                      <label className="flex items-center gap-1 text-[10px] text-[#8B95A7]">
                        <span>P1</span>
                        <input
                          type="number"
                          min={1}
                          value={ind.period}
                          onChange={(e) =>
                            onUpdateIndicator(ind.id, {
                              period: Math.max(1, parseInt(e.target.value) || 1),
                            })
                          }
                          className="w-12 bg-[#0B0E14] border border-[#242B38] rounded px-1 py-0.5 text-[#E8EDF5] text-center"
                        />
                      </label>
                    )}
                    {ind.period2 !== undefined && (
                      <label className="flex items-center gap-1 text-[10px] text-[#8B95A7]">
                        <span>P2</span>
                        <input
                          type="number"
                          min={1}
                          value={ind.period2}
                          onChange={(e) =>
                            onUpdateIndicator(ind.id, {
                              period2: Math.max(1, parseInt(e.target.value) || 1),
                            })
                          }
                          className="w-12 bg-[#0B0E14] border border-[#242B38] rounded px-1 py-0.5 text-[#E8EDF5] text-center"
                        />
                      </label>
                    )}
                    {ind.multiplier !== undefined && (
                      <label className="flex items-center gap-1 text-[10px] text-[#8B95A7]">
                        <span>Mult</span>
                        <input
                          type="number"
                          step="0.5"
                          min={0.5}
                          value={ind.multiplier}
                          onChange={(e) =>
                            onUpdateIndicator(ind.id, {
                              multiplier: Math.max(0.5, parseFloat(e.target.value) || 1),
                            })
                          }
                          className="w-12 bg-[#0B0E14] border border-[#242B38] rounded px-1 py-0.5 text-[#E8EDF5] text-center"
                        />
                      </label>
                    )}
                    <input
                      type="color"
                      value={ind.color || "#3B82F6"}
                      onChange={(e) => onUpdateIndicator(ind.id, { color: e.target.value })}
                      className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                      title="Color"
                    />
                    <button
                      onClick={() =>
                        onUpdateIndicator(ind.id, { visible: ind.visible === false ? true : false })
                      }
                      className="p-1 text-[#8B95A7] hover:text-white"
                      title="Toggle Visibility"
                    >
                      {ind.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => onSetIndicators(indicators.filter((i) => i.id !== ind.id))}
                      className="p-1 text-[#8B95A7] hover:text-trade-down"
                      title="Remove Indicator"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[#242B38] bg-[#0B0E14] text-right">
              <button onClick={() => setShowIndicatorsModal(false)} className="btn-primary px-4 py-1.5 text-xs">
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALERTS MODAL */}
      {showAlertModal && (
        <div
          className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4"
          onClick={() => setShowAlertModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10141D] border border-[#242B38] rounded max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
          >
            <div className="p-3 border-b border-[#242B38] flex items-center justify-between bg-[#0B0E14]">
              <span className="font-bold text-[#E8EDF5] text-xs uppercase">
                Market Alerts Engine ({symbol})
              </span>
              <button onClick={() => setShowAlertModal(false)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex border-b border-[#242B38] bg-[#0B0E14] px-3 pt-2 gap-2 text-[11px]">
              {(["create", "active", "history"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setAlertTab(t)}
                  className={`pb-2 px-2 uppercase font-bold border-b-2 ${
                    alertTab === t
                      ? "border-accent text-[#E8EDF5]"
                      : "border-transparent text-[#8B95A7] hover:text-white"
                  }`}
                >
                  {t === "active"
                    ? `Active (${alertsList.length})`
                    : t === "history"
                    ? `History (${alertHistory.length})`
                    : "New Alert"}
                </button>
              ))}
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-3 text-xs">
              {alertTab === "create" && (
                <>
                  <div className="p-2 rounded bg-[#151A24] border border-[#242B38] text-[10px] text-[#8B95A7]">
                    Alerts evaluate exclusively on <span className="text-trade-up font-bold">LIVE</span> non-stale BiQuote ticks.
                  </div>
                  <div>
                    <label className="text-[10px] text-[#8B95A7] uppercase block mb-1">Condition</label>
                    <select
                      value={alertType}
                      onChange={(e) => setAlertType(e.target.value as AlertConditionType)}
                      className="w-full bg-[#151A24] border border-[#242B38] rounded p-2 text-white"
                    >
                      <option value="PRICE_CROSSING">Price Crossing Level</option>
                      <option value="PRICE_ABOVE">Price Above</option>
                      <option value="PRICE_BELOW">Price Below</option>
                      <option value="PERCENT_CHANGE">Daily % Change Threshold</option>
                      <option value="CUSTOM_LEVEL">Custom Chart Level</option>
                      <option value="INDICATOR_RSI_ABOVE">Indicator: RSI(14) Above</option>
                      <option value="INDICATOR_RSI_BELOW">Indicator: RSI(14) Below</option>
                      <option value="INDICATOR_PRICE_ABOVE_EMA">Indicator: Price Above EMA(N)</option>
                      <option value="INDICATOR_PRICE_BELOW_EMA">Indicator: Price Below EMA(N)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-[#8B95A7] uppercase block mb-1">
                      {alertType.includes("EMA")
                        ? "EMA Period (e.g. 21)"
                        : alertType === "PERCENT_CHANGE"
                        ? "Percent Threshold (%)"
                        : alertType.includes("RSI")
                        ? "RSI Threshold (0-100)"
                        : "Target Price"}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={alertTargetVal}
                      onChange={(e) => setAlertTargetVal(e.target.value)}
                      className="w-full bg-[#151A24] border border-[#242B38] rounded p-2 text-white tabular-nums"
                      placeholder="Enter value..."
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-[#8B95A7] uppercase block mb-1">Note (optional)</label>
                    <input
                      type="text"
                      value={alertNote}
                      onChange={(e) => setAlertNote(e.target.value)}
                      className="w-full bg-[#151A24] border border-[#242B38] rounded p-2 text-white"
                      placeholder="e.g. London liquidity sweep..."
                    />
                  </div>
                  <label className="flex items-center gap-2 text-[11px] text-[#E8EDF5]">
                    <input
                      type="checkbox"
                      checked={alertRepeat}
                      onChange={(e) => setAlertRepeat(e.target.checked)}
                    />
                    <span>Keep active (trigger repeatedly)</span>
                  </label>
                  <div className="flex justify-end pt-2">
                    <button onClick={handleCreateAlert} className="btn-primary px-4 py-1.5 text-xs">
                      Create Alert
                    </button>
                  </div>
                </>
              )}

              {alertTab === "active" && (
                <div className="space-y-2">
                  {alertsList.length === 0 ? (
                    <div className="text-center text-[#8B95A7] py-6">No alerts configured.</div>
                  ) : (
                    alertsList.map((a) => (
                      <div key={a.id} className="p-2.5 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-between">
                        <div>
                          <div className="font-bold text-[#E8EDF5]">
                            {a.symbol} · {a.type.replace(/_/g, " ")} @ {a.targetValue}
                          </div>
                          <div className="text-[10px] text-[#8B95A7]">
                            {a.active ? "ACTIVE" : "TRIGGERED/PAUSED"} {a.note ? `· ${a.note}` : ""}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => alertsService.toggleAlert(a.id)}
                            className="px-2 py-0.5 rounded bg-[#0B0E14] border border-[#242B38] text-[10px] text-[#E8EDF5]"
                          >
                            {a.active ? "Pause" : "Resume"}
                          </button>
                          <button
                            onClick={() => alertsService.deleteAlert(a.id)}
                            className="p-1 text-trade-down"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {alertTab === "history" && (
                <div className="space-y-2">
                  {alertHistory.length === 0 ? (
                    <div className="text-center text-[#8B95A7] py-6">No triggered alerts yet.</div>
                  ) : (
                    alertHistory.map((h) => (
                      <div key={h.id} className="p-2.5 rounded bg-[#151A24] border border-[#242B38] space-y-0.5">
                        <div className="font-bold text-trade-warn">{h.message}</div>
                        <div className="text-[10px] text-[#8B95A7]">
                          {new Date(h.triggeredAt).toLocaleString("en-US")} · Feed: {h.dataStatusAtTrigger}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10141D] border border-[#242B38] rounded max-w-sm w-full shadow-2xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
              <span className="font-bold text-[#E8EDF5] text-xs uppercase">Chart Settings</span>
              <button onClick={() => setShowSettingsModal(false)} className="text-[#8B95A7] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {(
                [
                  { key: "showGrid", label: "Grid Lines" },
                  { key: "crosshairLabels", label: "Crosshair Axis Labels" },
                  { key: "autoScale", label: "Auto Price Scale" },
                  { key: "showVolume", label: "Volume / Tick Activity Histogram" },
                  { key: "showBidAskLines", label: "Bid / Ask Price Lines" },
                ] as const
              ).map((item) => (
                <label key={item.key} className="flex items-center justify-between cursor-pointer">
                  <span className="text-[#E8EDF5]">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={chartSettings[item.key]}
                    onChange={(e) => onUpdateChartSettings({ [item.key]: e.target.checked })}
                    className="accent-[#E53935]"
                  />
                </label>
              ))}

              <div className="flex items-center justify-between pt-1">
                <span className="text-[#E8EDF5]">Price Scale Mode</span>
                <select
                  value={chartSettings.scaleMode}
                  onChange={(e) =>
                    onUpdateChartSettings({
                      scaleMode: e.target.value as ChartSettingsState["scaleMode"],
                    })
                  }
                  className="bg-[#151A24] border border-[#242B38] rounded px-2 py-1 text-xs text-white"
                >
                  <option value="normal">Normal</option>
                  <option value="logarithmic">Logarithmic</option>
                  <option value="percentage">Percentage</option>
                </select>
              </div>
            </div>

            <div className="text-right pt-2">
              <button onClick={() => setShowSettingsModal(false)} className="btn-primary px-4 py-1.5 text-xs">
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
