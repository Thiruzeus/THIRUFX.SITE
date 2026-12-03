/**
 * THIRUFX ZEUS TERMINAL — BIQUOTE MARKET DATA PROVIDER
 *
 * Official docs: https://biquote.io/docs/
 * Swagger: https://biquote.io/swagger/index.html
 * Terms: https://biquote.io/terms.html
 *
 * Implements:
 * - Single shared SignalR HubConnection (https://biquote.io/hubs/tick)
 * - Automatic reconnection + automatic re-subscription of ticks & candles
 * - Reference-counted symbol & candle subscriptions
 * - Full REST client (/health, /api/{symbol}, /api/latest, /api/symbols,
 *   /api/active, /api/symbols/search, /api/{symbol}/history, /api/{symbol}/ohlc,
 *   /api/market/*, /api/demo/instruments/{symbol}, /api/calendar)
 * - Strict quote normalization & data integrity (no fabricated values)
 */

import * as signalR from "@microsoft/signalr";

export const BIQUOTE_BASE_URL = "https://biquote.io";
export const BIQUOTE_HUB_URL = "https://biquote.io/hubs/tick";

export type BiQuoteInterval = "1m" | "5m" | "15m" | "30m" | "1h" | "4h" | "1d";

export type InstrumentCategory =
  | "FOREX"
  | "METALS"
  | "CRYPTO"
  | "INDICES"
  | "ENERGY"
  | "STOCKS"
  | "OTHER";

export type DataStatus =
  | "LIVE"
  | "STALE"
  | "MARKET_CLOSED"
  | "DISCONNECTED"
  | "UNAVAILABLE";

export type HubConnectionStatus =
  | "DISCONNECTED"
  | "CONNECTING"
  | "CONNECTED"
  | "RECONNECTING"
  | "ERROR";

export interface BiQuoteRawTick {
  symbol: string;
  bid?: number | null;
  ask?: number | null;
  last?: number | null;
  volume?: number | null;
  timestamp?: string | null;
  source?: string | null;
  exchange?: string | null;
  high?: number | null;
  low?: number | null;
  direction?: string | null;
  dayDiffPercent?: number | null;
  description?: string | null;
  time?: string | null;
  spread?: number | null;
  mid?: number | null;
  stale?: boolean | null;
  quoteAgeSeconds?: number | null;
  marketState?: string | null;
  lastQuoteAt?: string | null;
}

export interface NormalizedQuote {
  provider: "BiQuote";
  symbol: string;
  description: string;
  exchange: string;
  source: string;
  category: InstrumentCategory;
  bid: number | null;
  ask: number | null;
  mid: number | null;
  spread: number | null;
  last: number | null; // null when unavailable or reported as 0 for FX/CFD
  volume: number | null; // null when unavailable or reported as 0
  high: number | null;
  low: number | null;
  change: number | null;
  changePercent: number | null;
  direction: "UP" | "DOWN" | "FLAT";
  timestamp: string | null;
  timestampMs: number | null;
  receivedAt: number;
  quoteAgeSeconds: number | null;
  marketState: "open" | "closed" | "unknown";
  stale: boolean;
  dataStatus: DataStatus;
  isIndicative: true;
}

export interface BiQuoteSymbolMeta {
  name: string;
  description: string;
  exchange: string;
  type: string;
  digits: number;
  tickSize: number;
  tickValue: number;
  contractSize: number;
  currency: string;
  source: string;
  isActive: boolean;
  hasData: boolean;
  category: InstrumentCategory;
}

export interface BiQuoteOHLCBar {
  openTime: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  tickVolume: number;
  isOpen: boolean;
}

export interface BiQuoteHealth {
  status: string;
  timestamp: string;
  redis?: { connected: boolean; endpoints?: string[] };
  signalR?: {
    connectionCount: number;
    topSymbolSubscriptions?: Record<string, number>;
  };
}

export interface BiQuoteDemoInstrumentSpec {
  symbol: string;
  contractSize: number;
  profitCurrency: string;
  minVolume: number;
  volumeStep: number;
  maxVolume: number;
  digits: number;
  source: string;
  tradable: boolean;
  leverage: number;
  marginPerLot?: number;
}

export interface BiQuoteMarketMover {
  symbol: string;
  description?: string;
  lastPrice: number;
  changePercent: number;
  changeAmount: number;
  volume: number;
}

export interface BiQuoteApiError {
  id: string;
  timestamp: string;
  endpoint: string;
  status?: number;
  message: string;
}

export interface BiQuoteConnectionSnapshot {
  status: HubConnectionStatus;
  subscribedSymbols: string[];
  subscribedCandleStreams: string[];
  lastTickReceivedAt: number | null;
  lastTickSymbol: string | null;
  lastHeartbeatAt: number | null;
  reconnectCount: number;
  historicalStatus: "IDLE" | "LOADING" | "OK" | "ERROR";
  lastHistoricalAt: number | null;
  errors: BiQuoteApiError[];
}

