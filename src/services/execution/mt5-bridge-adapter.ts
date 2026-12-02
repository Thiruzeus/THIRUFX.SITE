/**
 * THIRUFX ZEUS TERMINAL — METATRADER 5 LOCAL BRIDGE ADAPTER
 *
 * Modular broker execution adapter for connecting to a user-hosted
 * authenticated MT5 local bridge (e.g. Python MetaTrader5 FastAPI/HTTP bridge).
 *
 * Security & Integrity Mandates:
 * - Broker passwords are NEVER accepted or stored in frontend code.
 * - Uses only a bridge URL + ephemeral session Bearer token.
 * - Never claims live trading works unless the bridge responds with verified account state.
 */

import {
  AccountSummaryMetrics,
  ClosedTradeRecord,
  ExecutionPosition,
  ExecutionResult,
  IBrokerAdapter,
  PlaceOrderRequest,
  WorkingOrder,
} from "./types";

const BRIDGE_URL_KEY = "thirufx_mt5_bridge_url";
const BRIDGE_TOKEN_SESSION_KEY = "thirufx_mt5_bridge_token";

export class MT5BridgeAdapter implements IBrokerAdapter {
  public readonly id = "mt5-local-bridge";
  public readonly name = "MetaTrader 5 Local Bridge";
  public readonly isLiveBroker = true;

