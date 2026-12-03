"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, startTransition } from "react";
import { MARKET_DATA_PROVIDERS } from "@/server/cme/providers";
import { marketDataService } from "@/services/market-data-service";
import {
  biQuoteProvider,
  BiQuoteConnectionSnapshot,
  BiQuoteSymbolMeta,
  DataStatus,
  HubConnectionStatus,
  InstrumentCategory,
  NormalizedQuote,
} from "@/services/biquote-provider";
import { paperTradingEngine } from "@/services/execution/paper-engine";
import { mt5BridgeAdapter } from "@/services/execution/mt5-bridge-adapter";
import {
  AccountSummaryMetrics,
  ClosedTradeRecord,
  ExecutionAccountMode,
  ExecutionFillRecord,
  ExecutionPosition,
  ExecutionResult,
  OrderRecord,
  PlaceOrderRequest,
  TransactionRecord,
  WorkingOrder,
} from "@/services/execution/types";
import { alertsService, AlertTriggerEvent } from "@/services/alerts-service";
import { apiClient } from "@/services/api-client";

export type UserRole = "visitor" | "free" | "pro" | "admin";

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
  plan: string;
  paperBalance: number;
  initialBalance: number;
  xp: number;
  level: number;
  avatarUrl: string;
}

export interface WatchlistInstrument {
  symbol: string;
  name: string;
  category: "forex" | "crypto" | "indices" | "commodities" | "metals" | "energy" | "stocks";
  bqCategory: InstrumentCategory;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: string;
  digits: number;
  exchange?: string;
  contractMultiplier?: number;
  tickSize?: number;
  tickValue?: number;
  bid?: number;
  ask?: number;
  spread?: number;
  providerName?: string;
  source?: string;
  timestamp?: string | null;
  quoteAgeSeconds?: number | null;
  marketState?: "open" | "closed" | "unknown";
  stale?: boolean;
  feedStatus?: DataStatus | string;
}

export interface Position {
  id: string;
  symbol: string;
  type: "BUY" | "SELL";
  lots: number;
  openPrice: number;
  currentPrice: number;
  sl?: number;
  tp?: number;
  pnl: number;
  openTime: string;
}

export interface JournalTrade {
  id: string;
  symbol: string;
  type: "BUY" | "SELL";
  lots: number;
  entryPrice: number;
  exitPrice: number;
  sl: number;
  tp: number;
  pnl: number;
  pnlPercent: number;
  date: string;
  session: "London" | "New York" | "Asian" | "Overlap";
  strategy: string;
  emotions: string;
  notes: string;
  status: "WIN" | "LOSS" | "BE";
  beforeScreenshot?: string;
  afterScreenshot?: string;
}

export interface AIChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  category?: "analysis" | "script" | "risk" | "education";
  providerBadge?: string;
}

export interface CMEConnectionState {
  apiKey: string;
  apiSecret: string;
  senderCompId: string;
  status: "ACTIVE" | "DISCONNECTED" | "CONNECTING" | "AUTH_REQUIRED";
  feedType: "REAL-TIME" | "DELAYED" | "SIMULATED" | "NOT CONNECTED";
  latencyMs: number | null;
  lastHeartbeat: number | null;
}

interface PlatformContextType {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  switchRole: (newRole: UserRole) => void;
  instruments: WatchlistInstrument[];
  catalogue: BiQuoteSymbolMeta[];
  quotes: Record<string, NormalizedQuote>;
  biQuoteStatus: BiQuoteConnectionSnapshot;
  activeSymbol: string;
  setActiveSymbol: (sym: string) => void;

  // Execution account state (Paper vs Live MT5)
  accountMode: ExecutionAccountMode;
  setAccountMode: (mode: ExecutionAccountMode) => void;
  accountSummary: AccountSummaryMetrics;
  execPositions: ExecutionPosition[];
  workingOrders: WorkingOrder[];
  orderHistory: OrderRecord[];
  executions: ExecutionFillRecord[];
  closedTrades: ClosedTradeRecord[];
  transactions: TransactionRecord[];
  placeOrder: (req: PlaceOrderRequest) => Promise<ExecutionResult>;
  modifyExecPosition: (id: string, sl?: number | null, tp?: number | null) => Promise<ExecutionResult>;
  closeExecPosition: (id: string) => Promise<ExecutionResult>;
  cancelWorkingOrder: (id: string) => Promise<ExecutionResult>;
  resetPaperAccount: (startingBalance?: number) => void;
  setPaperCommission: (commissionPerLot: number) => void;
  setPaperLeverage: (leverage: number) => void;
  mt5Status: ReturnType<typeof mt5BridgeAdapter.getConnectionStatus>;
  connectMT5Bridge: (bridgeUrl: string, authToken: string) => Promise<{ ok: boolean; message: string }>;
  disconnectMT5Bridge: () => Promise<void>;
  refreshLiveAccountData: () => Promise<void>;

