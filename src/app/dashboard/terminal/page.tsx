"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePlatform } from "@/context/PlatformContext";
import TopToolbar, { ChartType, ActiveIndicatorConfig } from "@/components/terminal/TopToolbar";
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
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PanelBottomClose,
  PanelBottomOpen,
} from "lucide-react";

export default function TerminalWorkspacePage() {
  const { activeSymbol, setActiveSymbol, instruments } = usePlatform();
  const currentInst = instruments.find((i) => i.symbol === activeSymbol) || instruments[0];

  // Workspace configuration states
  const [timeframe, setTimeframe] = useState<string>("15m");
  const [chartType, setChartType] = useState<ChartType>("candle");
  const [chartLayout, setChartLayout] = useState<"1" | "2h" | "2v" | "4">("1");

  // Drawing tools state
  const [activeTool, setActiveTool] = useState<DrawingToolType>("cursor");
  const [magnetMode, setMagnetMode] = useState<boolean>(false);
  const [drawingsLocked, setDrawingsLocked] = useState<boolean>(false);
  const [drawingsHidden, setDrawingsHidden] = useState<boolean>(false);
  const clearDrawingsRef = useRef<(() => void) | null>(null);

  // Indicators state
  const [indicators, setIndicators] = useState<ActiveIndicatorConfig[]>([
    { id: "ema9", name: "EMA (9)", enabled: true, period: 9, color: "#3B82F6" },
    { id: "ema21", name: "EMA (21)", enabled: true, period: 21, color: "#10B981" },
    { id: "sma50", name: "SMA (50)", enabled: false, period: 50, color: "#F59E0B" },
    { id: "vwap", name: "VWAP", enabled: true, color: "#EC4899" },
    { id: "bb", name: "Bollinger Bands (20, 2)", enabled: false, period: 20, color: "#6366F1" },
    { id: "supertrend", name: "Supertrend (10, 3)", enabled: false, period: 10, multiplier: 3, color: "#10B981" },
    { id: "rsi", name: "RSI (14)", enabled: false, period: 14, isPane: true },
    { id: "macd", name: "MACD (12, 26, 9)", enabled: false, period: 12, period2: 26, isPane: true },
    { id: "atr", name: "ATR (14)", enabled: false, period: 14, isPane: true },
    { id: "stoch", name: "Stochastic (14, 3)", enabled: false, period: 14, isPane: true },
  ]);

  // Replay state
  const [replayActive, setReplayActive] = useState<boolean>(false);
  const [replayBarIndex, setReplayBarIndex] = useState<number | null>(null);

  // Panel layout toggles (resizable & collapsible)
  const [showWatchlist, setShowWatchlist] = useState<boolean>(true);
  const [showRightPanels, setShowRightPanels] = useState<boolean>(true);
  const [showBottomPanel, setShowBottomPanel] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Undo/Redo tracking
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  // Load saved workspace preferences
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("thirufx_workspace_prefs");
        if (saved) {
          const prefs = JSON.parse(saved);
          if (prefs.timeframe) setTimeframe(prefs.timeframe);
          if (prefs.chartType) setChartType(prefs.chartType);
          if (prefs.chartLayout) setChartLayout(prefs.chartLayout);
          if (prefs.showWatchlist !== undefined) setShowWatchlist(prefs.showWatchlist);
          if (prefs.showRightPanels !== undefined) setShowRightPanels(prefs.showRightPanels);
          if (prefs.showBottomPanel !== undefined) setShowBottomPanel(prefs.showBottomPanel);
        }
      } catch {}
    }
  }, []);

  // Save workspace action
  const handleSaveWorkspace = () => {
    if (typeof window !== "undefined") {
      try {
        const prefs = {
          timeframe,
          chartType,
          chartLayout,
          showWatchlist,
          showRightPanels,
          showBottomPanel,
        };
        localStorage.setItem("thirufx_workspace_prefs", JSON.stringify(prefs));
        showToast("TradingView workspace preferences saved successfully!");
      } catch (e) {
        showToast("Failed to save workspace preferences.");
      }
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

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
        handleUndo();
      } else if (e.ctrlKey && e.key.toLowerCase() === "y") {
        handleRedo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleToggleIndicator = (id: string) => {
    setIndicators((prev) =>
      prev.map((ind) => (ind.id === id ? { ...ind, enabled: !ind.enabled } : ind))
    );
  };

  const handleUpdateIndicator = (id: string, updates: Partial<ActiveIndicatorConfig>) => {
    setIndicators((prev) =>
      prev.map((ind) => (ind.id === id ? { ...ind, ...updates } : ind))
    );
  };

  const handleUndo = () => {
    // Drawing undo
  };

  const handleRedo = () => {
    // Drawing redo
  };

  return (
    <div className="h-[calc(100vh-34px)] flex flex-col overflow-hidden bg-[#080A0F] text-[#E8EDF5]">
      {/* Top Professional TradingView Toolbar */}
      <TopToolbar
        symbol={activeSymbol}
        onSelectSymbol={setActiveSymbol}
        timeframe={timeframe}
        onSelectTimeframe={setTimeframe}
        chartType={chartType}
        onSelectChartType={setChartType}
        indicators={indicators}
        onToggleIndicator={handleToggleIndicator}
        onUpdateIndicator={handleUpdateIndicator}
        chartLayout={chartLayout}
        onSelectLayout={setChartLayout}
        replayActive={replayActive}
        onToggleReplay={() => {
          setReplayActive((prev) => !prev);
          setReplayBarIndex(replayActive ? null : 40);
        }}
        onStepReplay={() => setReplayBarIndex((prev) => (prev !== null ? prev + 1 : 40))}
        onResetReplay={() => setReplayBarIndex(20)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onSaveWorkspace={handleSaveWorkspace}
        feedStatus={currentInst?.feedStatus === "DISCONNECTED" ? "DISCONNECTED" : "LIVE"}
        exchange={currentInst?.exchange || "MARKET"}
        instrumentName={currentInst?.name || activeSymbol}
      />

      {/* Main Trading Area */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden p-1.5 gap-1.5">
        {/* Upper Workspace (Left Watchlist, Left Drawing Tools, Main Chart, Right Panels) */}
        <div className="flex-1 flex min-h-0 gap-1.5 overflow-hidden">
          {/* Collapsible Left Watchlist */}
          {showWatchlist && (
            <div className="w-64 h-full shrink-0 flex flex-col">
              <WatchlistSidebar />
            </div>
          )}

          {/* Watchlist Toggle Pill */}
          <button
            onClick={() => setShowWatchlist(!showWatchlist)}
            className="w-3.5 hover:w-4 bg-[#10141D] hover:bg-[#151A24] border border-[#242B38] rounded flex items-center justify-center text-[#8B95A7] hover:text-[#E8EDF5] transition-all z-20 shrink-0 self-stretch my-auto h-16"
            title={showWatchlist ? "Collapse Watchlist" : "Expand Watchlist"}
          >
            {showWatchlist ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {/* Left Drawing Toolbar */}
          <DrawingToolbar
            activeTool={activeTool}
            setActiveTool={setActiveTool}
            magnetMode={magnetMode}
            setMagnetMode={setMagnetMode}
            drawingsLocked={drawingsLocked}
            setDrawingsLocked={setDrawingsLocked}
            drawingsHidden={drawingsHidden}
            setDrawingsHidden={setDrawingsHidden}
            onClearDrawings={() => {
              if (clearDrawingsRef.current) {
                clearDrawingsRef.current();
              }
            }}
          />

          {/* Center: Main Multi-Chart Container */}
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
            {chartLayout === "1" && (
              <InteractiveChartEngine
                symbol={activeSymbol}
                timeframe={timeframe}
                chartType={chartType}
                indicators={indicators}
                activeTool={activeTool}
                magnetMode={magnetMode}
                drawingsLocked={drawingsLocked}
                drawingsHidden={drawingsHidden}
                onClearDrawingsRef={clearDrawingsRef}
                replayBarIndex={replayBarIndex}
              />
            )}

            {chartLayout === "2h" && (
              <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                <div className="h-1/2">
                  <InteractiveChartEngine
                    symbol={activeSymbol}
                    timeframe={timeframe}
                    chartType={chartType}
                    indicators={indicators}
                    activeTool={activeTool}
                    magnetMode={magnetMode}
                  />
                </div>
                <div className="h-1/2">
                  <InteractiveChartEngine
                    symbol="ETHUSD"
                    timeframe={timeframe}
                    chartType={chartType}
                    indicators={indicators}
                    activeTool={activeTool}
                    magnetMode={magnetMode}
                  />
                </div>
              </div>
            )}

            {chartLayout === "2v" && (
              <div className="flex-1 flex gap-1 overflow-hidden">
                <div className="w-1/2 h-full">
                  <InteractiveChartEngine
                    symbol={activeSymbol}
                    timeframe={timeframe}
                    chartType={chartType}
                    indicators={indicators}
                    activeTool={activeTool}
                    magnetMode={magnetMode}
                  />
                </div>
                <div className="w-1/2 h-full">
                  <InteractiveChartEngine
                    symbol="ETHUSD"
                    timeframe={timeframe}
                    chartType={chartType}
                    indicators={indicators}
                    activeTool={activeTool}
                    magnetMode={magnetMode}
                  />
                </div>
              </div>
            )}

            {chartLayout === "4" && (
              <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-1 overflow-hidden">
                <InteractiveChartEngine symbol={activeSymbol} timeframe={timeframe} chartType={chartType} />
                <InteractiveChartEngine symbol="ETHUSD" timeframe={timeframe} chartType={chartType} />
                <InteractiveChartEngine symbol="SOLUSD" timeframe={timeframe} chartType={chartType} />
                <InteractiveChartEngine symbol="EURUSD" timeframe={timeframe} chartType={chartType} />
              </div>
            )}
          </div>

          {/* Right Panels Toggle Pill */}
          <button
            onClick={() => setShowRightPanels(!showRightPanels)}
            className="w-3.5 hover:w-4 bg-[#10141D] hover:bg-[#151A24] border border-[#242B38] rounded flex items-center justify-center text-[#8B95A7] hover:text-[#E8EDF5] transition-all z-20 shrink-0 self-stretch my-auto h-16"
            title={showRightPanels ? "Collapse Trading Panels" : "Expand Trading Panels"}
          >
            {showRightPanels ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
          </button>

          {/* Right: DOM Depth & Order Execution Ticket */}
          {showRightPanels && (
            <div className="flex flex-col w-60 sm:w-64 lg:w-72 h-full gap-1.5 shrink-0">
              <div className="h-1/2 min-h-0">
                <OrderBookDepth />
              </div>
              <div className="h-1/2 min-h-0 overflow-y-auto">
                <OrderExecutionPanel />
              </div>
            </div>
          )}
        </div>

        {/* Collapsible Bottom Panel */}
        {showBottomPanel && (
          <div className="h-56 shrink-0 flex flex-col">
            <BottomTradingPanel />
          </div>
        )}

        {/* Bottom Toggle Pill */}
        <div className="flex justify-center -mt-1 z-20">
          <button
            onClick={() => setShowBottomPanel(!showBottomPanel)}
            className="px-3 py-0.5 rounded bg-[#10141D] hover:bg-[#151A24] border border-[#242B38] text-[#8B95A7] hover:text-[#E8EDF5] text-[10px] flex items-center gap-1 transition-colors"
            title={showBottomPanel ? "Collapse Bottom Panel" : "Expand Bottom Panel"}
          >
            {showBottomPanel ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            <span>{showBottomPanel ? "Hide Terminal Desk" : "Show Terminal Desk"}</span>
          </button>
        </div>
      </div>

      {/* Workspace Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 bg-accent text-white px-4 py-2 rounded shadow-2xl font-mono text-xs z-50 flex items-center gap-2 border border-accent/40 animate-fade-in">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
