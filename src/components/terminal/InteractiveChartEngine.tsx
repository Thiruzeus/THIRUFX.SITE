"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo, startTransition } from "react";
import {
  createChart,
  IChartApi,
  ISeriesApi,
  IPriceLine,
  CandlestickSeries,
  BarSeries,
  LineSeries,
  AreaSeries,
  BaselineSeries,
  HistogramSeries,
  ColorType,
  CrosshairMode,
  UTCTimestamp,
  PriceScaleMode,
} from "lightweight-charts";
import { marketDataService, CandleData } from "@/services/market-data-service";
import { biQuoteProvider, DataStatus, NormalizedQuote } from "@/services/biquote-provider";
import {
  calculateEMA,
  calculateSMA,
  calculateWMA,
  calculateVWAP,
  calculateBollingerBands,
  calculateRSI,
  calculateMACD,
  calculateATR,
  calculateStochastic,
  calculateSupertrend,
} from "@/utils/indicators";
import { DrawingToolType, DrawingObject } from "@/types/drawings";
import { ChartType, ActiveIndicatorConfig, ChartSettingsState } from "./TopToolbar";
import ChartDrawingLayer from "./ChartDrawingLayer";
import { chartSyncBus } from "@/services/chart-sync-bus";
import { usePlatform } from "@/context/PlatformContext";
import { apiClient } from "@/services/api-client";
import { computeChartPaneLayout } from "@/utils/chart-pane-layout";
import { WifiOff, RefreshCw, AlertTriangle, Play } from "lucide-react";

interface InteractiveChartEngineProps {
  paneId?: string;
  isActivePane?: boolean;
  onActivatePane?: () => void;
  symbol?: string;
  timeframe?: string;
  chartType?: ChartType;
  indicators?: ActiveIndicatorConfig[];
  activeTool?: DrawingToolType;
  magnetMode?: boolean;
  drawingsLocked?: boolean;
  drawingsHidden?: boolean;
  height?: number;
  showControls?: boolean;
  onClearDrawingsRef?: React.MutableRefObject<(() => void) | null>;
  onUndoRef?: React.MutableRefObject<(() => void) | null>;
  onRedoRef?: React.MutableRefObject<(() => void) | null>;
  onUndoRedoStateChange?: (canUndo: boolean, canRedo: boolean) => void;
  onToolComplete?: () => void;
  replayBarIndex?: number | null;
  onReplayBoundsChange?: (totalBars: number) => void;
  syncCrosshair?: boolean;
  syncTimeRange?: boolean;
  chartSettings?: ChartSettingsState;
  onLatestPriceChange?: (price: number | null) => void;
}