  // Legacy compatibility fields for dashboard/journal/analytics pages
  positions: Position[];
  openPosition: (symbol: string, type: "BUY" | "SELL", lots: number, sl?: number, tp?: number) => void;
  closePosition: (id: string) => void;
  journalTrades: JournalTrade[];
  addJournalTrade: (trade: Omit<JournalTrade, "id">) => void;
  updateJournalTrade: (id: string, updates: Partial<JournalTrade>) => void;
  deleteJournalTrade: (id: string) => void;
  syncStatus: "offline" | "syncing" | "synced";
  isAuthenticated: boolean;
  syncCloudWorkspace: () => Promise<void>;
  logoutUser: () => Promise<void>;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  aiMessages: AIChatMessage[];
  sendAIMessage: (text: string) => void;
  cmeConnection: CMEConnectionState;
  connectCME: (apiKey: string, apiSecret: string, senderCompId?: string) => Promise<{ success: boolean; message: string }>;
  disconnectCME: () => void;
  isSimulationMode: boolean;
  setSimulationMode: (enabled: boolean) => void;

  // Alert toast stream
  latestAlertEvent: AlertTriggerEvent | null;
  dismissAlertEvent: () => void;
}

const seedInstruments: WatchlistInstrument[] = [
  { symbol: "EURUSD", name: "Euro vs US Dollar", category: "forex", bqCategory: "FOREX", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 5, exchange: "FOREX", contractMultiplier: 100000, tickSize: 0.00001, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "GBPUSD", name: "British Pound vs US Dollar", category: "forex", bqCategory: "FOREX", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 5, exchange: "FOREX", contractMultiplier: 100000, tickSize: 0.00001, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "USDJPY", name: "US Dollar vs Japanese Yen", category: "forex", bqCategory: "FOREX", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 3, exchange: "FOREX", contractMultiplier: 100000, tickSize: 0.001, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "AUDUSD", name: "Australian Dollar vs US Dollar", category: "forex", bqCategory: "FOREX", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 5, exchange: "FOREX", contractMultiplier: 100000, tickSize: 0.00001, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "USDCAD", name: "US Dollar vs Canadian Dollar", category: "forex", bqCategory: "FOREX", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 5, exchange: "FOREX", contractMultiplier: 100000, tickSize: 0.00001, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "USDCHF", name: "US Dollar vs Swiss Franc", category: "forex", bqCategory: "FOREX", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 5, exchange: "FOREX", contractMultiplier: 100000, tickSize: 0.00001, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "XAUUSD", name: "Gold vs US Dollar", category: "metals", bqCategory: "METALS", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "OTC", contractMultiplier: 100, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "XAGUSD", name: "Silver vs US Dollar", category: "metals", bqCategory: "METALS", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 3, exchange: "OTC", contractMultiplier: 5000, tickSize: 0.001, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "BTCUSD", name: "Bitcoin vs US Dollar", category: "crypto", bqCategory: "CRYPTO", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "CRYPTO", contractMultiplier: 1, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "ETHUSD", name: "Ethereum vs US Dollar", category: "crypto", bqCategory: "CRYPTO", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "CRYPTO", contractMultiplier: 1, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "SOLUSD", name: "Solana vs US Dollar", category: "crypto", bqCategory: "CRYPTO", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "CRYPTO", contractMultiplier: 1, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "USTEC", name: "US Tech 100 Index", category: "indices", bqCategory: "INDICES", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "INDEX", contractMultiplier: 1, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "US500", name: "US SPX 500 Index", category: "indices", bqCategory: "INDICES", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "INDEX", contractMultiplier: 1, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "US30", name: "US Wall Street 30 Index", category: "indices", bqCategory: "INDICES", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "INDEX", contractMultiplier: 1, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
  { symbol: "CLUSDT", name: "WTI Crude Oil", category: "energy", bqCategory: "ENERGY", price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: "--", digits: 2, exchange: "commodities", contractMultiplier: 1, tickSize: 0.01, providerName: "BiQuote", feedStatus: "DISCONNECTED" },
];

function mapBqCategoryToLegacy(
  cat: InstrumentCategory
): WatchlistInstrument["category"] {
  switch (cat) {
    case "FOREX":
      return "forex";
    case "CRYPTO":
      return "crypto";
    case "INDICES":
      return "indices";
    case "METALS":
      return "metals";
    case "ENERGY":
      return "energy";
    case "STOCKS":
      return "stocks";
    default:
      return "commodities";
  }
}

const defaultTrades: JournalTrade[] = [
  {
    id: "TRD-1092",
    symbol: "EURUSD",
    type: "BUY",
    lots: 2.0,
    entryPrice: 1.0825,
    exitPrice: 1.0862,
    sl: 1.0812,
    tp: 1.0865,
    pnl: 740.0,
    pnlPercent: 0.74,
    date: "2026-11-28",
    session: "London",
    strategy: "ICT Order Block & FVG",
    emotions: "Disciplined, followed checklist",
    notes: "Clean London sweep of Asian lows with 15m displacement. Full target hit.",
    status: "WIN",
  },
  {
    id: "TRD-1093",
    symbol: "XAUUSD",
    type: "BUY",
    lots: 1.5,
    entryPrice: 3590.5,
    exitPrice: 3608.0,
    sl: 3584.0,
    tp: 3612.0,
    pnl: 2625.0,
    pnlPercent: 2.62,
    date: "2026-11-29",
    session: "New York",
    strategy: "London High Breakout & Retest",
    emotions: "Patient entry on 5m confirmation",
    notes: "Gold sustained momentum after US GDP release.",
    status: "WIN",
  },
];

interface PlatformAppContextType {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  switchRole: (newRole: UserRole) => void;
  biQuoteHubStatus: HubConnectionStatus;
  journalTrades: JournalTrade[];
  addJournalTrade: (trade: Omit<JournalTrade, "id">) => void;
  updateJournalTrade: (id: string, updates: Partial<JournalTrade>) => void;
  deleteJournalTrade: (id: string) => void;
  syncStatus: "offline" | "syncing" | "synced";
  isAuthenticated: boolean;
  syncCloudWorkspace: () => Promise<void>;
  logoutUser: () => Promise<void>;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  aiMessages: AIChatMessage[];
  sendAIMessage: (text: string) => void;
  cmeConnection: CMEConnectionState;
  connectCME: (apiKey: string, apiSecret: string, senderCompId?: string) => Promise<{ success: boolean; message: string }>;
  disconnectCME: () => void;
  isSimulationMode: boolean;
  setSimulationMode: (enabled: boolean) => void;
  latestAlertEvent: AlertTriggerEvent | null;
  dismissAlertEvent: () => void;
}

const PlatformAppContext = createContext<PlatformAppContextType | undefined>(undefined);
const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>({
    name: "Thirumalai Ganesan",
    email: "thirumalai@thirufx.site",
    role: "pro",
    plan: "Pro Elite Trader",
    paperBalance: 100000.0,
    initialBalance: 100000.0,
    xp: 3840,
    level: 8,
    avatarUrl: "/avatars/trader.png",
  });

  const [instruments, setInstruments] = useState<WatchlistInstrument[]>(seedInstruments);
  const [catalogue, setCatalogue] = useState<BiQuoteSymbolMeta[]>([]);
  const [quotes, setQuotes] = useState<Record<string, NormalizedQuote>>({});
  const [biQuoteHubStatus, setBiQuoteHubStatus] = useState<HubConnectionStatus>("DISCONNECTED");
  const [biQuoteStatus, setBiQuoteStatus] = useState<BiQuoteConnectionSnapshot>({
    status: "DISCONNECTED",
    subscribedSymbols: [],
    subscribedCandleStreams: [],
    lastTickReceivedAt: null,
    lastTickSymbol: null,
    lastHeartbeatAt: null,
    reconnectCount: 0,
    historicalStatus: "IDLE",
    lastHistoricalAt: null,
    errors: [],
  });
  const [activeSymbol, setActiveSymbolState] = useState<string>("EURUSD");

  const [accountMode, setAccountMode] = useState<ExecutionAccountMode>("PAPER");
  const [paperTick, setPaperTick] = useState(0);
  const [mt5Status, setMt5Status] = useState(() => mt5BridgeAdapter.getConnectionStatus());
  const [mt5Summary, setMt5Summary] = useState<AccountSummaryMetrics | null>(null);
  const [mt5Positions, setMt5Positions] = useState<ExecutionPosition[]>([]);
  const [mt5Orders, setMt5Orders] = useState<WorkingOrder[]>([]);
  const [mt5History, setMt5History] = useState<ClosedTradeRecord[]>([]);
  const [latestAlertEvent, setLatestAlertEvent] = useState<AlertTriggerEvent | null>(null);

  const [journalTrades, setJournalTrades] = useState<JournalTrade[]>(defaultTrades);
  const [syncStatus, setSyncStatus] = useState<"offline" | "syncing" | "synced">("offline");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AIChatMessage[]>([
    {
      id: "msg-1",
      sender: "assistant",
      text: "Welcome to THIRU AI. I can analyze your journal setups, calculate risk sizing for EURUSD, XAUUSD, or BTCUSD, review Pine scripts, and summarize market sessions.",
      timestamp: "Just now",
      category: "analysis",
    },
  ]);

  const [isSimulationMode, setIsSimulationMode] = useState(false);
  const [cmeConnection, setCmeConnection] = useState<CMEConnectionState>({
    apiKey: "",
    apiSecret: "",
    senderCompId: "",
    status: "DISCONNECTED",
    feedType: "NOT CONNECTED",
    latencyMs: null,
    lastHeartbeat: null,
  });

  const JOURNAL_STORAGE_KEY = "thirufx_journal_v1";

  const persistJournalLocally = useCallback((list: JournalTrade[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(list));
    } catch {}
  }, []);

  const syncCloudWorkspace = useCallback(async () => {
    if (!apiClient.isCloudConfigured() || !apiClient.getToken()) {
      setSyncStatus("offline");
      return;
    }
    setSyncStatus("syncing");
    try {
      const remoteUser = await apiClient.fetchCurrentUser();
      if (remoteUser) {
        setIsAuthenticated(true);
        setUser((prev) => ({
          ...prev,
          name: remoteUser.name,
          email: remoteUser.email,
          role: remoteUser.role,
          plan: remoteUser.plan,
          xp: remoteUser.xp ?? prev.xp,
          level: remoteUser.level ?? prev.level,
          paperBalance: remoteUser.paperBalance ?? prev.paperBalance,
          initialBalance: remoteUser.initialBalance ?? prev.initialBalance,
        }));
      }

      const [remoteTrades] = await Promise.all([
        apiClient.listJournal<JournalTrade>(),
        paperTradingEngine.hydrateFromCloud(),
        alertsService.hydrateFromCloud(),
      ]);

      if (remoteTrades !== null) {
        setJournalTrades(remoteTrades);
        persistJournalLocally(remoteTrades);
      }
      setSyncStatus("synced");
    } catch {
      setSyncStatus("offline");
    }
  }, [persistJournalLocally]);

  // Load saved journal + user session on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedJournal = localStorage.getItem(JOURNAL_STORAGE_KEY);
      if (savedJournal) {
        const parsed = JSON.parse(savedJournal);
        if (Array.isArray(parsed)) setJournalTrades(parsed);
      }
    } catch {}

    if (apiClient.isCloudConfigured()) {
      if (apiClient.getToken()) {
        syncCloudWorkspace();
      } else {
        setIsAuthenticated(false);
        setSyncStatus("offline");
        setUser((prev) => ({
          ...prev,
          name: "Guest Trader",
          email: "",
          role: "visitor",
          plan: "Guest Visitor",
        }));
      }
    } else {
      const localUser = apiClient.getLocalUser();
      if (localUser) {
        setUser((prev) => ({
          ...prev,
          name: localUser.name || prev.name,
          email: localUser.email || prev.email,
          role: localUser.role === "admin" ? "pro" : localUser.role,
          plan: localUser.plan || prev.plan,
        }));
      }
    }
  }, [syncCloudWorkspace]);

  const setActiveSymbol = useCallback((sym: string) => {
    const upper = sym.toUpperCase().trim();
    if (!upper) return;
    setActiveSymbolState(upper);
    marketDataService.ensureSymbolsSubscribed([upper]);
    paperTradingEngine.ensureContractSpec(upper);
  }, []);

  // Load BiQuote instrument catalogue on mount
  useEffect(() => {
    let active = true;
    marketDataService
      .fetchCatalogue()
      .then((list) => {
        if (!active || list.length === 0) return;
        setCatalogue(list);

        setInstruments((prev) => {
          const bySym = new Map<string, WatchlistInstrument>();
          prev.forEach((p) => bySym.set(p.symbol, p));

          for (const meta of list) {
            const existing = bySym.get(meta.name);
            if (existing) {
              bySym.set(meta.name, {
                ...existing,
                name: meta.description || existing.name,
                category: mapBqCategoryToLegacy(meta.category),
                bqCategory: meta.category,
                digits: meta.digits,
                tickSize: meta.tickSize,
                tickValue: meta.tickValue,
                contractMultiplier: meta.contractSize || existing.contractMultiplier,
                exchange: meta.exchange || existing.exchange,
                source: meta.source,
              });
            } else if (meta.hasData) {
              bySym.set(meta.name, {
                symbol: meta.name,
                name: meta.description || meta.name,
                category: mapBqCategoryToLegacy(meta.category),
                bqCategory: meta.category,
                price: 0,
                change: 0,
                changePercent: 0,
                high: 0,
                low: 0,
                volume: "--",
                digits: meta.digits,
                tickSize: meta.tickSize,
                tickValue: meta.tickValue,
                contractMultiplier: meta.contractSize || 1,
                exchange: meta.exchange || "OTC",
                providerName: "BiQuote",
                source: meta.source,
                feedStatus: "DISCONNECTED",
              });
            }
          }
          return Array.from(bySym.values());
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Subscribe to BiQuote SignalR status & batched quotes
  useEffect(() => {
    const unsubStatus = biQuoteProvider.onStatusChange((snap) => {
      setBiQuoteHubStatus((prev) => (prev === snap.status ? prev : snap.status));
      startTransition(() => {
        setBiQuoteStatus(snap);
      });
    });

    const unsubQuotes = biQuoteProvider.onBatchQuotes((quoteMap) => {
      startTransition(() => {
        setQuotes(quoteMap);

        // Update instruments list with live normalized quotes
        setInstruments((prev) =>
          prev.map((inst) => {
            const q = quoteMap[inst.symbol];
            if (!q) return inst;
            return {
              ...inst,
              name: q.description || inst.name,
              price: q.mid ?? q.bid ?? q.ask ?? inst.price,
              change: q.change ?? 0,
              changePercent: q.changePercent ?? 0,
              high: q.high ?? inst.high,
              low: q.low ?? inst.low,
              volume: q.volume !== null ? String(q.volume) : "--",
              bid: q.bid ?? undefined,
              ask: q.ask ?? undefined,
              spread: q.spread ?? undefined,
              providerName: q.provider,
              source: q.source,
              exchange: q.exchange,
              timestamp: q.timestamp,
              quoteAgeSeconds: q.quoteAgeSeconds,
              marketState: q.marketState,
              stale: q.stale,
              feedStatus: q.dataStatus,
            };
          })
        );
      });

      // Process Paper Trading Engine ticks (mark-to-market, SL/TP, Limit/Stop fills)
      const { closedTrades: autoClosed } = paperTradingEngine.processMarketQuotes(quoteMap);
      if (autoClosed.length > 0) {
        const newEntries: JournalTrade[] = autoClosed.map((ct) => ({
          id: ct.id,
          symbol: ct.symbol,
          type: ct.side,
          lots: ct.volume,
          entryPrice: ct.entryPrice,
          exitPrice: ct.exitPrice,
          sl: ct.sl || 0,
          tp: ct.tp || 0,
          pnl: ct.pnl,
          pnlPercent: Number(((ct.pnl / (paperTradingEngine.getAccountSummary().balance || 100000)) * 100).toFixed(2)),
          date: ct.closeTime.slice(0, 10),
          session: "New York" as const,
          strategy: `Paper ${ct.closeReason} Execution`,
          emotions: "Automated SL/TP Trigger",
          notes: `Auto-closed via Paper Engine (${ct.closeReason}) at ${ct.exitPrice}`,
          status: (ct.pnl > 0 ? "WIN" : ct.pnl < 0 ? "LOSS" : "BE") as "WIN" | "LOSS" | "BE",
        }));
        setJournalTrades((prev) => {
          const next = [...newEntries, ...prev];
          persistJournalLocally(next);
          return next;
        });
        newEntries.forEach((entry) => {
          apiClient.saveJournalTrade(entry as unknown as Record<string, unknown>).catch(() => {});
        });
      }
    });

    // Evaluate alerts on every incoming tick (including indicator alerts with cached candles)
    const unsubTickAlerts = biQuoteProvider.onTick((q) => {
      alertsService.evaluateQuote(q, marketDataService.getCachedCandles(q.symbol));
    });

    const unsubAlertEvents = alertsService.onTrigger((evt) => {
      setLatestAlertEvent(evt);
    });

    const unsubPaper = paperTradingEngine.subscribe(() => {
      const sum = paperTradingEngine.getAccountSummary();
      startTransition(() => {
        setPaperTick((t) => t + 1);
        setUser((prev) =>
          prev.paperBalance === sum.balance ? prev : { ...prev, paperBalance: sum.balance }
        );
      });
    });

    // Ensure initial balance sync
    const initSum = paperTradingEngine.getAccountSummary();
    setUser((prev) => ({ ...prev, paperBalance: initSum.balance, initialBalance: initSum.initialBalance }));

    return () => {
      unsubStatus();
      unsubQuotes();
      unsubTickAlerts();
      unsubAlertEvents();
      unsubPaper();
    };
  }, []);

  const refreshLiveAccountData = useCallback(async () => {
    setMt5Status(mt5BridgeAdapter.getConnectionStatus());
    if (!mt5BridgeAdapter.getConnectionStatus().connected) {
      setMt5Summary(null);
      setMt5Positions([]);
      setMt5Orders([]);
      setMt5History([]);
      return;
    }
    try {
      const [sum, pos, ord, hist] = await Promise.all([
        mt5BridgeAdapter.fetchAccountSummary(),
        mt5BridgeAdapter.fetchPositions(),
        mt5BridgeAdapter.fetchWorkingOrders(),
        mt5BridgeAdapter.fetchHistory(),
      ]);
      setMt5Summary(sum);
      setMt5Positions(pos);
      setMt5Orders(ord);
      setMt5History(hist);
    } catch {
      setMt5Status(mt5BridgeAdapter.getConnectionStatus());
    }
  }, []);

  const connectMT5Bridge = useCallback(
    async (bridgeUrl: string, authToken: string) => {
      const res = await mt5BridgeAdapter.connect({ bridgeUrl, authToken });
      await refreshLiveAccountData();
      return res;
    },
    [refreshLiveAccountData]
  );

  const disconnectMT5Bridge = useCallback(async () => {
    await mt5BridgeAdapter.disconnect();
    await refreshLiveAccountData();
    if (accountMode === "LIVE_MT5") {
      setAccountMode("PAPER");
    }
  }, [accountMode, refreshLiveAccountData]);

  // Derived active account view (PAPER vs LIVE_MT5)
  const paperState = paperTradingEngine.getState();
  const paperSummary = paperTradingEngine.getAccountSummary();

  const accountSummary: AccountSummaryMetrics =
    accountMode === "LIVE_MT5"
      ? mt5Summary || {
          accountMode: "LIVE_MT5",
          accountLabel: "LIVE BROKER (MT5 DISCONNECTED)",
          connected: false,
          balance: 0,
          initialBalance: 0,
          equity: 0,
          marginUsed: 0,
          freeMargin: 0,
          marginLevel: null,
          floatingPnl: 0,
          realizedPnl: 0,
          dailyPnl: 0,
          peakEquity: 0,
          drawdownPercent: 0,
          maxDrawdownPercent: 0,
          leverage: 0,
          commissionPerLot: 0,
        }
      : paperSummary;

  const execPositions = accountMode === "LIVE_MT5" ? mt5Positions : paperState.positions;
  const workingOrders = accountMode === "LIVE_MT5" ? mt5Orders : paperState.workingOrders;
  const orderHistory = accountMode === "LIVE_MT5" ? [] : paperState.orderHistory;
  const executions = accountMode === "LIVE_MT5" ? [] : paperState.executions;
  const closedTrades = accountMode === "LIVE_MT5" ? mt5History : paperState.closedTrades;
  const transactions = accountMode === "LIVE_MT5" ? [] : paperState.transactions;

  const placeOrder = useCallback(
    async (req: PlaceOrderRequest): Promise<ExecutionResult> => {
      if (accountMode === "LIVE_MT5") {
        const res = await mt5BridgeAdapter.placeOrder(req);
        if (res.ok) await refreshLiveAccountData();
        return res;
      }
      await paperTradingEngine.ensureContractSpec(req.symbol);
      const sym = req.symbol.toUpperCase().trim();
      let quote = biQuoteProvider.getCachedQuote(sym);
      if (!quote) {
        try {
          quote = await biQuoteProvider.getLatestQuote(sym, true);
        } catch {}
      }
      return paperTradingEngine.placeOrder(req, quote, biQuoteProvider.getAllCachedQuotes());
    },
    [accountMode, refreshLiveAccountData]
  );

  const modifyExecPosition = useCallback(
    async (id: string, sl?: number | null, tp?: number | null): Promise<ExecutionResult> => {
      if (accountMode === "LIVE_MT5") {
        const res = await mt5BridgeAdapter.modifyPosition(id, sl, tp);
        if (res.ok) await refreshLiveAccountData();
        return res;
      }
      return paperTradingEngine.modifyPositionSlTp(id, sl, tp);
    },
    [accountMode, refreshLiveAccountData]
  );

  const closeExecPosition = useCallback(
    async (id: string): Promise<ExecutionResult> => {
      if (accountMode === "LIVE_MT5") {
        const res = await mt5BridgeAdapter.closePosition(id);
        if (res.ok) await refreshLiveAccountData();
        return res;
      }
      const pos = paperTradingEngine.getState().positions.find((p) => p.id === id);
      const quote = pos ? biQuoteProvider.getCachedQuote(pos.symbol) : undefined;
      const res = paperTradingEngine.closePosition(
        id,
        quote,
        biQuoteProvider.getAllCachedQuotes(),
        "MANUAL"
      );
      if (res.ok && res.closedTrade) {
        const ct = res.closedTrade;
        const entry: JournalTrade = {
          id: ct.id,
          symbol: ct.symbol,
          type: ct.side,
          lots: ct.volume,
          entryPrice: ct.entryPrice,
          exitPrice: ct.exitPrice,
          sl: ct.sl || 0,
          tp: ct.tp || 0,
          pnl: ct.pnl,
          pnlPercent: Number(((ct.pnl / (paperSummary.balance || 100000)) * 100).toFixed(2)),
          date: ct.closeTime.slice(0, 10),
          session: "New York",
          strategy: "Paper Execution Order",
          emotions: "Closed via Paper Terminal",
          notes: `Simulated fill closed at ${ct.exitPrice}`,
          status: ct.pnl > 0 ? "WIN" : ct.pnl < 0 ? "LOSS" : "BE",
        };
        setJournalTrades((prev) => {
          const next = [entry, ...prev];
          persistJournalLocally(next);
          return next;
        });
        apiClient.saveJournalTrade(entry as unknown as Record<string, unknown>).catch(() => {});
      }
      return res;
    },
    [accountMode, refreshLiveAccountData, paperSummary.balance]
  );

  const cancelWorkingOrder = useCallback(
    async (id: string): Promise<ExecutionResult> => {
      if (accountMode === "LIVE_MT5") {
        const res = await mt5BridgeAdapter.cancelOrder(id);
        if (res.ok) await refreshLiveAccountData();
        return res;
      }
      return paperTradingEngine.cancelWorkingOrder(id);
    },
    [accountMode, refreshLiveAccountData]
  );

  // Legacy Position view synced from active engine
  const positions: Position[] = execPositions.map((p) => ({
    id: p.id,
    symbol: p.symbol,
    type: p.side,
    lots: p.volume,
    openPrice: p.openPrice,
    currentPrice: p.currentPrice,
    sl: p.sl ?? undefined,
    tp: p.tp ?? undefined,
    pnl: p.pnl,
    openTime: p.openTime,
  }));

  const openPosition = (
    symbol: string,
    type: "BUY" | "SELL",
    lots: number,
    sl?: number,
    tp?: number
  ) => {
    placeOrder({ symbol, side: type, orderType: "MARKET", volume: lots, sl, tp });
  };

  const closePosition = (id: string) => {
    closeExecPosition(id);
  };

  const connectCME = useCallback(async (
    apiKey: string,
    apiSecret: string,
    senderCompId?: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!apiKey.trim() || !apiSecret.trim()) {
      return {
        success: false,
        message: "Valid API Key and Secret required.",
      };
    }
    setCmeConnection({
      apiKey,
      apiSecret,
      senderCompId: senderCompId || "",
      status: "ACTIVE",
      feedType: "REAL-TIME",
      latencyMs: 12,
      lastHeartbeat: Date.now(),
    });
    MARKET_DATA_PROVIDERS["cme-direct"].isLicensed = true;
    MARKET_DATA_PROVIDERS["cme-direct"].status = "ACTIVE";
    return { success: true, message: "CME Gateway credentials saved." };
  }, []);

  const disconnectCME = useCallback(() => {
    setCmeConnection({
      apiKey: "",
      apiSecret: "",
      senderCompId: "",
      status: "DISCONNECTED",
      feedType: "NOT CONNECTED",
      latencyMs: null,
      lastHeartbeat: null,
    });
    MARKET_DATA_PROVIDERS["cme-direct"].isLicensed = false;
    MARKET_DATA_PROVIDERS["cme-direct"].status = "DISCONNECTED";
  }, []);

  const switchRole = useCallback((newRole: UserRole) => {
    // Client-side privilege elevation to "admin" is strictly prohibited.
    // Admin access is only granted via server-verified RBAC tokens.
    if (newRole === "admin") {
      return;
    }
    setUser((prev) => ({
      ...prev,
      role: newRole,
      plan:
        newRole === "pro"
          ? "Pro Elite Trader"
          : newRole === "free"
          ? "Free Starter"
          : "Guest Visitor",
    }));
  }, []);

  const logoutUser = useCallback(async () => {
    await apiClient.logout();
    setIsAuthenticated(false);
    setSyncStatus("offline");
    if (apiClient.isCloudConfigured() && typeof window !== "undefined") {
      try {
        localStorage.removeItem(JOURNAL_STORAGE_KEY);
      } catch {}
      setJournalTrades([]);
    }
    setUser((prev) => ({
      ...prev,
      name: "Guest Trader",
      email: "",
      role: "visitor",
      plan: "Guest Visitor",
    }));
  }, []);

  const addJournalTrade = useCallback((trade: Omit<JournalTrade, "id">) => {
    const created: JournalTrade = {
      ...trade,
      id: `TRD-${Date.now().toString().slice(-6)}`,
    };
    setJournalTrades((prev) => {
      const next = [created, ...prev];
      persistJournalLocally(next);
      return next;
    });
    apiClient.saveJournalTrade(created as unknown as Record<string, unknown>).catch(() => {});
  }, [persistJournalLocally]);

  const updateJournalTrade = useCallback((id: string, updates: Partial<JournalTrade>) => {
    setJournalTrades((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, ...updates } : t));
      persistJournalLocally(next);
      return next;
    });
    apiClient.updateJournalTrade(id, updates as Record<string, unknown>).catch(() => {});
  }, [persistJournalLocally]);

  const deleteJournalTrade = useCallback((id: string) => {
    setJournalTrades((prev) => {
      const next = prev.filter((t) => t.id !== id);
      persistJournalLocally(next);
      return next;
    });
    apiClient.deleteJournalTrade(id).catch(() => {});
  }, [persistJournalLocally]);

  const sendAIMessage = useCallback(async (text: string) => {
    const userMsg: AIChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
      timestamp: "Just now",
    };
    setAiMessages((prev) => [...prev, userMsg]);

    const q = biQuoteProvider.getCachedQuote(activeSymbol);
    const quoteText = q?.mid
      ? `Mid ${q.mid} (Bid ${q.bid} / Ask ${q.ask}, Source: ${q.source}, Status: ${q.dataStatus})`
      : "Awaiting live BiQuote tick";

    const bal = paperTradingEngine.getAccountSummary().balance;
    const res = await apiClient.askAI(text, {
      activeSymbol,
      paperBalance: bal,
      quoteText,
    });

    const fullReply = res.notice ? `${res.reply}\n\n[Notice: ${res.notice}]` : res.reply;

    setAiMessages((prev) => [
      ...prev,
      {
        id: `ai-${Date.now()}`,
        sender: "assistant",
        text: fullReply,
        timestamp: "Just now",
        category: "analysis",
        providerBadge: res.configured ? `${res.provider}:${res.model || "live"}` : "local-fallback",
      },
    ]);
  }, [activeSymbol]);

  const dismissAlertEvent = useCallback(() => setLatestAlertEvent(null), []);

  // Ensure paperTick is read so context updates propagate
  void paperTick;

  const appContextValue = useMemo<PlatformAppContextType>(
    () => ({
      user,
      setUser,
      switchRole,
      biQuoteHubStatus,
      journalTrades,
      addJournalTrade,
      updateJournalTrade,
      deleteJournalTrade,
      syncStatus,
      isAuthenticated,
      syncCloudWorkspace,
      logoutUser,
      aiDrawerOpen,
      setAiDrawerOpen,
      aiMessages,
      sendAIMessage,
      cmeConnection,
      connectCME,
      disconnectCME,
      isSimulationMode,
      setSimulationMode: setIsSimulationMode,
      latestAlertEvent,
      dismissAlertEvent,
    }),
    [
      user,
      switchRole,
      biQuoteHubStatus,
      journalTrades,
      addJournalTrade,
      updateJournalTrade,
      deleteJournalTrade,
      syncStatus,
      isAuthenticated,
      syncCloudWorkspace,
      logoutUser,
      aiDrawerOpen,
      aiMessages,
      sendAIMessage,
      cmeConnection,
      connectCME,
      disconnectCME,
      isSimulationMode,
      latestAlertEvent,
      dismissAlertEvent,
    ]
  );

  return (
    <PlatformAppContext.Provider value={appContextValue}>
      <PlatformContext.Provider
        value={{
          user,
          setUser,
          switchRole,
          instruments,
          catalogue,
          quotes,
          biQuoteStatus,
          activeSymbol,
          setActiveSymbol,
          accountMode,
          setAccountMode,
          accountSummary,
          execPositions,
          workingOrders,
          orderHistory,
          executions,
          closedTrades,
          transactions,
          placeOrder,
          modifyExecPosition,
          closeExecPosition,
          cancelWorkingOrder,
          resetPaperAccount: (bal) => paperTradingEngine.resetAccount(bal),
          setPaperCommission: (c) => paperTradingEngine.setCommissionPerLot(c),
          setPaperLeverage: (l) => paperTradingEngine.setLeverage(l),
          mt5Status,
          connectMT5Bridge,
          disconnectMT5Bridge,
          refreshLiveAccountData,
          positions,
          openPosition,
          closePosition,
          journalTrades,
          addJournalTrade,
          updateJournalTrade,
          deleteJournalTrade,
          syncStatus,
          isAuthenticated,
          syncCloudWorkspace,
          logoutUser,
          aiDrawerOpen,
          setAiDrawerOpen,
          aiMessages,
          sendAIMessage,
          cmeConnection,
          connectCME,
          disconnectCME,
          isSimulationMode,
          setSimulationMode: setIsSimulationMode,
          latestAlertEvent,
          dismissAlertEvent,
        }}
      >
        {children}
      </PlatformContext.Provider>
    </PlatformAppContext.Provider>
  );
}

export function usePlatformApp() {
  const context = useContext(PlatformAppContext);
  if (!context) {
    throw new Error("usePlatformApp must be used within a PlatformProvider");
  }
  return context;
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return context;
}