const STALE_THRESHOLD_MS = 300_000; // 5 minutes per BiQuote docs

const METAL_SYMBOLS = new Set([
  "XAUUSD",
  "XAGUSD",
  "XPTUSD",
  "XPDUSD",
  "XPDUSDT",
  "XAUEUR",
  "XAUGBP",
  "XAGEUR",
  "XAGGBP",
  "XAGJPY",
  "COPPERUSDT",
  "XPBUSD",
]);

const ENERGY_SYMBOLS = new Set([
  "NZDUSD",
  "XNGUSD",
  "UKOIL",
  "USOIL",
  "BRENT",
  "WTI",
  "NGAS",
]);

export function classifyInstrumentCategory(
  symbol: string,
  type?: string,
  exchange?: string,
  description?: string
): InstrumentCategory {
  const upper = symbol.toUpperCase();
  const t = (type || "").toLowerCase();
  const ex = (exchange || "").toLowerCase();
  const desc = (description || "").toLowerCase();

  if (
    ENERGY_SYMBOLS.has(upper) ||
    desc.includes("crude oil") ||
    desc.includes("natural gas") ||
    desc.includes("brent") ||
    desc.includes("wti")
  ) {
    return "ENERGY";
  }

  if (
    METAL_SYMBOLS.has(upper) ||
    upper.startsWith("XAU") ||
    upper.startsWith("XAG") ||
    upper.startsWith("XPT") ||
    upper.startsWith("XPD") ||
    desc.includes("gold") ||
    desc.includes("silver") ||
    desc.includes("platinum") ||
    desc.includes("palladium")
  ) {
    return "METALS";
  }

  if (t === "forex" || ex === "forex") return "FOREX";
  if (t === "crypto" || ex === "crypto") return "CRYPTO";
  if (t === "index" || ex === "index") return "INDICES";
  if (t === "stock" || ex === "stocks" || ex === "nyse" || ex === "nasdaq")
    return "STOCKS";

  if (/^(EUR|GBP|USD|AUD|NZD|CAD|CHF|JPY){2}$/.test(upper)) return "FOREX";
  if (/^(BTC|ETH|SOL|XRP|BNB|LTC|ADA|DOGE|AVAX)/.test(upper)) return "CRYPTO";

  return "OTHER";
}

export function mapTimeframeToBiQuoteInterval(tf: string): BiQuoteInterval | null {
  switch (tf) {
    case "1m":
      return "1m";
    case "5m":
      return "5m";
    case "15m":
      return "15m";
    case "30m":
      return "30m";
    case "1h":
      return "1h";
    case "4h":
      return "4h";
    case "1D":
    case "1d":
      return "1d";
    default:
      return null;
  }
}

