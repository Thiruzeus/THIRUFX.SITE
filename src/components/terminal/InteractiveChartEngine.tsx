"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  createChart,
  IChartApi,
  ISeriesApi,
  CandlestickSeries,
  BarSeries,
  LineSeries,
  AreaSeries,
  BaselineSeries,
  HistogramSeries,
  ColorType,
  CrosshairMode,
  UTCTimestamp,
} from "lightweight-charts";
import { marketDataService, CandleData } from "@/services/market-data-service";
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
import { DrawingToolType, DrawingObject, DrawingPoint } from "@/types/drawings";
import { ChartType, ActiveIndicatorConfig } from "./TopToolbar";
import Link from "next/link";
import { ShieldAlert, KeyRound, WifiOff, RefreshCw } from "lucide-react";

interface InteractiveChartEngineProps {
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
  replayBarIndex?: number | null;
}

export default function InteractiveChartEngine({
  symbol = "BTCUSD",
  timeframe = "15m",
  chartType = "candle",
  indicators = [],
  activeTool = "cursor",
  magnetMode = false,
  drawingsLocked = false,
  drawingsHidden = false,
  height = 540,
  showControls = true,
  onClearDrawingsRef,
  replayBarIndex = null,
}: InteractiveChartEngineProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const overlaySvgRef = useRef<SVGSVGElement>(null);

  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const indicatorSeriesRef = useRef<Map<string, any>>(new Map());

  // Data states
  const [candles, setCandles] = useState<CandleData[]>([]);
  const [hoveredCandle, setHoveredCandle] = useState<CandleData | null>(null);
  const [feedStatus, setFeedStatus] = useState<"LIVE" | "DISCONNECTED" | "SIMULATED">("DISCONNECTED");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Drawing state
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [currentDrawing, setCurrentDrawing] = useState<DrawingObject | null>(null);
  const [drawingPoints, setDrawingPoints] = useState<DrawingPoint[]>([]);

  // Track drawings per symbol in localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(`thirufx_drawings_${symbol}`);
      if (saved) {
        setDrawings(JSON.parse(saved));
      } else {
        setDrawings([]);
      }
    } catch {
      setDrawings([]);
    }
  }, [symbol]);

  // Persist drawings to localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(`thirufx_drawings_${symbol}`, JSON.stringify(drawings));
    } catch {}
  }, [drawings, symbol]);

  // Expose clear drawings
  useEffect(() => {
    if (onClearDrawingsRef) {
      onClearDrawingsRef.current = () => {
        setDrawings([]);
        if (typeof window !== "undefined") {
          localStorage.removeItem(`thirufx_drawings_${symbol}`);
        }
      };
    }
  }, [onClearDrawingsRef, symbol]);

  // Fetch initial candles from real provider
  const loadCandles = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await marketDataService.fetchCandles(symbol, timeframe, 120);
      setCandles(res.candles);
      setFeedStatus(res.status);
      if (res.error) {
        setErrorMessage(res.error);
      }
    } catch (e: any) {
      setErrorMessage(e?.message || "Failed to fetch market data.");
      setFeedStatus("DISCONNECTED");
    } finally {
      setIsLoading(false);
    }
  }, [symbol, timeframe]);

  useEffect(() => {
    loadCandles();
  }, [loadCandles]);

  // Subscribe to live WebSocket tick/candle stream
  useEffect(() => {
    const unsubscribe = marketDataService.subscribeCandles(symbol, timeframe, (newCandle) => {
      setCandles((prev) => {
        if (prev.length === 0) return [newCandle];
        const last = prev[prev.length - 1];
        if (last.time === newCandle.time) {
          // Update current candle
          const updated = [...prev];
          updated[updated.length - 1] = newCandle;
          return updated;
        } else if (newCandle.time > last.time) {
          // Append new candle
          return [...prev, newCandle];
        }
        return prev;
      });
      setFeedStatus("LIVE");
    });

    return () => {
      unsubscribe();
    };
  }, [symbol, timeframe]);

  // Calculate Heikin Ashi candles if selected
  const displayCandles = React.useMemo(() => {
    const raw = replayBarIndex !== null ? candles.slice(0, replayBarIndex + 1) : candles;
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

      ha.push({
        time: c.time,
        timestamp: c.timestamp,
        timeStr: c.timeStr,
        open: haOpen,
        high: haHigh,
        low: haLow,
        close: haClose,
        volume: c.volume,
      });

      prevHAOpen = haOpen;
      prevHAClose = haClose;
    }
    return ha;
  }, [candles, chartType, replayBarIndex]);

  // Initialize and update Lightweight Charts instance
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Clean up existing chart
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const container = chartContainerRef.current;
    const chart = createChart(container, {
      width: container.clientWidth || 800,
      height: height - 20,
      layout: {
        background: { type: ColorType.Solid, color: "#0B0E14" },
        textColor: "#8B95A7",
        fontFamily: "monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "#151A24" },
        horzLines: { color: "#151A24" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "#4A5568",
          width: 1,
          style: 3,
          labelBackgroundColor: "#2B6CB0",
        },
        horzLine: {
          color: "#4A5568",
          width: 1,
          style: 3,
          labelBackgroundColor: "#2B6CB0",
        },
      },
      rightPriceScale: {
        borderColor: "#242B38",
        scaleMargins: {
          top: 0.1,
          bottom: 0.2,
        },
      },
      timeScale: {
        borderColor: "#242B38",
        timeVisible: true,
        secondsVisible: timeframe.includes("s"),
      },
    });

    chartRef.current = chart;

    // 1. Add main price series
    let mainSeries: any = null;
    if (chartType === "candle" || chartType === "heikin") {
      mainSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#10B981",
        downColor: "#EF4444",
        borderVisible: false,
        wickUpColor: "#10B981",
        wickDownColor: "#EF4444",
      });
    } else if (chartType === "hollow") {
      mainSeries = chart.addSeries(CandlestickSeries, {
        upColor: "transparent",
        downColor: "#EF4444",
        borderVisible: true,
        borderUpColor: "#10B981",
        borderDownColor: "#EF4444",
        wickUpColor: "#10B981",
        wickDownColor: "#EF4444",
      });
    } else if (chartType === "bars") {
      mainSeries = chart.addSeries(BarSeries, {
        upColor: "#10B981",
        downColor: "#EF4444",
      });
    } else if (chartType === "line") {
      mainSeries = chart.addSeries(LineSeries, {
        color: "#3B82F6",
        lineWidth: 2,
      });
    } else if (chartType === "area") {
      mainSeries = chart.addSeries(AreaSeries, {
        topColor: "rgba(59, 130, 246, 0.4)",
        bottomColor: "rgba(59, 130, 246, 0.0)",
        lineColor: "#3B82F6",
        lineWidth: 2,
      });
    } else if (chartType === "baseline") {
      const avg = displayCandles.length > 0 ? displayCandles[0].close : 0;
      mainSeries = chart.addSeries(BaselineSeries, {
        baseValue: { type: "price", price: avg },
        topFillColor1: "rgba(16, 185, 129, 0.28)",
        topFillColor2: "rgba(16, 185, 129, 0.05)",
        topLineColor: "rgba(16, 185, 129, 1)",
        bottomFillColor1: "rgba(239, 68, 68, 0.05)",
        bottomFillColor2: "rgba(239, 68, 68, 0.28)",
        bottomLineColor: "rgba(239, 68, 68, 1)",
      });
    }

    mainSeriesRef.current = mainSeries;

    // 2. Add volume series
    const volSeries = chart.addSeries(HistogramSeries, {
      color: "#26a69a",
      priceFormat: {
        type: "volume",
      },
      priceScaleId: "",
    });
    volSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });
    volumeSeriesRef.current = volSeries;

    // Crosshair subscribe for OHLC banner
    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.seriesData) {
        setHoveredCandle(null);
        return;
      }
      const data: any = param.seriesData.get(mainSeries);
      if (data) {
        setHoveredCandle({
          time: Number(param.time),
          timestamp: Number(param.time) * 1000,
          timeStr: new Date(Number(param.time) * 1000).toLocaleTimeString(),
          open: data.open ?? data.value ?? 0,
          high: data.high ?? data.value ?? 0,
          low: data.low ?? data.value ?? 0,
          close: data.close ?? data.value ?? 0,
          volume: 0,
        });
      }
    });

    // Resize observer
    const handleResize = () => {
      if (chartRef.current && container) {
        chartRef.current.applyOptions({
          width: container.clientWidth,
          height: height - 20,
        });
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [chartType, height, timeframe]);

  // Update chart data whenever displayCandles change
  useEffect(() => {
    if (!mainSeriesRef.current || displayCandles.length === 0) return;

    if (chartType === "candle" || chartType === "hollow" || chartType === "bars" || chartType === "heikin") {
      const data = displayCandles.map((c) => ({
        time: c.time as UTCTimestamp,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }));
      mainSeriesRef.current.setData(data);
    } else {
      const data = displayCandles.map((c) => ({
        time: c.time as UTCTimestamp,
        value: c.close,
      }));
      mainSeriesRef.current.setData(data);
    }

    // Set Volume
    if (volumeSeriesRef.current) {
      const volData = displayCandles.map((c) => ({
        time: c.time as UTCTimestamp,
        value: c.volume,
        color: c.close >= c.open ? "rgba(16, 185, 129, 0.4)" : "rgba(239, 68, 68, 0.4)",
      }));
      volumeSeriesRef.current.setData(volData);
    }

    // Indicators rendering
    if (chartRef.current) {
      // Clear existing indicator series
      indicatorSeriesRef.current.forEach((s) => chartRef.current?.removeSeries(s));
      indicatorSeriesRef.current.clear();

      indicators.forEach((ind) => {
        if (!ind.enabled) return;

        if (ind.id === "ema9" || ind.id === "ema21" || ind.id.startsWith("ema")) {
          const emaData = calculateEMA(displayCandles, ind.period || 9);
          const s = chartRef.current?.addSeries(LineSeries, {
            color: ind.color || "#3B82F6",
            lineWidth: 1,
            title: `EMA ${ind.period || 9}`,
          });
          s?.setData(emaData.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          if (s) indicatorSeriesRef.current.set(ind.id, s);
        } else if (ind.id.startsWith("sma")) {
          const smaData = calculateSMA(displayCandles, ind.period || 20);
          const s = chartRef.current?.addSeries(LineSeries, {
            color: ind.color || "#F59E0B",
            lineWidth: 1,
            title: `SMA ${ind.period || 20}`,
          });
          s?.setData(smaData.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          if (s) indicatorSeriesRef.current.set(ind.id, s);
        } else if (ind.id === "vwap") {
          const vwapData = calculateVWAP(displayCandles);
          const s = chartRef.current?.addSeries(LineSeries, {
            color: ind.color || "#EC4899",
            lineWidth: 2,
            title: "VWAP",
          });
          s?.setData(vwapData.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          if (s) indicatorSeriesRef.current.set(ind.id, s);
        } else if (ind.id === "bb") {
          const bbData = calculateBollingerBands(displayCandles, ind.period || 20, 2);
          const upperS = chartRef.current?.addSeries(LineSeries, {
            color: "#6366F1",
            lineWidth: 1,
            title: "BB Upper",
          });
          const midS = chartRef.current?.addSeries(LineSeries, {
            color: "#818CF8",
            lineWidth: 1,
            title: "BB Mid",
          });
          const lowerS = chartRef.current?.addSeries(LineSeries, {
            color: "#6366F1",
            lineWidth: 1,
            title: "BB Lower",
          });

          upperS?.setData(bbData.map((d) => ({ time: d.time as UTCTimestamp, value: d.upper })));
          midS?.setData(bbData.map((d) => ({ time: d.time as UTCTimestamp, value: d.middle })));
          lowerS?.setData(bbData.map((d) => ({ time: d.time as UTCTimestamp, value: d.lower })));

          if (upperS) indicatorSeriesRef.current.set("bb_upper", upperS);
          if (midS) indicatorSeriesRef.current.set("bb_mid", midS);
          if (lowerS) indicatorSeriesRef.current.set("bb_lower", lowerS);
        } else if (ind.id === "supertrend") {
          const stData = calculateSupertrend(displayCandles, ind.period || 10, 3.0);
          const stS = chartRef.current?.addSeries(LineSeries, {
            color: "#10B981",
            lineWidth: 2,
            title: "Supertrend",
          });
          stS?.setData(stData.map((d) => ({ time: d.time as UTCTimestamp, value: d.value })));
          if (stS) indicatorSeriesRef.current.set("supertrend", stS);
        }
      });
    }
  }, [displayCandles, chartType, indicators]);

  // Handle Magnet snap to nearest candle OHLC
  const snapToCandle = useCallback(
    (timeSec: number, price: number): { time: number; price: number } => {
      if (!magnetMode || displayCandles.length === 0) return { time: timeSec, price };
      // Find closest candle in time
      let closest = displayCandles[0];
      let minDiff = Math.abs(closest.time - timeSec);
      for (const c of displayCandles) {
        const diff = Math.abs(c.time - timeSec);
        if (diff < minDiff) {
          minDiff = diff;
          closest = c;
        }
      }

      // Snap price to closest OHLC
      const prices = [closest.open, closest.high, closest.low, closest.close];
      let closestPrice = prices[0];
      let minPriceDiff = Math.abs(closestPrice - price);
      for (const p of prices) {
        const pDiff = Math.abs(p - price);
        if (pDiff < minPriceDiff) {
          minPriceDiff = pDiff;
          closestPrice = p;
        }
      }

      return { time: closest.time, price: closestPrice };
    },
    [magnetMode, displayCandles]
  );

  // Drawing event handlers on SVG overlay
  const handleOverlayClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (activeTool === "cursor" || activeTool === "crosshair" || drawingsLocked) return;
    if (!chartRef.current || !mainSeriesRef.current || !chartContainerRef.current) return;

    const rect = chartContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const timeCoord = chartRef.current.timeScale().coordinateToTime(x);
    const priceCoord = mainSeriesRef.current.coordinateToPrice(y);

    if (timeCoord === null || priceCoord === null) return;

    const snapped = snapToCandle(Number(timeCoord), priceCoord);
    const newPt: DrawingPoint = { time: snapped.time, price: snapped.price };

    // Single-click tools: Horizontal line, Vertical line, Text
    if (activeTool === "horizontal") {
      const newDrawing: DrawingObject = {
        id: `draw-${Date.now()}`,
        type: "horizontal",
        points: [newPt],
        color: "#F59E0B",
        lineWidth: 2,
      };
      setDrawings((prev) => [...prev, newDrawing]);
      return;
    }

    if (activeTool === "vertical") {
      const newDrawing: DrawingObject = {
        id: `draw-${Date.now()}`,
        type: "vertical",
        points: [newPt],
        color: "#3B82F6",
        lineWidth: 2,
      };
      setDrawings((prev) => [...prev, newDrawing]);
      return;
    }

    if (activeTool === "text") {
      const text = prompt("Enter text label for annotation:", "Key Level");
      if (text) {
        const newDrawing: DrawingObject = {
          id: `draw-${Date.now()}`,
          type: "text",
          points: [newPt],
          color: "#E8EDF5",
          text,
        };
        setDrawings((prev) => [...prev, newDrawing]);
      }
      return;
    }

    // Two-point tools: Trendline, Ray, Extended Line, Rectangle, Circle, Arrow, Long/Short, Measure, Fibo
    if (drawingPoints.length === 0) {
      setDrawingPoints([newPt]);
    } else {
      const pt1 = drawingPoints[0];
      const pt2 = newPt;

      let newDrawing: DrawingObject = {
        id: `draw-${Date.now()}`,
        type: activeTool,
        points: [pt1, pt2],
        color: activeTool === "long_position" ? "#10B981" : activeTool === "short_position" ? "#EF4444" : "#F59E0B",
        lineWidth: 2,
      };

      if (activeTool === "long_position") {
        const risk = Math.abs(pt1.price - pt2.price);
        newDrawing.stopLossPrice = pt2.price;
        newDrawing.takeProfitPrice = pt1.price + risk * 2; // Default 1:2 R:R
      } else if (activeTool === "short_position") {
        const risk = Math.abs(pt2.price - pt1.price);
        newDrawing.stopLossPrice = pt2.price;
        newDrawing.takeProfitPrice = pt1.price - risk * 2;
      }

      setDrawings((prev) => [...prev, newDrawing]);
      setDrawingPoints([]);
    }
  };

  // Convert time & price to pixel coordinates
  const getCoordinates = (pt: DrawingPoint): { x: number; y: number } | null => {
    if (!chartRef.current || !mainSeriesRef.current) return null;
    const x = chartRef.current.timeScale().timeToCoordinate(pt.time as any);
    const y = mainSeriesRef.current.priceToCoordinate(pt.price);
    if (x === null || y === null) return null;
    return { x, y };
  };

  // Force re-render of SVG drawings on scroll/zoom
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!chartRef.current) return;
    const ts = chartRef.current.timeScale();
    const handleRangeChange = () => setTick((t) => t + 1);
    ts.subscribeVisibleLogicalRangeChange(handleRangeChange);
    ts.subscribeVisibleTimeRangeChange(handleRangeChange);
    return () => {
      ts.unsubscribeVisibleLogicalRangeChange(handleRangeChange);
      ts.unsubscribeVisibleTimeRangeChange(handleRangeChange);
    };
  }, []);

  const latestCandle = hoveredCandle || (displayCandles.length > 0 ? displayCandles[displayCandles.length - 1] : null);
  const isUp = latestCandle ? latestCandle.close >= latestCandle.open : true;
  const candleChange = latestCandle ? latestCandle.close - latestCandle.open : 0;
  const candleChangePct = latestCandle && latestCandle.open > 0 ? (candleChange / latestCandle.open) * 100 : 0;

  return (
    <div className="relative w-full h-full flex flex-col bg-[#0B0E14] border border-[#242B38] rounded overflow-hidden select-none">
      {/* Top OHLC & Watermark Bar */}
      <div className="h-7 bg-[#10141D] border-b border-[#242B38] flex items-center justify-between px-3 text-[11px] font-mono z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-[#E8EDF5]">
            <span className="text-accent">{symbol}</span>
            <span className="text-[10px] text-[#8B95A7] font-normal">{timeframe}</span>
          </div>

          {latestCandle && (
            <div className="flex items-center gap-2.5 text-[10px] tabular-nums">
              <span className="text-[#8B95A7]">
                O: <span className="text-[#E8EDF5]">{latestCandle.open.toFixed(2)}</span>
              </span>
              <span className="text-[#8B95A7]">
                H: <span className="text-[#E8EDF5]">{latestCandle.high.toFixed(2)}</span>
              </span>
              <span className="text-[#8B95A7]">
                L: <span className="text-[#E8EDF5]">{latestCandle.low.toFixed(2)}</span>
              </span>
              <span className="text-[#8B95A7]">
                C: <span className={isUp ? "text-trade-up" : "text-trade-down"}>{latestCandle.close.toFixed(2)}</span>
              </span>
              <span className={`font-semibold ${isUp ? "text-trade-up" : "text-trade-down"}`}>
                {candleChange >= 0 ? "+" : ""}
                {candleChange.toFixed(2)} ({candleChangePct.toFixed(2)}%)
              </span>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          {feedStatus === "LIVE" ? (
            <span className="flex items-center gap-1 text-[9px] font-bold text-trade-up px-1.5 py-0.5 rounded bg-trade-up/10 border border-trade-up/30">
              <span className="w-1.5 h-1.5 rounded-full bg-trade-up animate-pulse" />
              LIVE FEED
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[9px] font-bold text-trade-warn px-1.5 py-0.5 rounded bg-trade-warn/10 border border-trade-warn/30">
              <WifiOff className="w-3 h-3" />
              {feedStatus}
            </span>
          )}
        </div>
      </div>

      {/* Main Chart Container with SVG Overlay */}
      <div className="relative flex-1 w-full min-h-0 overflow-hidden">
        {/* Lightweight Charts Canvas Root */}
        <div ref={chartContainerRef} className="w-full h-full" />

        {/* Interactive SVG Drawing Overlay */}
        <svg
          ref={overlaySvgRef}
          onClick={handleOverlayClick}
          className={`absolute inset-0 w-full h-full ${
            activeTool === "cursor" || activeTool === "crosshair"
              ? "pointer-events-none"
              : "pointer-events-auto cursor-crosshair"
          } ${drawingsHidden ? "hidden" : "block"}`}
          style={{ zIndex: 15 }}
        >
          {/* Render Persistent Drawings */}
          {drawings.map((draw) => {
            if (draw.type === "horizontal" && draw.points.length > 0) {
              const coords = getCoordinates(draw.points[0]);
              if (!coords) return null;
              return (
                <g key={draw.id}>
                  <line
                    x1={0}
                    y1={coords.y}
                    x2="100%"
                    y2={coords.y}
                    stroke={draw.color}
                    strokeWidth={draw.lineWidth || 1.5}
                    strokeDasharray="4 4"
                  />
                  <rect
                    x={8}
                    y={coords.y - 10}
                    width={80}
                    height={18}
                    fill="#151A24"
                    stroke={draw.color}
                    strokeWidth={1}
                    rx={3}
                  />
                  <text
                    x={12}
                    y={coords.y + 3}
                    fill={draw.color}
                    fontSize={10}
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {draw.points[0].price.toFixed(2)}
                  </text>
                </g>
              );
            }

            if (draw.type === "vertical" && draw.points.length > 0) {
              const coords = getCoordinates(draw.points[0]);
              if (!coords) return null;
              return (
                <g key={draw.id}>
                  <line
                    x1={coords.x}
                    y1={0}
                    x2={coords.x}
                    y2="100%"
                    stroke={draw.color}
                    strokeWidth={draw.lineWidth || 1.5}
                    strokeDasharray="4 4"
                  />
                </g>
              );
            }

            if (draw.type === "trendline" && draw.points.length >= 2) {
              const pt1 = getCoordinates(draw.points[0]);
              const pt2 = getCoordinates(draw.points[1]);
              if (!pt1 || !pt2) return null;
              return (
                <line
                  key={draw.id}
                  x1={pt1.x}
                  y1={pt1.y}
                  x2={pt2.x}
                  y2={pt2.y}
                  stroke={draw.color}
                  strokeWidth={draw.lineWidth || 2}
                />
              );
            }

            if (draw.type === "rectangle" && draw.points.length >= 2) {
              const pt1 = getCoordinates(draw.points[0]);
              const pt2 = getCoordinates(draw.points[1]);
              if (!pt1 || !pt2) return null;
              const x = Math.min(pt1.x, pt2.x);
              const y = Math.min(pt1.y, pt2.y);
              const w = Math.abs(pt2.x - pt1.x);
              const h = Math.abs(pt2.y - pt1.y);
              return (
                <g key={draw.id}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill={`${draw.color}22`}
                    stroke={draw.color}
                    strokeWidth={1.5}
                  />
                  <text x={x + 5} y={y + 14} fill={draw.color} fontSize={9} fontFamily="monospace" fontWeight="bold">
                    ICT ZONE
                  </text>
                </g>
              );
            }

            if (draw.type === "fib_retracement" && draw.points.length >= 2) {
              const pt1 = getCoordinates(draw.points[0]);
              const pt2 = getCoordinates(draw.points[1]);
              if (!pt1 || !pt2) return null;
              const p1 = draw.points[0].price;
              const p2 = draw.points[1].price;
              const diff = p2 - p1;

              const levels = [
                { ratio: 0, label: "0.0%" },
                { ratio: 0.236, label: "23.6%" },
                { ratio: 0.382, label: "38.2%" },
                { ratio: 0.5, label: "50.0%" },
                { ratio: 0.618, label: "61.8% (Golden)" },
                { ratio: 0.786, label: "78.6%" },
                { ratio: 1.0, label: "100.0%" },
              ];

              return (
                <g key={draw.id}>
                  {levels.map((lvl) => {
                    const price = p1 + diff * lvl.ratio;
                    const y = mainSeriesRef.current.priceToCoordinate(price);
                    if (y === null) return null;
                    return (
                      <g key={lvl.ratio}>
                        <line
                          x1={Math.min(pt1.x, pt2.x)}
                          y1={y}
                          x2="100%"
                          y2={y}
                          stroke={lvl.ratio === 0.618 ? "#F59E0B" : "#8B95A7"}
                          strokeWidth={1}
                          strokeDasharray={lvl.ratio === 0.5 || lvl.ratio === 0.618 ? "none" : "2 2"}
                        />
                        <text
                          x={Math.min(pt1.x, pt2.x) + 4}
                          y={y - 3}
                          fill={lvl.ratio === 0.618 ? "#F59E0B" : "#8B95A7"}
                          fontSize={9}
                          fontFamily="monospace"
                        >
                          {lvl.label} - {price.toFixed(2)}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            }

            if (draw.type === "long_position" && draw.points.length >= 2) {
              const entry = getCoordinates(draw.points[0]);
              const stop = getCoordinates(draw.points[1]);
              if (!entry || !stop) return null;
              const tpPrice = draw.takeProfitPrice || draw.points[0].price * 1.02;
              const tpY = mainSeriesRef.current.priceToCoordinate(tpPrice);
              if (tpY === null) return null;

              const risk = Math.abs(draw.points[0].price - draw.points[1].price);
              const reward = Math.abs(tpPrice - draw.points[0].price);
              const rr = risk > 0 ? (reward / risk).toFixed(2) : "0.00";

              return (
                <g key={draw.id}>
                  {/* Profit Box (Green) */}
                  <rect
                    x={entry.x}
                    y={Math.min(entry.y, tpY)}
                    width={180}
                    height={Math.abs(entry.y - tpY)}
                    fill="rgba(16, 185, 129, 0.2)"
                    stroke="#10B981"
                    strokeWidth={1}
                  />
                  {/* Loss Box (Red) */}
                  <rect
                    x={entry.x}
                    y={Math.min(entry.y, stop.y)}
                    width={180}
                    height={Math.abs(entry.y - stop.y)}
                    fill="rgba(239, 68, 68, 0.2)"
                    stroke="#EF4444"
                    strokeWidth={1}
                  />
                  <text x={entry.x + 8} y={entry.y - 4} fill="#E8EDF5" fontSize={10} fontFamily="monospace" fontWeight="bold">
                    LONG ENTRY (R:R {rr})
                  </text>
                </g>
              );
            }

            if (draw.type === "short_position" && draw.points.length >= 2) {
              const entry = getCoordinates(draw.points[0]);
              const stop = getCoordinates(draw.points[1]);
              if (!entry || !stop) return null;
              const tpPrice = draw.takeProfitPrice || draw.points[0].price * 0.98;
              const tpY = mainSeriesRef.current.priceToCoordinate(tpPrice);
              if (tpY === null) return null;

              const risk = Math.abs(draw.points[1].price - draw.points[0].price);
              const reward = Math.abs(draw.points[0].price - tpPrice);
              const rr = risk > 0 ? (reward / risk).toFixed(2) : "0.00";

              return (
                <g key={draw.id}>
                  {/* Loss Box (Red) */}
                  <rect
                    x={entry.x}
                    y={Math.min(entry.y, stop.y)}
                    width={180}
                    height={Math.abs(entry.y - stop.y)}
                    fill="rgba(239, 68, 68, 0.2)"
                    stroke="#EF4444"
                    strokeWidth={1}
                  />
                  {/* Profit Box (Green) */}
                  <rect
                    x={entry.x}
                    y={Math.min(entry.y, tpY)}
                    width={180}
                    height={Math.abs(entry.y - tpY)}
                    fill="rgba(16, 185, 129, 0.2)"
                    stroke="#10B981"
                    strokeWidth={1}
                  />
                  <text x={entry.x + 8} y={entry.y + 12} fill="#E8EDF5" fontSize={10} fontFamily="monospace" fontWeight="bold">
                    SHORT ENTRY (R:R {rr})
                  </text>
                </g>
              );
            }

            if (draw.type === "text" && draw.points.length > 0) {
              const coords = getCoordinates(draw.points[0]);
              if (!coords) return null;
              return (
                <text
                  key={draw.id}
                  x={coords.x}
                  y={coords.y}
                  fill={draw.color}
                  fontSize={11}
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {draw.text || "Note"}
                </text>
              );
            }

            return null;
          })}
        </svg>

        {/* Empty / Disconnected Overlay Warning */}
        {candles.length === 0 && !isLoading && (
          <div className="absolute inset-0 bg-[#0B0E14]/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-12 h-12 rounded-full bg-trade-warn/10 border border-trade-warn/30 flex items-center justify-center text-trade-warn mb-3">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#E8EDF5] font-mono mb-1 uppercase tracking-wider">
              {feedStatus === "DISCONNECTED" ? "NO DATA / CME CREDENTIALS REQUIRED" : "FEED DISCONNECTED"}
            </h3>
            <p className="text-xs text-[#8B95A7] max-w-md mb-4 font-mono leading-relaxed">
              {errorMessage ||
                "CME Group MDP 3.0 requires authenticated credentials. Per regulatory compliance mandate, simulated prices are never substituted for genuine CME futures."}
            </p>
            <div className="flex gap-3">
              <Link
                href="/dashboard/connections"
                className="btn-primary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Configure CME Credentials</span>
              </Link>
              <button
                onClick={loadCandles}
                className="btn-secondary px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Feed</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
