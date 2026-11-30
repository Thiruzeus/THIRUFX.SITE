"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { getInstrumentProviderAttribution } from "@/server/cme/providers";
import { resolveCMEContract } from "@/server/cme/contracts";
import {
  TrendingUp,
  TrendingDown,
  Layers,
  Crosshair,
  RotateCcw,
  Minus,
  SlidersHorizontal,
  Square,
  Divide,
  Eye,
  Trash2,
  Undo2,
  Radio,
} from "lucide-react";

export interface Candle {
  time: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type DrawingTool = "none" | "trendline" | "horizontal" | "fibo" | "rr" | "zone";

export interface DrawingElement {
  id: string;
  type: DrawingTool;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  price1: number;
  price2: number;
  time1: string;
  time2: string;
  color?: string;
}

export default function InteractiveChartEngine({
  symbol = "EURUSD",
  height = 520,
  showControls = true,
}: {
  symbol?: string;
  height?: number;
  showControls?: boolean;
}) {
  const { instruments, openPosition } = usePlatform();
  const currentInst = instruments.find((i) => i.symbol === symbol) || instruments[0];
  const digits = currentInst.digits || 5;

  const attribution = getInstrumentProviderAttribution(symbol);
  const cmeContract = resolveCMEContract(symbol);

  const [timeframe, setTimeframe] = useState<string>("15m");
  const [chartType, setChartType] = useState<"candle" | "heikin" | "line" | "area">("candle");
  const [candles, setCandles] = useState<Candle[]>([]);

  // Indicators toggle
  const [showEMA9, setShowEMA9] = useState(true);
  const [showEMA21, setShowEMA21] = useState(true);
  const [showVWAP, setShowVWAP] = useState(false);
  const [showRSI, setShowRSI] = useState(true);

  // Drawing state
  const [activeDrawing, setActiveDrawing] = useState<DrawingTool>("none");
  const [drawings, setDrawings] = useState<DrawingElement[]>([]);
  const [drawingStart, setDrawingStart] = useState<{ x: number; y: number; price: number; time: string } | null>(null);
  const loadedSymbolRef = useRef<string | null>(null);

  // Load saved drawings from localStorage when symbol changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const key = `thirufx_drawings_${symbol}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setDrawings(parsed);
          } else {
            setDrawings([]);
          }
        } else {
          setDrawings([]);
        }
      } catch (e) {
        console.error("Failed to load drawings", e);
        setDrawings([]);
      }
      loadedSymbolRef.current = symbol;
    }
  }, [symbol]);

  // Persist drawings to localStorage on change only after symbol drawings are loaded
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (loadedSymbolRef.current !== symbol) return;
      try {
        const key = `thirufx_drawings_${symbol}`;
        localStorage.setItem(key, JSON.stringify(drawings));
      } catch (e) {
        console.error("Failed to save drawings", e);
      }
    }
  }, [drawings, symbol]);

  // Mouse crosshair coordinates
  const [crosshairCoord, setCrosshairCoord] = useState<{ x: number; y: number; price: number; time: string } | null>(null);

  // Quick order execution lots
  const [orderLots, setOrderLots] = useState(1.0);

  // Generate realistic historical series tailored to instrument volatility
  useEffect(() => {
    const basePrice = currentInst.price || 1.085;
    const initialCandles: Candle[] = [];
    const count = 52;

    // Volatility coefficient: ~0.08% of base price
    const volScale = basePrice * 0.0008;
    let lastClose = basePrice - volScale * 2;
    const now = Date.now();

    for (let i = count; i >= 0; i--) {
      const timeMs = now - i * 15 * 60 * 1000;
      const date = new Date(timeMs);
      const timeStr = `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;

      const drift = (Math.sin(i * 0.35) + (Math.random() - 0.49) * 2.2) * volScale;
      const open = lastClose;
      const close = Number((open + drift).toFixed(digits));
      const high = Number((Math.max(open, close) + Math.random() * volScale * 0.7).toFixed(digits));
      const low = Number((Math.min(open, close) - Math.random() * volScale * 0.7).toFixed(digits));
      const volume = Math.floor(150 + Math.random() * 850);

      initialCandles.push({
        time: timeStr,
        timestamp: timeMs,
        open,
        high,
        low,
        close,
        volume,
      });
      lastClose = close;
    }
    setCandles(initialCandles);
  }, [symbol, timeframe]);

  // Stream live ticks into latest candle
  useEffect(() => {
    if (candles.length === 0) return;
    setCandles((prev) => {
      if (prev.length === 0) return prev;
      const last = { ...prev[prev.length - 1] };
      const cur = currentInst.price;
      last.close = cur;
      last.high = Math.max(last.high, cur);
      last.low = Math.min(last.low, cur);
      last.volume += Math.floor(Math.random() * 6);
      return [...prev.slice(0, prev.length - 1), last];
    });
  }, [currentInst.price]);

  // Dynamic Chart Bounds
  const candleLows = candles.map((c) => c.low);
  const candleHighs = candles.map((c) => c.high);
  const curPrice = currentInst.price;

  const rawMin = candleLows.length > 0 ? Math.min(...candleLows, curPrice) : curPrice * 0.99;
  const rawMax = candleHighs.length > 0 ? Math.max(...candleHighs, curPrice) : curPrice * 1.01;
  const margin = (rawMax - rawMin) * 0.05 || 0.0002;
  const minPrice = rawMin - margin;
  const maxPrice = rawMax + margin;
  const priceRange = maxPrice - minPrice || 0.0001;

  // Layout metrics
  const candleWidth = 14;
  const candleGap = 6;
  const leftPadding = 20;
  const rightAxisWidth = 68;

  const mainChartHeight = showRSI ? height - 120 : height - 36;

  const getY = (price: number) => {
    return mainChartHeight - ((price - minPrice) / priceRange) * (mainChartHeight - 40) - 20;
  };

  const getPriceFromY = (y: number) => {
    const clampedY = Math.max(20, Math.min(mainChartHeight - 20, y));
    const p = minPrice + ((mainChartHeight - 20 - clampedY) / (mainChartHeight - 40)) * priceRange;
    return Number(p.toFixed(digits));
  };

  const getX = (index: number) => index * (candleWidth + candleGap) + leftPadding;

  // Technical Indicator calculations
  const calculateEMA = (period: number) => {
    if (candles.length < period) return [];
    const k = 2 / (period + 1);
    let ema = candles[0].close;
    return candles.map((c) => {
      ema = c.close * k + ema * (1 - k);
      return ema;
    });
  };

  const ema9 = calculateEMA(9);
  const ema21 = calculateEMA(21);

  // RSI Calculation
  const calculateRSI = (period = 14) => {
    if (candles.length <= period) return [];
    const rsiValues: number[] = [];
    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const diff = candles[i].close - candles[i - 1].close;
      if (diff >= 0) gains += diff;
      else losses -= diff;
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;
    rsiValues.push(100 - 100 / (1 + (avgGain / (avgLoss || 1))));

    for (let i = period + 1; i < candles.length; i++) {
      const diff = candles[i].close - candles[i - 1].close;
      const gain = diff >= 0 ? diff : 0;
      const loss = diff < 0 ? -diff : 0;
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
      const rs = avgGain / (avgLoss || 1);
      rsiValues.push(100 - 100 / (1 + rs));
    }
    return rsiValues;
  };

  const rsi = calculateRSI(14);

  // Drawing event handlers
  const handleChartClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (activeDrawing === "none") return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const price = getPriceFromY(y);
    const candleIndex = Math.max(0, Math.min(candles.length - 1, Math.floor((x - leftPadding) / (candleWidth + candleGap))));
    const time = candles[candleIndex]?.time || "";

    if (!drawingStart) {
      if (activeDrawing === "horizontal") {
        // Single-click horizontal level
        const newEl: DrawingElement = {
          id: `draw-${Date.now()}`,
          type: "horizontal",
          x1: 0,
          y1: y,
          x2: rect.width - rightAxisWidth,
          y2: y,
          price1: price,
          price2: price,
          time1: time,
          time2: time,
          color: "#ffd27a",
        };
        setDrawings((prev) => [...prev, newEl]);
        setActiveDrawing("none");
      } else {
        // Start two-point drawing
        setDrawingStart({ x, y, price, time });
      }
    } else {
      // Finish two-point drawing
      const newEl: DrawingElement = {
        id: `draw-${Date.now()}`,
        type: activeDrawing,
        x1: drawingStart.x,
        y1: drawingStart.y,
        x2: x,
        y2: y,
        price1: drawingStart.price,
        price2: price,
        time1: drawingStart.time,
        time2: time,
        color: activeDrawing === "rr" ? "#16C784" : activeDrawing === "fibo" ? "#ffd27a" : "#E53935",
      };
      setDrawings((prev) => [...prev, newEl]);
      setDrawingStart(null);
      setActiveDrawing("none");
    }
  };

  const handleUndoDrawing = () => {
    setDrawings((prev) => prev.slice(0, prev.length - 1));
  };

  const handleClearDrawings = () => {
    setDrawings([]);
    setDrawingStart(null);
  };

  const totalChartWidth = Math.max(860, candles.length * (candleWidth + candleGap) + leftPadding + rightAxisWidth + 40);

  return (
    <div className="flex flex-col bg-[#080A0F] border border-[#242B38] rounded overflow-hidden select-none font-mono text-xs">
      {/* Precision Top Toolbar */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between border-b border-[#242B38] px-3 py-1.5 bg-[#10141D] gap-2">
          {/* Symbol, Expiry & Feed Status Badge */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display uppercase text-sm sm:text-base text-[#E8EDF5] tracking-tight">
                {symbol}
              </span>
              {cmeContract && (
                <span className="text-[10px] text-accent font-semibold">
                  [{cmeContract.exactContract} · {cmeContract.spec.exchange}]
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 tabular-nums">
              <span
                className={`font-semibold ${
                  currentInst.change >= 0 ? "text-trade-up" : "text-trade-down"
                }`}
              >
                {currentInst.price.toFixed(digits)}
              </span>
              <span
                className={`text-[10px] px-1 py-0.2 rounded ${
                  currentInst.change >= 0
                    ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                    : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                }`}
              >
                {currentInst.change >= 0 ? "+" : ""}
                {currentInst.changePercent}%
              </span>
            </div>

            {/* CME / Broker Feed Status Label */}
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase ${
                attribution.badgeLabel === "CME REAL-TIME" || attribution.badgeLabel === "BROKER LIVE"
                  ? "bg-trade-up/15 text-trade-up border border-trade-up/30"
                  : attribution.badgeLabel === "CME DELAYED" || attribution.badgeLabel === "SIMULATED"
                  ? "bg-trade-warn/15 text-trade-warn border border-trade-warn/30"
                  : "bg-[#151A24] text-[#8B95A7] border border-[#242B38]"
              }`}
            >
              <Radio className="w-2.5 h-2.5" />
              {attribution.badgeLabel}
            </span>
          </div>

          {/* Timeframe Switcher (includes 5s, 15s, 1m, 5m, 15m, 1h, 4h, 1D) */}
          <div className="flex items-center bg-[#151A24] p-0.5 rounded border border-[#242B38]">
            {["5s", "15s", "1m", "5m", "15m", "1h", "4h", "1D"].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-1.5 py-0.5 rounded text-[10px] transition-colors ${
                  timeframe === tf
                    ? "bg-accent text-white font-bold"
                    : "text-[#8B95A7] hover:text-[#E8EDF5]"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Chart Style Switcher */}
          <div className="flex items-center bg-[#151A24] p-0.5 rounded border border-[#242B38]">
            {[
              { id: "candle", label: "Candles" },
              { id: "heikin", label: "Heikin" },
              { id: "line", label: "Line" },
              { id: "area", label: "Area" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setChartType(t.id as any)}
                className={`px-1.5 py-0.5 rounded text-[10px] transition-colors ${
                  chartType === t.id
                    ? "bg-[#151A24] text-[#E8EDF5] font-semibold border border-[#242B38]"
                    : "text-[#8B95A7] hover:text-[#E8EDF5]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Indicators Toggle */}
          <div className="flex items-center gap-1 text-[10px]">
            <button
              onClick={() => setShowEMA9(!showEMA9)}
              className={`px-1.5 py-0.5 rounded border transition-colors ${
                showEMA9
                  ? "bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/40"
                  : "bg-[#151A24] text-[#8B95A7] border-[#242B38]"
              }`}
            >
              EMA 9
            </button>
            <button
              onClick={() => setShowEMA21(!showEMA21)}
              className={`px-1.5 py-0.5 rounded border transition-colors ${
                showEMA21
                  ? "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40"
                  : "bg-[#151A24] text-[#8B95A7] border-[#242B38]"
              }`}
            >
              EMA 21
            </button>
            <button
              onClick={() => setShowRSI(!showRSI)}
              className={`px-1.5 py-0.5 rounded border transition-colors ${
                showRSI
                  ? "bg-[#A855F7]/15 text-[#A855F7] border-[#A855F7]/40"
                  : "bg-[#151A24] text-[#8B95A7] border-[#242B38]"
              }`}
            >
              RSI
            </button>
          </div>

          {/* Direct Execution Buttons */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center bg-[#151A24] border border-[#242B38] rounded px-1.5 py-0.5">
              <span className="text-[10px] text-[#8B95A7] mr-1">Lots:</span>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="50"
                value={orderLots}
                onChange={(e) => setOrderLots(parseFloat(e.target.value) || 0.1)}
                className="w-10 bg-transparent text-[#E8EDF5] font-bold text-xs focus:outline-none tabular-nums"
              />
            </div>
            <button
              onClick={() => openPosition(symbol, "BUY", orderLots)}
              className="flex items-center gap-1 px-2.5 py-1 bg-trade-up hover:bg-[#16C784] text-[#080A0F] font-bold rounded text-xs transition-colors"
            >
              <TrendingUp className="w-3.5 h-3.5" /> BUY
            </button>
            <button
              onClick={() => openPosition(symbol, "SELL", orderLots)}
              className="flex items-center gap-1 px-2.5 py-1 bg-trade-down hover:bg-[#EA3943] text-white font-bold rounded text-xs transition-colors"
            >
              <TrendingDown className="w-3.5 h-3.5" /> SELL
            </button>
          </div>
        </div>
      )}

      {/* Drawing Toolbar Ribbon */}
      <div className="flex items-center justify-between px-3 py-1 bg-[#0B0E14] border-b border-[#242B38] text-[11px] overflow-x-auto">
        <div className="flex items-center gap-1 text-[#8B95A7]">
          <span className="text-[10px] uppercase font-bold text-[#8B95A7] mr-1">Tools:</span>
          {[
            { id: "none", label: "Pointer" },
            { id: "trendline", label: "Trendline" },
            { id: "horizontal", label: "Support / Res" },
            { id: "fibo", label: "Fibonacci" },
            { id: "rr", label: "Risk:Reward" },
            { id: "zone", label: "Order Block Zone" },
          ].map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                setActiveDrawing(tool.id as DrawingTool);
                setDrawingStart(null);
              }}
              className={`px-2 py-0.5 rounded transition-colors ${
                activeDrawing === tool.id
                  ? "bg-accent text-white font-bold"
                  : "hover:text-[#E8EDF5] hover:bg-[#151A24]"
              }`}
            >
              {tool.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[#8B95A7]">
          <div className="hidden lg:flex items-center gap-1.5 text-[10px] text-[#8B95A7] font-mono pr-2 border-r border-[#242B38]">
            <span className={`w-1.5 h-1.5 rounded-full ${attribution.isRealFeed ? "bg-trade-up" : "bg-trade-warn"}`}></span>
            <span>Feed: {attribution.providerName}</span>
          </div>

          {drawings.length > 0 && (
            <span className="hidden sm:inline text-[10px] text-trade-up font-bold">
              Saved ({drawings.length})
            </span>
          )}

          {drawings.length > 0 && (
            <>
              <button
                onClick={handleUndoDrawing}
                title="Undo last drawing"
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#151A24] text-[#8B95A7] hover:text-[#E8EDF5]"
              >
                <Undo2 className="w-3 h-3" />
                <span>Undo</span>
              </button>
              <button
                onClick={handleClearDrawings}
                title="Clear all drawings"
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#151A24] text-trade-down hover:bg-trade-down/20"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear ({drawings.length})</span>
              </button>
            </>
          )}
          {drawingStart && (
            <span className="text-accent text-[10px] animate-pulse">
              Click second point to finish {activeDrawing}...
            </span>
          )}
        </div>
      </div>

      {/* Main Canvas SVG Area */}
      <div
        className="relative w-full overflow-x-auto bg-[#080A0F]"
        style={{ height: `${height}px` }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const price = getPriceFromY(y);
          const candleIndex = Math.max(0, Math.min(candles.length - 1, Math.floor((x - leftPadding) / (candleWidth + candleGap))));
          const candle = candles[candleIndex] || candles[candles.length - 1];
          setCrosshairCoord({
            x,
            y,
            price,
            time: candle ? candle.time : "",
          });
        }}
        onMouseLeave={() => setCrosshairCoord(null)}
      >
        <svg
          className="w-full h-full cursor-crosshair"
          style={{ minWidth: `${totalChartWidth}px` }}
          onClick={handleChartClick}
        >
          {/* Horizontal Price Gridlines */}
          {[0.15, 0.35, 0.55, 0.75, 0.95].map((ratio, i) => {
            const p = minPrice + priceRange * ratio;
            const y = getY(p);
            return (
              <g key={i}>
                <line
                  x1="0"
                  y1={y}
                  x2={`calc(100% - ${rightAxisWidth}px)`}
                  y2={y}
                  stroke="rgba(243, 241, 234, 0.06)"
                  strokeDasharray="3 3"
                />
              </g>
            );
          })}

          {/* Volume Profile bars */}
          {candles.map((c, i) => {
            const x = getX(i);
            const isUp = c.close >= c.open;
            const volHeight = Math.min((c.volume / 1000) * 44, 48);
            const volY = mainChartHeight - volHeight;
            return (
              <rect
                key={`vol-${i}`}
                x={x}
                y={volY}
                width={candleWidth}
                height={volHeight}
                fill={isUp ? "rgba(47, 211, 138, 0.12)" : "rgba(255, 77, 58, 0.12)"}
              />
            );
          })}

          {/* Candlesticks Rendering */}
          {chartType === "candle" &&
            candles.map((c, i) => {
              const x = getX(i);
              const isUp = c.close >= c.open;
              const yOpen = getY(c.open);
              const yClose = getY(c.close);
              const yHigh = getY(c.high);
              const yLow = getY(c.low);
              const top = Math.min(yOpen, yClose);
              const bodyHeight = Math.max(Math.abs(yOpen - yClose), 1.5);
              const color = isUp ? "#16C784" : "#E53935";

              return (
                <g key={`candle-${i}`}>
                  <line
                    x1={x + candleWidth / 2}
                    y1={yHigh}
                    x2={x + candleWidth / 2}
                    y2={yLow}
                    stroke={color}
                    strokeWidth="1.2"
                  />
                  <rect
                    x={x}
                    y={top}
                    width={candleWidth}
                    height={bodyHeight}
                    fill={color}
                    rx="1"
                  />
                </g>
              );
            })}

          {/* Heikin-Ashi */}
          {chartType === "heikin" &&
            candles.map((c, i) => {
              const prev = i > 0 ? candles[i - 1] : c;
              const haClose = (c.open + c.high + c.low + c.close) / 4;
              const haOpen = (prev.open + prev.close) / 2;
              const haHigh = Math.max(c.high, haOpen, haClose);
              const haLow = Math.min(c.low, haOpen, haClose);
              const isUp = haClose >= haOpen;
              const x = getX(i);
              const yOpen = getY(haOpen);
              const yClose = getY(haClose);
              const yHigh = getY(haHigh);
              const yLow = getY(haLow);
              const top = Math.min(yOpen, yClose);
              const bodyHeight = Math.max(Math.abs(yOpen - yClose), 1.5);
              const color = isUp ? "#16C784" : "#E53935";

              return (
                <g key={`ha-${i}`}>
                  <line
                    x1={x + candleWidth / 2}
                    y1={yHigh}
                    x2={x + candleWidth / 2}
                    y2={yLow}
                    stroke={color}
                    strokeWidth="1.2"
                  />
                  <rect
                    x={x}
                    y={top}
                    width={candleWidth}
                    height={bodyHeight}
                    fill={color}
                    rx="1"
                  />
                </g>
              );
            })}

          {/* Line or Area Chart */}
          {(chartType === "line" || chartType === "area") && (
            <>
              {chartType === "area" && (
                <polygon
                  points={`
                    ${getX(0)},${mainChartHeight} 
                    ${candles.map((c, i) => `${getX(i) + candleWidth / 2},${getY(c.close)}`).join(" ")} 
                    ${getX(candles.length - 1) + candleWidth / 2},${mainChartHeight}
                  `}
                  fill="url(#area-gradient-thiru)"
                />
              )}
              <polyline
                points={candles
                  .map((c, i) => `${getX(i) + candleWidth / 2},${getY(c.close)}`)
                  .join(" ")}
                fill="none"
                stroke="#E53935"
                strokeWidth="2"
              />
              <defs>
                <linearGradient id="area-gradient-thiru" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E53935" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#E53935" stopOpacity="0.0" />
                </linearGradient>
              </defs>
            </>
          )}

          {/* EMA 9 */}
          {showEMA9 && ema9.length > 0 && (
            <polyline
              points={ema9
                .map((val, i) => `${getX(i) + candleWidth / 2},${getY(val)}`)
                .join(" ")}
              fill="none"
              stroke="#6aa8ff"
              strokeWidth="1.5"
            />
          )}

          {/* EMA 21 */}
          {showEMA21 && ema21.length > 0 && (
            <polyline
              points={ema21
                .map((val, i) => `${getX(i) + candleWidth / 2},${getY(val)}`)
                .join(" ")}
              fill="none"
              stroke="#ffd27a"
              strokeWidth="1.5"
            />
          )}

          {/* User Drawings Layer */}
          {drawings.map((d) => {
            if (d.type === "trendline") {
              return (
                <g key={d.id}>
                  <line
                    x1={d.x1}
                    y1={d.y1}
                    x2={d.x2}
                    y2={d.y2}
                    stroke={d.color || "#E53935"}
                    strokeWidth="2"
                  />
                  <circle cx={d.x1} cy={d.y1} r="3" fill="#E53935" />
                  <circle cx={d.x2} cy={d.y2} r="3" fill="#E53935" />
                </g>
              );
            }
            if (d.type === "horizontal") {
              return (
                <g key={d.id}>
                  <line
                    x1={0}
                    y1={d.y1}
                    x2={totalChartWidth - rightAxisWidth}
                    y2={d.y1}
                    stroke={d.color || "#ffd27a"}
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                  />
                  <rect
                    x={20}
                    y={d.y1 - 10}
                    width="80"
                    height="18"
                    fill="#1b1b22"
                    stroke="#ffd27a"
                    strokeWidth="1"
                    rx="2"
                  />
                  <text
                    x={26}
                    y={d.y1 + 3}
                    fill="#ffd27a"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    Level: {d.price1.toFixed(digits)}
                  </text>
                </g>
              );
            }
            if (d.type === "fibo") {
              const topY = Math.min(d.y1, d.y2);
              const botY = Math.max(d.y1, d.y2);
              const h = botY - topY;
              const fiboLevels = [
                { lvl: "0.0", ratio: 0, color: "#9a998f" },
                { lvl: "0.236", ratio: 0.236, color: "#6aa8ff" },
                { lvl: "0.382", ratio: 0.382, color: "#ffd27a" },
                { lvl: "0.500", ratio: 0.5, color: "#E53935" },
                { lvl: "0.618", ratio: 0.618, color: "#E53935" },
                { lvl: "0.786", ratio: 0.786, color: "#c084fc" },
                { lvl: "1.000", ratio: 1.0, color: "#9a998f" },
              ];
              return (
                <g key={d.id}>
                  {fiboLevels.map((fl, idx) => {
                    const y = topY + h * fl.ratio;
                    return (
                      <g key={idx}>
                        <line
                          x1={Math.min(d.x1, d.x2)}
                          y1={y}
                          x2={Math.max(d.x1, d.x2) + 120}
                          y2={y}
                          stroke={fl.color}
                          strokeWidth="1"
                          strokeDasharray="3 2"
                        />
                        <text
                          x={Math.max(d.x1, d.x2) + 124}
                          y={y + 3}
                          fill={fl.color}
                          fontSize="9"
                          fontWeight="600"
                        >
                          Fib {fl.lvl} ({getPriceFromY(y).toFixed(digits)})
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            }
            if (d.type === "rr") {
              const entryY = d.y1;
              const targetY = d.y2;
              const slDist = Math.abs(targetY - entryY) * 0.5;
              const slY = targetY < entryY ? entryY + slDist : entryY - slDist;
              const left = Math.min(d.x1, d.x2);
              const width = Math.max(Math.abs(d.x2 - d.x1), 100);
              const isLong = targetY < entryY;

              return (
                <g key={d.id}>
                  {/* Target TP Box */}
                  <rect
                    x={left}
                    y={isLong ? targetY : entryY}
                    width={width}
                    height={Math.abs(targetY - entryY)}
                    fill="rgba(47, 211, 138, 0.2)"
                    stroke="#16C784"
                    strokeWidth="1"
                  />
                  {/* Stop Loss Box */}
                  <rect
                    x={left}
                    y={isLong ? entryY : slY}
                    width={width}
                    height={slDist}
                    fill="rgba(255, 77, 58, 0.2)"
                    stroke="#E53935"
                    strokeWidth="1"
                  />
                  {/* R:R Label */}
                  <text
                    x={left + 8}
                    y={entryY - 4}
                    fill="#f3f1ea"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    R:R 1 : 2.0 | Entry: {d.price1.toFixed(digits)}
                  </text>
                </g>
              );
            }
            if (d.type === "zone") {
              const x = Math.min(d.x1, d.x2);
              const y = Math.min(d.y1, d.y2);
              const w = Math.abs(d.x2 - d.x1);
              const h = Math.abs(d.y2 - d.y1);
              return (
                <g key={d.id}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill="rgba(255, 59, 29, 0.15)"
                    stroke="#E53935"
                    strokeWidth="1"
                    strokeDasharray="4 2"
                  />
                  <text x={x + 6} y={y + 14} fill="#E53935" fontSize="9" fontWeight="bold">
                    FVG / Order Block Zone
                  </text>
                </g>
              );
            }
            return null;
          })}

          {/* Current Live Price Line */}
          {candles.length > 0 && (
            <g>
              <line
                x1="0"
                y1={getY(currentInst.price)}
                x2={`calc(100% - ${rightAxisWidth}px)`}
                y2={getY(currentInst.price)}
                stroke="#E53935"
                strokeWidth="1"
                strokeDasharray="4 2"
              />
            </g>
          )}

          {/* Right Price Scale Axis Background & Grid Labels */}
          <g transform={`translate(${totalChartWidth - rightAxisWidth}, 0)`}>
            <rect
              x="0"
              y="0"
              width={rightAxisWidth}
              height={mainChartHeight}
              fill="#0b0b0f"
              stroke="rgba(243, 241, 234, 0.12)"
              strokeWidth="1"
            />
            {[0.15, 0.35, 0.55, 0.75, 0.95].map((ratio, i) => {
              const p = minPrice + priceRange * ratio;
              const y = getY(p);
              return (
                <text
                  key={`axis-${i}`}
                  x="8"
                  y={y + 3}
                  fill="#9a998f"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {p.toFixed(digits)}
                </text>
              );
            })}

            {/* Current Price Gutter Flag */}
            <rect
              x="2"
              y={getY(currentInst.price) - 9}
              width={rightAxisWidth - 4}
              height="18"
              fill="#E53935"
              rx="2"
            />
            <text
              x="6"
              y={getY(currentInst.price) + 4}
              fill="#080A0F"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {currentInst.price.toFixed(digits)}
            </text>
          </g>

          {/* Crosshair Overlay */}
          {crosshairCoord && (
            <g>
              <line
                x1="0"
                y1={crosshairCoord.y}
                x2={`calc(100% - ${rightAxisWidth}px)`}
                y2={crosshairCoord.y}
                stroke="#9a998f"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
              <line
                x1={crosshairCoord.x}
                y1="0"
                x2={crosshairCoord.x}
                y2={mainChartHeight}
                stroke="#9a998f"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
            </g>
          )}

          {/* RSI Sub-Panel */}
          {showRSI && (
            <g transform={`translate(0, ${mainChartHeight + 10})`}>
              <line
                x1="0"
                y1="0"
                x2={`calc(100% - ${rightAxisWidth}px)`}
                y2="0"
                stroke="rgba(243,241,234,0.12)"
              />
              <text x="12" y="14" fill="#c084fc" fontSize="10" fontWeight="bold">
                RSI (14) — {rsi.length > 0 ? rsi[rsi.length - 1].toFixed(1) : 50}
              </text>
              {/* Overbought 70 (y = 34) & Oversold 30 (y = 66) */}
              <line
                x1="0"
                y1="34"
                x2={`calc(100% - ${rightAxisWidth}px)`}
                y2="34"
                stroke="rgba(243,241,234,0.08)"
                strokeDasharray="3 3"
              />
              <line
                x1="0"
                y1="66"
                x2={`calc(100% - ${rightAxisWidth}px)`}
                y2="66"
                stroke="rgba(243,241,234,0.08)"
                strokeDasharray="3 3"
              />
              <text x="12" y="36" fill="#9a998f" fontSize="8">
                70
              </text>
              <text x="12" y="68" fill="#9a998f" fontSize="8">
                30
              </text>
              {/* RSI Polyline */}
              {rsi.length > 0 && (
                <polyline
                  points={rsi
                    .map((val, i) => {
                      const x = getX(i + 14) + candleWidth / 2;
                      const y = 90 - (val / 100) * 80;
                      return `${x},${y}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke="#c084fc"
                  strokeWidth="1.5"
                />
              )}
            </g>
          )}
        </svg>

        {/* Floating Crosshair Readout Badge */}
        {crosshairCoord && (
          <div
            className="absolute pointer-events-none bg-[#14141a] border border-line-strong text-text px-2 py-1 rounded-sm text-[10px] font-mono shadow-2xl tabular-nums"
            style={{ left: `${Math.min(crosshairCoord.x + 12, totalChartWidth - 180)}px`, top: `${Math.max(10, crosshairCoord.y - 28)}px` }}
          >
            Price: {crosshairCoord.price} | Time: {crosshairCoord.time}
          </div>
        )}
      </div>

      {/* Footer Info Strip */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#080A0F] border-t border-line text-[11px] text-muted font-mono">
        <div className="flex items-center gap-4">
          <span>O: {candles[candles.length - 1]?.open.toFixed(digits)}</span>
          <span>H: {candles[candles.length - 1]?.high.toFixed(digits)}</span>
          <span>L: {candles[candles.length - 1]?.low.toFixed(digits)}</span>
          <span>C: {candles[candles.length - 1]?.close.toFixed(digits)}</span>
          <span>Vol: {candles[candles.length - 1]?.volume}</span>
        </div>
        <div className="flex items-center gap-2 text-muted">
          <span>UTC+00:00</span>
          <span>Hairline Precision v2.4</span>
        </div>
      </div>
    </div>
  );
}