export function normalizeBiQuoteTick(
  raw: BiQuoteRawTick,
  connectionStatus: HubConnectionStatus,
  metaHint?: Partial<BiQuoteSymbolMeta>
): NormalizedQuote {
  const now = Date.now();
  const bid =
    typeof raw.bid === "number" && Number.isFinite(raw.bid) && raw.bid > 0
      ? raw.bid
      : null;
  const ask =
    typeof raw.ask === "number" && Number.isFinite(raw.ask) && raw.ask > 0
      ? raw.ask
      : null;

  let mid: number | null =
    typeof raw.mid === "number" && Number.isFinite(raw.mid) && raw.mid > 0
      ? raw.mid
      : null;
  if (mid === null && bid !== null && ask !== null) {
    mid = (bid + ask) / 2;
  }

  let spread: number | null = null;
  if (bid !== null && ask !== null) {
    spread = Math.max(0, Number((ask - bid).toFixed(8)));
  } else if (typeof raw.spread === "number" && Number.isFinite(raw.spread)) {
    spread = raw.spread;
  }

  const category = classifyInstrumentCategory(
    raw.symbol,
    metaHint?.type,
    raw.exchange || metaHint?.exchange,
    raw.description || metaHint?.description
  );

  // Per Part 1.3: Last = unavailable when reported as zero for FX/CFD;
  // for crypto also avoid fabricating if 0.
  const last =
    typeof raw.last === "number" && Number.isFinite(raw.last) && raw.last > 0
      ? raw.last
      : null;

  // Volume = unavailable when reported as zero
  const volume =
    typeof raw.volume === "number" && Number.isFinite(raw.volume) && raw.volume > 0
      ? raw.volume
      : null;

  const high =
    typeof raw.high === "number" && Number.isFinite(raw.high) && raw.high > 0
      ? raw.high
      : null;
  const low =
    typeof raw.low === "number" && Number.isFinite(raw.low) && raw.low > 0
      ? raw.low
      : null;

  const timestamp = raw.timestamp || raw.lastQuoteAt || null;
  const parsedTs = timestamp ? Date.parse(timestamp) : NaN;
  const timestampMs = Number.isFinite(parsedTs) ? parsedTs : null;

  const computedAge =
    typeof raw.quoteAgeSeconds === "number" && Number.isFinite(raw.quoteAgeSeconds)
      ? raw.quoteAgeSeconds
      : timestampMs !== null
      ? Math.max(0, Math.round((now - timestampMs) / 1000))
      : null;

  const rawMarketState = (raw.marketState || "").toLowerCase();
  const marketState: "open" | "closed" | "unknown" =
    rawMarketState === "open"
      ? "open"
      : rawMarketState === "closed"
      ? "closed"
      : "unknown";

  const staleByAge =
    timestampMs !== null ? now - timestampMs > STALE_THRESHOLD_MS : false;
  const stale = Boolean(raw.stale) || staleByAge;

  let dataStatus: DataStatus = "UNAVAILABLE";
  if (connectionStatus === "DISCONNECTED" || connectionStatus === "ERROR") {
    // Only mark DISCONNECTED if we rely on live streaming and hub is offline
    // (REST snapshots still respect stale/closed, while streaming status checks hub)
    if (marketState === "closed") {
      dataStatus = "MARKET_CLOSED";
    } else if (stale) {
      dataStatus = "STALE";
    } else if (mid === null && bid === null && ask === null) {
      dataStatus = "DISCONNECTED";
    } else {
      dataStatus = "DISCONNECTED";
    }
  } else if (marketState === "closed") {
    dataStatus = "MARKET_CLOSED";
  } else if (stale) {
    dataStatus = "STALE";
  } else if (mid !== null || bid !== null || ask !== null) {
    dataStatus = "LIVE";
  }

  const changePercent =
    marketState === "closed"
      ? null // Per BiQuote docs: hide day-change % when session ended
      : typeof raw.dayDiffPercent === "number" && Number.isFinite(raw.dayDiffPercent)
      ? raw.dayDiffPercent
      : null;

  let change: number | null = null;
  if (changePercent !== null && mid !== null) {
    const prevClose = mid / (1 + changePercent / 100);
    if (Number.isFinite(prevClose) && prevClose > 0) {
      change = mid - prevClose;
    }
  }

  const dirUpper = (raw.direction || "FLAT").toUpperCase();
  const direction: "UP" | "DOWN" | "FLAT" =
    dirUpper === "UP" ? "UP" : dirUpper === "DOWN" ? "DOWN" : "FLAT";

  return {
    provider: "BiQuote",
    symbol: raw.symbol.toUpperCase(),
    description: raw.description || metaHint?.description || raw.symbol.toUpperCase(),
    exchange: raw.exchange || metaHint?.exchange || "OTC",
    source: raw.source || metaHint?.source || "Unknown Source",
    category,
    bid,
    ask,
    mid,
    spread,
    last,
    volume,
    high,
    low,
    change,
    changePercent,
    direction,
    timestamp,
    timestampMs,
    receivedAt: now,
    quoteAgeSeconds: computedAge,
    marketState,
    stale,
    dataStatus,
    isIndicative: true,
  };
}

class BiQuoteProvider {
  private hub: signalR.HubConnection | null = null;
  private startPromise: Promise<void> | null = null;
  private status: HubConnectionStatus = "DISCONNECTED";

  private symbolRefCounts: Map<string, number> = new Map();
  private candleRefCounts: Map<string, number> = new Map(); // key: `${symbol}|${interval}`

  private quotes: Map<string, NormalizedQuote> = new Map();
  private catalogueMap: Map<string, BiQuoteSymbolMeta> = new Map();
  private catalogueLoadedAt: number = 0;
  private demoSpecCache: Map<string, BiQuoteDemoInstrumentSpec> = new Map();

  private tickListeners: Set<(quote: NormalizedQuote) => void> = new Set();
  private batchListeners: Set<(quotes: Record<string, NormalizedQuote>) => void> =
    new Set();
  private candleListeners: Set<
    (candle: BiQuoteOHLCBar & { symbol: string; interval: string }) => void
  > = new Set();
  private statusListeners: Set<(snapshot: BiQuoteConnectionSnapshot) => void> =
    new Set();

  private pendingBatchSymbols: Set<string> = new Set();
  private batchTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

  private lastTickReceivedAt: number | null = null;
  private lastTickSymbol: string | null = null;
  private lastHeartbeatAt: number | null = null;
  private reconnectCount = 0;
  private historicalStatus: "IDLE" | "LOADING" | "OK" | "ERROR" = "IDLE";
  private lastHistoricalAt: number | null = null;
  private errors: BiQuoteApiError[] = [];

  private recordError(endpoint: string, message: string, status?: number) {
    const err: BiQuoteApiError = {
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      endpoint,
      status,
      message,
    };
    this.errors = [err, ...this.errors].slice(0, 30);
    this.emitStatus();
  }

