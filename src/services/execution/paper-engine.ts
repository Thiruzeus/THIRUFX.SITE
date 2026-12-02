/**
 * THIRUFX ZEUS TERMINAL — PAPER TRADING EXECUTION ENGINE
 *
 * Simulated margin account using live BiQuote Bid/Ask prices.
 * - BUY orders open at Ask and close at Bid.
 * - SELL orders open at Bid and close at Ask.
 * - Automatically evaluates working Limit/Stop orders and Position SL/TP on incoming ticks.
 * - Never claims to be a live broker execution.
 */

import { biQuoteProvider, NormalizedQuote } from "@/services/biquote-provider";
import { apiClient } from "@/services/api-client";
import {
  AccountSummaryMetrics,
  ClosedTradeRecord,
  ContractSpecification,
  ExecutionFillRecord,
  ExecutionPosition,
  ExecutionResult,
  OrderRecord,
  PlaceOrderRequest,
  TransactionRecord,
  WorkingOrder,
} from "./types";

const STORAGE_KEY = "thirufx_paper_engine_v2";

interface PersistedPaperState {
  balance: number;
  initialBalance: number;
  peakEquity: number;
  maxDrawdownPercent: number;
  leverage: number;
  commissionPerLot: number;
  positions: ExecutionPosition[];
  workingOrders: WorkingOrder[];
  orderHistory: OrderRecord[];
  executions: ExecutionFillRecord[];
  closedTrades: ClosedTradeRecord[];
  transactions: TransactionRecord[];
}

export function resolveFallbackContractSpec(symbol: string): ContractSpecification {
  const s = symbol.toUpperCase().trim();
  if (s === "XAUUSD") {
    return {
      symbol: s,
      contractSize: 100,
      profitCurrency: "USD",
      minVolume: 0.01,
      volumeStep: 0.01,
      maxVolume: 1000,
      digits: 2,
      source: "config",
    };
  }
  if (s === "XAGUSD") {
    return {
      symbol: s,
      contractSize: 5000,
      profitCurrency: "USD",
      minVolume: 0.01,
      volumeStep: 0.01,
      maxVolume: 1000,
      digits: 3,
      source: "config",
    };
  }
  if (/^(EUR|GBP|AUD|NZD|USD|CAD|CHF){2}$/.test(s) || s.includes("JPY")) {
    const isJpy = s.endsWith("JPY");
    return {
      symbol: s,
      contractSize: 100000,
      profitCurrency: s.slice(3, 6) || "USD",
      minVolume: 0.01,
      volumeStep: 0.01,
      maxVolume: 200,
      digits: isJpy ? 3 : 5,
      source: "default-fx",
    };
  }
  return {
    symbol: s,
    contractSize: 1,
    profitCurrency: "USD",
    minVolume: 0.01,
    volumeStep: 0.01,
    maxVolume: 1000,
    digits: 2,
    source: "default",
  };
}

export function computeProfitToUsdRate(
  symbol: string,
  profitCurrency: string,
  quotesMap: Record<string, NormalizedQuote>
): number {
  const cur = (profitCurrency || "USD").toUpperCase();
  if (cur === "USD" || cur === "USDT") return 1;

  // Direct pair e.g. USDJPY -> divide by USDJPY mid
  const directKey = `USD${cur}`;
  const directQ = quotesMap[directKey];
  if (directQ && directQ.mid && directQ.mid > 0) {
    return 1 / directQ.mid;
  }

  // Inverse pair e.g. EURUSD -> multiply by EURUSD mid
  const inverseKey = `${cur}USD`;
  const inverseQ = quotesMap[inverseKey];
  if (inverseQ && inverseQ.mid && inverseQ.mid > 0) {
    return inverseQ.mid;
  }

  // Common fallback for JPY if USDJPY not yet fetched
  if (cur === "JPY") return 1 / 150;
  return 1;
}

