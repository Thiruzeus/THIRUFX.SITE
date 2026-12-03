"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePlatform } from "@/context/PlatformContext";
import TopToolbar, {
  ChartType,
  ChartLayoutType,
  ActiveIndicatorConfig,
  ChartSettingsState,
} from "@/components/terminal/TopToolbar";
import DrawingToolbar from "@/components/terminal/DrawingToolbar";
import InteractiveChartEngine from "@/components/terminal/InteractiveChartEngine";
import WatchlistSidebar from "@/components/terminal/WatchlistSidebar";
import OrderBookDepth from "@/components/terminal/OrderBookDepth";
import OrderExecutionPanel from "@/components/terminal/OrderExecutionPanel";
import BottomTradingPanel from "@/components/terminal/BottomTradingPanel";
import { DrawingToolType } from "@/types/drawings";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Bell,
  X,
  LineChart,
  ListFilter,
  ArrowUpDown,
  Layers,
  PenTool,
} from "lucide-react";

interface PaneConfig {
  id: string;
  symbol: string;
  timeframe: string;
}

const WORKSPACE_STORAGE_KEY = "thirufx_workspace_prefs_v2";

const DEFAULT_PANES: PaneConfig[] = [
  { id: "pane-1", symbol: "EURUSD", timeframe: "15m" },
  { id: "pane-2", symbol: "XAUUSD", timeframe: "15m" },
  { id: "pane-3", symbol: "BTCUSD", timeframe: "15m" },
  { id: "pane-4", symbol: "GBPUSD", timeframe: "1h" },
  { id: "pane-5", symbol: "USDJPY", timeframe: "15m" },
  { id: "pane-6", symbol: "ETHUSD", timeframe: "15m" },
  { id: "pane-7", symbol: "XAGUSD", timeframe: "15m" },
  { id: "pane-8", symbol: "AUDUSD", timeframe: "1h" },
  { id: "pane-9", symbol: "USDCAD", timeframe: "1h" },
  { id: "pane-10", symbol: "USDCHF", timeframe: "1h" },
  { id: "pane-11", symbol: "USTEC", timeframe: "15m" },
  { id: "pane-12", symbol: "NZDUSD", timeframe: "15m" },
];

const DEFAULT_INDICATORS: ActiveIndicatorConfig[] = [
  { id: "ema_9", type: "ema", name: "EMA (9)", enabled: true, visible: true, period: 9, color: "#3B82F6" },
  { id: "ema_21", type: "ema", name: "EMA (21)", enabled: true, visible: true, period: 21, color: "#16C784" },
  { id: "sma_50", type: "sma", name: "SMA (50)", enabled: false, visible: true, period: 50, color: "#F59E0B" },
  { id: "vwap", type: "vwap", name: "VWAP", enabled: false, visible: true, color: "#EC4899" },
  { id: "bb_20", type: "bb", name: "Bollinger Bands (20, 2)", enabled: false, visible: true, period: 20, multiplier: 2, color: "#6366F1" },
  { id: "supertrend_10", type: "supertrend", name: "Supertrend (10, 3)", enabled: false, visible: true, period: 10, multiplier: 3, color: "#16C784" },
  { id: "rsi_14", type: "rsi", name: "RSI (14)", enabled: false, visible: true, period: 14, color: "#A855F7", isPane: true },
  { id: "macd_12", type: "macd", name: "MACD (12, 26, 9)", enabled: false, visible: true, period: 12, period2: 26, period3: 9, isPane: true },
  { id: "atr_14", type: "atr", name: "ATR (14)", enabled: false, visible: true, period: 14, color: "#F59E0B", isPane: true },
  { id: "stoch_14", type: "stoch", name: "Stochastic (14, 3)", enabled: false, visible: true, period: 14, period2: 3, isPane: true },
];

const DEFAULT_CHART_SETTINGS: ChartSettingsState = {
  showGrid: true,
  crosshairLabels: true,
  autoScale: true,
  scaleMode: "normal",
  showVolume: true,
  showBidAskLines: true,
};

function getPaneCountForLayout(layout: ChartLayoutType): number {
  switch (layout) {
    case "1":
      return 1;
    case "2h":
    case "2v":
      return 2;
    case "4":
      return 4;
    case "6":
      return 6;
    case "8":
      return 8;
    case "12":
      return 12;
  }
}

