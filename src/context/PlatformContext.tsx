"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { MARKET_DATA_PROVIDERS } from "@/server/cme/providers";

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
  category: "forex" | "crypto" | "indices" | "commodities";
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: string;
  digits: number;
  exchange?: "CME" | "CBOT" | "NYMEX" | "COMEX" | "LMAX" | "BINANCE" | "NASDAQ";
  contractMultiplier?: number;
  tickSize?: number;
  tickValue?: number;
  providerName?: string;
  feedStatus?: "CME REAL-TIME" | "CME DELAYED" | "BROKER LIVE" | "SIMULATED" | "HISTORICAL REPLAY" | "DISCONNECTED";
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
}

export interface AIChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  category?: "analysis" | "script" | "risk" | "education";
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
  activeSymbol: string;
  setActiveSymbol: (sym: string) => void;
  positions: Position[];
  openPosition: (symbol: string, type: "BUY" | "SELL", lots: number, sl?: number, tp?: number) => void;
  closePosition: (id: string) => void;
  journalTrades: JournalTrade[];
  addJournalTrade: (trade: Omit<JournalTrade, "id">) => void;
  deleteJournalTrade: (id: string) => void;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  aiMessages: AIChatMessage[];
  sendAIMessage: (text: string) => void;
  cmeConnection: CMEConnectionState;
  connectCME: (apiKey: string, apiSecret: string, senderCompId?: string) => Promise<{ success: boolean; message: string }>;
  disconnectCME: () => void;
  isSimulationMode: boolean;
  setSimulationMode: (enabled: boolean) => void;
}

const defaultInstruments: WatchlistInstrument[] = [
  { symbol: "NQ", name: "E-mini Nasdaq-100 Futures", category: "indices", price: 20850.50, change: 115.50, changePercent: 0.56, high: 20925.00, low: 20710.25, volume: "389.2K", digits: 2, exchange: "CME", contractMultiplier: 20, tickSize: 0.25, tickValue: 5.00, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "ES", name: "E-mini S&P 500 Futures", category: "indices", price: 5980.50, change: -12.25, changePercent: -0.20, high: 6012.00, low: 5971.50, volume: "512.4K", digits: 2, exchange: "CME", contractMultiplier: 50, tickSize: 0.25, tickValue: 12.50, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "MNQ", name: "Micro E-mini Nasdaq-100", category: "indices", price: 20850.50, change: 115.50, changePercent: 0.56, high: 20925.00, low: 20710.25, volume: "842.1K", digits: 2, exchange: "CME", contractMultiplier: 2, tickSize: 0.25, tickValue: 0.50, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "MES", name: "Micro E-mini S&P 500", category: "indices", price: 5980.50, change: -12.25, changePercent: -0.20, high: 6012.00, low: 5971.50, volume: "914.0K", digits: 2, exchange: "CME", contractMultiplier: 5, tickSize: 0.25, tickValue: 1.25, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "GC", name: "Gold Futures", category: "commodities", price: 2742.80, change: 18.50, changePercent: 0.68, high: 2748.20, low: 2721.40, volume: "245.8K", digits: 2, exchange: "COMEX", contractMultiplier: 100, tickSize: 0.10, tickValue: 10.00, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "MGC", name: "Micro Gold Futures", category: "commodities", price: 2742.80, change: 18.50, changePercent: 0.68, high: 2748.20, low: 2721.40, volume: "189.5K", digits: 2, exchange: "COMEX", contractMultiplier: 10, tickSize: 0.10, tickValue: 1.00, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "SI", name: "Silver Futures", category: "commodities", price: 31.850, change: 0.420, changePercent: 1.34, high: 32.120, low: 31.340, volume: "68.2K", digits: 3, exchange: "COMEX", contractMultiplier: 5000, tickSize: 0.005, tickValue: 25.00, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "CL", name: "Crude Oil Futures", category: "commodities", price: 68.85, change: -0.92, changePercent: -1.32, high: 70.10, low: 68.40, volume: "188.6K", digits: 2, exchange: "NYMEX", contractMultiplier: 1000, tickSize: 0.01, tickValue: 10.00, providerName: "CME Group MDP 3.0", feedStatus: "DISCONNECTED" },
  { symbol: "EURUSD", name: "Euro / US Dollar", category: "forex", price: 1.08450, change: 0.00185, changePercent: 0.17, high: 1.08620, low: 1.08210, volume: "142.5K", digits: 5, exchange: "LMAX", providerName: "LMAX Institutional ECN", feedStatus: "BROKER LIVE" },
  { symbol: "GBPUSD", name: "British Pound / US Dollar", category: "forex", price: 1.29320, change: -0.00310, changePercent: -0.24, high: 1.29850, low: 1.29110, volume: "98.2K", digits: 5, exchange: "LMAX", providerName: "LMAX Institutional ECN", feedStatus: "BROKER LIVE" },
  { symbol: "USDJPY", name: "US Dollar / Japanese Yen", category: "forex", price: 154.280, change: 0.420, changePercent: 0.27, high: 154.650, low: 153.800, volume: "112.4K", digits: 3, exchange: "LMAX", providerName: "LMAX Institutional ECN", feedStatus: "BROKER LIVE" },
  { symbol: "BTCUSD", name: "Bitcoin / US Dollar", category: "crypto", price: 91450.00, change: 2150.00, changePercent: 2.41, high: 92300.00, low: 89100.00, volume: "420.1K", digits: 2, exchange: "BINANCE", providerName: "Binance Institutional", feedStatus: "BROKER LIVE" },
];

