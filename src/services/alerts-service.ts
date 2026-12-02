/**
 * THIRUFX ZEUS TERMINAL — MARKET ALERTS ENGINE
 *
 * Supports:
 * - PRICE_CROSSING
 * - PRICE_ABOVE
 * - PRICE_BELOW
 * - PERCENT_CHANGE
 * - INDICATOR_CONDITION (RSI > threshold, RSI < threshold, Price > EMA, Price < EMA)
 * - CUSTOM_LEVEL
 *
 * Strict integrity:
 * - Only evaluates when market quote is LIVE (non-stale, open market, connected hub).
 * - Persists alerts and trigger history in localStorage.
 */

import { NormalizedQuote } from "./biquote-provider";
import { CandleData } from "./market-data-service";
import { calculateEMA, calculateRSI } from "@/utils/indicators";
import { apiClient } from "./api-client";

export type AlertConditionType =
  | "PRICE_CROSSING"
  | "PRICE_ABOVE"
  | "PRICE_BELOW"
  | "PERCENT_CHANGE"
  | "INDICATOR_RSI_ABOVE"
  | "INDICATOR_RSI_BELOW"
  | "INDICATOR_PRICE_ABOVE_EMA"
  | "INDICATOR_PRICE_BELOW_EMA"
  | "CUSTOM_LEVEL";

export interface MarketAlert {
  id: string;
  symbol: string;
  type: AlertConditionType;
  targetValue: number; // price, % change, RSI value, or EMA period
  note?: string;
  active: boolean;
  repeat: boolean;
  lastPriceSeen?: number;
  createdAt: string;
  lastTriggeredAt?: string;
}

export interface AlertTriggerEvent {
  id: string;
  alertId: string;
  symbol: string;
  type: AlertConditionType;
  targetValue: number;
  observedValue: number;
  message: string;
  dataStatusAtTrigger: string;
  triggeredAt: string;
}

const ALERTS_STORAGE_KEY = "thirufx_alerts_v2";
const HISTORY_STORAGE_KEY = "thirufx_alert_history_v2";

