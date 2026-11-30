/**
 * THIRUFX MULTI-PROVIDER MARKET DATA ARCHITECTURE
 * 
 * Strict multi-provider abstraction layer.
 * Mandate:
 * - Every instrument displays its actual data provider.
 * - Never silently substitute one instrument's feed for another.
 * - Clear entitlement and connection status tracking for each provider.
 */

export type MarketDataProviderId = 
  | "cme-direct" 
  | "cme-distributor" 
  | "spot-fx-lmax" 
  | "crypto-binance" 
  | "equities-nasdaq"
  | "simulated-engine";

export interface MarketDataProviderInfo {
  id: MarketDataProviderId;
  name: string;
  sourceType: "Direct Exchange" | "Authorized Distributor" | "Institutional ECN" | "Simulated Engine";
  assetClasses: ("Futures" | "Forex" | "Crypto" | "Equities" | "Commodities")[];
  instruments: string[];
  protocol: "WebSocket / FIX / MDP 3.0" | "WebSocket JSON" | "FIX 4.4" | "GCP Pub/Sub" | "Internal Tick Bus";
  entitlementRequired: string;
  isLicensed: boolean;
  status: "ACTIVE" | "DISCONNECTED" | "CONNECTING" | "AUTH_REQUIRED" | "MAINTENANCE";
  feedType: "REAL-TIME" | "DELAYED (10m)" | "HISTORICAL" | "SIMULATED" | "NOT CONNECTED";
  latencyMs: number | null;
  lastHeartbeat: number | null;
  reconnectAttempts: number;
}

export const MARKET_DATA_PROVIDERS: Record<MarketDataProviderId, MarketDataProviderInfo> = {
  "cme-direct": {
    id: "cme-direct",
    name: "CME Group MDP 3.0 / WebSocket API",
    sourceType: "Direct Exchange",
    assetClasses: ["Futures", "Commodities"],
    instruments: ["NQ", "MNQ", "ES", "MES", "GC", "MGC", "SI", "CL"],
    protocol: "WebSocket / FIX / MDP 3.0",
    entitlementRequired: "CME Market Data License (Non-Pro or Institutional Level 1/2)",
    isLicensed: false, // Default false until valid licensed credentials configured
    status: "DISCONNECTED",
    feedType: "NOT CONNECTED",
    latencyMs: null,
    lastHeartbeat: null,
    reconnectAttempts: 0,
  },

  "cme-distributor": {
    id: "cme-distributor",
    name: "Authorized CME Licensed Distributor (Rithmic / CQG / dxFeed)",
    sourceType: "Authorized Distributor",
    assetClasses: ["Futures"],
    instruments: ["NQ", "ES", "GC", "CL"],
    protocol: "WebSocket JSON",
    entitlementRequired: "Distributor CME Futures Data Entitlement",
    isLicensed: false,
    status: "DISCONNECTED",
    feedType: "NOT CONNECTED",
    latencyMs: null,
    lastHeartbeat: null,
    reconnectAttempts: 0,
  },

  "spot-fx-lmax": {
    id: "spot-fx-lmax",
    name: "LMAX Exchange / Institutional FX ECN",
    sourceType: "Institutional ECN",
    assetClasses: ["Forex"],
    instruments: ["EURUSD", "GBPUSD", "USDJPY"],
    protocol: "FIX 4.4",
    entitlementRequired: "LMAX Institutional Direct Feed Agreement",
    isLicensed: true,
    status: "ACTIVE",
    feedType: "REAL-TIME",
    latencyMs: 14,
    lastHeartbeat: Date.now(),
    reconnectAttempts: 0,
  },

  "crypto-binance": {
    id: "crypto-binance",
    name: "Binance Institutional Market Data Feed",
    sourceType: "Direct Exchange",
    assetClasses: ["Crypto"],
    instruments: ["BTCUSD", "ETHUSD", "SOLUSD"],
    protocol: "WebSocket JSON",
    entitlementRequired: "Binance VIP API Tier 1+",
    isLicensed: true,
    status: "ACTIVE",
    feedType: "REAL-TIME",
    latencyMs: 28,
    lastHeartbeat: Date.now(),
    reconnectAttempts: 0,
  },

  "equities-nasdaq": {
    id: "equities-nasdaq",
    name: "Nasdaq TotalView / UTP Level 1 & 2",
    sourceType: "Direct Exchange",
    assetClasses: ["Equities"],
    instruments: ["SPX500", "NAS100", "AAPL", "NVDA"],
    protocol: "GCP Pub/Sub",
    entitlementRequired: "Nasdaq Consolidated Tape Association (CTA/UTP) Agreement",
    isLicensed: false,
    status: "DISCONNECTED",
    feedType: "NOT CONNECTED",
    latencyMs: null,
    lastHeartbeat: null,
    reconnectAttempts: 0,
  },

  "simulated-engine": {
    id: "simulated-engine",
    name: "THIRUFX Institutional Simulation Engine",
    sourceType: "Simulated Engine",
    assetClasses: ["Futures", "Forex", "Crypto", "Commodities"],
    instruments: ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD", "SPX500", "NAS100", "USOIL", "NQ", "ES", "GC", "CL"],
    protocol: "Internal Tick Bus",
    entitlementRequired: "Included with Free & Pro Platform Membership",
    isLicensed: true,
    status: "ACTIVE",
    feedType: "SIMULATED",
    latencyMs: 1,
    lastHeartbeat: Date.now(),
    reconnectAttempts: 0,
  },
};

