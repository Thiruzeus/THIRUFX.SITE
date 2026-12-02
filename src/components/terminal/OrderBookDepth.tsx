"use client";

import React, { useState, useEffect } from "react";
import { usePlatform } from "@/context/PlatformContext";
import {
  marketDataService,
  OrderBookData,
  TickEventRecord,
} from "@/services/market-data-service";
import { WifiOff, Activity, Info, Link2 } from "lucide-react";
import Link from "next/link";

export default function OrderBookDepth() {
  const { activeSymbol, instruments, quotes } = usePlatform();
  const inst = instruments.find((i) => i.symbol === activeSymbol);
  const quote = quotes[activeSymbol.toUpperCase()];
  const digits = inst?.digits ?? (activeSymbol.includes("JPY") ? 3 : 2);

  const [mode, setMode] = useState<"book" | "tape" | "details">("book");
  const [bookData, setBookData] = useState<OrderBookData | null>(null);
  const [trades, setTrades] = useState<TickEventRecord[]>([]);

  useEffect(() => {
    let isCancelled = false;

    marketDataService.fetchOrderBook(activeSymbol).then((book) => {
      if (!isCancelled) {
        setBookData(book);
      }
    });

    marketDataService.fetchTrades(activeSymbol).then((trds) => {
      if (!isCancelled) {
        setTrades(trds);
      }
    });

    const unsubBook = marketDataService.subscribeOrderBook(activeSymbol, (liveBook) => {
      if (!isCancelled) {
        setBookData(liveBook);
      }
    });

    const unsubTrades = marketDataService.subscribeTrades(activeSymbol, (newTrade) => {
      if (!isCancelled) {
        setTrades((prev) => [newTrade, ...prev.slice(0, 49)]);
      }
    });

    return () => {
      isCancelled = true;
      unsubBook();
      unsubTrades();
    };
  }, [activeSymbol]);

  const maxBidTotal = bookData?.bids.length
    ? bookData.bids[bookData.bids.length - 1].total
    : 1;
  const maxAskTotal = bookData?.asks.length
    ? bookData.asks[bookData.asks.length - 1].total
    : 1;
  const maxTotal = Math.max(maxBidTotal, maxAskTotal, 1);

  return (
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono select-none">
      {/* Header Tabs */}
      <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#242B38] bg-[#0B0E14] shrink-0">
        <div className="flex gap-1">
          <button
            onClick={() => setMode("book")}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              mode === "book"
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
          >
            DOM
          </button>
          <button
            onClick={() => setMode("tape")}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              mode === "tape"
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
          >
            Time & Sales
          </button>
          <button
            onClick={() => setMode("details")}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              mode === "details"
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
          >
            Details
          </button>
        </div>

        <span
          className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
            bookData?.isRealFeed
              ? "text-trade-up bg-trade-up/10 border-trade-up/30"
              : "text-trade-warn bg-trade-warn/10 border-trade-warn/30"
          }`}
        >
          {bookData?.isRealFeed ? "LIVE L2" : "L1 ONLY"}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {mode === "book" && (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Genuine L1 Top-of-Book Strip */}
            <div className="grid grid-cols-3 gap-1 p-2 bg-[#0B0E14] border-b border-[#242B38] text-[10px] tabular-nums shrink-0">
              <div>
                <span className="text-[9px] text-[#8B95A7] block">BEST BID</span>
                <span className="text-trade-up font-bold">
                  {quote?.bid !== null && quote?.bid !== undefined
                    ? quote.bid.toFixed(digits)
                    : bookData?.bestBid !== null && bookData?.bestBid !== undefined
                    ? bookData.bestBid.toFixed(digits)
                    : "--"}
                </span>
              </div>
              <div className="text-center">
                <span className="text-[9px] text-[#8B95A7] block">SPREAD</span>
                <span className="text-[#E8EDF5] font-bold">
                  {quote?.spread !== null && quote?.spread !== undefined
                    ? quote.spread.toFixed(digits)
                    : bookData?.spread !== null && bookData?.spread !== undefined
                    ? bookData.spread.toFixed(digits)
                    : "--"}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-[#8B95A7] block">BEST ASK</span>
                <span className="text-trade-down font-bold">
                  {quote?.ask !== null && quote?.ask !== undefined
                    ? quote.ask.toFixed(digits)
                    : bookData?.bestAsk !== null && bookData?.bestAsk !== undefined
                    ? bookData.bestAsk.toFixed(digits)
                    : "--"}
                </span>
              </div>
            </div>

            {bookData?.isRealFeed && bookData.bids.length > 0 ? (
              <div className="flex-1 flex flex-col p-1 tabular-nums overflow-y-auto">
                <div className="flex flex-col-reverse justify-end gap-0.5 flex-1">
                  {bookData.asks.slice(0, 7).map((ask, idx) => {
                    const widthPct = Math.min(100, (ask.total / maxTotal) * 100);
                    return (
                      <div
                        key={`ask-${idx}`}
                        className="relative flex items-center justify-between px-2 py-0.5 text-[10px] hover:bg-trade-down/10"
                      >
                        <div
                          className="absolute right-0 top-0 bottom-0 bg-trade-down/15 pointer-events-none"
                          style={{ width: `${widthPct}%` }}
                        />
                        <span className="text-trade-down font-bold z-10">
                          {ask.price.toFixed(digits)}
                        </span>
                        <span className="text-[#8B95A7] z-10">{ask.size}</span>
                        <span className="text-[#8B95A7]/70 z-10 text-[9px]">{ask.total}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="py-1 px-2 my-1 bg-[#151A24] border-y border-[#242B38] flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[#E8EDF5]">
                    MID: {bookData.lastPrice !== null ? bookData.lastPrice.toFixed(digits) : "--"}
                  </span>
                  <span className="text-[#8B95A7] text-[10px] font-normal">
                    Spread: {bookData.spread !== null ? bookData.spread.toFixed(digits) : "--"}
                  </span>
                </div>

                <div className="flex flex-col gap-0.5 flex-1">
                  {bookData.bids.slice(0, 7).map((bid, idx) => {
                    const widthPct = Math.min(100, (bid.total / maxTotal) * 100);
                    return (
                      <div
                        key={`bid-${idx}`}
                        className="relative flex items-center justify-between px-2 py-0.5 text-[10px] hover:bg-trade-up/10"
                      >
                        <div
                          className="absolute left-0 top-0 bottom-0 bg-trade-up/15 pointer-events-none"
                          style={{ width: `${widthPct}%` }}
                        />
                        <span className="text-trade-up font-bold z-10">
                          {bid.price.toFixed(digits)}
                        </span>
                        <span className="text-[#8B95A7] z-10">{bid.size}</span>
                        <span className="text-[#8B95A7]/70 z-10 text-[9px]">{bid.total}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-2 overflow-y-auto">
                <WifiOff className="w-5 h-5 text-trade-warn/80" />
                <div className="text-[11px] font-bold text-[#E8EDF5] uppercase">
                  LEVEL 2 DATA UNAVAILABLE
                </div>
                <p className="text-[10px] text-[#8B95A7] max-w-[220px] leading-relaxed">
                  BiQuote supplies genuine Level 1 Bid/Ask quotes only. Synthetic order-book depth is never fabricated.
                </p>
                <Link
                  href="/dashboard/connections"
                  className="btn-secondary px-2.5 py-1 text-[10px] inline-flex items-center gap-1 font-semibold"
                >
                  <Link2 className="w-3 h-3 text-accent" />
                  <span>L2 Provider Adapters</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {mode === "tape" && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="px-2 py-1 bg-[#0B0E14] border-b border-[#242B38] flex items-center justify-between text-[9px] text-[#8B95A7] shrink-0">
              <span>L1 Quote Tape · Aggressor: N/A</span>
              <span>{quote?.source || "BiQuote"}</span>
            </div>
            {trades.length > 0 ? (
              <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/40 tabular-nums">
                <div className="grid grid-cols-12 px-2 py-1 text-[9px] font-bold text-[#8B95A7] uppercase bg-[#0B0E14] sticky top-0">
                  <span className="col-span-4">UTC</span>
                  <span className="col-span-5 text-right">Mid / Bid</span>
                  <span className="col-span-3 text-right">Vol</span>
                </div>
                {trades.map((t) => (
                  <div
                    key={t.id}
                    className="grid grid-cols-12 px-2 py-1 text-[10px] items-center hover:bg-[#151A24]/60 transition-colors"
                  >
                    <span className="col-span-4 text-[#8B95A7] text-[9px]">{t.time}</span>
                    <span className="col-span-5 text-right font-semibold text-[#E8EDF5]">
                      {t.price !== null
                        ? t.price.toFixed(digits)
                        : t.bid !== null
                        ? t.bid.toFixed(digits)
                        : "--"}
                    </span>
                    <span className="col-span-3 text-right text-[#8B95A7]">
                      {t.size !== null ? t.size : "--"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-2">
                <Activity className="w-5 h-5 text-[#8B95A7]/60" />
                <div className="text-[11px] font-bold text-[#E8EDF5] uppercase">
                  NO TICK HISTORY
                </div>
                <p className="text-[10px] text-[#8B95A7] max-w-[200px]">
                  Waiting for BiQuote tick events for {activeSymbol}.
                </p>
              </div>
            )}
          </div>
        )}

        {mode === "details" && (
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2 text-[10px] tabular-nums">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-1.5">
              <div>
                <div className="font-bold text-[#E8EDF5] text-xs">{activeSymbol}</div>
                <div className="text-[#8B95A7] truncate max-w-[180px]">
                  {quote?.description || inst?.name || activeSymbol}
                </div>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-[#151A24] border border-[#242B38] text-trade-warn text-[9px] font-bold">
                INDICATIVE
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">PROVIDER</span>
                <span className="text-[#E8EDF5] font-bold">BiQuote</span>
              </div>
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">SOURCE</span>
                <span className="text-[#E8EDF5] font-bold truncate block">
                  {quote?.source || inst?.source || "Unknown"}
                </span>
              </div>
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">STATUS</span>
                <span
                  className={`font-bold ${
                    quote?.dataStatus === "LIVE"
                      ? "text-trade-up"
                      : quote?.dataStatus === "MARKET_CLOSED" || quote?.dataStatus === "STALE"
                      ? "text-trade-warn"
                      : "text-trade-down"
                  }`}
                >
                  {quote?.dataStatus || "DISCONNECTED"}
                </span>
              </div>
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">MARKET STATE</span>
                <span className="text-[#E8EDF5] font-bold uppercase">
                  {quote?.marketState || "unknown"}
                </span>
              </div>
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">DAY HIGH</span>
                <span className="text-[#E8EDF5] font-bold">
                  {quote?.high !== null && quote?.high !== undefined
                    ? quote.high.toFixed(digits)
                    : "--"}
                </span>
              </div>
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">DAY LOW</span>
                <span className="text-[#E8EDF5] font-bold">
                  {quote?.low !== null && quote?.low !== undefined
                    ? quote.low.toFixed(digits)
                    : "--"}
                </span>
              </div>
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">QUOTE AGE</span>
                <span className="text-[#E8EDF5] font-bold">
                  {quote?.quoteAgeSeconds !== null && quote?.quoteAgeSeconds !== undefined
                    ? `${quote.quoteAgeSeconds}s`
                    : "--"}
                </span>
              </div>
              <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38]">
                <span className="text-[#8B95A7] text-[9px] block">EXCHANGE / DIGITS</span>
                <span className="text-[#E8EDF5] font-bold">
                  {quote?.exchange || inst?.exchange || "OTC"} · {digits}d
                </span>
              </div>
            </div>

            <div className="p-1.5 rounded bg-[#0B0E14] border border-[#242B38] text-[9px] text-[#8B95A7] flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
              <span>
                Timestamp: {quote?.timestamp || "Unavailable"}. Third-party indicative feed; not an official exchange quote.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