class AlertsService {
  private alerts: MarketAlert[] = [];
  private history: AlertTriggerEvent[] = [];
  private listeners: Set<() => void> = new Set();
  private triggerListeners: Set<(event: AlertTriggerEvent) => void> = new Set();
  private cloudSyncTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.load();
    }
  }

  private load() {
    try {
      const a = localStorage.getItem(ALERTS_STORAGE_KEY);
      if (a) this.alerts = JSON.parse(a);
      const h = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (h) this.history = JSON.parse(h);
    } catch {}
  }

  private save() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(this.alerts));
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(this.history));
    } catch {}
  }

  private scheduleCloudSync() {
    if (!apiClient.isCloudConfigured() || !apiClient.getToken()) return;
    if (this.cloudSyncTimer) clearTimeout(this.cloudSyncTimer);
    this.cloudSyncTimer = setTimeout(() => {
      apiClient.saveAlerts(this.alerts, this.history).catch(() => {});
    }, 600);
  }

  public async hydrateFromCloud(): Promise<boolean> {
    const remote = await apiClient.getAlerts<MarketAlert, AlertTriggerEvent>();
    if (remote && Array.isArray(remote.alerts)) {
      this.alerts = remote.alerts;
      this.history = remote.history || [];
      this.save();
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
    this.save();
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

  public onTrigger(cb: (event: AlertTriggerEvent) => void): () => void {
    this.triggerListeners.add(cb);
    return () => this.triggerListeners.delete(cb);
  }

  public getAlerts(): MarketAlert[] {
    return this.alerts;
  }

  public getHistory(): AlertTriggerEvent[] {
    return this.history;
  }

  public createAlert(params: {
    symbol: string;
    type: AlertConditionType;
    targetValue: number;
    note?: string;
    repeat?: boolean;
    currentPrice?: number;
  }): MarketAlert {
    const alert: MarketAlert = {
      id: `ALT-${Date.now().toString().slice(-6)}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`,
      symbol: params.symbol.toUpperCase().trim(),
      type: params.type,
      targetValue: params.targetValue,
      note: params.note,
      active: true,
      repeat: Boolean(params.repeat),
      lastPriceSeen: params.currentPrice,
      createdAt: new Date().toISOString(),
    };
    this.alerts = [alert, ...this.alerts];
    this.notify();
    return alert;
  }

  public toggleAlert(id: string) {
    this.alerts = this.alerts.map((a) =>
      a.id === id ? { ...a, active: !a.active } : a
    );
    this.notify();
  }

  public deleteAlert(id: string) {
    this.alerts = this.alerts.filter((a) => a.id !== id);
    this.notify();
  }

  public clearHistory() {
    this.history = [];
    this.notify();
  }

  /**
   * Evaluates price & percentage alerts on incoming LIVE BiQuote ticks.
   * Refuses to fire on STALE, MARKET_CLOSED, or DISCONNECTED ticks.
   */
  public evaluateQuote(quote: NormalizedQuote, candlesForSymbol?: CandleData[]) {
    if (quote.dataStatus !== "LIVE" || quote.stale || quote.marketState === "closed") {
      return;
    }

    const price = quote.mid;
    if (price === null || !Number.isFinite(price)) return;

    let changed = false;
    const nowIso = new Date().toISOString();

    this.alerts = this.alerts.map((alert) => {
      if (!alert.active || alert.symbol !== quote.symbol) return alert;

      let triggered = false;
      let observedValue = price;
      let desc = "";

      const prevPrice = alert.lastPriceSeen;

      if (alert.type === "PRICE_ABOVE") {
        if (price >= alert.targetValue) {
          triggered = true;
          desc = `${quote.symbol} price ${price} >= ${alert.targetValue}`;
        }
      } else if (alert.type === "PRICE_BELOW") {
        if (price <= alert.targetValue) {
          triggered = true;
          desc = `${quote.symbol} price ${price} <= ${alert.targetValue}`;
        }
      } else if (alert.type === "PRICE_CROSSING" || alert.type === "CUSTOM_LEVEL") {
        if (
          prevPrice !== undefined &&
          ((prevPrice < alert.targetValue && price >= alert.targetValue) ||
            (prevPrice > alert.targetValue && price <= alert.targetValue))
        ) {
          triggered = true;
          desc = `${quote.symbol} crossed ${alert.targetValue} (now ${price})`;
        }
      } else if (alert.type === "PERCENT_CHANGE") {
        if (
          quote.changePercent !== null &&
          Math.abs(quote.changePercent) >= Math.abs(alert.targetValue)
        ) {
          triggered = true;
          observedValue = quote.changePercent;
          desc = `${quote.symbol} daily change ${quote.changePercent.toFixed(2)}% hit ${alert.targetValue}%`;
        }
      } else if (
        candlesForSymbol &&
        candlesForSymbol.length >= 20 &&
        alert.type.startsWith("INDICATOR_")
      ) {
        if (alert.type === "INDICATOR_RSI_ABOVE" || alert.type === "INDICATOR_RSI_BELOW") {
          const rsiPts = calculateRSI(candlesForSymbol, 14);
          const lastRsi = rsiPts[rsiPts.length - 1]?.value;
          if (lastRsi !== undefined) {
            observedValue = Number(lastRsi.toFixed(2));
            if (alert.type === "INDICATOR_RSI_ABOVE" && lastRsi >= alert.targetValue) {
              triggered = true;
              desc = `${quote.symbol} RSI(14) ${observedValue} >= ${alert.targetValue}`;
            } else if (alert.type === "INDICATOR_RSI_BELOW" && lastRsi <= alert.targetValue) {
              triggered = true;
              desc = `${quote.symbol} RSI(14) ${observedValue} <= ${alert.targetValue}`;
            }
          }
        } else if (
          alert.type === "INDICATOR_PRICE_ABOVE_EMA" ||
          alert.type === "INDICATOR_PRICE_BELOW_EMA"
        ) {
          const period = Math.max(2, Math.round(alert.targetValue || 21));
          const emaPts = calculateEMA(candlesForSymbol, period);
          const lastEma = emaPts[emaPts.length - 1]?.value;
          if (lastEma !== undefined) {
            observedValue = price;
            if (alert.type === "INDICATOR_PRICE_ABOVE_EMA" && price > lastEma) {
              triggered = true;
              desc = `${quote.symbol} price ${price} > EMA(${period}) ${lastEma.toFixed(5)}`;
            } else if (alert.type === "INDICATOR_PRICE_BELOW_EMA" && price < lastEma) {
              triggered = true;
              desc = `${quote.symbol} price ${price} < EMA(${period}) ${lastEma.toFixed(5)}`;
            }
          }
        }
      }

      if (triggered) {
        changed = true;
        const evt: AlertTriggerEvent = {
          id: `ALTEVT-${Date.now().toString().slice(-6)}-${Math.random()
            .toString(36)
            .slice(2, 5)
            .toUpperCase()}`,
          alertId: alert.id,
          symbol: alert.symbol,
          type: alert.type,
          targetValue: alert.targetValue,
          observedValue,
          message: alert.note ? `${desc} — ${alert.note}` : desc,
          dataStatusAtTrigger: quote.dataStatus,
          triggeredAt: nowIso,
        };
        this.history = [evt, ...this.history].slice(0, 100);
        this.triggerListeners.forEach((cb) => {
          try {
            cb(evt);
          } catch {}
        });
        return {
          ...alert,
          active: alert.repeat ? true : false,
          lastPriceSeen: price,
          lastTriggeredAt: nowIso,
        };
      }

      if (prevPrice !== price) {
        return { ...alert, lastPriceSeen: price };
      }
      return alert;
    });

    if (changed) {
      this.notify();
    }
  }
}

export const alertsService = new AlertsService();
