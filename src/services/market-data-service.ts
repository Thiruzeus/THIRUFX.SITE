/**
 * THIRUFX ZEUS TERMINAL — MARKET DATA ENGINE & PIPELINE
 *
 * Powered by BiQuote REST + SignalR real-time hub (https://biquote.io).
 * Strict data-integrity architecture:
 * - Zero random walks, zero fake ticks, zero fabricated Level 2 depth
 * - Zero fabricated aggressor side on L1 tick streams
 * - Proper UTC chronological sorting, deduplication, and in-place live bar updates
 * - Preserves provider, source, timestamp, quoteAge, marketState, and stale status
 */

import {
  biQuoteProvider,
  BiQuoteInterval,
  BiQuoteSymbolMeta,
  DataStatus,
  mapTimeframeToBiQuoteInterval,
  NormalizedQuote,
} from "./biquote-provider";

export interface CandleData {
  time: number; // Unix timestamp in seconds (UTC) for lightweight-charts
  timestamp: number; // Unix timestamp in ms
  timeStr: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  tickVolume?: number;
  isOpen?: boolean;
  source?: string;
}

export interface OrderBookLevel {
  price: number;
  size: number;
  total: number;
}

export interface OrderBookData {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  spread: number | null;
  bestBid: number | null;
  bestAsk: number | null;
  lastPrice: number | null;
  isRealFeed: boolean;
  provider: string;
  status: "LIVE" | "LEVEL_2_UNAVAILABLE" | "DISCONNECTED";
  reason?: string;
}

/**
 * Modular Market Depth (Level 2) Provider Adapter interface.
 * Implement this interface when connecting an authorized L2 depth feed.
 */
export interface IMarketDepthAdapter {
  id: string;
  name: string;
  supportsSymbol(symbol: string): boolean;
  fetchDepth(symbol: string): Promise<OrderBookData>;
  subscribeDepth(symbol: string, onBook: (book: OrderBookData) => void): () => void;
}

export interface TickEventRecord {
  id: string;
  time: string;
  timestamp: number;
  price: number | null;
  bid: number | null;
  ask: number | null;
  spread: number | null;
  size: number | null; // null when unavailable from L1 feed
  aggressor: "UNAVAILABLE"; // L1 quote feeds do not expose trade aggressor
  source: string;
}

export interface SymbolTickerInfo {
  symbol: string;
  description: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: string;
  bid: number;
  ask: number;
  spread: number;
  provider: string;
  source: string;
  exchange: string;
  timestamp: string | null;
  quoteAgeSeconds: number | null;
  marketState: "open" | "closed" | "unknown";
  stale: boolean;
  status: DataStatus;
  lastUpdated: number;
  isIndicative: true;
}

export const TIMEFRAME_SECONDS_MAP: Record<string, number> = {
  "5s": 5,
  "1m": 60,
  "5m": 300,
  "15m": 900,
  "30m": 1800,
  "1h": 3600,
  "4h": 14400,
  "1D": 86400,
};

function formatUtcTimeStr(ms: number, intervalSec: number): string {
  const d = new Date(ms);
  if (intervalSec >= 86400) {
    return d.toISOString().split("T")[0];
  }
  return d.toISOString().slice(11, 19);
}

function getBucketStartSec(timestampMs: number, intervalSec: number): number {
  const sec = Math.floor(timestampMs / 1000);
  return Math.floor(sec / intervalSec) * intervalSec;
}

function quoteToTickerInfo(q: NormalizedQuote): SymbolTickerInfo {
  return {
    symbol: q.symbol,
    description: q.description,
    price: q.mid ?? q.bid ?? q.ask ?? 0,
    change: q.change ?? 0,
    changePercent: q.changePercent ?? 0,
    high: q.high ?? 0,
    low: q.low ?? 0,
    volume: q.volume !== null ? String(q.volume) : "--",
    bid: q.bid ?? 0,
    ask: q.ask ?? 0,
    spread: q.spread ?? 0,
    provider: q.provider,
    source: q.source,
    exchange: q.exchange,
    timestamp: q.timestamp,
    quoteAgeSeconds: q.quoteAgeSeconds,
    marketState: q.marketState,
    stale: q.stale,
    status: q.dataStatus,
    lastUpdated: q.receivedAt,
    isIndicative: true,
  };
}