export function calculatePositionPnl(
  side: "BUY" | "SELL",
  openPrice: number,
  closePrice: number,
  volume: number,
  contractSize: number,
  usdConversionRate: number
): number {
  const diff = side === "BUY" ? closePrice - openPrice : openPrice - closePrice;
  return Number((diff * volume * contractSize * usdConversionRate).toFixed(2));
}

export function calculateMarginRequired(
  price: number,
  volume: number,
  contractSize: number,
  leverage: number,
  usdConversionRate: number
): number {
  if (leverage <= 0 || price <= 0 || volume <= 0) return 0;
  return Number(((volume * contractSize * price * usdConversionRate) / leverage).toFixed(2));
}

export class PaperTradingEngine {
  private state: PersistedPaperState;
  private specs: Map<string, ContractSpecification> = new Map();
  private listeners: Set<() => void> = new Set();
  private cloudSyncTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.state = this.createDefaultState(100000);
    if (typeof window !== "undefined") {
      this.loadFromStorage();
    }
  }

  private createDefaultState(initialBalance: number): PersistedPaperState {
    const now = new Date().toISOString();
    return {
      balance: initialBalance,
      initialBalance,
      peakEquity: initialBalance,
      maxDrawdownPercent: 0,
      leverage: 100,
      commissionPerLot: 3.5,
      positions: [],
      workingOrders: [],
      orderHistory: [],
      executions: [],
      closedTrades: [],
      transactions: [
        {
          id: "TX-PAPER-INIT",
          accountMode: "PAPER",
          type: "DEPOSIT",
          amount: initialBalance,
          balanceAfter: initialBalance,
          note: "Initial Paper Account Virtual Allocation",
          timestamp: now,
        },
      ],
    };
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedPaperState;
        if (typeof parsed.balance === "number") {
          this.state = {
            ...this.createDefaultState(parsed.initialBalance || 100000),
            ...parsed,
          };
        }
      }
    } catch {}
  }

  private saveToStorage() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {}
  }

  private scheduleCloudSync() {
    if (!apiClient.isCloudConfigured() || !apiClient.getToken()) return;
    if (this.cloudSyncTimer) clearTimeout(this.cloudSyncTimer);
    this.cloudSyncTimer = setTimeout(() => {
      apiClient.savePaperState(this.state).catch(() => {});
    }, 800);
  }

  public async hydrateFromCloud(): Promise<boolean> {
    const remote = await apiClient.getPaperState<Partial<PersistedPaperState>>();
    if (remote && typeof remote.balance === "number") {
      this.state = {
        ...this.createDefaultState(remote.initialBalance || 100000),
        ...remote,
      };
      this.saveToStorage();
      this.listeners.forEach((cb) => {
        try {
          cb();
        } catch {}
      });
      return true;
    }
    return false;
  }

  private notify() {
    this.saveToStorage();
    this.scheduleCloudSync();
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch {}
    });
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  public async ensureContractSpec(symbol: string): Promise<ContractSpecification> {
    const sym = symbol.toUpperCase().trim();
    const existing = this.specs.get(sym);
    if (existing) return existing;

    const remote = await biQuoteProvider.getDemoInstrumentSpec(sym);
    if (remote) {
      const spec: ContractSpecification = {
        symbol: sym,
        contractSize: remote.contractSize || 1,
        profitCurrency: remote.profitCurrency || "USD",
        minVolume: remote.minVolume || 0.01,
        volumeStep: remote.volumeStep || 0.01,
        maxVolume: remote.maxVolume || 1000,
        digits: remote.digits ?? 2,
        source: remote.source || "BiQuote",
      };
      this.specs.set(sym, spec);
      return spec;
    }

    const fb = resolveFallbackContractSpec(sym);
    this.specs.set(sym, fb);
    return fb;
  }

  public getCachedSpec(symbol: string): ContractSpecification {
    const sym = symbol.toUpperCase().trim();
    return this.specs.get(sym) || resolveFallbackContractSpec(sym);
  }

  public getState(): PersistedPaperState {
    return this.state;
  }

  public getAccountSummary(): AccountSummaryMetrics {
    const floatingPnl = Number(
      this.state.positions.reduce((acc, p) => acc + p.pnl, 0).toFixed(2)
    );
    const marginUsed = Number(
      this.state.positions.reduce((acc, p) => acc + p.marginUsed, 0).toFixed(2)
    );
    const equity = Number((this.state.balance + floatingPnl).toFixed(2));
    const freeMargin = Number((equity - marginUsed).toFixed(2));
    const marginLevel =
      marginUsed > 0 ? Number(((equity / marginUsed) * 100).toFixed(1)) : null;

    const realizedPnl = Number(
      this.state.closedTrades.reduce((acc, t) => acc + t.pnl, 0).toFixed(2)
    );

    const todayPrefix = new Date().toISOString().slice(0, 10);
    const dailyRealized = this.state.closedTrades
      .filter((t) => t.closeTime.startsWith(todayPrefix))
      .reduce((acc, t) => acc + t.pnl, 0);
    const dailyPnl = Number((dailyRealized + floatingPnl).toFixed(2));

    const peakEquity = Math.max(this.state.peakEquity, equity);
    const drawdownPercent =
      peakEquity > 0
        ? Number(Math.max(0, ((peakEquity - equity) / peakEquity) * 100).toFixed(2))
        : 0;
    const maxDrawdownPercent = Math.max(this.state.maxDrawdownPercent, drawdownPercent);

    return {
      accountMode: "PAPER",
      accountLabel: "PAPER ACCOUNT (SIMULATED)",
      connected: true,
      balance: this.state.balance,
      initialBalance: this.state.initialBalance,
      equity,
      marginUsed,
      freeMargin,
      marginLevel,
      floatingPnl,
      realizedPnl,
      dailyPnl,
      peakEquity,
      drawdownPercent,
      maxDrawdownPercent,
      leverage: this.state.leverage,
      commissionPerLot: this.state.commissionPerLot,
    };
  }

  public setCommissionPerLot(commission: number) {
    this.state.commissionPerLot = Math.max(0, Number(commission.toFixed(2)));
    this.notify();
  }

  public setLeverage(leverage: number) {
    if (leverage >= 1 && leverage <= 500) {
      this.state.leverage = leverage;
      this.notify();
    }
  }

  public resetAccount(startingBalance = 100000) {
    const bal = Math.max(100, startingBalance);
    this.state = this.createDefaultState(bal);
    this.notify();
  }

  public placeOrder(
    req: PlaceOrderRequest,
    quote: NormalizedQuote | undefined,
    allQuotes: Record<string, NormalizedQuote>
  ): ExecutionResult {
    const sym = req.symbol.toUpperCase().trim();
    const spec = this.getCachedSpec(sym);

    if (!Number.isFinite(req.volume) || req.volume <= 0) {
      return { ok: false, message: "Order rejected: quantity must be greater than 0." };
    }
    if (req.volume < spec.minVolume) {
      return {
        ok: false,
        message: `Order rejected: minimum volume for ${sym} is ${spec.minVolume}.`,
      };
    }

    if (!quote || quote.dataStatus === "DISCONNECTED") {
      return {
        ok: false,
        message: `Order rejected: ${sym} market data feed is DISCONNECTED.`,
      };
    }
    if (quote.dataStatus === "MARKET_CLOSED" && req.orderType === "MARKET") {
      return {
        ok: false,
        message: `Order rejected: ${sym} market is CLOSED.`,
      };
    }
    if (quote.dataStatus === "STALE" && req.orderType === "MARKET") {
      return {
        ok: false,
        message: `Order rejected: ${sym} quote is STALE (${quote.quoteAgeSeconds ?? "?"}s old).`,
      };
    }

    const bid = quote.bid ?? quote.mid;
    const ask = quote.ask ?? quote.mid;
    if (bid === null || ask === null || bid <= 0 || ask <= 0) {
      return {
        ok: false,
        message: `Order rejected: valid Bid/Ask quote unavailable for ${sym}.`,
      };
    }

    const nowIso = new Date().toISOString();
    const nowMs = Date.now();
    const orderId = `PORD-${nowMs.toString().slice(-6)}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;

    const entryMarketPrice = req.side === "BUY" ? ask : bid;

    // Validate SL / TP geometry
    const referencePrice =
      req.orderType === "MARKET" ? entryMarketPrice : req.limitOrStopPrice || 0;
    if (req.orderType !== "MARKET" && (!Number.isFinite(referencePrice) || referencePrice <= 0)) {
      return {
        ok: false,
        message: `Order rejected: valid ${req.orderType} price is required.`,
      };
    }

    if (req.orderType === "LIMIT") {
      if (req.side === "BUY" && referencePrice >= ask) {
        return {
          ok: false,
          message: `Order rejected: BUY LIMIT (${referencePrice}) must be below current Ask (${ask}).`,
        };
      }
      if (req.side === "SELL" && referencePrice <= bid) {
        return {
          ok: false,
          message: `Order rejected: SELL LIMIT (${referencePrice}) must be above current Bid (${bid}).`,
        };
      }
    }

    if (req.orderType === "STOP") {
      if (req.side === "BUY" && referencePrice <= ask) {
        return {
          ok: false,
          message: `Order rejected: BUY STOP (${referencePrice}) must be above current Ask (${ask}).`,
        };
      }
      if (req.side === "SELL" && referencePrice >= bid) {
        return {
          ok: false,
          message: `Order rejected: SELL STOP (${referencePrice}) must be below current Bid (${bid}).`,
        };
      }
    }

    if (req.sl !== null && req.sl !== undefined && req.sl > 0) {
      if (req.side === "BUY" && req.sl >= referencePrice) {
        return {
          ok: false,
          message: "Order rejected: Stop Loss for BUY must be below entry price.",
        };
      }
      if (req.side === "SELL" && req.sl <= referencePrice) {
        return {
          ok: false,
          message: "Order rejected: Stop Loss for SELL must be above entry price.",
        };
      }
    }

    if (req.tp !== null && req.tp !== undefined && req.tp > 0) {
      if (req.side === "BUY" && req.tp <= referencePrice) {
        return {
          ok: false,
          message: "Order rejected: Take Profit for BUY must be above entry price.",
        };
      }
      if (req.side === "SELL" && req.tp >= referencePrice) {
        return {
          ok: false,
          message: "Order rejected: Take Profit for SELL must be below entry price.",
        };
      }
    }

    const convRate = computeProfitToUsdRate(sym, spec.profitCurrency, allQuotes);
    const reqMargin = calculateMarginRequired(
      referencePrice,
      req.volume,
      spec.contractSize,
      this.state.leverage,
      convRate
    );
    const summary = this.getAccountSummary();

    if (reqMargin > summary.freeMargin) {
      const rejOrder: OrderRecord = {
        id: orderId,
        accountMode: "PAPER",
        symbol: sym,
        side: req.side,
        orderType: req.orderType,
        volume: req.volume,
        requestedPrice: referencePrice,
        sl: req.sl ?? null,
        tp: req.tp ?? null,
        status: "REJECTED",
        rejectionReason: `Insufficient free margin ($${summary.freeMargin.toFixed(2)} < $${reqMargin.toFixed(2)})`,
        timestamp: nowIso,
      };
      this.state.orderHistory = [rejOrder, ...this.state.orderHistory].slice(0, 200);
      this.notify();
      return {
        ok: false,
        message: `Order rejected: ${rejOrder.rejectionReason}`,
        order: rejOrder,
      };
    }

    // Pending LIMIT / STOP order
    if (req.orderType === "LIMIT" || req.orderType === "STOP") {
      const working: WorkingOrder = {
        id: orderId,
        accountMode: "PAPER",
        symbol: sym,
        side: req.side,
        orderType: req.orderType,
        volume: req.volume,
        triggerPrice: referencePrice,
        sl: req.sl ?? null,
        tp: req.tp ?? null,
        status: "WORKING",
        createdAt: nowIso,
        createdAtMs: nowMs,
      };
      const ordRec: OrderRecord = {
        id: orderId,
        accountMode: "PAPER",
        symbol: sym,
        side: req.side,
        orderType: req.orderType,
        volume: req.volume,
        requestedPrice: referencePrice,
        sl: req.sl ?? null,
        tp: req.tp ?? null,
        status: "WORKING",
        timestamp: nowIso,
      };
      this.state.workingOrders = [working, ...this.state.workingOrders];
      this.state.orderHistory = [ordRec, ...this.state.orderHistory].slice(0, 200);
      this.notify();
      return {
        ok: true,
        message: `Paper ${req.side} ${req.orderType} placed at ${referencePrice.toFixed(spec.digits)} (${sym})`,
        order: ordRec,
        workingOrder: working,
      };
    }

    // Immediate MARKET fill at Bid/Ask
    return this.executeFill(
      {
        orderId,
        symbol: sym,
        side: req.side,
        orderType: "MARKET",
        volume: req.volume,
        requestedPrice: entryMarketPrice,
        fillPrice: entryMarketPrice,
        sl: req.sl ?? null,
        tp: req.tp ?? null,
      },
      quote,
      allQuotes
    );
  }

  private executeFill(
    params: {
      orderId: string;
      symbol: string;
      side: "BUY" | "SELL";
      orderType: "MARKET" | "LIMIT" | "STOP";
      volume: number;
      requestedPrice: number;
      fillPrice: number;
      sl?: number | null;
      tp?: number | null;
    },
    quote: NormalizedQuote,
    allQuotes: Record<string, NormalizedQuote>
  ): ExecutionResult {
    const spec = this.getCachedSpec(params.symbol);
    const convRate = computeProfitToUsdRate(params.symbol, spec.profitCurrency, allQuotes);
    const marginUsed = calculateMarginRequired(
      params.fillPrice,
      params.volume,
      spec.contractSize,
      this.state.leverage,
      convRate
    );
    const commission = Number((this.state.commissionPerLot * params.volume).toFixed(2));
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();
    const posId = `PPOS-${nowMs.toString().slice(-6)}-${Math.random()
      .toString(36)
      .slice(2, 4)
      .toUpperCase()}`;

    const closingQuotePrice =
      params.side === "BUY" ? quote.bid ?? params.fillPrice : quote.ask ?? params.fillPrice;
    const initialPnl = calculatePositionPnl(
      params.side,
      params.fillPrice,
      closingQuotePrice,
      params.volume,
      spec.contractSize,
      convRate
    );

    const pos: ExecutionPosition = {
      id: posId,
      accountMode: "PAPER",
      symbol: params.symbol,
      side: params.side,
      volume: params.volume,
      openPrice: params.fillPrice,
      currentPrice: closingQuotePrice,
      sl: params.sl ?? null,
      tp: params.tp ?? null,
      commission,
      pnl: initialPnl,
      marginUsed,
      openTime: nowIso,
      openTimeMs: nowMs,
    };

    if (commission > 0) {
      this.state.balance = Number((this.state.balance - commission).toFixed(2));
      const comTx: TransactionRecord = {
        id: `TX-COM-${nowMs.toString().slice(-6)}`,
        accountMode: "PAPER",
        type: "COMMISSION",
        amount: -commission,
        balanceAfter: this.state.balance,
        note: `Open commission ${params.symbol} ${params.volume} lots`,
        timestamp: nowIso,
      };
      this.state.transactions = [comTx, ...this.state.transactions].slice(0, 300);
    }

    const orderRec: OrderRecord = {
      id: params.orderId,
      accountMode: "PAPER",
      symbol: params.symbol,
      side: params.side,
      orderType: params.orderType,
      volume: params.volume,
      requestedPrice: params.requestedPrice,
      fillPrice: params.fillPrice,
      sl: params.sl ?? null,
      tp: params.tp ?? null,
      status: "FILLED",
      timestamp: nowIso,
    };

    const execRec: ExecutionFillRecord = {
      id: `PEXEC-${nowMs.toString().slice(-6)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`,
      orderId: params.orderId,
      positionId: posId,
      accountMode: "PAPER",
      symbol: params.symbol,
      side: params.side,
      action: "OPEN",
      fillPrice: params.fillPrice,
      volume: params.volume,
      commission,
      timestamp: nowIso,
    };

    this.state.positions = [pos, ...this.state.positions];
    // Update existing working order entry in history or prepend
    const existingIdx = this.state.orderHistory.findIndex((o) => o.id === params.orderId);
    if (existingIdx >= 0) {
      const nextHist = [...this.state.orderHistory];
      nextHist[existingIdx] = orderRec;
      this.state.orderHistory = nextHist;
    } else {
      this.state.orderHistory = [orderRec, ...this.state.orderHistory].slice(0, 200);
    }
    this.state.executions = [execRec, ...this.state.executions].slice(0, 300);
    this.notify();

    return {
      ok: true,
      message: `Paper ${params.side} filled at ${params.fillPrice.toFixed(spec.digits)} (${params.symbol})`,
      order: orderRec,
      position: pos,
    };
  }

  public modifyPositionSlTp(
    positionId: string,
    sl: number | null | undefined,
    tp: number | null | undefined
  ): ExecutionResult {
    const pos = this.state.positions.find((p) => p.id === positionId);
    if (!pos) return { ok: false, message: "Position not found." };

    this.state.positions = this.state.positions.map((p) =>
      p.id === positionId
        ? { ...p, sl: sl === undefined ? p.sl : sl, tp: tp === undefined ? p.tp : tp }
        : p
    );
    this.notify();
    return { ok: true, message: `Updated SL/TP for ${pos.symbol} (${pos.id}).` };
  }

  public cancelWorkingOrder(orderId: string): ExecutionResult {
    const ord = this.state.workingOrders.find((o) => o.id === orderId);
    if (!ord) return { ok: false, message: "Working order not found." };

    this.state.workingOrders = this.state.workingOrders.filter((o) => o.id !== orderId);
    this.state.orderHistory = this.state.orderHistory.map((o) =>
      o.id === orderId ? { ...o, status: "CANCELLED" } : o
    );
    this.notify();
    return { ok: true, message: `Cancelled paper order ${orderId} (${ord.symbol}).` };
  }

  public closePosition(
    positionId: string,
    quote: NormalizedQuote | undefined,
    allQuotes: Record<string, NormalizedQuote>,
    reason: "MANUAL" | "SL" | "TP" = "MANUAL",
    overrideExitPrice?: number
  ): { ok: boolean; message: string; closedTrade?: ClosedTradeRecord } {
    const pos = this.state.positions.find((p) => p.id === positionId);
    if (!pos) return { ok: false, message: "Position not found." };

    const bid = quote?.bid ?? quote?.mid;
    const ask = quote?.ask ?? quote?.mid;
    const liveClosePrice =
      overrideExitPrice ??
      (pos.side === "BUY" ? bid : ask) ??
      pos.currentPrice;

    if (!liveClosePrice || liveClosePrice <= 0) {
      return { ok: false, message: `Cannot close ${pos.symbol}: no valid price.` };
    }

    const spec = this.getCachedSpec(pos.symbol);
    const convRate = computeProfitToUsdRate(pos.symbol, spec.profitCurrency, allQuotes);
    const grossPnl = calculatePositionPnl(
      pos.side,
      pos.openPrice,
      liveClosePrice,
      pos.volume,
      spec.contractSize,
      convRate
    );
    const closeCommission = Number((this.state.commissionPerLot * pos.volume).toFixed(2));
    const netPnl = Number((grossPnl - closeCommission).toFixed(2));
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();

    this.state.balance = Number((this.state.balance + netPnl).toFixed(2));
    this.state.positions = this.state.positions.filter((p) => p.id !== positionId);

    const closed: ClosedTradeRecord = {
      id: `PTRD-${nowMs.toString().slice(-6)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`,
      accountMode: "PAPER",
      symbol: pos.symbol,
      side: pos.side,
      volume: pos.volume,
      entryPrice: pos.openPrice,
      exitPrice: liveClosePrice,
      sl: pos.sl,
      tp: pos.tp,
      commission: Number((pos.commission + closeCommission).toFixed(2)),
      pnl: netPnl,
      closeReason: reason,
      openTime: pos.openTime,
      closeTime: nowIso,
    };

    const execRec: ExecutionFillRecord = {
      id: `PEXEC-${nowMs.toString().slice(-6)}`,
      orderId: pos.id,
      positionId: pos.id,
      accountMode: "PAPER",
      symbol: pos.symbol,
      side: pos.side === "BUY" ? "SELL" : "BUY",
      action: reason === "SL" ? "SL_HIT" : reason === "TP" ? "TP_HIT" : "CLOSE",
      fillPrice: liveClosePrice,
      volume: pos.volume,
      commission: closeCommission,
      realizedPnl: netPnl,
      timestamp: nowIso,
    };

    this.state.closedTrades = [closed, ...this.state.closedTrades].slice(0, 300);
    this.state.executions = [execRec, ...this.state.executions].slice(0, 300);
    const pnlTx: TransactionRecord = {
      id: `TX-PNL-${nowMs.toString().slice(-6)}`,
      accountMode: "PAPER",
      type: "REALIZED_PNL",
      amount: netPnl,
      balanceAfter: this.state.balance,
      note: `${reason} close ${pos.symbol} ${pos.side} ${pos.volume} @ ${liveClosePrice.toFixed(spec.digits)}`,
      timestamp: nowIso,
    };
    this.state.transactions = [pnlTx, ...this.state.transactions].slice(0, 300);

    // Update peak & drawdown
    const sum = this.getAccountSummary();
    this.state.peakEquity = sum.peakEquity;
    this.state.maxDrawdownPercent = sum.maxDrawdownPercent;

    this.notify();
    return {
      ok: true,
      message: `Closed ${pos.symbol} (${reason}) @ ${liveClosePrice.toFixed(spec.digits)} | P&L: ${netPnl >= 0 ? "+" : ""}$${netPnl.toFixed(2)}`,
      closedTrade: closed,
    };
  }

  /**
   * Evaluates live ticks against open positions (P&L, SL/TP) and working orders (LIMIT/STOP).
   * Returns any triggered notifications for UI toasts/journal.
   */
  public processMarketQuotes(quotesMap: Record<string, NormalizedQuote>): {
    events: string[];
    closedTrades: ClosedTradeRecord[];
  } {
    const events: string[] = [];
    const newlyClosed: ClosedTradeRecord[] = [];
    let mutated = false;

    // 1. Check working Limit / Stop orders
    const remainingWorking: WorkingOrder[] = [];
    const toFill: { order: WorkingOrder; fillPrice: number; quote: NormalizedQuote }[] = [];

    for (const ord of this.state.workingOrders) {
      const q = quotesMap[ord.symbol];
      if (!q || q.dataStatus !== "LIVE") {
        remainingWorking.push(ord);
        continue;
      }
      const bid = q.bid ?? q.mid;
      const ask = q.ask ?? q.mid;
      if (bid === null || ask === null) {
        remainingWorking.push(ord);
        continue;
      }

      let triggered = false;
      let fillPrice = 0;

      if (ord.orderType === "LIMIT") {
        if (ord.side === "BUY" && ask <= ord.triggerPrice) {
          triggered = true;
          fillPrice = ask;
        } else if (ord.side === "SELL" && bid >= ord.triggerPrice) {
          triggered = true;
          fillPrice = bid;
        }
      } else if (ord.orderType === "STOP") {
        if (ord.side === "BUY" && ask >= ord.triggerPrice) {
          triggered = true;
          fillPrice = ask;
        } else if (ord.side === "SELL" && bid <= ord.triggerPrice) {
          triggered = true;
          fillPrice = bid;
        }
      }

      if (triggered) {
        toFill.push({ order: ord, fillPrice, quote: q });
      } else {
        remainingWorking.push(ord);
      }
    }

    if (toFill.length > 0) {
      this.state.workingOrders = remainingWorking;
      mutated = true;
      for (const item of toFill) {
        const res = this.executeFill(
          {
            orderId: item.order.id,
            symbol: item.order.symbol,
            side: item.order.side,
            orderType: item.order.orderType,
            volume: item.order.volume,
            requestedPrice: item.order.triggerPrice,
            fillPrice: item.fillPrice,
            sl: item.order.sl,
            tp: item.order.tp,
          },
          item.quote,
          quotesMap
        );
        if (res.ok) events.push(res.message);
      }
    }

    // 2. Mark-to-market open positions & check SL / TP
    const toClose: { id: string; quote: NormalizedQuote; reason: "SL" | "TP"; price: number }[] = [];
    const nextPositions = this.state.positions.map((pos) => {
      const q = quotesMap[pos.symbol];
      if (!q || q.dataStatus === "DISCONNECTED") return pos;

      const bid = q.bid ?? q.mid;
      const ask = q.ask ?? q.mid;
      const markPrice = pos.side === "BUY" ? bid : ask;
      if (markPrice === null || markPrice <= 0) return pos;

      const spec = this.getCachedSpec(pos.symbol);
      const convRate = computeProfitToUsdRate(pos.symbol, spec.profitCurrency, quotesMap);
      const pnl = calculatePositionPnl(
        pos.side,
        pos.openPrice,
        markPrice,
        pos.volume,
        spec.contractSize,
        convRate
      );

      // Only trigger SL/TP on live open market quotes
      if (q.dataStatus === "LIVE") {
        if (pos.sl && pos.sl > 0) {
          if (
            (pos.side === "BUY" && markPrice <= pos.sl) ||
            (pos.side === "SELL" && markPrice >= pos.sl)
          ) {
            toClose.push({ id: pos.id, quote: q, reason: "SL", price: markPrice });
          }
        }
        if (pos.tp && pos.tp > 0) {
          if (
            (pos.side === "BUY" && markPrice >= pos.tp) ||
            (pos.side === "SELL" && markPrice <= pos.tp)
          ) {
            toClose.push({ id: pos.id, quote: q, reason: "TP", price: markPrice });
          }
        }
      }

      if (pnl !== pos.pnl || markPrice !== pos.currentPrice) {
        mutated = true;
        return { ...pos, currentPrice: markPrice, pnl };
      }
      return pos;
    });

    this.state.positions = nextPositions;

    for (const c of toClose) {
      const res = this.closePosition(c.id, c.quote, quotesMap, c.reason, c.price);
      if (res.ok && res.closedTrade) {
        events.push(res.message);
        newlyClosed.push(res.closedTrade);
      }
    }

    if (mutated) {
      const sum = this.getAccountSummary();
      this.state.peakEquity = sum.peakEquity;
      this.state.maxDrawdownPercent = sum.maxDrawdownPercent;
      this.notify();
    }

    return { events, closedTrades: newlyClosed };
  }
}

export const paperTradingEngine = new PaperTradingEngine();
