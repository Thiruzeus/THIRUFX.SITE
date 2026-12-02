"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePlatform } from "@/context/PlatformContext";
import {
  paperTradingEngine,
  calculateMarginRequired,
  calculatePositionPnl,
  computeProfitToUsdRate,
} from "@/services/execution/paper-engine";
import {
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Link2,
} from "lucide-react";

export default function OrderExecutionPanel() {
  const {
    activeSymbol,
    instruments,
    quotes,
    accountMode,
    setAccountMode,
    accountSummary,
    placeOrder,
    mt5Status,
  } = usePlatform();

  const upperSymbol = activeSymbol.toUpperCase();
  const inst = instruments.find((i) => i.symbol === upperSymbol);
  const quote = quotes[upperSymbol];
  const spec = paperTradingEngine.getCachedSpec(upperSymbol);
  const digits = inst?.digits ?? spec.digits ?? 2;

  useEffect(() => {
    paperTradingEngine.ensureContractSpec(upperSymbol);
  }, [upperSymbol]);

  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT" | "STOP">("MARKET");
  const [volume, setVolume] = useState<string>("0.10");
  const [entryPriceStr, setEntryPriceStr] = useState<string>("");
  const [slPriceStr, setSlPriceStr] = useState<string>("");
  const [tpPriceStr, setTpPriceStr] = useState<string>("");
  const [riskPercentStr, setRiskPercentStr] = useState<string>("1.0");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const liveBid = quote?.bid ?? quote?.mid ?? null;
  const liveAsk = quote?.ask ?? quote?.mid ?? null;
  const marketEntryPrice = side === "BUY" ? liveAsk : liveBid;

  // Reset limit/stop price & SL/TP when switching symbols
  useEffect(() => {
    setFeedback(null);
    setSlPriceStr("");
    setTpPriceStr("");
    if (quote?.mid) {
      setEntryPriceStr(quote.mid.toFixed(digits));
    } else {
      setEntryPriceStr("");
    }
  }, [upperSymbol, digits]);

  // Keep entryPrice synced for Market orders
  useEffect(() => {
    if (orderType === "MARKET" && marketEntryPrice !== null) {
      setEntryPriceStr(marketEntryPrice.toFixed(digits));
    }
  }, [orderType, marketEntryPrice, digits]);

  const parsedVol = parseFloat(volume);
  const parsedEntry =
    orderType === "MARKET"
      ? marketEntryPrice ?? 0
      : parseFloat(entryPriceStr) || 0;
  const parsedSl = slPriceStr.trim() ? parseFloat(slPriceStr) : null;
  const parsedTp = tpPriceStr.trim() ? parseFloat(tpPriceStr) : null;
  const parsedRiskPct = parseFloat(riskPercentStr) || 1.0;

  const convRate = useMemo(
    () => computeProfitToUsdRate(upperSymbol, spec.profitCurrency, quotes),
    [upperSymbol, spec.profitCurrency, quotes]
  );

  const marginRequired = useMemo(() => {
    if (!Number.isFinite(parsedVol) || parsedVol <= 0 || parsedEntry <= 0) return 0;
    const lev = accountSummary.leverage > 0 ? accountSummary.leverage : 100;
    return calculateMarginRequired(parsedEntry, parsedVol, spec.contractSize, lev, convRate);
  }, [parsedVol, parsedEntry, spec.contractSize, accountSummary.leverage, convRate]);

  const estimatedLoss = useMemo(() => {
    if (!parsedSl || parsedSl <= 0 || parsedEntry <= 0 || !Number.isFinite(parsedVol) || parsedVol <= 0)
      return null;
    const pnlAtSl = calculatePositionPnl(
      side,
      parsedEntry,
      parsedSl,
      parsedVol,
      spec.contractSize,
      convRate
    );
    return pnlAtSl;
  }, [side, parsedEntry, parsedSl, parsedVol, spec.contractSize, convRate]);

  const estimatedProfit = useMemo(() => {
    if (!parsedTp || parsedTp <= 0 || parsedEntry <= 0 || !Number.isFinite(parsedVol) || parsedVol <= 0)
      return null;
    const pnlAtTp = calculatePositionPnl(
      side,
      parsedEntry,
      parsedTp,
      parsedVol,
      spec.contractSize,
      convRate
    );
    return pnlAtTp;
  }, [side, parsedEntry, parsedTp, parsedVol, spec.contractSize, convRate]);

  const riskReward = useMemo(() => {
    if (estimatedLoss === null || estimatedProfit === null) return null;
    const lossAbs = Math.abs(estimatedLoss);
    if (lossAbs <= 0) return null;
    return (estimatedProfit / lossAbs).toFixed(2);
  }, [estimatedLoss, estimatedProfit]);

  const handleApplyRiskSizing = () => {
    if (!parsedSl || parsedSl <= 0 || parsedEntry <= 0) {
      setFeedback({
        ok: false,
        message: "Enter a Stop Loss price first to calculate risk-based lot size.",
      });
      return;
    }
    const priceDist = Math.abs(parsedEntry - parsedSl);
    if (priceDist <= 0) return;
    const riskDollars = (accountSummary.equity || accountSummary.balance) * (parsedRiskPct / 100);
    const rawLots = riskDollars / (priceDist * spec.contractSize * convRate);
    const step = spec.volumeStep || 0.01;
    const stepped = Math.max(spec.minVolume, Math.floor(rawLots / step) * step);
    setVolume(stepped.toFixed(2));
    setFeedback(null);
  };

  const handleSubmit = async (submitSide: "BUY" | "SELL") => {
    setSide(submitSide);
    setFeedback(null);

    if (!Number.isFinite(parsedVol) || parsedVol <= 0) {
      setFeedback({ ok: false, message: "Quantity must be greater than 0." });
      return;
    }

    const submitEntry =
      orderType === "MARKET"
        ? submitSide === "BUY"
          ? liveAsk
          : liveBid
        : parseFloat(entryPriceStr);

    if (orderType !== "MARKET" && (!submitEntry || !Number.isFinite(submitEntry) || submitEntry <= 0)) {
      setFeedback({ ok: false, message: `Enter a valid ${orderType} trigger price.` });
      return;
    }

    setSubmitting(true);
    try {
      const res = await placeOrder({
        symbol: upperSymbol,
        side: submitSide,
        orderType,
        volume: parsedVol,
        limitOrStopPrice: orderType === "MARKET" ? undefined : Number(submitEntry),
        sl: parsedSl && Number.isFinite(parsedSl) ? parsedSl : null,
        tp: parsedTp && Number.isFinite(parsedTp) ? parsedTp : null,
      });
      setFeedback({ ok: res.ok, message: res.message });
    } finally {
      setSubmitting(false);
    }
  };

  const feedUnavailableForPaper =
    accountMode === "PAPER" &&
    (!quote ||
      quote.dataStatus === "DISCONNECTED" ||
      (orderType === "MARKET" && (quote.dataStatus === "STALE" || quote.dataStatus === "MARKET_CLOSED")));

  const liveNotConnected = accountMode === "LIVE_MT5" && !mt5Status.connected;

  return (
    <div className="flex flex-col bg-[#10141D] border border-[#242B38] rounded p-2.5 text-xs space-y-2.5 font-mono select-none">
      {/* Account Mode Switcher: PAPER vs LIVE BROKER */}
      <div className="grid grid-cols-2 gap-1 p-0.5 rounded bg-[#0B0E14] border border-[#242B38] text-[10px]">
        <button
          onClick={() => {
            setAccountMode("PAPER");
            setFeedback(null);
          }}
          className={`py-1 px-1.5 rounded font-bold transition-colors ${
            accountMode === "PAPER"
              ? "bg-accent text-white"
              : "text-[#8B95A7] hover:text-[#E8EDF5]"
          }`}
        >
          PAPER ACCOUNT
        </button>
        <button
          onClick={() => {
            setAccountMode("LIVE_MT5");
            setFeedback(null);
          }}
          className={`py-1 px-1.5 rounded font-bold transition-colors flex items-center justify-center gap-1 ${
            accountMode === "LIVE_MT5"
              ? "bg-trade-up text-black"
              : "text-[#8B95A7] hover:text-[#E8EDF5]"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              mt5Status.connected ? "bg-emerald-950" : "bg-trade-down"
            }`}
          />
          <span>LIVE MT5</span>
        </button>
      </div>

      {/* Account Balance Strip */}
      <div className="px-2 py-1 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-between text-[10px] tabular-nums">
        <span className="text-[#8B95A7] truncate">
          {accountMode === "PAPER"
            ? "Simulated"
            : mt5Status.connected
            ? `MT5 #${mt5Status.accountNumber || "LIVE"}`
            : "MT5 Disconnected"}
        </span>
        <span className="text-[#E8EDF5] font-bold">
          Eq: ${accountSummary.equity.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      {/* Symbol & Order Type */}
      <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
        <div>
          <span className="font-bold text-[#E8EDF5] text-xs">{upperSymbol}</span>
          <span className="text-[9px] text-[#8B95A7] ml-1.5">
            {quote?.dataStatus || "DISCONNECTED"}
          </span>
        </div>
        <div className="flex bg-[#151A24] p-0.5 rounded border border-[#242B38] text-[10px]">
          {(["MARKET", "LIMIT", "STOP"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              className={`px-2 py-0.5 rounded transition-colors ${
                orderType === t
                  ? "bg-accent text-white font-bold"
                  : "text-[#8B95A7] hover:text-[#E8EDF5]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Warnings */}
      {liveNotConnected && (
        <div className="p-2 rounded bg-trade-down/10 border border-trade-down/30 text-[10px] text-trade-down space-y-1">
          <div className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>MT5 Local Bridge Not Connected</span>
          </div>
          <Link
            href="/dashboard/connections"
            className="inline-flex items-center gap-1 text-[#E8EDF5] underline"
          >
            <Link2 className="w-3 h-3" />
            <span>Configure MT5 Bridge in Connections Hub</span>
          </Link>
        </div>
      )}

      {feedUnavailableForPaper && (
        <div className="p-2 rounded bg-trade-warn/10 border border-trade-warn/30 text-[10px] text-trade-warn flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>
            {quote?.dataStatus === "MARKET_CLOSED"
              ? `${upperSymbol} market closed. Limit/Stop orders allowed; Market orders blocked.`
              : `${upperSymbol} feed ${quote?.dataStatus || "DISCONNECTED"}. Awaiting live ticks.`}
          </span>
        </div>
      )}

      {/* Side Selector (for pre-trade SL/TP & Risk calc) */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <button
          type="button"
          onClick={() => setSide("BUY")}
          className={`py-1 rounded border font-bold ${
            side === "BUY"
              ? "bg-trade-up/15 border-trade-up text-trade-up"
              : "bg-[#151A24] border-[#242B38] text-[#8B95A7]"
          }`}
        >
          BUY ({liveAsk !== null ? liveAsk.toFixed(digits) : "--"})
        </button>
        <button
          type="button"
          onClick={() => setSide("SELL")}
          className={`py-1 rounded border font-bold ${
            side === "SELL"
              ? "bg-trade-down/15 border-trade-down text-trade-down"
              : "bg-[#151A24] border-[#242B38] text-[#8B95A7]"
          }`}
        >
          SELL ({liveBid !== null ? liveBid.toFixed(digits) : "--"})
        </button>
      </div>

      {/* Entry Price (Editable for Limit / Stop) */}
      {orderType !== "MARKET" && (
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">
            {orderType} Trigger Price
          </label>
          <input
            type="number"
            step="any"
            value={entryPriceStr}
            onChange={(e) => setEntryPriceStr(e.target.value)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2 py-1 text-[#E8EDF5] font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
      )}

      {/* Quantity & Risk % */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">
            Quantity (Lots)
          </label>
          <input
            type="number"
            step={spec.volumeStep || 0.01}
            min={spec.minVolume || 0.01}
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2 py-1 text-[#E8EDF5] font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[10px] text-[#8B95A7] uppercase font-bold">Risk %</label>
            <button
              type="button"
              onClick={handleApplyRiskSizing}
              className="text-[9px] text-accent hover:underline font-bold"
              title="Calculate Lots from Stop Loss & Risk %"
            >
              Size Lots
            </button>
          </div>
          <input
            type="number"
            step="0.25"
            min="0.1"
            max="25"
            value={riskPercentStr}
            onChange={(e) => setRiskPercentStr(e.target.value)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2 py-1 text-[#E8EDF5] font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
      </div>

      {/* Stop Loss & Take Profit Prices */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">
            Stop Loss
          </label>
          <input
            type="number"
            step="any"
            placeholder="Optional price"
            value={slPriceStr}
            onChange={(e) => setSlPriceStr(e.target.value)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2 py-1 text-[#E8EDF5] text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">
            Take Profit
          </label>
          <input
            type="number"
            step="any"
            placeholder="Optional price"
            value={tpPriceStr}
            onChange={(e) => setTpPriceStr(e.target.value)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2 py-1 text-[#E8EDF5] text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
      </div>

      {/* Pre-Trade Risk & Margin Readout */}
      <div className="p-2 rounded bg-[#0B0E14] border border-[#242B38] space-y-1 text-[10px] tabular-nums">
        <div className="flex justify-between text-[#8B95A7]">
          <span>Est. Loss (SL):</span>
          <span className="text-trade-down font-bold">
            {estimatedLoss !== null ? `$${estimatedLoss.toFixed(2)}` : "--"}
          </span>
        </div>
        <div className="flex justify-between text-[#8B95A7]">
          <span>Est. Profit (TP):</span>
          <span className="text-trade-up font-bold">
            {estimatedProfit !== null ? `+$${estimatedProfit.toFixed(2)}` : "--"}
          </span>
        </div>
        <div className="flex justify-between text-[#8B95A7]">
          <span>Margin Req ({accountSummary.leverage || 100}x):</span>
          <span className="text-[#E8EDF5] font-semibold">
            ${marginRequired.toFixed(2)} {riskReward ? `· R:R ${riskReward}` : ""}
          </span>
        </div>
      </div>

      {/* Execution Confirmation / Rejection Message */}
      {feedback && (
        <div
          className={`p-2 rounded border text-[10px] flex items-start gap-1.5 ${
            feedback.ok
              ? "bg-trade-up/10 border-trade-up/30 text-trade-up"
              : "bg-trade-down/10 border-trade-down/30 text-trade-down"
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          )}
          <span className="leading-snug">{feedback.message}</span>
        </div>
      )}

      {/* Submit Actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => handleSubmit("BUY")}
          disabled={submitting || liveNotConnected || feedUnavailableForPaper}
          className="flex flex-col items-center justify-center py-2 px-2 rounded bg-trade-up/15 border border-trade-up/40 text-trade-up hover:bg-trade-up hover:text-white transition-all disabled:opacity-35 disabled:pointer-events-none"
        >
          <div className="flex items-center gap-1 font-bold text-[11px] uppercase">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>BUY {orderType}</span>
          </div>
          <span className="text-[10px] opacity-90 tabular-nums">
            {liveAsk !== null ? liveAsk.toFixed(digits) : "--"}
          </span>
        </button>

        <button
          onClick={() => handleSubmit("SELL")}
          disabled={submitting || liveNotConnected || feedUnavailableForPaper}
          className="flex flex-col items-center justify-center py-2 px-2 rounded bg-trade-down/15 border border-trade-down/40 text-trade-down hover:bg-trade-down hover:text-white transition-all disabled:opacity-35 disabled:pointer-events-none"
        >
          <div className="flex items-center gap-1 font-bold text-[11px] uppercase">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>SELL {orderType}</span>
          </div>
          <span className="text-[10px] opacity-90 tabular-nums">
            {liveBid !== null ? liveBid.toFixed(digits) : "--"}
          </span>
        </button>
      </div>
    </div>
  );
}
