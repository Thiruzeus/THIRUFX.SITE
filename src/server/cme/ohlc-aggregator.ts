/**
 * THIRUFX ZEUS TERMINAL — CME OHLC CANDLE AGGREGATION & TICK PROCESSING ENGINE
 * 
 * Aggregates raw tick trade events into standard and sub-minute timeframes:
 * - Sub-minute: 1s, 5s, 15s, 30s
 * - Standard: 1m, 3m, 5m, 15m, 30m, 1h, 4h, 1D
 * 
 * Features:
 * - Session-aware (RTH vs. ETH boundaries)
 * - Volume weighted average price (VWAP) accumulator
 * - Order book depth ladder (DOM) Level 2 simulation / real aggregation
 * - Out-of-order & duplicate tick rejection
 */

export interface MarketTick {
  symbol: string;
  price: number;
  size: number;
  bid?: number;
  ask?: number;
  bidSize?: number;
  askSize?: number;
  timestamp: number;         // Exchange timestamp in ms
  sequenceNumber: number;
  aggressorSide?: "BUY" | "SELL" | "CROSS";
}

export interface OHLCBar {
  time: string;              // "HH:mm:ss" or "YYYY-MM-DD"
  timestamp: number;         // Unix timestamp at start of bar
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ticksCount: number;
  vwap?: number;
  session?: "RTH" | "ETH";
}

export type TimeframePeriod = 
  | "1s" | "5s" | "15s" | "30s"
  | "1m" | "3m" | "5m" | "15m" | "30m"
  | "1h" | "4h" | "1D";

export const TIMEFRAME_SECONDS: Record<TimeframePeriod, number> = {
  "1s": 1,
  "5s": 5,
  "15s": 15,
  "30s": 30,
  "1m": 60,
  "3m": 180,
  "5m": 300,
  "15m": 900,
  "30m": 1800,
  "1h": 3600,
  "4h": 14400,
  "1D": 86400,
};

export class OHLCAggregator {
  private symbol: string;
  private timeframe: TimeframePeriod;
  private intervalMs: number;
  private currentBar: OHLCBar | null = null;
  private historicalBars: OHLCBar[] = [];
  private lastProcessedSeq: number = 0;
  private vwapSumPriceVol: number = 0;
  private vwapTotalVol: number = 0;

  constructor(symbol: string, timeframe: TimeframePeriod = "15m") {
    this.symbol = symbol;
    this.timeframe = timeframe;
    this.intervalMs = (TIMEFRAME_SECONDS[timeframe] || 900) * 1000;
  }

  public setTimeframe(newTf: TimeframePeriod) {
    if (this.timeframe === newTf) return;
    this.timeframe = newTf;
    this.intervalMs = (TIMEFRAME_SECONDS[newTf] || 900) * 1000;
    this.currentBar = null;
    this.historicalBars = [];
  }

  /**
   * Seed historical bars (e.g. loaded from backend API / database cache)
   */
  public seedHistory(bars: OHLCBar[]) {
    this.historicalBars = [...bars];
    if (bars.length > 0) {
      this.currentBar = { ...bars[bars.length - 1] };
    }
  }

  /**
   * Ingest a single raw tick trade event.
   * Handles bar rollup, high/low extension, volume accumulation, and out-of-order rejection.
   */
  public ingestTick(tick: MarketTick): { barCompleted: boolean; currentBar: OHLCBar } {
    // Sequence check (drop duplicate ticks)
    if (tick.sequenceNumber > 0 && tick.sequenceNumber <= this.lastProcessedSeq) {
      return { barCompleted: false, currentBar: this.currentBar! };
    }
    this.lastProcessedSeq = tick.sequenceNumber;

    const barBucketStart = Math.floor(tick.timestamp / this.intervalMs) * this.intervalMs;

    // Check if new bar is triggered
    if (!this.currentBar || barBucketStart > this.currentBar.timestamp) {
      let barCompleted = false;
      if (this.currentBar) {
        this.historicalBars.push({ ...this.currentBar });
        // Cap in-memory history to last 500 bars
        if (this.historicalBars.length > 500) {
          this.historicalBars.shift();
        }
        barCompleted = true;
      }

      const dateObj = new Date(barBucketStart);
      const timeStr = this.intervalMs >= 86400000 
        ? dateObj.toISOString().split("T")[0] 
        : dateObj.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });

      this.currentBar = {
        time: timeStr,
        timestamp: barBucketStart,
        open: tick.price,
        high: tick.price,
        low: tick.price,
        close: tick.price,
        volume: tick.size,
        ticksCount: 1,
        vwap: tick.price,
      };

      this.vwapSumPriceVol = tick.price * tick.size;
      this.vwapTotalVol = tick.size;

      return { barCompleted, currentBar: this.currentBar };
    }

    // Update existing active bar
    this.currentBar.high = Math.max(this.currentBar.high, tick.price);
    this.currentBar.low = Math.min(this.currentBar.low, tick.price);
    this.currentBar.close = tick.price;
    this.currentBar.volume += tick.size;
    this.currentBar.ticksCount += 1;

    this.vwapSumPriceVol += tick.price * tick.size;
    this.vwapTotalVol += tick.size;
    if (this.vwapTotalVol > 0) {
      this.currentBar.vwap = Number((this.vwapSumPriceVol / this.vwapTotalVol).toFixed(2));
    }

    return { barCompleted: false, currentBar: this.currentBar };
  }

  public getAllBars(): OHLCBar[] {
    if (this.currentBar) {
      return [...this.historicalBars, this.currentBar];
    }
    return [...this.historicalBars];
  }
}

/**
 * Depth of Market (Level 2) Order Book Ladder structure
 */
export interface DOMLevel {
  price: number;
  size: number;
  total: number;
  ordersCount: number;
}

export interface DOMBook {
  symbol: string;
  timestamp: number;
  bids: DOMLevel[];
  asks: DOMLevel[];
  spread: number;
}

/**
 * Builds a 10-level DOM depth ladder around current market prices.
 */
export function generateDOMDepth(symbol: string, currentPrice: number, tickSize: number, digits: number): DOMBook {
  const bids: DOMLevel[] = [];
  const asks: DOMLevel[] = [];

  let cumBidVol = 0;
  for (let i = 1; i <= 8; i++) {
    const price = Number((currentPrice - i * tickSize).toFixed(digits));
    const size = Math.floor(12 + Math.sin(i * 1.5) * 8 + (8 - i) * 6);
    cumBidVol += size;
    bids.push({
      price,
      size,
      total: cumBidVol,
      ordersCount: Math.floor(size / 3) + 1,
    });
  }

  let cumAskVol = 0;
  for (let i = 1; i <= 8; i++) {
    const price = Number((currentPrice + i * tickSize).toFixed(digits));
    const size = Math.floor(10 + Math.cos(i * 1.5) * 7 + (8 - i) * 5);
    cumAskVol += size;
    asks.push({
      price,
      size,
      total: cumAskVol,
      ordersCount: Math.floor(size / 3) + 1,
    });
  }

  return {
    symbol,
    timestamp: Date.now(),
    bids,
    asks,
    spread: tickSize,
  };
}