  private bridgeUrl = "http://127.0.0.1:8765";
  private authToken = "";
  private connected = false;
  private lastPingAt: number | null = null;
  private lastError: string | null = null;
  private accountNumber: string | undefined;
  private serverName: string | undefined;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        const savedUrl = localStorage.getItem(BRIDGE_URL_KEY);
        if (savedUrl) this.bridgeUrl = savedUrl;
        const tok = sessionStorage.getItem(BRIDGE_TOKEN_SESSION_KEY);
        if (tok) this.authToken = tok;
      } catch {}
    }
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const base = this.bridgeUrl.replace(/\/+$/, "");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string>),
    };
    if (this.authToken) {
      headers["Authorization"] = `Bearer ${this.authToken}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try {
      const res = await fetch(`${base}${path}`, {
        ...init,
        headers,
        signal: controller.signal,
      });
      if (!res.ok) {
        let msg = `Bridge HTTP ${res.status}`;
        try {
          const j = await res.json();
          msg = j.message || j.error || msg;
        } catch {}
        this.lastError = msg;
        throw new Error(msg);
      }
      this.lastPingAt = Date.now();
      this.lastError = null;
      return (await res.json()) as T;
    } catch (e: any) {
      const msg =
        e?.name === "AbortError"
          ? "MT5 local bridge connection timed out"
          : e?.message || "Unable to reach MT5 local bridge";
      this.lastError = msg;
      this.connected = false;
      throw new Error(msg);
    } finally {
      clearTimeout(timer);
    }
  }

  public async connect(config: {
    bridgeUrl: string;
    authToken: string;
  }): Promise<{ ok: boolean; message: string }> {
    const cleanUrl = config.bridgeUrl.trim();
    if (!cleanUrl) {
      return { ok: false, message: "Bridge URL is required (e.g. http://127.0.0.1:8765)." };
    }
    this.bridgeUrl = cleanUrl;
    this.authToken = config.authToken.trim();

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(BRIDGE_URL_KEY, this.bridgeUrl);
        if (this.authToken) {
          sessionStorage.setItem(BRIDGE_TOKEN_SESSION_KEY, this.authToken);
        } else {
          sessionStorage.removeItem(BRIDGE_TOKEN_SESSION_KEY);
        }
      } catch {}
    }

    try {
      const acc = await this.request<any>("/account");
      this.connected = true;
      this.accountNumber = acc.login ? String(acc.login) : undefined;
      this.serverName = acc.server ? String(acc.server) : undefined;
      return {
        ok: true,
        message: `Connected to MT5 Bridge${this.accountNumber ? ` (Account #${this.accountNumber})` : ""}.`,
      };
    } catch (e: any) {
      this.connected = false;
      return {
        ok: false,
        message: e?.message || "Failed to connect to MT5 local bridge.",
      };
    }
  }

  public async disconnect(): Promise<void> {
    this.connected = false;
    this.authToken = "";
    if (typeof window !== "undefined") {
      try {
        sessionStorage.removeItem(BRIDGE_TOKEN_SESSION_KEY);
      } catch {}
    }
  }

  public getConnectionStatus() {
    return {
      connected: this.connected,
      bridgeUrl: this.bridgeUrl,
      lastPingAt: this.lastPingAt,
      lastError: this.lastError,
      accountNumber: this.accountNumber,
      serverName: this.serverName,
    };
  }

  public async fetchAccountSummary(): Promise<AccountSummaryMetrics> {
    if (!this.connected) {
      return {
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
      };
    }

    const d = await this.request<any>("/account");
    return {
      accountMode: "LIVE_MT5",
      accountLabel: `LIVE MT5 #${d.login || this.accountNumber || "BROKER"}`,
      connected: true,
      balance: Number(d.balance ?? 0),
      initialBalance: Number(d.balance ?? 0),
      equity: Number(d.equity ?? 0),
      marginUsed: Number(d.margin ?? 0),
      freeMargin: Number(d.margin_free ?? d.freeMargin ?? 0),
      marginLevel: d.margin_level !== undefined ? Number(d.margin_level) : null,
      floatingPnl: Number(d.profit ?? 0),
      realizedPnl: 0,
      dailyPnl: Number(d.profit ?? 0),
      peakEquity: Number(d.equity ?? 0),
      drawdownPercent: 0,
      maxDrawdownPercent: 0,
      leverage: Number(d.leverage ?? 0),
      commissionPerLot: 0,
    };
  }

  public async fetchPositions(): Promise<ExecutionPosition[]> {
    if (!this.connected) return [];
    const list = await this.request<any[]>("/positions");
    return (list || []).map((p) => ({
      id: String(p.ticket ?? p.id),
      accountMode: "LIVE_MT5",
      symbol: String(p.symbol || "").toUpperCase(),
      side: p.type === 0 || String(p.side).toUpperCase() === "BUY" ? "BUY" : "SELL",
      volume: Number(p.volume ?? 0),
      openPrice: Number(p.price_open ?? p.openPrice ?? 0),
      currentPrice: Number(p.price_current ?? p.currentPrice ?? 0),
      sl: p.sl ? Number(p.sl) : null,
      tp: p.tp ? Number(p.tp) : null,
      commission: Number(p.commission ?? 0),
      pnl: Number(p.profit ?? p.pnl ?? 0),
      marginUsed: 0,
      openTime: p.time ? new Date(p.time * 1000).toISOString() : new Date().toISOString(),
      openTimeMs: p.time ? p.time * 1000 : Date.now(),
    }));
  }

  public async fetchWorkingOrders(): Promise<WorkingOrder[]> {
    if (!this.connected) return [];
    const list = await this.request<any[]>("/orders");
    return (list || []).map((o) => ({
      id: String(o.ticket ?? o.id),
      accountMode: "LIVE_MT5",
      symbol: String(o.symbol || "").toUpperCase(),
      side: String(o.side || "").toUpperCase().includes("SELL") ? "SELL" : "BUY",
      orderType: String(o.orderType || "").toUpperCase().includes("STOP") ? "STOP" : "LIMIT",
      volume: Number(o.volume ?? 0),
      triggerPrice: Number(o.price_open ?? o.triggerPrice ?? 0),
      sl: o.sl ? Number(o.sl) : null,
      tp: o.tp ? Number(o.tp) : null,
      status: "WORKING",
      createdAt: o.time_setup
        ? new Date(o.time_setup * 1000).toISOString()
        : new Date().toISOString(),
      createdAtMs: o.time_setup ? o.time_setup * 1000 : Date.now(),
    }));
  }

  public async fetchHistory(): Promise<ClosedTradeRecord[]> {
    if (!this.connected) return [];
    const list = await this.request<any[]>("/history");
    return (list || []).map((h) => ({
      id: String(h.ticket ?? h.id),
      accountMode: "LIVE_MT5",
      symbol: String(h.symbol || "").toUpperCase(),
      side: String(h.side || "").toUpperCase() === "SELL" ? "SELL" : "BUY",
      volume: Number(h.volume ?? 0),
      entryPrice: Number(h.entryPrice ?? h.price ?? 0),
      exitPrice: Number(h.exitPrice ?? h.price ?? 0),
      sl: h.sl ? Number(h.sl) : null,
      tp: h.tp ? Number(h.tp) : null,
      commission: Number(h.commission ?? 0),
      pnl: Number(h.profit ?? h.pnl ?? 0),
      closeReason: "MANUAL",
      openTime: h.openTime || new Date().toISOString(),
      closeTime: h.closeTime || new Date().toISOString(),
    }));
  }

  public async placeOrder(req: PlaceOrderRequest): Promise<ExecutionResult> {
    if (!this.connected) {
      return {
        ok: false,
        message: "Live Broker Error: MT5 Local Bridge is NOT connected.",
      };
    }
    try {
      const res = await this.request<any>("/orders", {
        method: "POST",
        body: JSON.stringify(req),
      });
      return {
        ok: Boolean(res.ok ?? true),
        message: res.message || `MT5 Order submitted for ${req.symbol}.`,
      };
    } catch (e: any) {
      return {
        ok: false,
        message: `MT5 Bridge Rejected: ${e?.message || "Unknown error"}`,
      };
    }
  }

  public async modifyPosition(
    positionId: string,
    sl?: number | null,
    tp?: number | null
  ): Promise<ExecutionResult> {
    if (!this.connected) {
      return { ok: false, message: "MT5 Local Bridge is NOT connected." };
    }
    try {
      const res = await this.request<any>(`/positions/${encodeURIComponent(positionId)}`, {
        method: "PATCH",
        body: JSON.stringify({ sl, tp }),
      });
      return { ok: Boolean(res.ok ?? true), message: res.message || "Position modified." };
    } catch (e: any) {
      return { ok: false, message: e?.message || "Failed to modify MT5 position." };
    }
  }

  public async closePosition(positionId: string): Promise<ExecutionResult> {
    if (!this.connected) {
      return { ok: false, message: "MT5 Local Bridge is NOT connected." };
    }
    try {
      const res = await this.request<any>(`/positions/${encodeURIComponent(positionId)}`, {
        method: "DELETE",
      });
      return { ok: Boolean(res.ok ?? true), message: res.message || "Position closed." };
    } catch (e: any) {
      return { ok: false, message: e?.message || "Failed to close MT5 position." };
    }
  }

  public async cancelOrder(orderId: string): Promise<ExecutionResult> {
    if (!this.connected) {
      return { ok: false, message: "MT5 Local Bridge is NOT connected." };
    }
    try {
      const res = await this.request<any>(`/orders/${encodeURIComponent(orderId)}`, {
        method: "DELETE",
      });
      return { ok: Boolean(res.ok ?? true), message: res.message || "Pending order cancelled." };
    } catch (e: any) {
      return { ok: false, message: e?.message || "Failed to cancel MT5 order." };
    }
  }
}

export const mt5BridgeAdapter = new MT5BridgeAdapter();
