"use client";

import React, { useState, useEffect } from "react";
import { usePlatform } from "@/context/PlatformContext";
import {
  marketDataService,
  OrderBookData,
  OrderBookLevel,
  TradeTick,
} from "@/services/market-data-service";
import { ShieldAlert, WifiOff, Activity, KeyRound } from "lucide-react";
import Link from "next/link";

export default function OrderBookDepth() {
  const { activeSymbol, instruments } = usePlatform();
  const inst = instruments.find((i) => i.symbol === activeSymbol) || instruments[0];

  const [mode, setMode] = useState<"book" | "tape">("book");
  const [bookData, setBookData] = useState<OrderBookData | null>(null);
  const [trades, setTrades] = useState<TradeTick[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load orderbook depth & trades
  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);

    // Initial fetch
    marketDataService.fetchOrderBook(activeSymbol).then((book) => {
      if (!isCancelled) {
        setBookData(book);
        setIsLoading(false);
      }
    });

    marketDataService.fetchTrades(activeSymbol).then((trds) => {
      if (!isCancelled) {
        setTrades(trds);
      }
    });

    // Subscribe live WebSocket streams
    const unsubBook = marketDataService.subscribeOrderBook(activeSymbol, (liveBook) => {
      if (!isCancelled) {
        setBookData(liveBook);
      }
    });

    const unsubTrades = marketDataService.subscribeTrades(activeSymbol, (newTrade) => {
      if (!isCancelled) {
        setTrades((prev) => [newTrade, ...prev.slice(0, 39)]);
      }
    });

    return () => {
      isCancelled = true;
      unsubBook();
      unsubTrades();
    };
  }, [activeSymbol]);

  const maxBidTotal = bookData?.bids.length ? bookData.bids[bookData.bids.length - 1].total : 1;
  const maxAskTotal = bookData?.asks.length ? bookData.asks[bookData.asks.length - 1].total : 1;
  const maxTotal = Math.max(maxBidTotal, maxAskTotal, 1);

  return (
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono select-none">
      {/* Header Tabs & Attribution */}
      <div className="flex items-center justify-between p-2 border-b border-[#242B38] bg-[#0B0E14]">
        <div className="flex gap-1">
          <button
            onClick={() => setMode("book")}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              mode === "book"
                ? "bg-accent text-white font-bold"
                : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
          >
            DOM Depth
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
        </div>

        <div className="flex items-center gap-2">
          {bookData?.isRealFeed ? (
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded border text-trade-up bg-trade-up/10 border-trade-up/30">
              LIVE L2 FEED
            </span>
          ) : (
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded border text-trade-warn bg-trade-warn/10 border-trade-warn/30">
              UNAVAILABLE
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {mode === "book" ? (
          bookData?.isRealFeed && bookData.bids.length > 0 ? (
            <div className="flex-1 flex flex-col p-1 tabular-nums overflow-y-auto">
              {/* Asks (Sells) in reverse order */}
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
                        {ask.price.toFixed(2)}
                      </span>
                      <span className="text-[#8B95A7] z-10">{ask.size}</span>
                      <span className="text-[#8B95A7]/70 z-10 text-[9px]">
                        {ask.total}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Spread & Last Traded Price Banner */}
              <div className="py-1 px-2 my-1 bg-[#151A24] border-y border-[#242B38] flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#E8EDF5]">
                  LTP: {bookData.lastPrice ? bookData.lastPrice.toFixed(2) : "--"}
                </span>
                <span className="text-[#8B95A7] text-[10px] font-normal">
                  Spread: {bookData.spread.toFixed(2)}
                </span>
              </div>

              {/* Bids (Buys) */}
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
                        {bid.price.toFixed(2)}
                      </span>
                      <span className="text-[#8B95A7] z-10">{bid.size}</span>
                      <span className="text-[#8B95A7]/70 z-10 text-[9px]">
                        {bid.total}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-2">
              <WifiOff className="w-6 h-6 text-trade-warn/70" />
              <div className="text-[11px] font-bold text-[#E8EDF5] uppercase">
                {bookData?.status === "CME_CREDENTIALS_REQUIRED"
                  ? "CME L2 FEED REQUIRED"
                  : "UNAVAILABLE — REQUIRES L2 FEED"}
              </div>
              <p className="text-[10px] text-[#8B95A7] max-w-[200px]">
                {bookData?.status === "CME_CREDENTIALS_REQUIRED"
                  ? "Depth of market ladder for CME futures requires active authenticated credentials."
                  : "This instrument has no active Level 2 orderbook feed connected."}
              </p>
              {bookData?.status === "CME_CREDENTIALS_REQUIRED" && (
                <Link
                  href="/dashboard/connections"
                  className="btn-secondary px-2.5 py-1 text-[10px] inline-flex items-center gap-1 font-semibold"
                >
                  <KeyRound className="w-3 h-3" />
                  <span>Configure CME</span>
                </Link>
              )}
            </div>
          )
        ) : (
          /* Time & Sales Tape */
          trades.length > 0 ? (
            <div className="flex-1 overflow-y-auto divide-y divide-[#242B38]/40 tabular-nums">
              <div className="grid grid-cols-12 px-2 py-1 text-[9px] font-bold text-[#8B95A7] uppercase bg-[#0B0E14] sticky top-0">
                <span className="col-span-4">Time</span>
                <span className="col-span-4 text-right">Price</span>
                <span className="col-span-4 text-right">Size</span>
              </div>
              {trades.map((t) => {
                const isBuy = t.side === "BUY";
                return (
                  <div
                    key={t.id}
                    className="grid grid-cols-12 px-2 py-1 text-[10px] items-center hover:bg-[#151A24]/60 transition-colors"
                  >
                    <span className="col-span-4 text-[#8B95A7] text-[9px]">{t.time}</span>
                    <span
                      className={`col-span-4 text-right font-bold ${
                        isBuy ? "text-trade-up" : "text-trade-down"
                      }`}
                    >
                      {t.price.toFixed(2)}
                    </span>
                    <span className="col-span-4 text-right text-[#E8EDF5]">
                      {t.size.toFixed(4)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-2">
              <Activity className="w-6 h-6 text-[#8B95A7]/60" />
              <div className="text-[11px] font-bold text-[#E8EDF5] uppercase">
                NO TRADE TAPE FEED
              </div>
              <p className="text-[10px] text-[#8B95A7] max-w-[200px]">
                Incoming trades tape requires an active streaming connection.
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
