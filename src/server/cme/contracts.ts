/**
 * THIRUFX ZEUS TERMINAL — CME GROUP INSTRUMENTS & CONTRACTS REGISTRY
 * 
 * Formal contract specifications for CME, CBOT, NYMEX, and COMEX futures contracts.
 * Supports:
 * - Active front-month and tradable quarterly/monthly expiries
 * - Tick sizes, tick values, and contract multipliers
 * - Regular Trading Hours (RTH) vs. Extended Trading Hours (ETH)
 * - Contract rollover rules and continuous futures symbol mapping (e.g. NQ1! -> NQM26)
 */

export interface CMEContractSpec {
  symbol: string;             // Root continuous symbol, e.g. "NQ1!" or "NQ"
  tickerRoot: string;         // Underlying root, e.g. "NQ"
  name: string;               // Full descriptive name
  exchange: "CME" | "CBOT" | "NYMEX" | "COMEX";
  category: "indices" | "commodities" | "metals" | "energies" | "rates";
  contractMultiplier: number; // E.g. $20 for NQ, $50 for ES, 1000 for CL
  tickSize: number;           // Minimum price fluctuation (e.g. 0.25 for NQ, 0.01 for CL)
  tickValue: number;          // Dollar value per tick = tickSize * contractMultiplier
  currency: string;
  priceFormatDecimals: number;
  tradingHours: {
    rthOpen: string;          // "09:30" EST
    rthClose: string;         // "16:15" EST
    ethOpen: string;          // "18:00" EST
    ethClose: string;         // "17:00" EST (next day)
    maintenanceBreak: string; // "17:00 - 18:00" EST
    timeZone: "America/New_York";
  };
  settlementMethod: "Financial" | "Physical";
  activeContract: string;     // Active front-month contract code, e.g. "NQM26"
  nextRolloverDate: string;   // YYYY-MM-DD
  expiryMonths: string[];     // Month codes e.g. ["H", "M", "U", "Z"] for quarterly
  availableExpiries: {
    contractCode: string;     // e.g. "NQM26"
    monthName: string;        // "June 2026"
    expiryDate: string;       // "2026-06-19"
    isFrontMonth: boolean;
  }[];
}

export const CME_MONTH_CODES: Record<string, string> = {
  F: "January",
  G: "February",
  H: "March",
  J: "April",
  K: "May",
  M: "June",
  N: "July",
  Q: "August",
  U: "September",
  V: "October",
  X: "November",
  Z: "December",
};