  private async fetchJson<T>(path: string, timeoutMs = 25000): Promise<T> {
    const url = `${BIQUOTE_BASE_URL}${path}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!res.ok) {
        let errText = `HTTP ${res.status}`;
        try {
          const j = await res.json();
          errText = j.message || j.error || errText;
        } catch {}
        this.recordError(path, errText, res.status);
        throw new Error(`${path}: ${errText}`);
      }
      return (await res.json()) as T;
    } catch (e: any) {
      const msg = e?.name === "AbortError" ? "Request timed out" : e?.message || "Network error";
      if (!msg.startsWith(path)) {
        this.recordError(path, msg);
      }
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }

  // ==================== REST ENDPOINTS (Part 1.1) ====================

  public async getHealth(): Promise<BiQuoteHealth> {
    const data = await this.fetchJson<BiQuoteHealth>("/health", 30000);
    this.lastHeartbeatAt = Date.now();
    this.emitStatus();
    return data;
  }

  public async getLatestQuote(
    symbol: string,
    allowStale = true
  ): Promise<NormalizedQuote> {
    const sym = symbol.toUpperCase().trim();
    const raw = await this.fetchJson<BiQuoteRawTick>(
      `/api/${encodeURIComponent(sym)}?allowStale=${allowStale}`
    );
    const meta = this.catalogueMap.get(sym);
    const effectiveStatus: HubConnectionStatus =
      this.status === "DISCONNECTED" ? "CONNECTED" : this.status;
    const normalized = normalizeBiQuoteTick(raw, effectiveStatus, meta);
    // If SignalR is disconnected, keep snapshot freshness accurate unless hub is dead
    if (this.status === "DISCONNECTED" || this.status === "ERROR") {
      normalized.dataStatus =
        normalized.marketState === "closed"
          ? "MARKET_CLOSED"
          : normalized.stale
          ? "STALE"
          : "DISCONNECTED";
    }
    this.quotes.set(sym, normalized);
    return normalized;
  }

  public async getLatestBatch(
    symbols: string[],
    allowStale = true
  ): Promise<Record<string, NormalizedQuote>> {
    const clean = Array.from(
      new Set(symbols.map((s) => s.toUpperCase().trim()).filter(Boolean))
    );
    if (clean.length === 0) return {};

    // Split into chunks of 60 symbols to keep URL length safe
    const out: Record<string, NormalizedQuote> = {};
    for (let i = 0; i < clean.length; i += 60) {
      const chunk = clean.slice(i, i + 60);
      const qs = chunk.map((s) => `symbols=${encodeURIComponent(s)}`).join("&");
      const rawMap = await this.fetchJson<Record<string, BiQuoteRawTick>>(
        `/api/latest?${qs}&allowStale=${allowStale}`
      );
      const effectiveStatus: HubConnectionStatus =
        this.status === "DISCONNECTED" ? "CONNECTED" : this.status;

      for (const [key, raw] of Object.entries(rawMap || {})) {
        const sym = key.toUpperCase();
        const meta = this.catalogueMap.get(sym);
        const norm = normalizeBiQuoteTick(raw, effectiveStatus, meta);
        if (this.status === "DISCONNECTED" || this.status === "ERROR") {
          norm.dataStatus =
            norm.marketState === "closed"
              ? "MARKET_CLOSED"
              : norm.stale
              ? "STALE"
              : "DISCONNECTED";
        }
        this.quotes.set(sym, norm);
        out[sym] = norm;
      }
    }
    this.scheduleBatchNotify(Object.keys(out));
    return out;
  }

  public async getSymbolsCatalogue(options?: {
    quotedWithinDays?: number;
    type?: string;
    exchange?: string;
    source?: string;
    activeOnly?: boolean;
    liveOnly?: boolean;
    forceRefresh?: boolean;
  }): Promise<BiQuoteSymbolMeta[]> {
    const useDefaultCache =
      !options?.forceRefresh &&
      !options?.type &&
      !options?.exchange &&
      !options?.source &&
      !options?.liveOnly &&
      this.catalogueMap.size > 0 &&
      Date.now() - this.catalogueLoadedAt < 5 * 60_000;

    if (useDefaultCache) {
      return Array.from(this.catalogueMap.values());
    }

    const params = new URLSearchParams();
    params.set("quotedWithinDays", String(options?.quotedWithinDays ?? 7));
    if (options?.type) params.set("type", options.type);
    if (options?.exchange) params.set("exchange", options.exchange);
    if (options?.source) params.set("source", options.source);
    if (options?.activeOnly !== undefined)
      params.set("activeOnly", String(options.activeOnly));
    if (options?.liveOnly !== undefined)
      params.set("liveOnly", String(options.liveOnly));

    const rawList = await this.fetchJson<any[]>(`/api/symbols?${params.toString()}`, 30000);
    const mapped: BiQuoteSymbolMeta[] = (rawList || []).map((item) => ({
      name: String(item.name || "").toUpperCase(),
      description: item.description || item.name || "",
      exchange: item.exchange || "OTC",
      type: item.type || "Other",
      digits: typeof item.digits === "number" ? item.digits : 2,
      tickSize: typeof item.tickSize === "number" ? item.tickSize : 0.01,
      tickValue: typeof item.tickValue === "number" ? item.tickValue : 0.01,
      contractSize: typeof item.contractSize === "number" ? item.contractSize : 1,
      currency: item.currency || "USD",
      source: item.source || "BiQuote",
      isActive: Boolean(item.isActive),
      hasData: Boolean(item.hasData),
      category: classifyInstrumentCategory(
        item.name || "",
        item.type,
        item.exchange,
        item.description
      ),
    }));

    if (!options?.type && !options?.exchange && !options?.source && !options?.liveOnly) {
      this.catalogueMap.clear();
      mapped.forEach((m) => this.catalogueMap.set(m.name, m));
      this.catalogueLoadedAt = Date.now();
    }

    return mapped;
  }

  public async getActiveInstruments(quotedWithinDays?: number): Promise<any[]> {
    const qs =
      quotedWithinDays !== undefined ? `?quotedWithinDays=${quotedWithinDays}` : "";
    return this.fetchJson<any[]>(`/api/active${qs}`);
  }

  public async searchSymbols(
    query: string,
    liveOnly = false,
    limit = 40
  ): Promise<BiQuoteSymbolMeta[]> {
    const q = query.trim();
    if (!q) return [];
    const params = new URLSearchParams({
      q,
      liveOnly: String(liveOnly),
      limit: String(limit),
    });
    const list = await this.fetchJson<any[]>(
      `/api/symbols/search?${params.toString()}`
    );
    return (list || []).map((item) => ({
      name: String(item.name || "").toUpperCase(),
      description: item.description || item.name || "",
      exchange: item.exchange || "OTC",
      type: item.type || "Other",
      digits: typeof item.digits === "number" ? item.digits : 2,
      tickSize: typeof item.tickSize === "number" ? item.tickSize : 0.01,
      tickValue: typeof item.tickValue === "number" ? item.tickValue : 0.01,
      contractSize: typeof item.contractSize === "number" ? item.contractSize : 1,
      currency: item.currency || "USD",
      source: item.source || "BiQuote",
      isActive: Boolean(item.isActive),
      hasData: Boolean(item.hasData),
      category: classifyInstrumentCategory(
        item.name || "",
        item.type,
        item.exchange,
        item.description
      ),
    }));
  }

  public async getTickHistory(
    symbol: string,
    count = 100
  ): Promise<NormalizedQuote[]> {
    const sym = symbol.toUpperCase().trim();
    const rawList = await this.fetchJson<BiQuoteRawTick[]>(
      `/api/${encodeURIComponent(sym)}/history?count=${Math.min(1000, Math.max(1, count))}`
    );
    const meta = this.catalogueMap.get(sym);
    return (rawList || []).map((r) =>
      normalizeBiQuoteTick(r, this.status === "DISCONNECTED" ? "CONNECTED" : this.status, meta)
    );
  }

  public async getOHLC(
    symbol: string,
    interval: BiQuoteInterval = "1m",
    limit = 300,
    from?: string,
    to?: string
  ): Promise<{ symbol: string; interval: string; bars: BiQuoteOHLCBar[] }> {
    const sym = symbol.toUpperCase().trim();
    this.historicalStatus = "LOADING";
    this.emitStatus();
    const params = new URLSearchParams({
      interval,
      limit: String(Math.min(1000, Math.max(1, limit))),
    });
    if (from) params.set("from", from);
    if (to) params.set("to", to);

    try {
      const res = await this.fetchJson<{
        symbol: string;
        interval: string;
        bars: BiQuoteOHLCBar[];
      }>(`/api/${encodeURIComponent(sym)}/ohlc?${params.toString()}`);
      this.historicalStatus = "OK";
      this.lastHistoricalAt = Date.now();
      this.emitStatus();
      return res;
    } catch (e) {
      this.historicalStatus = "ERROR";
      this.emitStatus();
      throw e;
    }
  }

  public async getDemoInstrumentSpec(
    symbol: string
  ): Promise<BiQuoteDemoInstrumentSpec | null> {
    const sym = symbol.toUpperCase().trim();
    if (this.demoSpecCache.has(sym)) return this.demoSpecCache.get(sym)!;
    try {
      const spec = await this.fetchJson<BiQuoteDemoInstrumentSpec>(
        `/api/demo/instruments/${encodeURIComponent(sym)}`
      );
      this.demoSpecCache.set(sym, spec);
      return spec;
    } catch {
      return null;
    }
  }

  public async getMarketGainers(limit = 6, type?: string): Promise<BiQuoteMarketMover[]> {
    const params = new URLSearchParams({ limit: String(limit) });
    if (type) params.set("type", type);
    const res = await this.fetchJson<{ data?: BiQuoteMarketMover[]; items?: BiQuoteMarketMover[] }>(
      `/api/market/gainers?${params.toString()}`
    );
    return res?.data || res?.items || [];
  }

  public async getMarketLosers(limit = 6, type?: string): Promise<BiQuoteMarketMover[]> {
    const params = new URLSearchParams({ limit: String(limit) });
    if (type) params.set("type", type);
    const res = await this.fetchJson<{ data?: BiQuoteMarketMover[]; items?: BiQuoteMarketMover[] }>(
      `/api/market/losers?${params.toString()}`
    );
    return res?.data || res?.items || [];
  }

  public async getMarketSummary(): Promise<any> {
    return this.fetchJson<any>("/api/market/summary");
  }

  public async getEconomicCalendar(params?: {
    importance?: "low" | "medium" | "high";
    countries?: string;
    limit?: number;
  }): Promise<any[]> {
    const qs = new URLSearchParams();
    if (params?.importance) qs.set("importance", params.importance);
    if (params?.countries) qs.set("countries", params.countries);
    if (params?.limit) qs.set("limit", String(params.limit));
    const q = qs.toString();
    return this.fetchJson<any[]>(`/api/calendar${q ? `?${q}` : ""}`);
  }

  // ==================== SIGNALR REAL-TIME HUB (Part 1.2) ====================

  public async ensureConnected(): Promise<void> {
    if (typeof window === "undefined") return;
    if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
      return;
    }
    if (this.startPromise) {
      return this.startPromise;
    }

    if (!this.hub) {
      this.hub = new signalR.HubConnectionBuilder()
        .withUrl(BIQUOTE_HUB_URL, { withCredentials: false })
        .withAutomaticReconnect([0, 2000, 5000, 10000, 20000, 30000])
        .configureLogging(signalR.LogLevel.Warning)
        .build();

      this.hub.on("ReceiveSubscriptionState", () => {
        // Server pushes subscription acknowledgement; handled cleanly to avoid client warning
      });

      this.hub.on("ReceiveTick", (raw: BiQuoteRawTick) => {
        if (!raw || !raw.symbol) return;
        const sym = raw.symbol.toUpperCase();
        const meta = this.catalogueMap.get(sym);
        const norm = normalizeBiQuoteTick(raw, "CONNECTED", meta);
        this.quotes.set(sym, norm);
        this.lastTickReceivedAt = norm.receivedAt;
        this.lastTickSymbol = sym;
        this.lastHeartbeatAt = norm.receivedAt;

        this.tickListeners.forEach((cb) => {
          try {
            cb(norm);
          } catch {}
        });
        this.scheduleBatchNotify([sym]);
      });

      this.hub.on(
        "ReceiveCandle",
        (c: BiQuoteOHLCBar & { symbol: string; interval: string }) => {
          if (!c || !c.symbol) return;
          const normalized = {
            ...c,
            symbol: c.symbol.toUpperCase(),
          };
          this.candleListeners.forEach((cb) => {
            try {
              cb(normalized);
            } catch {}
          });
        }
      );

      this.hub.onreconnecting((err) => {
        this.status = "RECONNECTING";
        if (err) {
          this.recordError("/hubs/tick", `Reconnecting: ${err.message}`);
        }
        this.markAllQuotesDisconnected();
        this.emitStatus();
      });

      this.hub.onreconnected(async () => {
        this.status = "CONNECTED";
        this.reconnectCount += 1;
        this.lastHeartbeatAt = Date.now();
        await this.resubscribeAll();
        this.emitStatus();
      });

      this.hub.onclose((err) => {
        this.status = err ? "ERROR" : "DISCONNECTED";
        if (err) {
          this.recordError("/hubs/tick", `Hub closed: ${err.message}`);
        }
        this.markAllQuotesDisconnected();
        this.emitStatus();
      });
    }

    this.status = "CONNECTING";
    this.emitStatus();

    this.startPromise = this.hub
      .start()
      .then(async () => {
        this.status = "CONNECTED";
        this.lastHeartbeatAt = Date.now();
        this.refreshQuotesAfterConnect();
        this.startHeartbeat();
        await this.resubscribeAll();
        this.emitStatus();
      })
      .catch((err) => {
        this.status = "ERROR";
        this.recordError("/hubs/tick", `SignalR connect failed: ${err?.message || err}`);
        this.markAllQuotesDisconnected();
        this.emitStatus();
        throw err;
      })
      .finally(() => {
        this.startPromise = null;
      });

    return this.startPromise;
  }

  private refreshQuotesAfterConnect() {
    const now = Date.now();
    const updated: string[] = [];
    this.quotes.forEach((q, sym) => {
      const isStale =
        q.stale || (q.timestampMs !== null && now - q.timestampMs > STALE_THRESHOLD_MS);
      const nextStatus: DataStatus =
        q.marketState === "closed"
          ? "MARKET_CLOSED"
          : isStale
          ? "STALE"
          : q.mid !== null || q.bid !== null || q.ask !== null
          ? "LIVE"
          : "UNAVAILABLE";
      if (q.dataStatus !== nextStatus) {
        this.quotes.set(sym, { ...q, stale: isStale, dataStatus: nextStatus });
        updated.push(sym);
      }
    });
    if (updated.length > 0) {
      this.scheduleBatchNotify(updated);
    }
  }

  private markAllQuotesDisconnected() {
    const nextQuotes: Record<string, NormalizedQuote> = {};
    this.quotes.forEach((q, sym) => {
      const updated: NormalizedQuote = {
        ...q,
        dataStatus: "DISCONNECTED",
      };
      this.quotes.set(sym, updated);
      nextQuotes[sym] = updated;
    });
    if (Object.keys(nextQuotes).length > 0) {
      this.batchListeners.forEach((cb) => {
        try {
          cb(nextQuotes);
        } catch {}
      });
    }
  }

  private startHeartbeat() {
    if (this.heartbeatInterval) return;
    this.heartbeatInterval = setInterval(async () => {
      if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
        try {
          await this.hub.invoke("GetSubscriptions");
          this.lastHeartbeatAt = Date.now();
          // Also check staleness of cached quotes against wall clock
          const now = Date.now();
          let changed = false;
          this.quotes.forEach((q, sym) => {
            if (q.timestampMs !== null) {
              const ageSec = Math.max(0, Math.round((now - q.timestampMs) / 1000));
              const isStaleNow = now - q.timestampMs > STALE_THRESHOLD_MS;
              if (
                q.marketState !== "closed" &&
                isStaleNow &&
                q.dataStatus === "LIVE"
              ) {
                this.quotes.set(sym, {
                  ...q,
                  quoteAgeSeconds: ageSec,
                  stale: true,
                  dataStatus: "STALE",
                });
                changed = true;
              }
            }
          });
          if (changed) {
            this.scheduleBatchNotify(Array.from(this.quotes.keys()));
          }
          this.emitStatus();
        } catch (err: any) {
          this.recordError("/hubs/tick", `Heartbeat failed: ${err?.message || err}`);
        }
      }
    }, 15_000);
  }

  private async resubscribeAll() {
    if (!this.hub || this.hub.state !== signalR.HubConnectionState.Connected) {
      return;
    }
    const syms = Array.from(this.symbolRefCounts.keys());
    if (syms.length > 0) {
      try {
        await this.hub.invoke("Subscribe", syms);
      } catch (e: any) {
        this.recordError("/hubs/tick:Subscribe", e?.message || "Subscribe error");
      }
    }
    // Group candle streams by interval
    const byInterval = new Map<string, string[]>();
    this.candleRefCounts.forEach((_, key) => {
      const [sym, interval] = key.split("|");
      if (!byInterval.has(interval)) byInterval.set(interval, []);
      byInterval.get(interval)!.push(sym);
    });
    for (const [interval, list] of Array.from(byInterval.entries())) {
      try {
        await this.hub.invoke("SubscribeCandles", list, interval);
      } catch (e: any) {
        this.recordError(
          "/hubs/tick:SubscribeCandles",
          e?.message || "SubscribeCandles error"
        );
      }
    }
  }

  public async subscribeSymbols(symbols: string[]): Promise<() => void> {
    const clean = Array.from(
      new Set(symbols.map((s) => s.toUpperCase().trim()).filter(Boolean))
    );
    const newlyAdded: string[] = [];

    for (const sym of clean) {
      const prev = this.symbolRefCounts.get(sym) || 0;
      this.symbolRefCounts.set(sym, prev + 1);
      if (prev === 0) newlyAdded.push(sym);
    }

    if (newlyAdded.length > 0) {
      try {
        await this.ensureConnected();
        if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
          await this.hub.invoke("Subscribe", newlyAdded);
        }
      } catch {}
    }

    this.emitStatus();

    let released = false;
    return () => {
      if (released) return;
      released = true;
      const toRemove: string[] = [];
      for (const sym of clean) {
        const cur = this.symbolRefCounts.get(sym) || 0;
        if (cur <= 1) {
          this.symbolRefCounts.delete(sym);
          toRemove.push(sym);
        } else {
          this.symbolRefCounts.set(sym, cur - 1);
        }
      }
      if (
        toRemove.length > 0 &&
        this.hub &&
        this.hub.state === signalR.HubConnectionState.Connected
      ) {
        this.hub.invoke("Unsubscribe", toRemove).catch(() => {});
      }
      this.emitStatus();
    };
  }

  public async subscribeCandlesStream(
    symbol: string,
    interval: BiQuoteInterval
  ): Promise<() => void> {
    const sym = symbol.toUpperCase().trim();
    const key = `${sym}|${interval}`;
    const prev = this.candleRefCounts.get(key) || 0;
    this.candleRefCounts.set(key, prev + 1);

    if (prev === 0) {
      try {
        await this.ensureConnected();
        if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
          await this.hub.invoke("SubscribeCandles", [sym], interval);
        }
      } catch {}
    }
    this.emitStatus();

    let released = false;
    return () => {
      if (released) return;
      released = true;
      const cur = this.candleRefCounts.get(key) || 0;
      if (cur <= 1) {
        this.candleRefCounts.delete(key);
        if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
          this.hub.invoke("UnsubscribeCandles", [sym], interval).catch(() => {});
        }
      } else {
        this.candleRefCounts.set(key, cur - 1);
      }
      this.emitStatus();
    };
  }

  public async reconnectManual(): Promise<{ ok: boolean; message: string }> {
    try {
      if (this.hub) {
        try {
          await this.hub.stop();
        } catch {}
        this.hub = null;
      }
      await this.ensureConnected();
      const health = await this.getHealth();
      return {
        ok: true,
        message: `Connected to BiQuote SignalR & REST (${health.status}, ${health.signalR?.connectionCount ?? "?"} active hub clients)`,
      };
    } catch (e: any) {
      return {
        ok: false,
        message: e?.message || "Connection failed",
      };
    }
  }

  public async disconnectManual(): Promise<void> {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    if (this.hub) {
      try {
        await this.hub.stop();
      } catch {}
      this.hub = null;
    }
    this.status = "DISCONNECTED";
    this.markAllQuotesDisconnected();
    this.emitStatus();
  }

  // ==================== LISTENERS & SNAPSHOTS ====================

  private scheduleBatchNotify(symbols: string[]) {
    symbols.forEach((s) => this.pendingBatchSymbols.add(s));
    if (this.batchTimer) return;
    this.batchTimer = setTimeout(() => {
      this.batchTimer = null;
      if (this.pendingBatchSymbols.size === 0) return;
      this.pendingBatchSymbols.clear();
      const snapshot: Record<string, NormalizedQuote> = {};
      this.quotes.forEach((v, k) => {
        snapshot[k] = v;
      });
      this.batchListeners.forEach((cb) => {
        try {
          cb(snapshot);
        } catch {}
      });
    }, 400); // ~2.5 batched UI updates/sec max
  }

  public onTick(cb: (quote: NormalizedQuote) => void): () => void {
    this.tickListeners.add(cb);
    return () => this.tickListeners.delete(cb);
  }

  public onBatchQuotes(
    cb: (quotes: Record<string, NormalizedQuote>) => void
  ): () => void {
    this.batchListeners.add(cb);
    if (this.quotes.size > 0) {
      const snapshot: Record<string, NormalizedQuote> = {};
      this.quotes.forEach((v, k) => {
        snapshot[k] = v;
      });
      cb(snapshot);
    }
    return () => this.batchListeners.delete(cb);
  }

  public onCandle(
    cb: (candle: BiQuoteOHLCBar & { symbol: string; interval: string }) => void
  ): () => void {
    this.candleListeners.add(cb);
    return () => this.candleListeners.delete(cb);
  }

  public onStatusChange(
    cb: (snapshot: BiQuoteConnectionSnapshot) => void
  ): () => void {
    this.statusListeners.add(cb);
    cb(this.getConnectionSnapshot());
    return () => this.statusListeners.delete(cb);
  }

  private emitStatus() {
    const snap = this.getConnectionSnapshot();
    this.statusListeners.forEach((cb) => {
      try {
        cb(snap);
      } catch {}
    });
  }

  public getConnectionSnapshot(): BiQuoteConnectionSnapshot {
    return {
      status: this.status,
      subscribedSymbols: Array.from(this.symbolRefCounts.keys()),
      subscribedCandleStreams: Array.from(this.candleRefCounts.keys()),
      lastTickReceivedAt: this.lastTickReceivedAt,
      lastTickSymbol: this.lastTickSymbol,
      lastHeartbeatAt: this.lastHeartbeatAt,
      reconnectCount: this.reconnectCount,
      historicalStatus: this.historicalStatus,
      lastHistoricalAt: this.lastHistoricalAt,
      errors: this.errors,
    };
  }

  public getCachedQuote(symbol: string): NormalizedQuote | undefined {
    return this.quotes.get(symbol.toUpperCase().trim());
  }

  public getCachedCatalogueSymbol(symbol: string): BiQuoteSymbolMeta | undefined {
    return this.catalogueMap.get(symbol.toUpperCase().trim());
  }

  public getAllCachedQuotes(): Record<string, NormalizedQuote> {
    const out: Record<string, NormalizedQuote> = {};
    this.quotes.forEach((v, k) => {
      out[k] = v;
    });
    return out;
  }
}

export const biQuoteProvider = new BiQuoteProvider();