export default function InteractiveChartEngine({
  paneId = "pane-main",
  isActivePane = true,
  onActivatePane,
  symbol = "EURUSD",
  timeframe = "15m",
  chartType = "candle",
  indicators = [],
  activeTool = "cursor",
  magnetMode = false,
  drawingsLocked = false,
  drawingsHidden = false,
  height,
  onClearDrawingsRef,
  onUndoRef,
  onRedoRef,
  onUndoRedoStateChange,
  onToolComplete,
  replayBarIndex = null,
  onReplayBoundsChange,
  syncCrosshair = true,
  syncTimeRange = true,
  chartSettings,
  onLatestPriceChange,
}: InteractiveChartEngineProps) {
  const { quotes, instruments, biQuoteStatus } = usePlatform();
  const instMeta = instruments.find((i) => i.symbol === symbol.toUpperCase());
  const quote: NormalizedQuote | undefined = quotes[symbol.toUpperCase()];

  const digits = useMemo(() => {
    if (instMeta?.digits !== undefined) return instMeta.digits;
    const upper = symbol.toUpperCase();
    if (upper.includes("JPY")) return 3;
    if (/^(EUR|GBP|AUD|NZD|USD|CAD|CHF){2}$/.test(upper)) return 5;
    return 2;
  }, [instMeta?.digits, symbol]);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const indicatorSeriesRef = useRef<Map<string, any>>(new Map());
  const bidLineRef = useRef<IPriceLine | null>(null);
  const askLineRef = useRef<IPriceLine | null>(null);

  const [candles, setCandles] = useState<CandleData[]>([]);
  const candlesRef = useRef<CandleData[]>([]);
  candlesRef.current = candles;

  const [hoveredCandle, setHoveredCandle] = useState<CandleData | null>(null);
  const [feedStatus, setFeedStatus] = useState<DataStatus>("DISCONNECTED");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const hasMoreRef = useRef(true);
  const [, setDrawTick] = useState(0);
  const [chartGeneration, setChartGeneration] = useState(0);
  const [structuralEpoch, setStructuralEpoch] = useState(0);
  const [clearSelectionTick, setClearSelectionTick] = useState(0);

  const syncCrosshairRef = useRef(syncCrosshair);
  syncCrosshairRef.current = syncCrosshair;
  const syncTimeRangeRef = useRef(syncTimeRange);
  syncTimeRangeRef.current = syncTimeRange;
  const chartTypeRef = useRef(chartType);
  chartTypeRef.current = chartType;
  const indicatorsRef = useRef(indicators);
  indicatorsRef.current = indicators;
  const chartSettingsRef = useRef(chartSettings);
  chartSettingsRef.current = chartSettings;
  const replayBarIndexRef = useRef(replayBarIndex);
  replayBarIndexRef.current = replayBarIndex;

  // Drawings with StrictMode-safe Undo/Redo + Cloud Sync
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [undoStack, setUndoStack] = useState<DrawingObject[][]>([]);
  const [redoStack, setRedoStack] = useState<DrawingObject[][]>([]);
  const drawingsRef = useRef<DrawingObject[]>([]);
  drawingsRef.current = drawings;
  const undoStackRef = useRef<DrawingObject[][]>([]);
  undoStackRef.current = undoStack;
  const redoStackRef = useRef<DrawingObject[][]>([]);
  redoStackRef.current = redoStack;

  const persistDrawings = useCallback(
    (next: DrawingObject[]) => {
      const upper = symbol.toUpperCase();
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`thirufx_drawings_${upper}`, JSON.stringify(next));
        } catch {}
      }
      apiClient.saveDrawings(upper, next).catch(() => {});
    },
    [symbol]
  );

  // Load drawings per symbol (local + cloud sync)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const upper = symbol.toUpperCase();
    try {
      const saved = localStorage.getItem(`thirufx_drawings_${upper}`);
      const parsed = saved ? JSON.parse(saved) : [];
      const arr = Array.isArray(parsed) ? parsed : [];
      setDrawings(arr);
      drawingsRef.current = arr;
      setUndoStack([]);
      undoStackRef.current = [];
      setRedoStack([]);
      redoStackRef.current = [];
    } catch {
      setDrawings([]);
      drawingsRef.current = [];
    }

    let active = true;
    apiClient
      .getDrawings<DrawingObject>(upper)
      .then((remote) => {
        if (!active || !remote) return;
        setDrawings(remote);
        drawingsRef.current = remote;
        try {
          localStorage.setItem(`thirufx_drawings_${upper}`, JSON.stringify(remote));
        } catch {}
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [symbol]);

  useEffect(() => {
    onUndoRedoStateChange?.(undoStack.length > 0, redoStack.length > 0);
  }, [undoStack.length, redoStack.length, onUndoRedoStateChange]);

  const commitDrawings = useCallback(
    (next: DrawingObject[]) => {
      const prev = drawingsRef.current;
      const nextUndo = [...undoStackRef.current.slice(-29), prev];
      drawingsRef.current = next;
      undoStackRef.current = nextUndo;
      redoStackRef.current = [];
      setUndoStack(nextUndo);
      setRedoStack([]);
      setDrawings(next);
      persistDrawings(next);
    },
    [persistDrawings]
  );

  useEffect(() => {
    if (!isActivePane) return;
    if (onClearDrawingsRef) {
      onClearDrawingsRef.current = () => commitDrawings([]);
    }
    if (onUndoRef) {
      onUndoRef.current = () => {
        const u = undoStackRef.current;
        if (u.length === 0) return;
        const previous = u[u.length - 1];
        const cur = drawingsRef.current;
        const nextUndo = u.slice(0, -1);
        const nextRedo = [...redoStackRef.current, cur];
        undoStackRef.current = nextUndo;
        redoStackRef.current = nextRedo;
        drawingsRef.current = previous;
        setUndoStack(nextUndo);
        setRedoStack(nextRedo);
        setDrawings(previous);
        persistDrawings(previous);
      };
    }
    if (onRedoRef) {
      onRedoRef.current = () => {
        const r = redoStackRef.current;
        if (r.length === 0) return;
        const next = r[r.length - 1];
        const cur = drawingsRef.current;
        const nextRedo = r.slice(0, -1);
        const nextUndo = [...undoStackRef.current, cur];
        redoStackRef.current = nextRedo;
        undoStackRef.current = nextUndo;
        drawingsRef.current = next;
        setRedoStack(nextRedo);
        setUndoStack(nextUndo);
        setDrawings(next);
        persistDrawings(next);
      };
    }
  }, [isActivePane, onClearDrawingsRef, onUndoRef, onRedoRef, commitDrawings, persistDrawings]);

  // Initial historical bars load
  const loadCandles = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    hasMoreRef.current = true;
    try {
      const res = await marketDataService.fetchCandles(symbol, timeframe, 300);
      setCandles(res.candles);
      setStructuralEpoch((e) => e + 1);
      setFeedStatus(res.status);
      hasMoreRef.current = Boolean(res.hasMore);
      if (res.error) setErrorMessage(res.error);
      onReplayBoundsChange?.(res.candles.length);
    } catch (e: any) {
      setErrorMessage(e?.message || "Failed to load BiQuote OHLC candles.");
      setFeedStatus("DISCONNECTED");
    } finally {
      setIsLoading(false);
    }
  }, [symbol, timeframe, onReplayBoundsChange]);

  useEffect(() => {
    loadCandles();
  }, [loadCandles]);

  // Keep replay bounds synced when candle count grows
  useEffect(() => {
    onReplayBoundsChange?.(candles.length);
  }, [candles.length, onReplayBoundsChange]);

  // Scroll-left historical pagination
  const loadOlderCandles = useCallback(async () => {
    if (isLoadingMore || !hasMoreRef.current || candlesRef.current.length === 0) return;
    const oldest = candlesRef.current[0];
    setIsLoadingMore(true);
    try {
      const toIso = new Date(oldest.timestamp - 1000).toISOString();
      const res = await marketDataService.fetchCandles(symbol, timeframe, 300, toIso);
      if (!res.candles || res.candles.length === 0) {
        hasMoreRef.current = false;
        return;
      }
      setCandles((prev) => {
        const merged = new Map<number, CandleData>();
        res.candles.forEach((c) => merged.set(c.time, c));
        prev.forEach((c) => merged.set(c.time, c));
        const sorted = Array.from(merged.values()).sort((a, b) => a.time - b.time);
        if (sorted.length === prev.length) hasMoreRef.current = false;
        return sorted;
      });
      setStructuralEpoch((e) => e + 1);
    } catch {
      hasMoreRef.current = false;
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, symbol, timeframe]);

  const loadOlderCandlesRef = useRef(loadOlderCandles);
  loadOlderCandlesRef.current = loadOlderCandles;

  // Incremental indicator data update helper (avoids destroying/recreating series on every tick)
  const syncExistingIndicatorValues = useCallback((bars: CandleData[]) => {
    if (bars.length === 0) return;
    indicatorsRef.current.forEach((ind) => {
      if (!ind.enabled || ind.visible === false) return;
      const kind = ind.type || ind.id;
      if (kind === "ema" || ind.id.startsWith("ema")) {
        const s = indicatorSeriesRef.current.get(ind.id);
        if (s) s.setData(calculateEMA(bars, ind.period || 9).map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
      } else if (kind === "sma" || ind.id.startsWith("sma")) {
        const s = indicatorSeriesRef.current.get(ind.id);
        if (s) s.setData(calculateSMA(bars, ind.period || 50).map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
      } else if (kind === "wma" || ind.id.startsWith("wma")) {
        const s = indicatorSeriesRef.current.get(ind.id);
        if (s) s.setData(calculateWMA(bars, ind.period || 20).map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
      } else if (kind === "vwap" || ind.id === "vwap") {
        const s = indicatorSeriesRef.current.get(ind.id);
        if (s) {
          const vwapInput = bars.map((c) => ({ ...c, volume: c.volume > 0 ? c.volume : c.tickVolume || 1 }));
          s.setData(calculateVWAP(vwapInput).map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
        }
      } else if (kind === "bb" || ind.id.startsWith("bb")) {
        const bb = calculateBollingerBands(bars, ind.period || 20, ind.multiplier || 2);
        const u = indicatorSeriesRef.current.get(`${ind.id}_u`);
        const m = indicatorSeriesRef.current.get(`${ind.id}_m`);
        const l = indicatorSeriesRef.current.get(`${ind.id}_l`);
        if (u) u.setData(bb.map((d) => ({ time: d.time as UTCTimestamp, value: d.upper })));
        if (m) m.setData(bb.map((d) => ({ time: d.time as UTCTimestamp, value: d.middle })));
        if (l) l.setData(bb.map((d) => ({ time: d.time as UTCTimestamp, value: d.lower })));
      } else if (kind === "supertrend" || ind.id.startsWith("supertrend")) {
        const s = indicatorSeriesRef.current.get(ind.id);
        if (s) s.setData(calculateSupertrend(bars, ind.period || 10, ind.multiplier || 3).map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
      } else if (kind === "rsi" || ind.id.startsWith("rsi")) {
        const s = indicatorSeriesRef.current.get(ind.id);
        if (s) s.setData(calculateRSI(bars, ind.period || 14).map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
      } else if (kind === "macd" || ind.id.startsWith("macd")) {
        const pts = calculateMACD(bars, ind.period || 12, ind.period2 || 26, ind.period3 || 9);
        const h = indicatorSeriesRef.current.get(`${ind.id}_h`);
        const ml = indicatorSeriesRef.current.get(`${ind.id}_m`);
        const sl = indicatorSeriesRef.current.get(`${ind.id}_s`);
        if (h) h.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.histogram, color: d.histogram >= 0 ? "rgba(22, 199, 132, 0.6)" : "rgba(234, 57, 67, 0.6)" })));
        if (ml) ml.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.macd })));
        if (sl) sl.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.signal })));
      } else if (kind === "atr" || ind.id.startsWith("atr")) {
        const s = indicatorSeriesRef.current.get(ind.id);
        if (s) s.setData(calculateATR(bars, ind.period || 14).map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
      } else if (kind === "stoch" || ind.id.startsWith("stoch")) {
        const pts = calculateStochastic(bars, ind.period || 14, ind.period2 || 3);
        const ks = indicatorSeriesRef.current.get(`${ind.id}_k`);
        const ds = indicatorSeriesRef.current.get(`${ind.id}_d`);
        if (ks) ks.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.k })));
        if (ds) ds.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.d })));
      }
    });
  }, []);

  // Subscribe to live SignalR ticks & candles (only update when not in replay)
  useEffect(() => {
    const unsub = marketDataService.subscribeCandles(
      symbol,
      timeframe,
      (bar, meta) => {
        if (replayBarIndexRef.current !== null) return; // Freeze live updates during historical replay
        startTransition(() => {
          setCandles((prev) => {
          let next: CandleData[];
          if (prev.length === 0) {
            next = [bar];
          } else {
            const last = prev[prev.length - 1];
            if (last.time === bar.time) {
              next = [...prev];
              next[next.length - 1] = {
                ...bar,
                open: meta.isClosedBar ? bar.open : last.open,
                high: meta.isClosedBar ? bar.high : Math.max(last.high, bar.high),
                low: meta.isClosedBar ? bar.low : Math.min(last.low, bar.low),
              };
            } else if (bar.time > last.time) {
              next = [...prev, bar];
            } else {
              return prev;
            }
          }

          // Incremental Lightweight Charts .update() without destroying series
          const updatedBar = next[next.length - 1];
          const cType = chartTypeRef.current;
          if (mainSeriesRef.current && updatedBar) {
            try {
              if (cType === "heikin") {
                // Compute final Heikin Ashi bar accurately
                let prevHAOpen = next[0].open;
                let prevHAClose = next[0].close;
                let lastHA = updatedBar;
                for (let i = 0; i < next.length; i++) {
                  const c = next[i];
                  const haClose = (c.open + c.high + c.low + c.close) / 4;
                  const haOpen = i === 0 ? (c.open + c.close) / 2 : (prevHAOpen + prevHAClose) / 2;
                  const haHigh = Math.max(c.high, haOpen, haClose);
                  const haLow = Math.min(c.low, haOpen, haClose);
                  prevHAOpen = haOpen;
                  prevHAClose = haClose;
                  if (i === next.length - 1) {
                    lastHA = { ...c, open: haOpen, high: haHigh, low: haLow, close: haClose };
                  }
                }
                mainSeriesRef.current.update({
                  time: lastHA.time as UTCTimestamp,
                  open: lastHA.open,
                  high: lastHA.high,
                  low: lastHA.low,
                  close: lastHA.close,
                });
              } else if (cType === "candle" || cType === "hollow" || cType === "bars") {
                mainSeriesRef.current.update({
                  time: updatedBar.time as UTCTimestamp,
                  open: updatedBar.open,
                  high: updatedBar.high,
                  low: updatedBar.low,
                  close: updatedBar.close,
                });
              } else if (cType === "histogram") {
                mainSeriesRef.current.update({
                  time: updatedBar.time as UTCTimestamp,
                  value: updatedBar.close,
                  color: updatedBar.close >= updatedBar.open ? "rgba(22, 199, 132, 0.75)" : "rgba(234, 57, 67, 0.75)",
                });
              } else {
                mainSeriesRef.current.update({
                  time: updatedBar.time as UTCTimestamp,
                  value: updatedBar.close,
                });
              }
            } catch {}
          }

          if (volumeSeriesRef.current && (chartSettingsRef.current?.showVolume ?? true) && updatedBar) {
            try {
              volumeSeriesRef.current.update({
                time: updatedBar.time as UTCTimestamp,
                value: updatedBar.volume > 0 ? updatedBar.volume : updatedBar.tickVolume || 0,
                color: updatedBar.close >= updatedBar.open ? "rgba(22, 199, 132, 0.35)" : "rgba(234, 57, 67, 0.35)",
              });
            } catch {}
          }

          if (indicatorSeriesRef.current.size > 0) {
            try {
              syncExistingIndicatorValues(next);
            } catch {}
          }

          return next;
          });
        });
      },
      (status) => {
        startTransition(() => {
          setFeedStatus((prev) => (prev === status ? prev : status));
        });
      }
    );

    return () => unsub();
  }, [symbol, timeframe, syncExistingIndicatorValues]);

  // Keep feedStatus synced with live quote / SignalR state
  useEffect(() => {
    if (biQuoteStatus.status === "DISCONNECTED" || biQuoteStatus.status === "ERROR") {
      setFeedStatus("DISCONNECTED");
      return;
    }
    if (quote) {
      setFeedStatus(quote.dataStatus);
      onLatestPriceChange?.(quote.mid);
    }
  }, [quote, biQuoteStatus.status, onLatestPriceChange]);

  // Apply Replay slice + Heikin Ashi transform
  const displayCandles = useMemo(() => {
    const raw =
      replayBarIndex !== null
        ? candles.slice(0, Math.max(1, replayBarIndex + 1))
        : candles;

    if (chartType !== "heikin" || raw.length === 0) return raw;

    const ha: CandleData[] = [];
    let prevHAOpen = raw[0].open;
    let prevHAClose = raw[0].close;

    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      const haClose = (c.open + c.high + c.low + c.close) / 4;
      const haOpen = i === 0 ? (c.open + c.close) / 2 : (prevHAOpen + prevHAClose) / 2;
      const haHigh = Math.max(c.high, haOpen, haClose);
      const haLow = Math.min(c.low, haOpen, haClose);
      ha.push({ ...c, open: haOpen, high: haHigh, low: haLow, close: haClose });
      prevHAOpen = haOpen;
      prevHAClose = haClose;
    }
    return ha;
  }, [candles, chartType, replayBarIndex]);

  // Create Lightweight Charts instance (only recreates when chartType or paneId changes)
  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }
    bidLineRef.current = null;
    askLineRef.current = null;
    indicatorSeriesRef.current.clear();

    const s = chartSettingsRef.current;
    const showGrid = s?.showGrid ?? true;
    const priceScaleMode =
      s?.scaleMode === "logarithmic"
        ? PriceScaleMode.Logarithmic
        : s?.scaleMode === "percentage"
        ? PriceScaleMode.Percentage
        : PriceScaleMode.Normal;

    const chart = createChart(container, {
      width: container.clientWidth || 640,
      height: height ? height - 28 : container.clientHeight || 420,
      layout: {
        background: { type: ColorType.Solid, color: "#0B0E14" },
        textColor: "#8B95A7",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: showGrid ? "#151A24" : "transparent" },
        horzLines: { color: showGrid ? "#151A24" : "transparent" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "#4A5568",
          width: 1,
          style: 3,
          labelBackgroundColor: "#E53935",
          labelVisible: s?.crosshairLabels ?? true,
        },
        horzLine: {
          color: "#4A5568",
          width: 1,
          style: 3,
          labelBackgroundColor: "#E53935",
          labelVisible: s?.crosshairLabels ?? true,
        },
      },
      rightPriceScale: {
        borderColor: "#242B38",
        mode: priceScaleMode,
        autoScale: s?.autoScale ?? true,
        scaleMargins: { top: 0.08, bottom: 0.22 },
      },
      timeScale: {
        borderColor: "#242B38",
        timeVisible: true,
        secondsVisible: timeframe === "5s",
      },
    });

    chartRef.current = chart;

    const priceFormat = {
      type: "price" as const,
      precision: digits,
      minMove: Math.pow(10, -digits),
    };

    let mainSeries: any = null;
    if (chartType === "candle" || chartType === "heikin") {
      mainSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#16C784",
        downColor: "#EA3943",
        borderVisible: false,
        wickUpColor: "#16C784",
        wickDownColor: "#EA3943",
        priceFormat,
      });
    } else if (chartType === "hollow") {
      mainSeries = chart.addSeries(CandlestickSeries, {
        upColor: "transparent",
        downColor: "#EA3943",
        borderVisible: true,
        borderUpColor: "#16C784",
        borderDownColor: "#EA3943",
        wickUpColor: "#16C784",
        wickDownColor: "#EA3943",
        priceFormat,
      });
    } else if (chartType === "bars") {
      mainSeries = chart.addSeries(BarSeries, {
        upColor: "#16C784",
        downColor: "#EA3943",
        priceFormat,
      });
    } else if (chartType === "line") {
      mainSeries = chart.addSeries(LineSeries, {
        color: "#3B82F6",
        lineWidth: 2,
        priceFormat,
      });
    } else if (chartType === "area") {
      mainSeries = chart.addSeries(AreaSeries, {
        topColor: "rgba(59, 130, 246, 0.35)",
        bottomColor: "rgba(59, 130, 246, 0.0)",
        lineColor: "#3B82F6",
        lineWidth: 2,
        priceFormat,
      });
    } else if (chartType === "baseline") {
      const base = candlesRef.current[0]?.close || 0;
      mainSeries = chart.addSeries(BaselineSeries, {
        baseValue: { type: "price", price: base },
        topFillColor1: "rgba(22, 199, 132, 0.28)",
        topFillColor2: "rgba(22, 199, 132, 0.05)",
        topLineColor: "#16C784",
        bottomFillColor1: "rgba(234, 57, 67, 0.05)",
        bottomFillColor2: "rgba(234, 57, 67, 0.28)",
        bottomLineColor: "#EA3943",
        priceFormat,
      });
    } else if (chartType === "histogram") {
      mainSeries = chart.addSeries(HistogramSeries, {
        color: "#3B82F6",
        priceFormat,
      });
    }

    mainSeriesRef.current = mainSeries;

    // Volume / TickActivity histogram
    const volSeries = chart.addSeries(HistogramSeries, {
      color: "#26a69a",
      priceFormat: { type: "volume" },
      priceScaleId: "vol_scale",
    });
    volSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.84, bottom: 0 },
    });
    volumeSeriesRef.current = volSeries;

    // Crosshair hover & multi-chart sync
    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.seriesData) {
        setHoveredCandle(null);
        if (syncCrosshairRef.current) {
          chartSyncBus.emitCrosshair({ sourcePaneId: paneId, timeSec: null });
        }
        return;
      }
      const tSec = Number(param.time);
      const data: any = param.seriesData.get(mainSeries);
      if (data) {
        setHoveredCandle({
          time: tSec,
          timestamp: tSec * 1000,
          timeStr: new Date(tSec * 1000).toISOString().slice(11, 19),
          open: data.open ?? data.value ?? 0,
          high: data.high ?? data.value ?? 0,
          low: data.low ?? data.value ?? 0,
          close: data.close ?? data.value ?? 0,
          volume: 0,
        });
      }
      if (syncCrosshairRef.current) {
        chartSyncBus.emitCrosshair({ sourcePaneId: paneId, timeSec: tSec });
      }
    });

    // Visible range change -> redraw SVG drawings, paginate left, sync time range
    let isExternalSync = false;
    const ts = chart.timeScale();
    const handleLogicalRange = (range: any) => {
      setDrawTick((t) => t + 1);
      if (range && range.from < 8) {
        loadOlderCandlesRef.current();
      }
    };
    const handleTimeRange = (range: any) => {
      setDrawTick((t) => t + 1);
      if (!isExternalSync && syncTimeRangeRef.current && range && range.from && range.to) {
        chartSyncBus.emitTimeRange({
          sourcePaneId: paneId,
          from: Number(range.from),
          to: Number(range.to),
        });
      }
    };
    ts.subscribeVisibleLogicalRangeChange(handleLogicalRange);
    ts.subscribeVisibleTimeRangeChange(handleTimeRange);

    const unsubCrosshair = chartSyncBus.onCrosshair((p) => {
      if (!syncCrosshairRef.current || p.sourcePaneId === paneId || !chartRef.current || !mainSeriesRef.current) return;
      if (p.timeSec === null) {
        chartRef.current.clearCrosshairPosition();
      } else {
        const list = candlesRef.current;
        if (list.length === 0) return;
        // Find exact or nearest candle <= p.timeSec for multi-timeframe sync
        let match = list.find((c) => c.time === p.timeSec);
        if (!match) {
          for (let i = list.length - 1; i >= 0; i--) {
            if (list[i].time <= p.timeSec) {
              match = list[i];
              break;
            }
          }
        }
        if (match) {
          try {
            chartRef.current.setCrosshairPosition(match.close, match.time as UTCTimestamp, mainSeriesRef.current);
          } catch {}
        }
      }
    });

    const unsubRange = chartSyncBus.onTimeRange((p) => {
      if (!syncTimeRangeRef.current || p.sourcePaneId === paneId || !chartRef.current) return;
      isExternalSync = true;
      try {
        chartRef.current.timeScale().setVisibleRange({
          from: p.from as UTCTimestamp,
          to: p.to as UTCTimestamp,
        });
      } catch {}
      setTimeout(() => {
        isExternalSync = false;
      }, 20);
    });

    // ResizeObserver for responsive panel collapsing/resizing
    const ro = new ResizeObserver((entries) => {
      if (!chartRef.current) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.floor(entry.contentRect.width);
      const h = height ? height - 28 : Math.floor(entry.contentRect.height);
      if (w > 10 && h > 10) {
        chartRef.current.applyOptions({ width: w, height: h });
        setDrawTick((t) => t + 1);
      }
    });
    ro.observe(container);

    setChartGeneration((g) => g + 1);

    return () => {
      ro.disconnect();
      unsubCrosshair();
      unsubRange();
      ts.unsubscribeVisibleLogicalRangeChange(handleLogicalRange);
      ts.unsubscribeVisibleTimeRangeChange(handleTimeRange);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [chartType, paneId]);

  // Apply chart settings, digits, timeframe, and height options in-place WITHOUT blanking/destroying the chart
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const showGrid = chartSettings?.showGrid ?? true;
    const priceScaleMode =
      chartSettings?.scaleMode === "logarithmic"
        ? PriceScaleMode.Logarithmic
        : chartSettings?.scaleMode === "percentage"
        ? PriceScaleMode.Percentage
        : PriceScaleMode.Normal;

    chart.applyOptions({
      ...(height ? { height: height - 28 } : {}),
      grid: {
        vertLines: { color: showGrid ? "#151A24" : "transparent" },
        horzLines: { color: showGrid ? "#151A24" : "transparent" },
      },
      crosshair: {
        vertLine: { labelVisible: chartSettings?.crosshairLabels ?? true },
        horzLine: { labelVisible: chartSettings?.crosshairLabels ?? true },
      },
      rightPriceScale: {
        mode: priceScaleMode,
        autoScale: chartSettings?.autoScale ?? true,
      },
      timeScale: {
        secondsVisible: timeframe === "5s",
      },
    });

    if (mainSeriesRef.current) {
      mainSeriesRef.current.applyOptions({
        priceFormat: {
          type: "price",
          precision: digits,
          minMove: Math.pow(10, -digits),
        },
      });
    }
    setDrawTick((t) => t + 1);
  }, [
    height,
    timeframe,
    digits,
    chartSettings?.showGrid,
    chartSettings?.scaleMode,
    chartSettings?.autoScale,
    chartSettings?.crosshairLabels,
  ]);

  // Compute stacked non-overlapping sub-pane layout for Volume + all active oscillators
  const paneLayout = useMemo(() => {
    const showVol = chartSettings?.showVolume ?? true;
    const activeOsc = indicators
      .filter((i) => {
        if (!i.enabled || i.visible === false) return false;
        const kind = i.type || i.id;
        return Boolean(
          i.isPane ||
            kind === "rsi" ||
            kind === "macd" ||
            kind === "atr" ||
            kind === "stoch" ||
            /^(rsi|macd|atr|stoch)/.test(i.id)
        );
      })
      .map((i) => ({
        id: i.id,
        label: i.name || i.id.toUpperCase(),
        color: i.color || "#A855F7",
      }));
    return computeChartPaneLayout(showVol, activeOsc);
  }, [indicators, chartSettings?.showVolume]);

  // Sync main series, volume, and indicators data on structural changes (load, pagination, chartType, indicators, replay)
  useEffect(() => {
    if (!mainSeriesRef.current || displayCandles.length === 0) return;

    if (chartType === "baseline") {
      mainSeriesRef.current.applyOptions({
        baseValue: { type: "price", price: displayCandles[0].close },
      });
    }

    if (
      chartType === "candle" ||
      chartType === "hollow" ||
      chartType === "bars" ||
      chartType === "heikin"
    ) {
      mainSeriesRef.current.setData(
        displayCandles.map((c) => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
    } else if (chartType === "histogram") {
      mainSeriesRef.current.setData(
        displayCandles.map((c) => ({
          time: c.time as UTCTimestamp,
          value: c.close,
          color: c.close >= c.open ? "rgba(22, 199, 132, 0.75)" : "rgba(234, 57, 67, 0.75)",
        }))
      );
    } else {
      mainSeriesRef.current.setData(
        displayCandles.map((c) => ({
          time: c.time as UTCTimestamp,
          value: c.close,
        }))
      );
    }

    // Volume / Tick Volume histogram positioned in its own non-overlapping band above oscillator panes
    const showVol = chartSettings?.showVolume ?? true;
    if (volumeSeriesRef.current) {
      volumeSeriesRef.current.applyOptions({ visible: showVol });
      if (paneLayout.volumeMargins) {
        volumeSeriesRef.current.priceScale().applyOptions({
          scaleMargins: paneLayout.volumeMargins,
        });
      }
      if (showVol) {
        volumeSeriesRef.current.setData(
          displayCandles.map((c) => ({
            time: c.time as UTCTimestamp,
            value: c.volume > 0 ? c.volume : c.tickVolume || 0,
            color:
              c.close >= c.open
                ? "rgba(22, 199, 132, 0.35)"
                : "rgba(234, 57, 67, 0.35)",
          }))
        );
      }
    }

    // Indicators rendering (supports multiple instances & stacked non-overlapping sub-panes)
    const chart = chartRef.current;
    if (chart) {
      indicatorSeriesRef.current.forEach((s) => {
        try {
          chart.removeSeries(s);
        } catch {}
      });
      indicatorSeriesRef.current.clear();

      chart.priceScale("right").applyOptions({
        scaleMargins: paneLayout.mainMargins,
      });

      const oscPaneMap = new Map(paneLayout.oscillators.map((p) => [p.id, p]));

      indicators.forEach((ind) => {
        if (!ind.enabled || ind.visible === false) return;
        const kind = ind.type || ind.id;

        if (kind === "ema" || ind.id.startsWith("ema")) {
          const pts = calculateEMA(displayCandles, ind.period || 9);
          const s = chart.addSeries(LineSeries, {
            color: ind.color || "#3B82F6",
            lineWidth: 1,
            title: `EMA(${ind.period || 9})`,
          });
          s.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          indicatorSeriesRef.current.set(ind.id, s);
        } else if (kind === "sma" || ind.id.startsWith("sma")) {
          const pts = calculateSMA(displayCandles, ind.period || 50);
          const s = chart.addSeries(LineSeries, {
            color: ind.color || "#F59E0B",
            lineWidth: 1,
            title: `SMA(${ind.period || 50})`,
          });
          s.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          indicatorSeriesRef.current.set(ind.id, s);
        } else if (kind === "wma" || ind.id.startsWith("wma")) {
          const pts = calculateWMA(displayCandles, ind.period || 20);
          const s = chart.addSeries(LineSeries, {
            color: ind.color || "#8B5CF6",
            lineWidth: 1,
            title: `WMA(${ind.period || 20})`,
          });
          s.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          indicatorSeriesRef.current.set(ind.id, s);
        } else if (kind === "vwap" || ind.id === "vwap") {
          const vwapInput = displayCandles.map((c) => ({
            ...c,
            volume: c.volume > 0 ? c.volume : c.tickVolume || 1,
          }));
          const pts = calculateVWAP(vwapInput);
          const s = chart.addSeries(LineSeries, {
            color: ind.color || "#EC4899",
            lineWidth: 2,
            title: "VWAP",
          });
          s.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          indicatorSeriesRef.current.set(ind.id, s);
        } else if (kind === "bb" || ind.id.startsWith("bb")) {
          const bb = calculateBollingerBands(
            displayCandles,
            ind.period || 20,
            ind.multiplier || 2
          );
          const col = ind.color || "#6366F1";
          const u = chart.addSeries(LineSeries, { color: col, lineWidth: 1, title: "BB Upper" });
          const m = chart.addSeries(LineSeries, { color: "#818CF8", lineWidth: 1, title: "BB Mid" });
          const l = chart.addSeries(LineSeries, { color: col, lineWidth: 1, title: "BB Lower" });
          u.setData(bb.map((d) => ({ time: d.time as UTCTimestamp, value: d.upper })));
          m.setData(bb.map((d) => ({ time: d.time as UTCTimestamp, value: d.middle })));
          l.setData(bb.map((d) => ({ time: d.time as UTCTimestamp, value: d.lower })));
          indicatorSeriesRef.current.set(`${ind.id}_u`, u);
          indicatorSeriesRef.current.set(`${ind.id}_m`, m);
          indicatorSeriesRef.current.set(`${ind.id}_l`, l);
        } else if (kind === "supertrend" || ind.id.startsWith("supertrend")) {
          const st = calculateSupertrend(
            displayCandles,
            ind.period || 10,
            ind.multiplier || 3
          );
          const s = chart.addSeries(LineSeries, {
            color: ind.color || "#16C784",
            lineWidth: 2,
            title: `Supertrend(${ind.period || 10})`,
          });
          s.setData(st.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          indicatorSeriesRef.current.set(ind.id, s);
        } else if (kind === "rsi" || ind.id.startsWith("rsi")) {
          const pane = oscPaneMap.get(ind.id);
          const scaleId = pane?.scaleId || `scale_${ind.id}`;
          const margins = pane?.scaleMargins || { top: 0.8, bottom: 0.02 };
          const pts = calculateRSI(displayCandles, ind.period || 14);
          const s = chart.addSeries(LineSeries, {
            color: ind.color || "#A855F7",
            lineWidth: 2,
            priceScaleId: scaleId,
            title: `RSI(${ind.period || 14})`,
          });
          chart.priceScale(scaleId).applyOptions({ scaleMargins: margins });
          s.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          indicatorSeriesRef.current.set(ind.id, s);
        } else if (kind === "macd" || ind.id.startsWith("macd")) {
          const pane = oscPaneMap.get(ind.id);
          const scaleId = pane?.scaleId || `scale_${ind.id}`;
          const margins = pane?.scaleMargins || { top: 0.8, bottom: 0.02 };
          const pts = calculateMACD(
            displayCandles,
            ind.period || 12,
            ind.period2 || 26,
            ind.period3 || 9
          );
          const h = chart.addSeries(HistogramSeries, { priceScaleId: scaleId, title: "MACD Hist" });
          const ml = chart.addSeries(LineSeries, { color: "#3B82F6", lineWidth: 1, priceScaleId: scaleId, title: "MACD" });
          const sl = chart.addSeries(LineSeries, { color: "#EA3943", lineWidth: 1, priceScaleId: scaleId, title: "Signal" });
          chart.priceScale(scaleId).applyOptions({ scaleMargins: margins });
          h.setData(
            pts.map((d) => ({
              time: d.time as UTCTimestamp,
              value: d.histogram,
              color: d.histogram >= 0 ? "rgba(22, 199, 132, 0.6)" : "rgba(234, 57, 67, 0.6)",
            }))
          );
          ml.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.macd })));
          sl.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.signal })));
          indicatorSeriesRef.current.set(`${ind.id}_h`, h);
          indicatorSeriesRef.current.set(`${ind.id}_m`, ml);
          indicatorSeriesRef.current.set(`${ind.id}_s`, sl);
        } else if (kind === "atr" || ind.id.startsWith("atr")) {
          const pane = oscPaneMap.get(ind.id);
          const scaleId = pane?.scaleId || `scale_${ind.id}`;
          const margins = pane?.scaleMargins || { top: 0.8, bottom: 0.02 };
          const pts = calculateATR(displayCandles, ind.period || 14);
          const s = chart.addSeries(LineSeries, {
            color: ind.color || "#F59E0B",
            lineWidth: 2,
            priceScaleId: scaleId,
            title: `ATR(${ind.period || 14})`,
          });
          chart.priceScale(scaleId).applyOptions({ scaleMargins: margins });
          s.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          indicatorSeriesRef.current.set(ind.id, s);
        } else if (kind === "stoch" || ind.id.startsWith("stoch")) {
          const pane = oscPaneMap.get(ind.id);
          const scaleId = pane?.scaleId || `scale_${ind.id}`;
          const margins = pane?.scaleMargins || { top: 0.8, bottom: 0.02 };
          const pts = calculateStochastic(
            displayCandles,
            ind.period || 14,
            ind.period2 || 3
          );
          const ks = chart.addSeries(LineSeries, { color: "#3B82F6", lineWidth: 1, priceScaleId: scaleId, title: "%K" });
          const ds = chart.addSeries(LineSeries, { color: "#F59E0B", lineWidth: 1, priceScaleId: scaleId, title: "%D" });
          chart.priceScale(scaleId).applyOptions({ scaleMargins: margins });
          ks.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.k })));
          ds.setData(pts.map((d) => ({ time: d.time as UTCTimestamp, value: d.d })));
          indicatorSeriesRef.current.set(`${ind.id}_k`, ks);
          indicatorSeriesRef.current.set(`${ind.id}_d`, ds);
        }
      });
    }

    setDrawTick((t) => t + 1);
  }, [structuralEpoch, chartGeneration, chartType, indicators, replayBarIndex, chartSettings?.showVolume, paneLayout]);

  // Bid / Ask horizontal lines on the chart
  useEffect(() => {
    const series = mainSeriesRef.current;
    if (!series) return;

    const showBidAsk = chartSettings?.showBidAskLines ?? true;
    if (!showBidAsk || !quote || replayBarIndex !== null) {
      if (bidLineRef.current) {
        try { series.removePriceLine(bidLineRef.current); } catch {}
        bidLineRef.current = null;
      }
      if (askLineRef.current) {
        try { series.removePriceLine(askLineRef.current); } catch {}
        askLineRef.current = null;
      }
      return;
    }

    if (quote.bid !== null && quote.bid > 0) {
      if (!bidLineRef.current) {
        bidLineRef.current = series.createPriceLine({
          price: quote.bid,
          color: "#EA3943",
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: "BID",
        });
      } else {
        bidLineRef.current.applyOptions({ price: quote.bid });
      }
    }

    if (quote.ask !== null && quote.ask > 0) {
      if (!askLineRef.current) {
        askLineRef.current = series.createPriceLine({
          price: quote.ask,
          color: "#16C784",
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: "ASK",
        });
      } else {
        askLineRef.current.applyOptions({ price: quote.ask });
      }
    }
  }, [quote?.bid, quote?.ask, chartSettings?.showBidAskLines, replayBarIndex, chartType]);

  const latestCandle =
    hoveredCandle ||
    (displayCandles.length > 0 ? displayCandles[displayCandles.length - 1] : null);
  const isUp = latestCandle ? latestCandle.close >= latestCandle.open : true;
  const candleChange = latestCandle ? latestCandle.close - latestCandle.open : 0;
  const candleChangePct =
    latestCandle && latestCandle.open > 0
      ? (candleChange / latestCandle.open) * 100
      : 0;

  const indicatorReadings = useMemo(() => {
    if (displayCandles.length === 0) return [];
    const readings: { name: string; value: string; color: string }[] = [];
    indicators.forEach((ind) => {
      if (!ind.enabled || ind.visible === false) return;
      const kind = ind.type || ind.id;
      if (kind === "rsi" || ind.id.startsWith("rsi")) {
        const d = calculateRSI(displayCandles, ind.period || 14);
        if (d.length > 0) readings.push({ name: `RSI(${ind.period || 14})`, value: d[d.length - 1].value.toFixed(1), color: ind.color || "#A855F7" });
      } else if (kind === "ema" || ind.id.startsWith("ema")) {
        const d = calculateEMA(displayCandles, ind.period || 9);
        if (d.length > 0) readings.push({ name: `EMA(${ind.period || 9})`, value: d[d.length - 1].value.toFixed(digits), color: ind.color || "#3B82F6" });
      } else if (kind === "sma" || ind.id.startsWith("sma")) {
        const d = calculateSMA(displayCandles, ind.period || 50);
        if (d.length > 0) readings.push({ name: `SMA(${ind.period || 50})`, value: d[d.length - 1].value.toFixed(digits), color: ind.color || "#F59E0B" });
      } else if (kind === "vwap" || ind.id === "vwap") {
        const d = calculateVWAP(displayCandles);
        if (d.length > 0) readings.push({ name: "VWAP", value: d[d.length - 1].value.toFixed(digits), color: ind.color || "#EC4899" });
      } else if (kind === "atr" || ind.id.startsWith("atr")) {
        const d = calculateATR(displayCandles, ind.period || 14);
        if (d.length > 0) readings.push({ name: `ATR(${ind.period || 14})`, value: d[d.length - 1].value.toFixed(digits), color: ind.color || "#F59E0B" });
      }
    });
    return readings;
  }, [displayCandles, indicators, digits]);

  const statusBadge = useMemo(() => {
    if (replayBarIndex !== null) {
      return (
        <span className="flex items-center gap-1 text-[9px] font-bold text-trade-warn px-1.5 py-0.5 rounded bg-trade-warn/10 border border-trade-warn/30">
          <Play className="w-2.5 h-2.5" />
          HISTORICAL REPLAY ({replayBarIndex + 1}/{candles.length})
        </span>
      );
    }
    if (feedStatus === "LIVE") {
      return (
        <span className="flex items-center gap-1 text-[9px] font-bold text-trade-up px-1.5 py-0.5 rounded bg-trade-up/10 border border-trade-up/30">
          <span className="w-1.5 h-1.5 rounded-full bg-trade-up animate-pulse" />
          LIVE · {quote?.source || "BiQuote"}
        </span>
      );
    }
    if (feedStatus === "MARKET_CLOSED") {
      return (
        <span className="flex items-center gap-1 text-[9px] font-bold text-trade-warn px-1.5 py-0.5 rounded bg-trade-warn/10 border border-trade-warn/30">
          MARKET CLOSED · LAST QUOTE
        </span>
      );
    }
    if (feedStatus === "STALE") {
      return (
        <span className="flex items-center gap-1 text-[9px] font-bold text-trade-warn px-1.5 py-0.5 rounded bg-trade-warn/10 border border-trade-warn/30">
          <AlertTriangle className="w-2.5 h-2.5" />
          STALE ({quote?.quoteAgeSeconds ?? "?"}s)
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-[9px] font-bold text-trade-down px-1.5 py-0.5 rounded bg-trade-down/10 border border-trade-down/30">
        <WifiOff className="w-2.5 h-2.5" />
        DISCONNECTED
      </span>
    );
  }, [replayBarIndex, candles.length, feedStatus, quote?.source, quote?.quoteAgeSeconds]);

  return (
    <div
      ref={wrapperRef}
      onClick={onActivatePane}
      style={height ? { height } : undefined}
      className={`relative w-full h-full flex flex-col bg-[#0B0E14] rounded overflow-hidden select-none border ${
        isActivePane ? "border-accent/60" : "border-[#242B38]"
      }`}
    >
      {/* OHLC & Status Header */}
      <div className="h-7 bg-[#10141D] border-b border-[#242B38] flex items-center justify-between px-2.5 text-[11px] font-mono z-10 shrink-0 gap-2">
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1 font-bold text-[#E8EDF5] shrink-0">
            <span className="text-accent">{symbol}</span>
            <span className="text-[10px] text-[#8B95A7] font-normal">
              {timeframe === "5s" ? "5s (Ticks)" : timeframe}
            </span>
          </div>

          {latestCandle && (
            <div className="flex items-center gap-2 text-[10px] tabular-nums whitespace-nowrap">
              <span className="text-[#8B95A7]">
                O <span className="text-[#E8EDF5]">{latestCandle.open.toFixed(digits)}</span>
              </span>
              <span className="text-[#8B95A7]">
                H <span className="text-[#E8EDF5]">{latestCandle.high.toFixed(digits)}</span>
              </span>
              <span className="text-[#8B95A7]">
                L <span className="text-[#E8EDF5]">{latestCandle.low.toFixed(digits)}</span>
              </span>
              <span className="text-[#8B95A7]">
                C <span className={isUp ? "text-trade-up" : "text-trade-down"}>{latestCandle.close.toFixed(digits)}</span>
              </span>
              <span className={`font-semibold ${isUp ? "text-trade-up" : "text-trade-down"}`}>
                {candleChange >= 0 ? "+" : ""}
                {candleChange.toFixed(digits)} ({candleChangePct.toFixed(2)}%)
              </span>
            </div>
          )}

          {indicatorReadings.slice(0, 4).map((ir, idx) => (
            <div
              key={idx}
              className="hidden xl:flex items-center gap-1 text-[10px] tabular-nums pl-1.5 border-l border-[#242B38]"
            >
              <span className="text-[#8B95A7]">{ir.name}:</span>
              <span style={{ color: ir.color }} className="font-semibold">
                {ir.value}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {quote?.bid !== null && quote?.ask !== null && quote?.bid !== undefined && quote?.ask !== undefined && (
            <span className="hidden md:inline text-[9px] text-[#8B95A7] tabular-nums">
              B:{quote.bid.toFixed(digits)} / A:{quote.ask.toFixed(digits)}
            </span>
          )}
          {statusBadge}
        </div>
      </div>

      {/* Chart Canvas + Drawing Overlay */}
      <div
        className={`relative flex-1 w-full min-h-0 overflow-hidden ${
          activeTool === "crosshair" ? "cursor-crosshair" : ""
        }`}
        onMouseDown={() => setClearSelectionTick((t) => t + 1)}
      >
        <div ref={chartContainerRef} className="w-full h-full" />

        {/* Stacked Sub-Pane Dividers & Labels (non-interactive overlay matching plot area) */}
        {(paneLayout.volumeTopPercent !== null || paneLayout.oscillators.length > 0) && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 bottom-[26px] z-10 overflow-hidden"
            data-testid="chart-subpanes-overlay"
          >
            {paneLayout.volumeTopPercent !== null && (
              <div
                style={{ top: `${paneLayout.volumeTopPercent}%` }}
                className="absolute inset-x-0 border-t border-[#242B38]/70"
                data-pane-band="volume"
                data-scale-top={paneLayout.volumeMargins?.top}
                data-scale-bottom={paneLayout.volumeMargins?.bottom}
              >
                <span className="inline-block ml-2 mt-0.5 px-1 rounded bg-[#0B0E14]/85 text-[9px] font-mono text-[#8B95A7] uppercase">
                  VOL
                </span>
              </div>
            )}
            {paneLayout.oscillators.map((osc) => (
              <div
                key={osc.id}
                style={{ top: `${osc.topPercent}%` }}
                className="absolute inset-x-0 border-t border-[#242B38]/85"
                data-pane-band={osc.id}
                data-scale-top={osc.scaleMargins.top}
                data-scale-bottom={osc.scaleMargins.bottom}
              >
                <span
                  style={{ color: osc.color }}
                  className="inline-block ml-2 mt-0.5 px-1.5 rounded bg-[#0B0E14]/90 border border-[#242B38]/70 text-[9px] font-mono font-bold"
                >
                  {osc.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <ChartDrawingLayer
          chartRef={chartRef}
          mainSeriesRef={mainSeriesRef}
          containerRef={chartContainerRef}
          candles={displayCandles}
          timeframe={timeframe}
          digits={digits}
          activeTool={activeTool}
          magnetMode={magnetMode}
          drawingsLocked={drawingsLocked}
          drawingsHidden={drawingsHidden}
          drawings={drawings}
          onCommitDrawings={commitDrawings}
          onToolComplete={onToolComplete}
          clearSelectionTick={clearSelectionTick}
        />

        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute top-2 left-2 z-20 px-2 py-1 rounded bg-[#10141D]/90 border border-[#242B38] text-[10px] font-mono text-[#8B95A7] flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3 animate-spin text-accent" />
            <span>Loading {symbol} {timeframe} OHLC...</span>
          </div>
        )}

        {/* Disconnected / Empty State */}
        {candles.length === 0 && !isLoading && (
          <div className="absolute inset-0 bg-[#0B0E14]/92 flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-10 h-10 rounded-full bg-trade-down/10 border border-trade-down/30 flex items-center justify-center text-trade-down mb-2">
              <WifiOff className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#E8EDF5] font-mono mb-1 uppercase">
              {feedStatus} — {symbol}
            </h3>
            <p className="text-[11px] text-[#8B95A7] max-w-md mb-3 font-mono">
              {errorMessage || "No historical OHLC bars available from BiQuote for this symbol/interval."}
            </p>
            <button
              onClick={loadCandles}
              className="btn-secondary px-3 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry BiQuote OHLC</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