class MarketDataService {
  private tickerSubscribers: Set<(tickers: Record<string, SymbolTickerInfo>) => void> =
    new Set();
  private cachedTickers: Record<string, SymbolTickerInfo> = {};
  private candleCache: Map<string, { fetchedAt: number; candles: CandleData[] }> =
    new Map();
  private l2Adapters: IMarketDepthAdapter[] = [];
  private watchedSymbols: Set<string> = new Set([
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
  ]);
  private unsubWatched: (() => void) | null = null;
  private initialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    biQuoteProvider.onBatchQuotes((quoteMap) => {
      const updated: Record<string, SymbolTickerInfo> = { ...this.cachedTickers };
      for (const [sym, norm] of Object.entries(quoteMap)) {
        updated[sym] = quoteToTickerInfo(norm);
      }
      this.cachedTickers = updated;
      this.tickerSubscribers.forEach((cb) => {
        try {
          cb(this.cachedTickers);
        } catch {}
      });
    });

    // Bootstrap catalogue, initial batch quotes, and single SignalR connection
    this.bootstrap();
  }

  private async bootstrap() {
    try {
      await biQuoteProvider.getSymbolsCatalogue({ quotedWithinDays: 7 });
    } catch {}
    await this.syncWatchedSubscriptions();
    await this.refreshTickers();
  }

  private async syncWatchedSubscriptions() {
    const syms = Array.from(this.watchedSymbols);
    const prevUnsub = this.unsubWatched;
    try {
      this.unsubWatched = await biQuoteProvider.subscribeSymbols(syms);
    } finally {
      if (prevUnsub) prevUnsub();
    }
  }

  public async ensureSymbolsSubscribed(symbols: string[]): Promise<void> {
    let added = false;
    for (const s of symbols) {
      const upper = s.toUpperCase().trim();
      if (upper && !this.watchedSymbols.has(upper)) {
        this.watchedSymbols.add(upper);
        added = true;
      }
    }
    if (added) {
      await this.syncWatchedSubscriptions();
      try {
        await biQuoteProvider.getLatestBatch(symbols, true);
      } catch {}
    }
  }

  public registerL2Adapter(adapter: IMarketDepthAdapter) {
    this.l2Adapters = [
      ...this.l2Adapters.filter((a) => a.id !== adapter.id),
      adapter,
    ];
  }

  public getL2Adapters(): IMarketDepthAdapter[] {
    return this.l2Adapters;
  }

  public async fetchCatalogue(forceRefresh = false): Promise<BiQuoteSymbolMeta[]> {
    return biQuoteProvider.getSymbolsCatalogue({ quotedWithinDays: 7, forceRefresh });
  }

  public async searchCatalogue(query: string, liveOnly = false): Promise<BiQuoteSymbolMeta[]> {
    return biQuoteProvider.searchSymbols(query, liveOnly, 50);
  }

  /**
   * Fetches historical OHLC candles from BiQuote (or builds initial 5s bars from tick history).
   */
  public async fetchCandles(
    symbol: string,
    timeframe: string = "15m",
    limit: number = 300,
    toIso?: string
  ): Promise<{
    candles: CandleData[];
    error?: string;
    status: DataStatus;
    hasMore?: boolean;
  }> {
    const upper = symbol.toUpperCase().trim();
    const cacheKey = `${upper}|${timeframe}`;

    // Tick-aggregated 5s interval built exclusively from genuine BiQuote tick history
    if (timeframe === "5s") {
      try {
        const ticks = await biQuoteProvider.getTickHistory(upper, 500);
        const valid = ticks
          .filter((t) => t.timestampMs !== null && t.mid !== null)
          .sort((a, b) => (a.timestampMs || 0) - (b.timestampMs || 0));

        const buckets = new Map<number, CandleData>();
        for (const t of valid) {
          const price = t.mid!;
          const bucketSec = getBucketStartSec(t.timestampMs!, 5);
          const existing = buckets.get(bucketSec);
          if (!existing) {
            buckets.set(bucketSec, {
              time: bucketSec,
              timestamp: bucketSec * 1000,
              timeStr: formatUtcTimeStr(bucketSec * 1000, 5),
              open: price,
              high: price,
              low: price,
              close: price,
              volume: 0,
              tickVolume: 1,
              isOpen: false,
              source: t.source,
            });
          } else {
            existing.high = Math.max(existing.high, price);
            existing.low = Math.min(existing.low, price);
            existing.close = price;
            existing.tickVolume = (existing.tickVolume || 0) + 1;
          }
        }
        const sorted = Array.from(buckets.values()).sort((a, b) => a.time - b.time);
        if (sorted.length > 0) sorted[sorted.length - 1].isOpen = true;
        const quote = this.cachedTickers[upper];
        return {
          candles: sorted,
          status: quote?.status || (sorted.length > 0 ? "LIVE" : "UNAVAILABLE"),
          hasMore: false,
        };
      } catch (e: any) {
        return {
          candles: [],
          error: e?.message || "Failed to load tick history for 5s aggregation",
          status: "DISCONNECTED",
          hasMore: false,
        };
      }
    }

    const interval = mapTimeframeToBiQuoteInterval(timeframe);
    if (!interval) {
      return {
        candles: [],
        error: `Unsupported timeframe "${timeframe}". BiQuote supports 1m, 5m, 15m, 30m, 1h, 4h, 1D (plus session 5s tick-aggregation).`,
        status: "UNAVAILABLE",
        hasMore: false,
      };
    }

    if (!toIso) {
      const cached = this.candleCache.get(cacheKey);
      if (cached && Date.now() - cached.fetchedAt < 15_000 && cached.candles.length > 0) {
        const snap = biQuoteProvider.getConnectionSnapshot();
        const quote = biQuoteProvider.getCachedQuote(upper);
        const st: DataStatus =
          snap.status === "DISCONNECTED" || snap.status === "ERROR"
            ? "DISCONNECTED"
            : quote?.dataStatus || "LIVE";
        return { candles: cached.candles, status: st, hasMore: true };
      }
    }

    try {
      const [ohlcRes, quoteRes] = await Promise.allSettled([
        biQuoteProvider.getOHLC(upper, interval, limit, undefined, toIso),
        toIso ? Promise.resolve(null) : biQuoteProvider.getLatestQuote(upper, true),
      ]);

      if (ohlcRes.status === "rejected") {
        throw ohlcRes.reason;
      }

      const rawBars = ohlcRes.value.bars || [];
      const intervalSec = TIMEFRAME_SECONDS_MAP[timeframe] || 900;
      const dedup = new Map<number, CandleData>();

      for (const b of rawBars) {
        const ms = Date.parse(b.openTime);
        if (!Number.isFinite(ms)) continue;
        const sec = Math.floor(ms / 1000);
        dedup.set(sec, {
          time: sec,
          timestamp: ms,
          timeStr: formatUtcTimeStr(ms, intervalSec),
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          volume: b.volume || 0,
          tickVolume: b.tickVolume || 0,
          isOpen: Boolean(b.isOpen),
          source: "BiQuote",
        });
      }

      const sorted = Array.from(dedup.values()).sort((a, b) => a.time - b.time);

      if (!toIso) {
        this.candleCache.set(cacheKey, { fetchedAt: Date.now(), candles: sorted });
      }

      let status: DataStatus = sorted.length > 0 ? "LIVE" : "UNAVAILABLE";
      if (quoteRes.status === "fulfilled" && quoteRes.value) {
        const q = quoteRes.value;
        this.cachedTickers[upper] = quoteToTickerInfo(q);
        const hubState = biQuoteProvider.getConnectionSnapshot().status;
        if (hubState === "DISCONNECTED" || hubState === "ERROR") {
          status = q.marketState === "closed" ? "MARKET_CLOSED" : "DISCONNECTED";
        } else {
          status = q.dataStatus;
        }
      }

      return {
        candles: sorted,
        status,
        hasMore: sorted.length >= Math.min(limit, 50),
      };
    } catch (err: any) {
      return {
        candles: [],
        error: err?.message || `Failed to load BiQuote OHLC for ${upper}`,
        status: "DISCONNECTED",
        hasMore: false,
      };
    }
  }

  /**
   * Subscribes to live chart updates via the SINGLE shared BiQuote SignalR hub.
   * Updates the current active candle from real incoming mid-price ticks
   * and listens for closed/new bars via ReceiveCandle.
   */
  public subscribeCandles(
    symbol: string,
    timeframe: string,
    onCandleUpdate: (bar: CandleData, meta: { isClosedBar: boolean; quote?: NormalizedQuote }) => void,
    onStatus?: (status: DataStatus) => void
  ): () => void {
    const upper = symbol.toUpperCase().trim();
    const intervalSec = TIMEFRAME_SECONDS_MAP[timeframe] || 900;
    const bqInterval: BiQuoteInterval | null = mapTimeframeToBiQuoteInterval(timeframe);

    let active = true;
    let releaseTickSub: (() => void) | null = null;
    let releaseCandleSub: (() => void) | null = null;
    let currentBar: CandleData | null = null;

    const cacheKey = `${upper}|${timeframe}`;
    const upsertCacheBar = (bar: CandleData) => {
      const entry = this.candleCache.get(cacheKey);
      if (!entry) return;
      const arr = entry.candles;
      if (arr.length === 0) {
        entry.candles = [bar];
        return;
      }
      const last = arr[arr.length - 1];
      if (last.time === bar.time) {
        arr[arr.length - 1] = {
          ...bar,
          open: bar.isOpen === false ? bar.open : last.open,
          high: bar.isOpen === false ? bar.high : Math.max(last.high, bar.high),
          low: bar.isOpen === false ? bar.low : Math.min(last.low, bar.low),
        };
      } else if (bar.time > last.time) {
        arr.push(bar);
      }
    };

    // Seed currentBar from cache if available
    const cached = this.candleCache.get(cacheKey);
    if (cached && cached.candles.length > 0) {
      currentBar = { ...cached.candles[cached.candles.length - 1] };
    }

    biQuoteProvider.subscribeSymbols([upper]).then((rel) => {
      if (!active) {
        rel();
      } else {
        releaseTickSub = rel;
      }
    });

    if (bqInterval) {
      biQuoteProvider.subscribeCandlesStream(upper, bqInterval).then((rel) => {
        if (!active) {
          rel();
        } else {
          releaseCandleSub = rel;
        }
      });
    }

    const unsubTick = biQuoteProvider.onTick((quote) => {
      if (!active || quote.symbol !== upper) return;
      if (quote.dataStatus !== "LIVE") {
        onStatus?.(quote.dataStatus);
        return;
      }

      const price = quote.mid;
      if (price === null || !Number.isFinite(price)) return;

      if (!currentBar) {
        const latestCached = this.candleCache.get(cacheKey);
        if (latestCached && latestCached.candles.length > 0) {
          currentBar = { ...latestCached.candles[latestCached.candles.length - 1] };
        }
      }

      const tsMs = quote.timestampMs ?? quote.receivedAt;
      const bucketSec = getBucketStartSec(tsMs, intervalSec);

      if (!currentBar || bucketSec > currentBar.time) {
        currentBar = {
          time: bucketSec,
          timestamp: bucketSec * 1000,
          timeStr: formatUtcTimeStr(bucketSec * 1000, intervalSec),
          open: price,
          high: price,
          low: price,
          close: price,
          volume: 0,
          tickVolume: 1,
          isOpen: true,
          source: quote.source,
        };
      } else if (bucketSec === currentBar.time) {
        currentBar = {
          ...currentBar,
          high: Math.max(currentBar.high, price),
          low: Math.min(currentBar.low, price),
          close: price,
          tickVolume: (currentBar.tickVolume || 0) + 1,
          isOpen: true,
        };
      } else {
        return;
      }

      upsertCacheBar(currentBar);
      onStatus?.(quote.dataStatus);
      onCandleUpdate(currentBar, { isClosedBar: false, quote });
    });

    const unsubCandle = biQuoteProvider.onCandle((c) => {
      if (!active || c.symbol !== upper || !bqInterval || c.interval !== bqInterval) return;
      const ms = Date.parse(c.openTime);
      if (!Number.isFinite(ms)) return;
      const sec = Math.floor(ms / 1000);
      const closedBar: CandleData = {
        time: sec,
        timestamp: ms,
        timeStr: formatUtcTimeStr(ms, intervalSec),
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume || 0,
        tickVolume: c.tickVolume || 0,
        isOpen: false,
        source: "BiQuote",
      };
      upsertCacheBar(closedBar);
      onCandleUpdate(closedBar, { isClosedBar: true });
    });

    const unsubStatus = biQuoteProvider.onStatusChange((snap) => {
      if (!active) return;
      if (snap.status === "DISCONNECTED" || snap.status === "ERROR") {
        onStatus?.("DISCONNECTED");
      } else if (snap.status === "RECONNECTING") {
        onStatus?.("STALE");
      }
    });

    return () => {
      active = false;
      unsubTick();
      unsubCandle();
      unsubStatus();
      if (releaseTickSub) releaseTickSub();
      if (releaseCandleSub) releaseCandleSub();
    };
  }

  /**
   * Level 2 DOM Depth:
   * Strictly adheres to Part 8: BiQuote provides L1 Bid/Ask only.
   * Never fabricates L2 depth; returns LEVEL_2_UNAVAILABLE unless an authorized L2 adapter handles the symbol.
   */
  public async fetchOrderBook(symbol: string): Promise<OrderBookData> {
    const upper = symbol.toUpperCase().trim();
    const adapter = this.l2Adapters.find((a) => a.supportsSymbol(upper));
    if (adapter) {
      return adapter.fetchDepth(upper);
    }

    const cached = biQuoteProvider.getCachedQuote(upper);
    return {
      symbol: upper,
      bids: [],
      asks: [],
      spread: cached?.spread ?? null,
      bestBid: cached?.bid ?? null,
      bestAsk: cached?.ask ?? null,
      lastPrice: cached?.mid ?? null,
      isRealFeed: false,
      provider: cached?.source ? `BiQuote (${cached.source}) — L1 Only` : "BiQuote — L1 Only",
      status: "LEVEL_2_UNAVAILABLE",
      reason:
        "BiQuote supplies L1 Bid/Ask quotes without order-book depth. Connect an authorized Market Depth Provider Adapter to view Level 2 levels.",
    };
  }

  public subscribeOrderBook(
    symbol: string,
    onBook: (book: OrderBookData) => void
  ): () => void {
    const upper = symbol.toUpperCase().trim();
    const adapter = this.l2Adapters.find((a) => a.supportsSymbol(upper));
    if (adapter) {
      return adapter.subscribeDepth(upper, onBook);
    }

    const unsub = biQuoteProvider.onTick((q) => {
      if (q.symbol !== upper) return;
      onBook({
        symbol: upper,
        bids: [],
        asks: [],
        spread: q.spread,
        bestBid: q.bid,
        bestAsk: q.ask,
        lastPrice: q.mid,
        isRealFeed: false,
        provider: `BiQuote (${q.source}) — L1 Only`,
        status: "LEVEL_2_UNAVAILABLE",
        reason:
          "BiQuote supplies L1 Bid/Ask quotes without order-book depth.",
      });
    });

    return unsub;
  }

  /**
   * Time & Sales / Tick Tape:
   * Fetches genuine historical ticks from BiQuote /api/{symbol}/history.
   * Does NOT invent quantity or buyer/seller aggressor classification when unavailable.
   */
  public async fetchTrades(symbol: string): Promise<TickEventRecord[]> {
    const upper = symbol.toUpperCase().trim();
    try {
      const history = await biQuoteProvider.getTickHistory(upper, 40);
      return history
        .map((q, idx) => ({
          id: `${upper}-${q.timestampMs ?? q.receivedAt}-${idx}`,
          time: q.timestamp ? new Date(q.timestamp).toISOString().slice(11, 19) : "--:--:--",
          timestamp: q.timestampMs ?? q.receivedAt,
          price: q.mid,
          bid: q.bid,
          ask: q.ask,
          spread: q.spread,
          size: q.volume,
          aggressor: "UNAVAILABLE" as const,
          source: q.source,
        }))
        .sort((a, b) => b.timestamp - a.timestamp);
    } catch {
      return [];
    }
  }

  public getCachedCandles(symbol: string): CandleData[] | undefined {
    const upper = symbol.toUpperCase().trim();
    const preferred = [`${upper}|15m`, `${upper}|1m`, `${upper}|5m`, `${upper}|1h`];
    for (const key of preferred) {
      const entry = this.candleCache.get(key);
      if (entry && entry.candles.length > 0) return entry.candles;
    }
    for (const [k, entry] of Array.from(this.candleCache.entries())) {
      if (k.startsWith(`${upper}|`) && entry.candles.length > 0) {
        return entry.candles;
      }
    }
    return undefined;
  }

  public subscribeTrades(
    symbol: string,
    onTrade: (trade: TickEventRecord) => void
  ): () => void {
    const upper = symbol.toUpperCase().trim();
    let seq = 0;
    return biQuoteProvider.onTick((q) => {
      if (q.symbol !== upper) return;
      seq += 1;
      onTrade({
        id: `${upper}-${q.receivedAt}-${seq}`,
        time: q.timestamp
          ? new Date(q.timestamp).toISOString().slice(11, 19)
          : new Date(q.receivedAt).toISOString().slice(11, 19),
        timestamp: q.timestampMs ?? q.receivedAt,
        price: q.mid,
        bid: q.bid,
        ask: q.ask,
        spread: q.spread,
        size: q.volume,
        aggressor: "UNAVAILABLE",
        source: q.source,
      });
    });
  }

  /**
   * Batch refreshes latest quotes for watched instruments via /api/latest
   */
  public async refreshTickers(
    extraSymbols: string[] = []
  ): Promise<Record<string, SymbolTickerInfo>> {
    const allSyms = Array.from(
      new Set([...Array.from(this.watchedSymbols), ...extraSymbols.map((s) => s.toUpperCase())])
    );
    try {
      await biQuoteProvider.getLatestBatch(allSyms, true);
    } catch {}
    return this.cachedTickers;
  }

  public subscribeTickers(
    cb: (tickers: Record<string, SymbolTickerInfo>) => void
  ): () => void {
    this.tickerSubscribers.add(cb);
    if (Object.keys(this.cachedTickers).length > 0) {
      cb(this.cachedTickers);
    }
    return () => {
      this.tickerSubscribers.delete(cb);
    };
  }
}

export const marketDataService = new MarketDataService();