export const CME_CONTRACT_REGISTRY: Record<string, CMEContractSpec> = {
  NQ: {
    symbol: "NQ1!",
    tickerRoot: "NQ",
    name: "E-mini Nasdaq-100 Index Futures",
    exchange: "CME",
    category: "indices",
    contractMultiplier: 20,
    tickSize: 0.25,
    tickValue: 5.00,
    currency: "USD",
    priceFormatDecimals: 2,
    tradingHours: {
      rthOpen: "09:30",
      rthClose: "16:15",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Financial",
    activeContract: "NQM26",
    nextRolloverDate: "2026-06-11",
    expiryMonths: ["H", "M", "U", "Z"],
    availableExpiries: [
      { contractCode: "NQM26", monthName: "June 2026", expiryDate: "2026-06-19", isFrontMonth: true },
      { contractCode: "NQU26", monthName: "September 2026", expiryDate: "2026-09-18", isFrontMonth: false },
      { contractCode: "NQZ26", monthName: "December 2026", expiryDate: "2026-12-18", isFrontMonth: false },
      { contractCode: "NQH27", monthName: "March 2027", expiryDate: "2027-03-19", isFrontMonth: false },
    ],
  },

  MNQ: {
    symbol: "MNQ1!",
    tickerRoot: "MNQ",
    name: "Micro E-mini Nasdaq-100 Index Futures",
    exchange: "CME",
    category: "indices",
    contractMultiplier: 2,
    tickSize: 0.25,
    tickValue: 0.50,
    currency: "USD",
    priceFormatDecimals: 2,
    tradingHours: {
      rthOpen: "09:30",
      rthClose: "16:15",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Financial",
    activeContract: "MNQM26",
    nextRolloverDate: "2026-06-11",
    expiryMonths: ["H", "M", "U", "Z"],
    availableExpiries: [
      { contractCode: "MNQM26", monthName: "June 2026", expiryDate: "2026-06-19", isFrontMonth: true },
      { contractCode: "MNQU26", monthName: "September 2026", expiryDate: "2026-09-18", isFrontMonth: false },
      { contractCode: "MNQZ26", monthName: "December 2026", expiryDate: "2026-12-18", isFrontMonth: false },
      { contractCode: "MNQH27", monthName: "March 2027", expiryDate: "2027-03-19", isFrontMonth: false },
    ],
  },

  ES: {
    symbol: "ES1!",
    tickerRoot: "ES",
    name: "E-mini S&P 500 Index Futures",
    exchange: "CME",
    category: "indices",
    contractMultiplier: 50,
    tickSize: 0.25,
    tickValue: 12.50,
    currency: "USD",
    priceFormatDecimals: 2,
    tradingHours: {
      rthOpen: "09:30",
      rthClose: "16:15",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Financial",
    activeContract: "ESM26",
    nextRolloverDate: "2026-06-11",
    expiryMonths: ["H", "M", "U", "Z"],
    availableExpiries: [
      { contractCode: "ESM26", monthName: "June 2026", expiryDate: "2026-06-19", isFrontMonth: true },
      { contractCode: "ESU26", monthName: "September 2026", expiryDate: "2026-09-18", isFrontMonth: false },
      { contractCode: "ESZ26", monthName: "December 2026", expiryDate: "2026-12-18", isFrontMonth: false },
      { contractCode: "ESH27", monthName: "March 2027", expiryDate: "2027-03-19", isFrontMonth: false },
    ],
  },

  MES: {
    symbol: "MES1!",
    tickerRoot: "MES",
    name: "Micro E-mini S&P 500 Index Futures",
    exchange: "CME",
    category: "indices",
    contractMultiplier: 5,
    tickSize: 0.25,
    tickValue: 1.25,
    currency: "USD",
    priceFormatDecimals: 2,
    tradingHours: {
      rthOpen: "09:30",
      rthClose: "16:15",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Financial",
    activeContract: "MESM26",
    nextRolloverDate: "2026-06-11",
    expiryMonths: ["H", "M", "U", "Z"],
    availableExpiries: [
      { contractCode: "MESM26", monthName: "June 2026", expiryDate: "2026-06-19", isFrontMonth: true },
      { contractCode: "MESU26", monthName: "September 2026", expiryDate: "2026-09-18", isFrontMonth: false },
      { contractCode: "MESZ26", monthName: "December 2026", expiryDate: "2026-12-18", isFrontMonth: false },
      { contractCode: "MESH27", monthName: "March 2027", expiryDate: "2027-03-19", isFrontMonth: false },
    ],
  },

  GC: {
    symbol: "GC1!",
    tickerRoot: "GC",
    name: "Gold Futures",
    exchange: "COMEX",
    category: "metals",
    contractMultiplier: 100, // 100 troy oz
    tickSize: 0.10,
    tickValue: 10.00,
    currency: "USD",
    priceFormatDecimals: 2,
    tradingHours: {
      rthOpen: "08:20",
      rthClose: "13:30",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Physical",
    activeContract: "GCQ26",
    nextRolloverDate: "2026-07-28",
    expiryMonths: ["G", "J", "M", "Q", "V", "Z"],
    availableExpiries: [
      { contractCode: "GCQ26", monthName: "August 2026", expiryDate: "2026-08-27", isFrontMonth: true },
      { contractCode: "GCV26", monthName: "October 2026", expiryDate: "2026-10-28", isFrontMonth: false },
      { contractCode: "GCZ26", monthName: "December 2026", expiryDate: "2026-12-29", isFrontMonth: false },
    ],
  },

  MGC: {
    symbol: "MGC1!",
    tickerRoot: "MGC",
    name: "Micro Gold Futures",
    exchange: "COMEX",
    category: "metals",
    contractMultiplier: 10, // 10 troy oz
    tickSize: 0.10,
    tickValue: 1.00,
    currency: "USD",
    priceFormatDecimals: 2,
    tradingHours: {
      rthOpen: "08:20",
      rthClose: "13:30",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Physical",
    activeContract: "MGCQ26",
    nextRolloverDate: "2026-07-28",
    expiryMonths: ["G", "J", "M", "Q", "V", "Z"],
    availableExpiries: [
      { contractCode: "MGCQ26", monthName: "August 2026", expiryDate: "2026-08-27", isFrontMonth: true },
      { contractCode: "MGCZ26", monthName: "December 2026", expiryDate: "2026-12-29", isFrontMonth: false },
    ],
  },

  SI: {
    symbol: "SI1!",
    tickerRoot: "SI",
    name: "Silver Futures",
    exchange: "COMEX",
    category: "metals",
    contractMultiplier: 5000, // 5,000 troy oz
    tickSize: 0.005,
    tickValue: 25.00,
    currency: "USD",
    priceFormatDecimals: 3,
    tradingHours: {
      rthOpen: "08:25",
      rthClose: "13:25",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Physical",
    activeContract: "SIN26",
    nextRolloverDate: "2026-06-26",
    expiryMonths: ["F", "H", "K", "N", "U", "Z"],
    availableExpiries: [
      { contractCode: "SIN26", monthName: "July 2026", expiryDate: "2026-07-29", isFrontMonth: true },
      { contractCode: "SIU26", monthName: "September 2026", expiryDate: "2026-09-28", isFrontMonth: false },
      { contractCode: "SIZ26", monthName: "December 2026", expiryDate: "2026-12-29", isFrontMonth: false },
    ],
  },

  CL: {
    symbol: "CL1!",
    tickerRoot: "CL",
    name: "Crude Oil Futures (WTI)",
    exchange: "NYMEX",
    category: "energies",
    contractMultiplier: 1000, // 1,000 barrels
    tickSize: 0.01,
    tickValue: 10.00,
    currency: "USD",
    priceFormatDecimals: 2,
    tradingHours: {
      rthOpen: "09:00",
      rthClose: "14:30",
      ethOpen: "18:00",
      ethClose: "17:00",
      maintenanceBreak: "17:00 - 18:00",
      timeZone: "America/New_York",
    },
    settlementMethod: "Physical",
    activeContract: "CLN26",
    nextRolloverDate: "2026-06-18",
    expiryMonths: ["F", "G", "H", "J", "K", "M", "N", "Q", "U", "V", "X", "Z"],
    availableExpiries: [
      { contractCode: "CLN26", monthName: "July 2026", expiryDate: "2026-06-22", isFrontMonth: true },
      { contractCode: "CLQ26", monthName: "August 2026", expiryDate: "2026-07-21", isFrontMonth: false },
      { contractCode: "CLU26", monthName: "September 2026", expiryDate: "2026-08-20", isFrontMonth: false },
    ],
  },
};

/**
 * Maps any requested symbol (e.g. "NQ", "NQ1!", "NQM26", "MNQ", "ES")
 * to its corresponding CMEContractSpec.
 */
export function resolveCMEContract(symbol: string): { spec: CMEContractSpec; isContinuous: boolean; exactContract: string } | null {
  const upper = symbol.toUpperCase().trim();
  
  // Try direct match by root
  if (CME_CONTRACT_REGISTRY[upper]) {
    const spec = CME_CONTRACT_REGISTRY[upper];
    return { spec, isContinuous: true, exactContract: spec.activeContract };
  }

  // Try continuous match (e.g. NQ1!)
  for (const root of Object.keys(CME_CONTRACT_REGISTRY)) {
    const spec = CME_CONTRACT_REGISTRY[root];
    if (spec.symbol.toUpperCase() === upper) {
      return { spec, isContinuous: true, exactContract: spec.activeContract };
    }
  }

  // Try exact expiry match (e.g. NQM26, ESM26, GCQ26)
  for (const root of Object.keys(CME_CONTRACT_REGISTRY)) {
    const spec = CME_CONTRACT_REGISTRY[root];
    const match = spec.availableExpiries.find((e) => e.contractCode.toUpperCase() === upper);
    if (match) {
      return { spec, isContinuous: false, exactContract: match.contractCode };
    }
  }

  return null;
}

/**
 * Returns whether a given timestamp (in ms) falls within CME Regular Trading Hours (RTH)
 * or Extended Trading Hours (ETH).
 */
export function getCMESessionState(spec: CMEContractSpec, timestampMs: number = Date.now()): "RTH" | "ETH" | "MAINTENANCE" | "CLOSED" {
  const date = new Date(timestampMs);
  // Convert to New York time
  const nyTimeStr = date.toLocaleTimeString("en-US", { timeZone: "America/New_York", hour12: false, hour: "2-digit", minute: "2-digit" });
  const dayOfWeek = date.toLocaleDateString("en-US", { timeZone: "America/New_York", weekday: "short" });

  // Weekend check: CME opens Sunday 18:00 EST and closes Friday 17:00 EST
  if (dayOfWeek === "Sat") return "CLOSED";
  if (dayOfWeek === "Sun" && nyTimeStr < "18:00") return "CLOSED";
  if (dayOfWeek === "Fri" && nyTimeStr >= "17:00") return "CLOSED";

  // Daily maintenance break: 17:00 to 18:00 EST
  if (nyTimeStr >= "17:00" && nyTimeStr < "18:00") return "MAINTENANCE";

  // RTH Check
  if (nyTimeStr >= spec.tradingHours.rthOpen && nyTimeStr < spec.tradingHours.rthClose) {
    return "RTH";
  }

  return "ETH";
}