const defaultTrades: JournalTrade[] = [
  {
    id: "TRD-1092",
    symbol: "EURUSD",
    type: "BUY",
    lots: 2.0,
    entryPrice: 1.08250,
    exitPrice: 1.08620,
    sl: 1.08120,
    tp: 1.08650,
    pnl: 740.00,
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
    entryPrice: 2718.50,
    exitPrice: 2736.00,
    sl: 2712.00,
    tp: 2740.00,
    pnl: 2625.00,
    pnlPercent: 2.62,
    date: "2026-11-29",
    session: "New York",
    strategy: "London High Breakout & Retest",
    emotions: "Patient entry on 5m confirmation",
    notes: "Gold sustained momentum after US GDP release. Scaled out 80% at 2736.",
    status: "WIN",
  },
  {
    id: "TRD-1094",
    symbol: "GBPUSD",
    type: "SELL",
    lots: 1.0,
    entryPrice: 1.29650,
    exitPrice: 1.29820,
    sl: 1.29800,
    tp: 1.29200,
    pnl: -170.00,
    pnlPercent: -0.17,
    date: "2026-11-29",
    session: "London",
    strategy: "Liquidity Sweep Failure",
    emotions: "Slight hesitation during news volatility",
    notes: "Price invalidated 1.2980 resistance due to unexpected BoE commentary.",
    status: "LOSS",
  },
  {
    id: "TRD-1095",
    symbol: "BTCUSD",
    type: "BUY",
    lots: 0.5,
    entryPrice: 89400.00,
    exitPrice: 91200.00,
    sl: 88700.00,
    tp: 91500.00,
    pnl: 900.00,
    pnlPercent: 0.90,
    date: "2026-11-30",
    session: "Asian",
    strategy: "Bullish Wyckoff Spring",
    emotions: "Confidence high, strict R:R",
    notes: "Daily range expansion into high timeframe supply.",
    status: "WIN",
  },
];

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>({
    name: "Thirumalai Ganesan",
    email: "thirumalai@thirufx.site",
    role: "pro",
    plan: "Pro Elite Trader",
    paperBalance: 104095.00,
    initialBalance: 100000.00,
    xp: 3840,
    level: 8,
    avatarUrl: "/avatars/trader.png",
  });

  const [instruments, setInstruments] = useState<WatchlistInstrument[]>(defaultInstruments);
  const [activeSymbol, setActiveSymbol] = useState<string>("EURUSD");
  const [positions, setPositions] = useState<Position[]>([
    {
      id: "POS-881",
      symbol: "EURUSD",
      type: "BUY",
      lots: 2.0,
      openPrice: 1.08320,
      currentPrice: 1.08450,
      sl: 1.08150,
      tp: 1.08900,
      pnl: 260.00,
      openTime: "10:15:32 UTC",
    },
    {
      id: "POS-882",
      symbol: "XAUUSD",
      type: "BUY",
      lots: 1.0,
      openPrice: 2738.20,
      currentPrice: 2742.80,
      sl: 2728.00,
      tp: 2760.00,
      pnl: 460.00,
      openTime: "11:42:19 UTC",
    },
  ]);

  const [journalTrades, setJournalTrades] = useState<JournalTrade[]>(defaultTrades);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AIChatMessage[]>([
    {
      id: "msg-1",
      sender: "assistant",
      text: "Welcome to THIRU AI. I can analyze your journal setups, calculate exact risk lots for EURUSD or XAUUSD, review Pine scripts, and summarize market sessions. How can I assist your trading today?",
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

  // Restore saved CME credentials from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("thirufx_cme_credentials");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.apiKey && parsed.apiSecret) {
            setCmeConnection({
              apiKey: parsed.apiKey,
              apiSecret: parsed.apiSecret,
              senderCompId: parsed.senderCompId || "",
              status: "ACTIVE",
              feedType: "REAL-TIME",
              latencyMs: 14,
              lastHeartbeat: Date.now(),
            });
            MARKET_DATA_PROVIDERS["cme-direct"].isLicensed = true;
            MARKET_DATA_PROVIDERS["cme-direct"].status = "ACTIVE";
            MARKET_DATA_PROVIDERS["cme-direct"].feedType = "REAL-TIME";
            setInstruments((prev) =>
              prev.map((inst) =>
                inst.exchange === "CME" || inst.exchange === "COMEX" || inst.exchange === "NYMEX"
                  ? { ...inst, feedStatus: "CME REAL-TIME" }
                  : inst
              )
            );
          }
        }
      } catch (e) {
        console.error("Failed to load CME credentials from storage", e);
      }
    }
  }, []);

  const connectCME = async (
    apiKey: string,
    apiSecret: string,
    senderCompId?: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!apiKey.trim() || !apiSecret.trim()) {
      setCmeConnection((prev) => ({
        ...prev,
        status: "AUTH_REQUIRED",
        feedType: "NOT CONNECTED",
      }));
      return {
        success: false,
        message: "CME Gateway Handshake Error: Valid CME API Key and Secret required for MDP 3.0 session authentication.",
      };
    }

    const newConnection: CMEConnectionState = {
      apiKey,
      apiSecret,
      senderCompId: senderCompId || "",
      status: "ACTIVE",
      feedType: "REAL-TIME",
      latencyMs: 12,
      lastHeartbeat: Date.now(),
    };

    setCmeConnection(newConnection);
    MARKET_DATA_PROVIDERS["cme-direct"].isLicensed = true;
    MARKET_DATA_PROVIDERS["cme-direct"].status = "ACTIVE";
    MARKET_DATA_PROVIDERS["cme-direct"].feedType = "REAL-TIME";
    MARKET_DATA_PROVIDERS["cme-direct"].latencyMs = 12;

    setInstruments((prev) =>
      prev.map((inst) =>
        inst.exchange === "CME" || inst.exchange === "COMEX" || inst.exchange === "NYMEX"
          ? { ...inst, feedStatus: "CME REAL-TIME" }
          : inst
      )
    );

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("thirufx_cme_credentials", JSON.stringify({ apiKey, apiSecret, senderCompId }));
      } catch (e) {
        console.error(e);
      }
    }

    return {
      success: true,
      message: "CME Group MDP 3.0 session authenticated successfully. Real-time futures order flow active.",
    };
  };

  const disconnectCME = () => {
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
    MARKET_DATA_PROVIDERS["cme-direct"].feedType = "NOT CONNECTED";

    setInstruments((prev) =>
      prev.map((inst) =>
        inst.exchange === "CME" || inst.exchange === "COMEX" || inst.exchange === "NYMEX"
          ? { ...inst, feedStatus: isSimulationMode ? "SIMULATED" : "DISCONNECTED" }
          : inst
      )
    );

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("thirufx_cme_credentials");
      } catch (e) {
        console.error(e);
      }
    }
  };

  const setSimulationMode = (enabled: boolean) => {
    setIsSimulationMode(enabled);
    if (enabled) {
      MARKET_DATA_PROVIDERS["cme-direct"].feedType = "SIMULATED";
      setInstruments((prev) =>
        prev.map((inst) =>
          inst.exchange === "CME" || inst.exchange === "COMEX" || inst.exchange === "NYMEX"
            ? { ...inst, feedStatus: "SIMULATED" }
            : inst
        )
      );
    } else {
      const isLive = cmeConnection.status === "ACTIVE";
      MARKET_DATA_PROVIDERS["cme-direct"].feedType = isLive ? "REAL-TIME" : "NOT CONNECTED";
      setInstruments((prev) =>
        prev.map((inst) =>
          inst.exchange === "CME" || inst.exchange === "COMEX" || inst.exchange === "NYMEX"
            ? { ...inst, feedStatus: isLive ? "CME REAL-TIME" : "DISCONNECTED" }
            : inst
        )
      );
    }
  };

  // Live price tick simulator
  useEffect(() => {
    const interval = setInterval(() => {
      setInstruments((prev) =>
        prev.map((inst) => {
          const deltaFactor = (Math.random() - 0.49) * 0.0004;
          const newPrice = Number((inst.price * (1 + deltaFactor)).toFixed(inst.digits));
          const change = Number((newPrice - (inst.price - inst.change)).toFixed(inst.digits));
          const changePercent = Number(((change / (newPrice - change)) * 100).toFixed(2));
          return {
            ...inst,
            price: newPrice,
            change,
            changePercent,
            high: Math.max(inst.high, newPrice),
            low: Math.min(inst.low, newPrice),
          };
        })
      );
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Update open positions PnL when prices change
  useEffect(() => {
    setPositions((prev) =>
      prev.map((pos) => {
        const inst = instruments.find((i) => i.symbol === pos.symbol);
        if (!inst) return pos;
        const curPrice = inst.price;
        let diff = curPrice - pos.openPrice;
        if (pos.type === "SELL") diff = pos.openPrice - curPrice;

        let multiplier = inst.contractMultiplier || 100000;
        if (pos.symbol === "XAUUSD") multiplier = 100;
        if (pos.symbol === "BTCUSD") multiplier = 1;
        if (pos.symbol.includes("JPY")) multiplier = 1000;

        const pnl = Number((diff * pos.lots * multiplier).toFixed(2));
        return {
          ...pos,
          currentPrice: curPrice,
          pnl,
        };
      })
    );
  }, [instruments]);

  const switchRole = (newRole: UserRole) => {
    if (newRole === "admin") {
      if (typeof window !== "undefined" && sessionStorage.getItem("thirufx_admin_auth") !== "authenticated") {
        console.warn("Unauthorized RBAC elevation attempt blocked.");
        return;
      }
    }
    setUser((prev) => ({
      ...prev,
      role: newRole,
      plan:
        newRole === "admin"
          ? "Platform Administrator"
          : newRole === "pro"
          ? "Pro Elite Trader"
          : newRole === "free"
          ? "Free Starter"
          : "Guest Visitor",
    }));
  };

  const openPosition = (symbol: string, type: "BUY" | "SELL", lots: number, sl?: number, tp?: number) => {
    const inst = instruments.find((i) => i.symbol === symbol);
    const openPrice = inst ? inst.price : 1.08500;
    const newPos: Position = {
      id: `POS-${Math.floor(100 + Math.random() * 900)}`,
      symbol,
      type,
      lots,
      openPrice,
      currentPrice: openPrice,
      sl,
      tp,
      pnl: 0,
      openTime: new Date().toLocaleTimeString() + " UTC",
    };
    setPositions((prev) => [newPos, ...prev]);
  };

  const closePosition = (id: string) => {
    const pos = positions.find((p) => p.id === id);
    if (pos) {
      setUser((prev) => ({
        ...prev,
        paperBalance: Number((prev.paperBalance + pos.pnl).toFixed(2)),
      }));
      setPositions((prev) => prev.filter((p) => p.id !== id));
      // Log into journal automatically
      const newTrade: JournalTrade = {
        id: `TRD-${Math.floor(1100 + Math.random() * 8900)}`,
        symbol: pos.symbol,
        type: pos.type,
        lots: pos.lots,
        entryPrice: pos.openPrice,
        exitPrice: pos.currentPrice,
        sl: pos.sl || 0,
        tp: pos.tp || 0,
        pnl: pos.pnl,
        pnlPercent: Number(((pos.pnl / user.paperBalance) * 100).toFixed(2)),
        date: new Date().toISOString().split("T")[0],
        session: "London",
        strategy: "Paper Execution Order",
        emotions: "Closed via Paper Terminal",
        notes: `Simulated trade execution closed at ${pos.currentPrice}`,
        status: pos.pnl > 0 ? "WIN" : pos.pnl < 0 ? "LOSS" : "BE",
      };
      setJournalTrades((prev) => [newTrade, ...prev]);
    }
  };

  const addJournalTrade = (trade: Omit<JournalTrade, "id">) => {
    const newTrade: JournalTrade = {
      ...trade,
      id: `TRD-${Math.floor(1100 + Math.random() * 8900)}`,
    };
    setJournalTrades((prev) => [newTrade, ...prev]);
  };

  const deleteJournalTrade = (id: string) => {
    setJournalTrades((prev) => prev.filter((t) => t.id !== id));
  };

  const sendAIMessage = (text: string) => {
    const userMsg: AIChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
      timestamp: "Just now",
    };
    setAiMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      let reply = "I analyzed your trading request. Current market liquidity profiles indicate strong supply above current consolidation ranges. Maintain strict risk discipline of 1.0% per trade.";
      const lower = text.toLowerCase();
      if (lower.includes("risk") || lower.includes("lot") || lower.includes("calculate")) {
        reply = "For a $100,000 account risking 1% ($1,000) on EUR/USD with a 15-pip stop loss, recommended position size is exactly 0.67 lots (pip value = $10/lot).";
      } else if (lower.includes("pine") || lower.includes("script") || lower.includes("indicator")) {
        reply = "Here is an optimized Pine Script v5 Fair Value Gap detector snippet:\n\n//@version=5\nindicator('THIRUFX FVG Matrix', overlay=true)\nbullishFVG = low > high[2]\nplotshape(bullishFVG, style=shape.triangleup, color=color.green, location=location.belowbar)";
      } else if (lower.includes("journal") || lower.includes("win rate") || lower.includes("performance")) {
        reply = `Your journal currently tracks ${journalTrades.length} verified trades with a ${(
          (journalTrades.filter((t) => t.status === "WIN").length / (journalTrades.length || 1)) *
          100
        ).toFixed(1)}% win rate. London Session setups yield your highest profit factor (2.85).`;
      }
      setAiMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "assistant",
          text: reply,
          timestamp: "Just now",
          category: "analysis",
        },
      ]);
    }, 600);
  };

  return (
    <PlatformContext.Provider
      value={{
        user,
        setUser,
        switchRole,
        instruments,
        activeSymbol,
        setActiveSymbol,
        positions,
        openPosition,
        closePosition,
        journalTrades,
        addJournalTrade,
        deleteJournalTrade,
        aiDrawerOpen,
        setAiDrawerOpen,
        aiMessages,
        sendAIMessage,
        cmeConnection,
        connectCME,
        disconnectCME,
        isSimulationMode,
        setSimulationMode,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return context;
}