export default function TerminalWorkspacePage() {
  const {
    activeSymbol,
    setActiveSymbol,
    instruments,
    quotes,
    biQuoteStatus,
    latestAlertEvent,
    dismissAlertEvent,
  } = usePlatform();

  // Multi-chart panes
  const [panes, setPanes] = useState<PaneConfig[]>(DEFAULT_PANES);
  const [activePaneId, setActivePaneId] = useState<string>("pane-1");
  const [chartType, setChartType] = useState<ChartType>("candle");
  const [chartLayout, setChartLayout] = useState<ChartLayoutType>("1");
  const [syncCrosshair, setSyncCrosshair] = useState(true);
  const [syncTimeRange, setSyncTimeRange] = useState(true);
  const [linkSymbol, setLinkSymbol] = useState(false);

  // Indicators & Chart settings
  const [indicators, setIndicators] = useState<ActiveIndicatorConfig[]>(DEFAULT_INDICATORS);
  const [chartSettings, setChartSettings] = useState<ChartSettingsState>(DEFAULT_CHART_SETTINGS);

  // Drawing tools
  const [activeTool, setActiveTool] = useState<DrawingToolType>("cursor");
  const [magnetMode, setMagnetMode] = useState(false);
  const [drawingsLocked, setDrawingsLocked] = useState(false);
  const [drawingsHidden, setDrawingsHidden] = useState(false);
  const clearDrawingsRef = useRef<(() => void) | null>(null);
  const undoRef = useRef<(() => void) | null>(null);
  const redoRef = useRef<(() => void) | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Replay engine
  const [replayActive, setReplayActive] = useState(false);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [replayBarIndex, setReplayBarIndex] = useState<number | null>(null);
  const [replayTotalBars, setReplayTotalBars] = useState(300);

  // Collapsible & resizable panels
  const [showWatchlist, setShowWatchlist] = useState(true);
  const [showRightPanels, setShowRightPanels] = useState(true);
  const [showBottomPanel, setShowBottomPanel] = useState(true);
  const [watchlistWidth, setWatchlistWidth] = useState(256);
  const [rightPanelWidth, setRightPanelWidth] = useState(288);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(224);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Mobile ergonomic panel switcher (< md)
  const [mobilePanel, setMobilePanel] = useState<"chart" | "watchlist" | "trade" | "desk">("chart");
  const [mobileShowDrawings, setMobileShowDrawings] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Load saved workspace on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(WORKSPACE_STORAGE_KEY);
      if (saved) {
        const p = JSON.parse(saved);
        if (Array.isArray(p.panes) && p.panes.length >= 4) setPanes(p.panes);
        if (p.activePaneId) setActivePaneId(p.activePaneId);
        if (p.chartType) setChartType(p.chartType);
        if (p.chartLayout) setChartLayout(p.chartLayout);
        if (Array.isArray(p.indicators)) setIndicators(p.indicators);
        if (p.chartSettings) setChartSettings({ ...DEFAULT_CHART_SETTINGS, ...p.chartSettings });
        if (p.syncCrosshair !== undefined) setSyncCrosshair(p.syncCrosshair);
        if (p.syncTimeRange !== undefined) setSyncTimeRange(p.syncTimeRange);
        if (p.linkSymbol !== undefined) setLinkSymbol(p.linkSymbol);
        if (p.showWatchlist !== undefined) setShowWatchlist(p.showWatchlist);
        if (p.showRightPanels !== undefined) setShowRightPanels(p.showRightPanels);
        if (p.showBottomPanel !== undefined) setShowBottomPanel(p.showBottomPanel);
        if (typeof p.watchlistWidth === "number") setWatchlistWidth(p.watchlistWidth);
        if (typeof p.rightPanelWidth === "number") setRightPanelWidth(p.rightPanelWidth);
        if (typeof p.bottomPanelHeight === "number") setBottomPanelHeight(p.bottomPanelHeight);
      }
    } catch {}
  }, []);

  const handleSaveWorkspace = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const payload = {
        panes,
        activePaneId,
        chartType,
        chartLayout,
        indicators,
        chartSettings,
        syncCrosshair,
        syncTimeRange,
        linkSymbol,
        showWatchlist,
        showRightPanels,
        showBottomPanel,
        watchlistWidth,
        rightPanelWidth,
        bottomPanelHeight,
      };
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(payload));
      showToast("Workspace layout & indicators saved.");
    } catch {
      showToast("Failed to persist workspace settings.");
    }
  }, [
    panes,
    activePaneId,
    chartType,
    chartLayout,
    indicators,
    chartSettings,
    syncCrosshair,
    syncTimeRange,
    linkSymbol,
    showWatchlist,
    showRightPanels,
    showBottomPanel,
    watchlistWidth,
    rightPanelWidth,
    bottomPanelHeight,
    showToast,
  ]);

  const activePane = panes.find((p) => p.id === activePaneId) || panes[0];

  const handleSelectSymbolForWorkspace = useCallback(
    (sym: string) => {
      const upper = sym.toUpperCase().trim();
      if (!upper) return;
      setActiveSymbol(upper);
      setPanes((prev) =>
        prev.map((p) =>
          linkSymbol || p.id === activePaneId ? { ...p, symbol: upper } : p
        )
      );
    },
    [activePaneId, linkSymbol, setActiveSymbol]
  );

  // Sync external activeSymbol changes (e.g. from BottomTradingPanel position click)
  useEffect(() => {
    if (!activeSymbol) return;
    setPanes((prev) => {
      const cur = prev.find((p) => p.id === activePaneId);
      if (cur && cur.symbol === activeSymbol && !linkSymbol) return prev;
      return prev.map((p) =>
        linkSymbol || p.id === activePaneId ? { ...p, symbol: activeSymbol } : p
      );
    });
  }, [activeSymbol, activePaneId, linkSymbol]);

  const handleSelectTimeframe = useCallback(
    (tf: string) => {
      setPanes((prev) =>
        prev.map((p) => (p.id === activePaneId ? { ...p, timeframe: tf } : p))
      );
    },
    [activePaneId]
  );

  // Replay interval timer
  useEffect(() => {
    if (!replayActive || !replayPlaying) return;
    const ms = Math.max(80, Math.round(900 / replaySpeed));
    const timer = setInterval(() => {
      setReplayBarIndex((prev) => {
        const cur = prev ?? 20;
        if (cur >= replayTotalBars - 1) {
          setReplayPlaying(false);
          return cur;
        }
        return cur + 1;
      });
    }, ms);
    return () => clearInterval(timer);
  }, [replayActive, replayPlaying, replaySpeed, replayTotalBars]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Escape") {
        setActiveTool("cursor");
      } else if (e.altKey && e.key.toLowerCase() === "t") {
        setActiveTool("trendline");
      } else if (e.altKey && e.key.toLowerCase() === "h") {
        setActiveTool("horizontal");
      } else if (e.altKey && e.key.toLowerCase() === "f") {
        setActiveTool("fib_retracement");
      } else if (e.ctrlKey && e.key.toLowerCase() === "z") {
        undoRef.current?.();
      } else if (e.ctrlKey && e.key.toLowerCase() === "y") {
        redoRef.current?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Resizable drag handlers
  const startResizeWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = watchlistWidth;
    const onMove = (ev: MouseEvent) => {
      setWatchlistWidth(Math.min(420, Math.max(190, startW + (ev.clientX - startX))));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const startResizeRightPanel = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = rightPanelWidth;
    const onMove = (ev: MouseEvent) => {
      setRightPanelWidth(Math.min(440, Math.max(220, startW - (ev.clientX - startX))));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const startResizeBottomPanel = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = bottomPanelHeight;
    const onMove = (ev: MouseEvent) => {
      setBottomPanelHeight(Math.min(420, Math.max(130, startH - (ev.clientY - startY))));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const activeQuote = quotes[activePane.symbol];
  const currentInst = instruments.find((i) => i.symbol === activePane.symbol);
  const feedStatus =
    biQuoteStatus.status === "DISCONNECTED" || biQuoteStatus.status === "ERROR"
      ? "DISCONNECTED"
      : activeQuote?.dataStatus || currentInst?.feedStatus || "DISCONNECTED";

  const visiblePaneCount = getPaneCountForLayout(chartLayout);
  const visiblePanes = panes.slice(0, visiblePaneCount);

  const gridClass =
    chartLayout === "1"
      ? "grid-cols-1 grid-rows-1"
      : chartLayout === "2h"
      ? "grid-cols-1 grid-rows-2"
      : chartLayout === "2v"
      ? "grid-cols-2 grid-rows-1"
      : chartLayout === "4"
      ? "grid-cols-2 grid-rows-2"
      : chartLayout === "6"
      ? "grid-cols-3 grid-rows-2"
      : chartLayout === "8"
      ? "grid-cols-4 grid-rows-2"
      : "grid-cols-4 grid-rows-3";

  return (
    <div className="h-[calc(100vh-78px)] md:h-[calc(100vh-34px)] flex flex-col overflow-hidden bg-[#080A0F] text-[#E8EDF5] max-w-full">
      <TopToolbar
        symbol={activePane.symbol}
        onSelectSymbol={handleSelectSymbolForWorkspace}
        timeframe={activePane.timeframe}
        onSelectTimeframe={handleSelectTimeframe}
        chartType={chartType}
        onSelectChartType={setChartType}
        indicators={indicators}
        onSetIndicators={setIndicators}
        onToggleIndicator={(id) =>
          setIndicators((prev) =>
            prev.map((ind) => (ind.id === id ? { ...ind, enabled: !ind.enabled } : ind))
          )
        }
        onUpdateIndicator={(id, updates) =>
          setIndicators((prev) =>
            prev.map((ind) => (ind.id === id ? { ...ind, ...updates } : ind))
          )
        }
        chartLayout={chartLayout}
        onSelectLayout={(nextLayout) => {
          setChartLayout(nextLayout);
          const count = getPaneCountForLayout(nextLayout);
          if (!panes.slice(0, count).some((p) => p.id === activePaneId)) {
            setActivePaneId(panes[0].id);
          }
        }}
        syncCrosshair={syncCrosshair}
        onToggleSyncCrosshair={() => setSyncCrosshair((v) => !v)}
        syncTimeRange={syncTimeRange}
        onToggleSyncTimeRange={() => setSyncTimeRange((v) => !v)}
        linkSymbol={linkSymbol}
        onToggleLinkSymbol={() => setLinkSymbol((v) => !v)}
        replayActive={replayActive}
        replayPlaying={replayPlaying}
        replaySpeed={replaySpeed}
        replayBarIndex={replayBarIndex}
        replayTotalBars={replayTotalBars}
        onToggleReplay={() => {
          if (replayActive) {
            setReplayActive(false);
            setReplayPlaying(false);
            setReplayBarIndex(null);
          } else {
            setReplayActive(true);
            setReplayPlaying(false);
            setReplayBarIndex(Math.max(20, Math.floor(replayTotalBars * 0.4)));
          }
        }}
        onToggleReplayPlay={() => setReplayPlaying((v) => !v)}
        onChangeReplaySpeed={setReplaySpeed}
        onStepReplay={(delta) =>
          setReplayBarIndex((prev) => {
            const cur = prev ?? 20;
            return Math.min(replayTotalBars - 1, Math.max(5, cur + delta));
          })
        }
        onSeekReplay={(idx) =>
          setReplayBarIndex(Math.min(replayTotalBars - 1, Math.max(5, idx)))
        }
        onResetReplay={() => {
          setReplayPlaying(false);
          setReplayBarIndex(Math.max(10, Math.floor(replayTotalBars * 0.25)));
        }}
        onUndo={() => undoRef.current?.()}
        onRedo={() => redoRef.current?.()}
        canUndo={canUndo}
        canRedo={canRedo}
        onSaveWorkspace={handleSaveWorkspace}
        chartSettings={chartSettings}
        onUpdateChartSettings={(u) =>
          setChartSettings((prev) => ({ ...prev, ...u }))
        }
        feedStatus={feedStatus}
        exchange={activeQuote?.exchange || currentInst?.exchange || "OTC"}
        instrumentName={activeQuote?.description || currentInst?.name || activePane.symbol}
      />

      {/* Main Trading Workspace */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden p-1 gap-1">
        {/* Upper Workspace */}
        <div className="flex-1 flex min-h-0 min-w-0 gap-1 overflow-hidden relative">
          {/* Left Watchlist (Desktop Resizable & Collapsible) */}
          {showWatchlist && (
            <>
              <div
                style={{ width: watchlistWidth }}
                className="h-full shrink-0 flex flex-col hidden md:flex"
              >
                <WatchlistSidebar onSymbolSelect={handleSelectSymbolForWorkspace} />
              </div>
              <div
                onMouseDown={startResizeWatchlist}
                className="hidden md:block w-1 hover:bg-accent/60 cursor-col-resize rounded transition-colors shrink-0"
                title="Drag to resize Watchlist"
              />
            </>
          )}

          {/* Watchlist Collapse Toggle (Desktop) */}
          <button
            onClick={() => setShowWatchlist((v) => !v)}
            className="hidden md:flex w-3.5 hover:w-4 bg-[#10141D] hover:bg-[#151A24] border border-[#242B38] rounded items-center justify-center text-[#8B95A7] hover:text-[#E8EDF5] transition-all z-20 shrink-0 self-center h-14"
            title={showWatchlist ? "Collapse Watchlist" : "Expand Watchlist"}
          >
            {showWatchlist ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {/* Left Drawing Toolbar (always shown on md+, toggleable on mobile Chart view) */}
          <div
            className={`${
              mobilePanel === "chart"
                ? mobileShowDrawings
                  ? "flex"
                  : "hidden md:flex"
                : "hidden md:flex"
            } h-full shrink-0`}
          >
            <DrawingToolbar
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              magnetMode={magnetMode}
              setMagnetMode={setMagnetMode}
              drawingsLocked={drawingsLocked}
              setDrawingsLocked={setDrawingsLocked}
              drawingsHidden={drawingsHidden}
              setDrawingsHidden={setDrawingsHidden}
              onClearDrawings={() => clearDrawingsRef.current?.()}
            />
          </div>

          {/* Center: Multi-Chart Grid (hidden on mobile when another mobile sheet tab is active) */}
          <div
            className={`flex-1 grid ${gridClass} gap-1 min-w-0 h-full overflow-hidden ${
              mobilePanel !== "chart" ? "hidden md:grid" : ""
            }`}
          >
            {visiblePanes.map((pane) => {
              const isActive = pane.id === activePaneId;
              return (
                <div key={pane.id} className="min-w-0 min-h-0 w-full h-full">
                  <InteractiveChartEngine
                    paneId={pane.id}
                    isActivePane={isActive}
                    onActivatePane={() => {
                      setActivePaneId(pane.id);
                      setActiveSymbol(pane.symbol);
                    }}
                    symbol={pane.symbol}
                    timeframe={pane.timeframe}
                    chartType={chartType}
                    indicators={indicators}
                    activeTool={activeTool}
                    magnetMode={magnetMode}
                    drawingsLocked={drawingsLocked}
                    drawingsHidden={drawingsHidden}
                    onClearDrawingsRef={isActive ? clearDrawingsRef : undefined}
                    onUndoRef={isActive ? undoRef : undefined}
                    onRedoRef={isActive ? redoRef : undefined}
                    onUndoRedoStateChange={
                      isActive
                        ? (u, r) => {
                            setCanUndo(u);
                            setCanRedo(r);
                          }
                        : undefined
                    }
                    onToolComplete={() => setActiveTool("cursor")}
                    replayBarIndex={isActive && replayActive ? replayBarIndex : null}
                    onReplayBoundsChange={isActive ? setReplayTotalBars : undefined}
                    syncCrosshair={syncCrosshair}
                    syncTimeRange={syncTimeRange}
                    chartSettings={chartSettings}
                  />
                </div>
              );
            })}
          </div>

          {/* Mobile Active Sheet Panels (< md) */}
          {mobilePanel === "watchlist" && (
            <div className="md:hidden flex-1 min-w-0 h-full overflow-hidden">
              <WatchlistSidebar
                onSymbolSelect={(sym) => {
                  handleSelectSymbolForWorkspace(sym);
                  setMobilePanel("chart");
                }}
              />
            </div>
          )}

          {mobilePanel === "trade" && (
            <div className="md:hidden flex-1 min-w-0 h-full overflow-y-auto space-y-2 pr-0.5">
              <OrderExecutionPanel />
              <div className="h-72">
                <OrderBookDepth />
              </div>
            </div>
          )}

          {mobilePanel === "desk" && (
            <div className="md:hidden flex-1 min-w-0 h-full overflow-hidden">
              <BottomTradingPanel />
            </div>
          )}

          {/* Right Panels Collapse Toggle (Desktop) */}
          <button
            onClick={() => setShowRightPanels((v) => !v)}
            className="hidden md:flex w-3.5 hover:w-4 bg-[#10141D] hover:bg-[#151A24] border border-[#242B38] rounded items-center justify-center text-[#8B95A7] hover:text-[#E8EDF5] transition-all z-20 shrink-0 self-center h-14"
            title={showRightPanels ? "Collapse Trading Panels" : "Expand Trading Panels"}
          >
            {showRightPanels ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
          </button>

          {/* Right: DOM/Time&Sales/Details + Order Execution (Desktop) */}
          {showRightPanels && (
            <>
              <div
                onMouseDown={startResizeRightPanel}
                className="hidden md:block w-1 hover:bg-accent/60 cursor-col-resize rounded transition-colors shrink-0"
                title="Drag to resize Trading Panels"
              />
              <div
                style={{ width: rightPanelWidth }}
                className="hidden md:flex flex-col h-full gap-1 shrink-0"
              >
                <div className="h-[46%] min-h-0">
                  <OrderBookDepth />
                </div>
                <div className="h-[54%] min-h-0 overflow-y-auto">
                  <OrderExecutionPanel />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Panel Resize Handle (Desktop) */}
        {showBottomPanel && (
          <>
            <div
              onMouseDown={startResizeBottomPanel}
              className="hidden md:block h-1 hover:bg-accent/60 cursor-row-resize rounded transition-colors shrink-0"
              title="Drag to resize Terminal Desk"
            />
            <div style={{ height: bottomPanelHeight }} className="hidden md:flex shrink-0 flex-col">
              <BottomTradingPanel />
            </div>
          </>
        )}

        {/* Bottom Toggle Pill (Desktop) */}
        <div className="hidden md:flex justify-center z-20 shrink-0">
          <button
            onClick={() => setShowBottomPanel((v) => !v)}
            className="px-3 py-0.5 rounded bg-[#10141D] hover:bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] text-[10px] flex items-center gap-1 transition-colors"
          >
            {showBottomPanel ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            <span>{showBottomPanel ? "Hide Terminal Desk" : "Show Terminal Desk"}</span>
          </button>
        </div>

        {/* Mobile Terminal Ergonomic Dock (< md) */}
        <div
          data-testid="mobile-terminal-dock"
          className="md:hidden shrink-0 bg-[#10141D] border border-[#242B38] rounded p-1 grid grid-cols-5 gap-1 font-mono text-[10px]"
        >
          <button
            onClick={() => setMobilePanel("chart")}
            className={`py-1.5 rounded flex flex-col items-center justify-center gap-0.5 font-bold ${
              mobilePanel === "chart" ? "bg-accent text-white" : "text-[#8B95A7]"
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Chart</span>
          </button>
          <button
            onClick={() => {
              setMobilePanel("chart");
              setMobileShowDrawings((v) => !v);
            }}
            className={`py-1.5 rounded flex flex-col items-center justify-center gap-0.5 font-bold ${
              mobileShowDrawings && mobilePanel === "chart"
                ? "bg-[#151A24] text-accent border border-accent/40"
                : "text-[#8B95A7]"
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Tools</span>
          </button>
          <button
            onClick={() => setMobilePanel("watchlist")}
            className={`py-1.5 rounded flex flex-col items-center justify-center gap-0.5 font-bold ${
              mobilePanel === "watchlist" ? "bg-accent text-white" : "text-[#8B95A7]"
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            <span>Watch</span>
          </button>
          <button
            onClick={() => setMobilePanel("trade")}
            className={`py-1.5 rounded flex flex-col items-center justify-center gap-0.5 font-bold ${
              mobilePanel === "trade" ? "bg-accent text-white" : "text-[#8B95A7]"
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Order</span>
          </button>
          <button
            onClick={() => setMobilePanel("desk")}
            className={`py-1.5 rounded flex flex-col items-center justify-center gap-0.5 font-bold ${
              mobilePanel === "desk" ? "bg-accent text-white" : "text-[#8B95A7]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Desk</span>
          </button>
        </div>
      </div>

      {/* Live Market Alert Trigger Toast */}
      {latestAlertEvent && (
        <div className="fixed top-14 right-4 bg-[#10141D] border border-trade-warn text-[#E8EDF5] px-3 py-2 rounded shadow-2xl font-mono text-xs z-50 flex items-center gap-2 max-w-sm">
          <Bell className="w-4 h-4 text-trade-warn shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="font-bold text-trade-warn text-[10px] uppercase">Alert Triggered</div>
            <div className="text-[11px] truncate">{latestAlertEvent.message}</div>
          </div>
          <button onClick={dismissAlertEvent} className="text-[#8B95A7] hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Workspace Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 bg-accent text-white px-4 py-2 rounded shadow-2xl font-mono text-xs z-50 flex items-center gap-2 border border-accent/40">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