/**
 * Returns provider attribution and exact status for any given instrument symbol.
 */
export function getInstrumentProviderAttribution(symbol: string): {
  providerId: MarketDataProviderId;
  providerName: string;
  sourceType: string;
  badgeLabel: "CME REAL-TIME" | "CME DELAYED" | "BROKER LIVE" | "SIMULATED" | "HISTORICAL REPLAY" | "DISCONNECTED";
  isRealFeed: boolean;
} {
  const upper = symbol.toUpperCase().trim();

  // CME futures checks
  if (["NQ", "MNQ", "ES", "MES", "GC", "MGC", "SI", "CL", "NQ1!", "ES1!", "GC1!", "CL1!"].some((s) => upper.startsWith(s))) {
    const cmeDirect = MARKET_DATA_PROVIDERS["cme-direct"];
    if (cmeDirect.isLicensed && cmeDirect.status === "ACTIVE") {
      return {
        providerId: "cme-direct",
        providerName: "CME Group MDP 3.0",
        sourceType: "Direct Exchange",
        badgeLabel: "CME REAL-TIME",
        isRealFeed: true,
      };
    } else if (cmeDirect.status === "CONNECTING") {
      return {
        providerId: "cme-direct",
        providerName: "CME Group MDP 3.0",
        sourceType: "Direct Exchange",
        badgeLabel: "CME DELAYED",
        isRealFeed: true,
      };
    } else if (cmeDirect.feedType === "SIMULATED") {
      return {
        providerId: "simulated-engine",
        providerName: "THIRUFX Paper Simulation Engine",
        sourceType: "Simulated Engine",
        badgeLabel: "SIMULATED",
        isRealFeed: false,
      };
    } else {
      // Unlicensed or credentials not provided — strictly adhere to NOT CONNECTED mandate
      return {
        providerId: "cme-direct",
        providerName: "CME Group Direct (Not Connected — Licensing Credentials Required)",
        sourceType: "Direct Exchange",
        badgeLabel: "DISCONNECTED",
        isRealFeed: false,
      };
    }
  }

  // Spot FX checks
  if (["EURUSD", "GBPUSD", "USDJPY"].includes(upper)) {
    return {
      providerId: "spot-fx-lmax",
      providerName: "LMAX Institutional ECN",
      sourceType: "Institutional ECN",
      badgeLabel: "BROKER LIVE",
      isRealFeed: true,
    };
  }

  // Crypto checks
  if (["BTCUSD", "ETHUSD", "SOLUSD"].includes(upper)) {
    return {
      providerId: "crypto-binance",
      providerName: "Binance Institutional Feed",
      sourceType: "Direct Exchange",
      badgeLabel: "BROKER LIVE",
      isRealFeed: true,
    };
  }

  // Default fallback
  return {
    providerId: "simulated-engine",
    providerName: "THIRUFX Paper Engine",
    sourceType: "Simulated Engine",
    badgeLabel: "SIMULATED",
    isRealFeed: false,
  };
}
