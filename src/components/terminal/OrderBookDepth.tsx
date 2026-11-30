"use client";

import React, { useState, useEffect } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { getInstrumentProviderAttribution } from "@/server/cme/providers";

interface OrderBookRow {
  price: number;
  size: number;
  total: number;
}

interface TradeTape {
  id: string;
  time: string;
  price: number;
  size: number;
  side: "BUY" | "SELL";
}

export default function OrderBookDepth() {
  const { activeSymbol, instruments } = usePlatform();
  const inst = instruments.find((i) => i.symbol === activeSymbol) || instruments[0];
  const digits = inst.digits || 5;
  const attribution = getInstrumentProviderAttribution(inst.symbol);

  const [mode, setMode] = useState<"book" | "tape">("book");
  const [bids, setBids] = useState<OrderBookRow[]>([]);
  const [asks, setAsks] = useState<OrderBookRow[]>([]);
  const [tape, setTape] = useState<TradeTape[]>([]);

  // Generate realistic DOM levels
  useEffect(() => {
    const cur = inst.price;
    const step = inst.tickSize || (inst.symbol.includes("JPY") ? 0.02 : inst.symbol === "XAUUSD" ? 0.2 : 0.0001);

    let askTotal = 0;
    const newAsks: OrderBookRow[] = [];
    for (let i = 5; i >= 1; i--) {
      const p = Number((cur + i * step).toFixed(digits));
      const s = Math.floor(10 + Math.random() * 50);
      askTotal += s;
      newAsks.push({ price: p, size: s, total: askTotal });
    }

    let bidTotal = 0;
    const newBids: OrderBookRow[] = [];
    for (let i = 1; i <= 5; i++) {
      const p = Number((cur - i * step).toFixed(digits));
      const s = Math.floor(10 + Math.random() * 50);
      bidTotal += s;
      newBids.push({ price: p, size: s, total: bidTotal });
    }

    setAsks(newAsks);
    setBids(newBids);

    // Initial Tape
    const now = new Date();
    const newTape: TradeTape[] = [
      { id: "1", time: now.toLocaleTimeString(), price: cur, size: 2.5, side: "BUY" },
      { id: "2", time: now.toLocaleTimeString(), price: cur, size: 1.0, side: "SELL" },
      { id: "3", time: now.toLocaleTimeString(), price: cur, size: 5.0, side: "BUY" },
    ];
    setTape(newTape);
  }, [activeSymbol, inst.price, inst.tickSize, digits]);

  return (
    <div className="flex flex-col h-full bg-[#10141D] border border-[#242B38] rounded overflow-hidden text-xs font-mono">
      <div className="flex items-center justify-between p-2 border-b border-[#242B38] bg-[#0B0E14]">
        <div className="flex gap-1">
          <button
            onClick={() => setMode("book")}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              mode === "book" ? "bg-accent text-white font-bold" : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
          >
            DOM Depth
          </button>
          <button
            onClick={() => setMode("tape")}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              mode === "tape" ? "bg-accent text-white font-bold" : "text-[#8B95A7] hover:text-[#E8EDF5]"
            }`}
          >
            Time & Sales
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
              attribution.isRealFeed
                ? "text-trade-up bg-trade-up/10 border-trade-up/30"
                : "text-trade-warn bg-trade-warn/10 border-trade-warn/30"
            }`}
          >
            {attribution.badgeLabel}
          </span>
          <span className="text-[10px] text-[#8B95A7] tabular-nums">
            Spread: {inst.tickSize ? inst.tickSize : "0.2"}
          </span>
        </div>
      </div>

      <div className="flex-1 p-2 text-[11px] overflow-y-auto tabular-nums">
        {attribution.badgeLabel === "DISCONNECTED" ? (
          <div className="h-full flex flex-col items-center justify-center p-4 text-center space-y-3 font-sans">
            <div className="w-8 h-8 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent">
              !
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-[#E8EDF5] text-xs uppercase font-mono">
                Level 2 Market Depth Not Connected
              </h4>
              <p className="text-[11px] text-[#8B95A7] leading-relaxed max-w-[220px]">
                CME Group MDP 3.0 or distributor entitlement is required to stream real-time order book ladders.
              </p>
            </div>
            <a
              href="/dashboard/connections"
              className="btn-secondary px-3 py-1.5 text-[10px] font-semibold font-mono"
            >
              Market Data Connections →
            </a>
          </div>
        ) : mode === "book" ? (
          <div className="space-y-1">
            {attribution.badgeLabel === "SIMULATED" && (
              <div className="px-1.5 py-0.5 rounded bg-[#151A24] border border-[#242B38] text-[9px] text-trade-warn text-center font-mono">
                SIMULATED ORDER BOOK DEPTH
              </div>
            )}
            <div className="flex justify-between text-[10px] text-[#8B95A7] pb-1 border-b border-[#242B38]">
              <span>Price</span>
              <span>Size</span>
              <span>Total</span>
            </div>

            {/* Asks (Sell Orders - Red) */}
            <div className="space-y-0.5">
              {asks.map((a, i) => (
                <div
                  key={`ask-${i}`}
                  className="flex justify-between text-trade-down hover:bg-[#151A24] px-1 py-0.5 rounded"
                >
                  <span className="font-semibold">{a.price.toFixed(digits)}</span>
                  <span className="text-[#8B95A7]">{a.size}</span>
                  <span className="text-[#E8EDF5]">{a.total}</span>
                </div>
              ))}
            </div>

            {/* Spread Divider / Current Price */}
            <div className="py-1 px-1 my-1 bg-[#151A24] rounded border border-[#242B38] flex justify-between font-bold text-[#E8EDF5]">
              <span>MID SPREAD</span>
              <span className="text-accent">{inst.price.toFixed(digits)}</span>
            </div>

            {/* Bids (Buy Orders - Green) */}
            <div className="space-y-0.5">
              {bids.map((b, i) => (
                <div
                  key={`bid-${i}`}
                  className="flex justify-between text-trade-up hover:bg-[#151A24] px-1 py-0.5 rounded"
                >
                  <span className="font-semibold">{b.price.toFixed(digits)}</span>
                  <span className="text-[#8B95A7]">{b.size}</span>
                  <span className="text-[#E8EDF5]">{b.total}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-[#8B95A7] pb-1 border-b border-[#242B38]">
              <span>Time</span>
              <span>Price</span>
              <span>Size</span>
            </div>
            {tape.map((t) => (
              <div
                key={t.id}
                className="flex justify-between hover:bg-[#151A24] px-1 py-0.5 rounded"
              >
                <span className="text-[#8B95A7]">{t.time}</span>
                <span
                  className={t.side === "BUY" ? "text-trade-up font-semibold" : "text-trade-down font-semibold"}
                >
                  {t.price.toFixed(digits)}
                </span>
                <span className="text-[#E8EDF5]">{t.size} L</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
