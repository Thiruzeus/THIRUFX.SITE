"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePlatform } from "@/context/PlatformContext";
import {
  TrendingUp,
  TrendingDown,
  Maximize2,
  Settings,
  Layers,
  Crosshair,
  RotateCcw,
  Plus,
  Minus,
  Eye,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";

interface Candle {
  time: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export default function InteractiveChartEngine({
  symbol = "EURUSD",
  height = 540,
  showControls = true,
}: {
  symbol?: string;
  height?: number;
  showControls?: boolean;
}) {
  const { instruments, openPosition } = usePlatform();
  const currentInst = instruments.find((i) => i.symbol === symbol) || instruments[0];
  const digits = currentInst.digits || 5;

  const [timeframe, setTimeframe] = useState<string>("15m");
  const [chartType, setChartType] = useState<"candle" | "heikin" | "line" | "area" | "bar">("candle");
  const [candles, setCandles] = useState<Candle[]>([]);

  // Indicators toggle
  const [showEMA9, setShowEMA9] = useState(true);
  const [showEMA21, setShowEMA21] = useState(true);
  const [showBB, setShowBB] = useState(false);
  const [showVWAP, setShowVWAP] = useState(false);
  const [showRSI, setShowRSI] = useState(true);
  const [activeDrawing, setActiveDrawing] = useState<"none" | "trendline" | "horizontal" | "fibo" | "rr">("none");

  // Mouse crosshair coordinates
  const [crosshairCoord, setCrosshairCoord] = useState<{ x: number; y: number; price: number; time: string } | null>(null);

  // Quick order modal / panel
  const [orderLots, setOrderLots] = useState(1.0);

  // Generate initial historical data
  useEffect(() => {
    const basePrice = currentInst.price || 1.0850;
    const initialCandles: Candle[] = [];
    const count = 48;
    let lastClose = basePrice - 0.0040;

    const now = Date.now();
    for (let i = count; i >= 0; i--) {
      const timeMs = now - i * 15 * 60 * 1000;
      const date = new Date(timeMs);
      const timeStr = `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;

      const change = (Math.sin(i * 0.4) + (Math.random() - 0.48) * 2) * (basePrice * 0.0008);
      const open = lastClose;
      const close = Number((open + change).toFixed(digits));
      const high = Number((Math.max(open, close) + Math.random() * (basePrice * 0.0005)).toFixed(digits));
      const low = Number((Math.min(open, close) - Math.random() * (basePrice * 0.0005)).toFixed(digits));
      const volume = Math.floor(100 + Math.random() * 900);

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

  // Live tick updates to the latest candle
  useEffect(() => {
    if (candles.length === 0) return;
    setCandles((prev) => {
      if (prev.length === 0) return prev;
      const last = { ...prev[prev.length - 1] };
      const cur = currentInst.price;
      last.close = cur;
      last.high = Math.max(last.high, cur);
      last.low = Math.min(last.low, cur);
      last.volume += Math.floor(Math.random() * 5);
      return [...prev.slice(0, prev.length - 1), last];
    });
  }, [currentInst.price]);

  // Chart calculation metrics
  const minPrice = candles.length > 0 ? Math.min(...candles.map((c) => c.low)) : 1.08;
  const maxPrice = candles.length > 0 ? Math.max(...candles.map((c) => c.high)) : 1.09;
  const priceRange = maxPrice - minPrice || 0.0001;

  // Convert price to Y pixel
  const mainChartHeight = showRSI ? height - 120 : height - 40;
  const getY = (price: number) => {
    return mainChartHeight - ((price - minPrice) / priceRange) * (mainChartHeight - 40) - 20;
  };

  // Convert candle index to X pixel
  const candleWidth = 14;
  const candleGap = 6;
  const getX = (index: number) => index * (candleWidth + candleGap) + 40;

  // EMA calculations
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

  // RSI calculation
  const calculateRSI = (period = 14) => {
    if (candles.length < period) return [];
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

  return (
    <div className="flex flex-col bg-[#090d15] border border-line rounded-lg overflow-hidden select-none">
      {/* Top Chart Toolbar */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between border-b border-line px-3 py-2 bg-[#0c111c] gap-2 text-xs">
          {/* Symbol & Price badge */}
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-white text-sm tracking-wide">
              {symbol}
            </span>
            <div className="flex items-center gap-1.5 font-mono">
              <span
                className={`font-semibold ${
                  currentInst.change >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {currentInst.price.toFixed(digits)}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded ${
                  currentInst.change >= 0
                    ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60"
                    : "bg-rose-950/60 text-rose-400 border border-rose-800/60"
                }`}
              >
                {currentInst.change >= 0 ? "+" : ""}
                {currentInst.changePercent}%
              </span>
            </div>
          </div>

          {/* Timeframes */}
          <div className="flex items-center bg-[#131926] p-0.5 rounded border border-line">
            {["1m", "5m", "15m", "1h", "4h", "1D"].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors ${
                  timeframe === tf
                    ? "bg-sky-600 text-white font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Chart Style Switcher */}
          <div className="flex items-center bg-[#131926] p-0.5 rounded border border-line">
            {[
              { id: "candle", label: "Candles" },
              { id: "heikin", label: "Heikin Ashi" },
              { id: "line", label: "Line" },
              { id: "area", label: "Area" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setChartType(t.id as any)}
                className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                  chartType === t.id
                    ? "bg-slate-700 text-white font-medium"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Indicators Toggle */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <button
              onClick={() => setShowEMA9(!showEMA9)}
              className={`px-2 py-0.5 rounded border transition-colors ${
                showEMA9
                  ? "bg-cyan-950 text-cyan-300 border-cyan-700"
                  : "bg-slate-900 text-slate-500 border-slate-800"
              }`}
            >
              EMA 9
            </button>
            <button
              onClick={() => setShowEMA21(!showEMA21)}
              className={`px-2 py-0.5 rounded border transition-colors ${
                showEMA21
                  ? "bg-amber-950 text-amber-300 border-amber-700"
                  : "bg-slate-900 text-slate-500 border-slate-800"
              }`}
            >
              EMA 21
            </button>
            <button
              onClick={() => setShowRSI(!showRSI)}
              className={`px-2 py-0.5 rounded border transition-colors ${
                showRSI
                  ? "bg-purple-950 text-purple-300 border-purple-700"
                  : "bg-slate-900 text-slate-500 border-slate-800"
              }`}
            >
              RSI (14)
            </button>
          </div>

          {/* Direct Execution Buttons */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#131926] border border-line rounded px-2 py-0.5">
              <span className="text-[10px] text-slate-400 mr-1.5">Lots:</span>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="50"
                value={orderLots}
                onChange={(e) => setOrderLots(parseFloat(e.target.value) || 0.1)}
                className="w-12 bg-transparent text-white font-mono text-xs focus:outline-none"
              />
            </div>
            <button
              onClick={() => openPosition(symbol, "BUY", orderLots)}
              className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs shadow-sm shadow-emerald-700/30 transition-colors"
            >
              <TrendingUp className="w-3.5 h-3.5" /> BUY
            </button>
            <button
              onClick={() => openPosition(symbol, "SELL", orderLots)}
              className="flex items-center gap-1 px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded text-xs shadow-sm shadow-rose-700/30 transition-colors"
            >
              <TrendingDown className="w-3.5 h-3.5" /> SELL
            </button>
          </div>
        </div>
      )}

      {/* Main SVG/Canvas Chart Canvas Area */}
      <div
        className="relative w-full overflow-x-auto bg-[#07090e]"
        style={{ height: `${height}px` }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const price = maxPrice - (y / mainChartHeight) * priceRange;
          const candleIndex = Math.floor((x - 40) / (candleWidth + candleGap));
          const candle = candles[candleIndex] || candles[candles.length - 1];
          setCrosshairCoord({
            x,
            y,
            price: Number(price.toFixed(digits)),
            time: candle ? candle.time : "",
          });
        }}
        onMouseLeave={() => setCrosshairCoord(null)}
      >
        <svg
          className="w-full h-full"
          style={{ minWidth: `${candles.length * (candleWidth + candleGap) + 120}px` }}
        >
          {/* Horizontal Gridlines */}
          {[0.2, 0.4, 0.6, 0.8].map((ratio, i) => {
            const p = minPrice + priceRange * ratio;
            const y = getY(p);
            return (
              <g key={i}>
                <line
                  x1="0"
                  y1={y}
                  x2="100%"
                  y2={y}
                  stroke="rgba(255,255,255,0.05)"
                  strokeDasharray="3 3"
                />
                <text
                  x="10"
                  y={y - 4}
                  fill="#475569"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {p.toFixed(digits)}
                </text>
              </g>
            );
          })}

          {/* Volume bars in lower area of main chart */}
          {candles.map((c, i) => {
            const x = getX(i);
            const isUp = c.close >= c.open;
            const volHeight = Math.min((c.volume / 1000) * 40, 50);
            const volY = mainChartHeight - volHeight;
            return (
              <rect
                key={`vol-${i}`}
                x={x}
                y={volY}
                width={candleWidth}
                height={volHeight}
                fill={isUp ? "rgba(16, 185, 129, 0.15)" : "rgba(244, 63, 94, 0.15)"}
              />
            );
          })}

          {/* Candlesticks / Bars / Lines */}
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

              return (
                <g key={`candle-${i}`}>
                  {/* Wick */}
                  <line
                    x1={x + candleWidth / 2}
                    y1={yHigh}
                    x2={x + candleWidth / 2}
                    y2={yLow}
                    stroke={isUp ? "#10b981" : "#f43f5e"}
                    strokeWidth="1.2"
                  />
                  {/* Body */}
                  <rect
                    x={x}
                    y={top}
                    width={candleWidth}
                    height={bodyHeight}
                    fill={isUp ? "#10b981" : "#f43f5e"}
                    rx="1"
                  />
                </g>
              );
            })}

          {/* Heikin-Ashi option */}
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

              return (
                <g key={`ha-${i}`}>
                  <line
                    x1={x + candleWidth / 2}
                    y1={yHigh}
                    x2={x + candleWidth / 2}
                    y2={yLow}
                    stroke={isUp ? "#34d399" : "#fb7185"}
                    strokeWidth="1.2"
                  />
                  <rect
                    x={x}
                    y={top}
                    width={candleWidth}
                    height={bodyHeight}
                    fill={isUp ? "#34d399" : "#fb7185"}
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
                  fill="url(#area-gradient)"
                />
              )}
              <polyline
                points={candles
                  .map((c, i) => `${getX(i) + candleWidth / 2},${getY(c.close)}`)
                  .join(" ")}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
              />
              <defs>
                <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
                </linearGradient>
              </defs>
            </>
          )}

          {/* EMA 9 Line */}
          {showEMA9 && ema9.length > 0 && (
            <polyline
              points={ema9
                .map((val, i) => `${getX(i) + candleWidth / 2},${getY(val)}`)
                .join(" ")}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="1.5"
            />
          )}

          {/* EMA 21 Line */}
          {showEMA21 && ema21.length > 0 && (
            <polyline
              points={ema21
                .map((val, i) => `${getX(i) + candleWidth / 2},${getY(val)}`)
                .join(" ")}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />
          )}

          {/* Current Live Price Line & Tag */}
          {candles.length > 0 && (
            <g>
              <line
                x1="0"
                y1={getY(currentInst.price)}
                x2="100%"
                y2={getY(currentInst.price)}
                stroke="#38bdf8"
                strokeWidth="1"
                strokeDasharray="4 2"
              />
              <rect
                x={getX(candles.length - 1) + 20}
                y={getY(currentInst.price) - 10}
                width="72"
                height="20"
                fill="#0284c7"
                rx="2"
              />
              <text
                x={getX(candles.length - 1) + 26}
                y={getY(currentInst.price) + 4}
                fill="#ffffff"
                fontSize="10"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {currentInst.price.toFixed(digits)}
              </text>
            </g>
          )}

          {/* Crosshair Overlay */}
          {crosshairCoord && (
            <g>
              <line
                x1="0"
                y1={crosshairCoord.y}
                x2="100%"
                y2={crosshairCoord.y}
                stroke="#94a3b8"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
              <line
                x1={crosshairCoord.x}
                y1="0"
                x2={crosshairCoord.x}
                y2={mainChartHeight}
                stroke="#94a3b8"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
            </g>
          )}

          {/* RSI Sub-Chart Panel */}
          {showRSI && (
            <g transform={`translate(0, ${mainChartHeight + 10})`}>
              <line x1="0" y1="0" x2="100%" y2="0" stroke="rgba(255,255,255,0.1)" />
              <text x="12" y="14" fill="#a855f7" fontSize="10" fontWeight="bold">
                RSI (14) - {rsi.length > 0 ? rsi[rsi.length - 1].toFixed(1) : 50}
              </text>
              {/* 70 overbought and 30 oversold bands */}
              <line
                x1="0"
                y1="30"
                x2="100%"
                y2="30"
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="2 2"
              />
              <line
                x1="0"
                y1="70"
                x2="100%"
                y2="70"
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="2 2"
              />
              <text x="10" y="32" fill="#64748b" fontSize="8">
                70
              </text>
              <text x="10" y="72" fill="#64748b" fontSize="8">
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
            className="absolute pointer-events-none bg-slate-900 border border-sky-500/50 text-white px-2 py-1 rounded text-[10px] font-mono shadow-lg"
            style={{ left: `${crosshairCoord.x + 12}px`, top: `${crosshairCoord.y - 25}px` }}
          >
            Price: {crosshairCoord.price} | Time: {crosshairCoord.time}
          </div>
        )}
      </div>

      {/* Chart Footer Info Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#090d15] border-t border-line text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-4">
          <span>O: {candles[candles.length - 1]?.open.toFixed(digits)}</span>
          <span>H: {candles[candles.length - 1]?.high.toFixed(digits)}</span>
          <span>L: {candles[candles.length - 1]?.low.toFixed(digits)}</span>
          <span>C: {candles[candles.length - 1]?.close.toFixed(digits)}</span>
          <span>Vol: {candles[candles.length - 1]?.volume}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <span>UTC+00:00</span>
          <span>% log auto</span>
        </div>
      </div>
    </div>
  );
}
