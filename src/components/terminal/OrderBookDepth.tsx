"use client";

import React, { useState, useEffect } from "react";
import { usePlatform } from "@/context/PlatformContext";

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

  const [mode, setMode] = useState<"book" | "tape">("book");
  const [bids, setBids] = useState<OrderBookRow[]>([]);
  const [asks, setAsks] = useState<OrderBookRow[]>([]);
  const [tape, setTape] = useState<TradeTape[]>([]);

  // Generate realistic DOM levels
  useEffect(() => {
    const cur = inst.price;
    const step = inst.symbol.includes("JPY") ? 0.02 : inst.symbol === "XAUUSD" ? 0.2 : 0.0001;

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
  }, [activeSymbol, inst.price]);

  return (
    <div className="flex flex-col h-full bg-surface-1 border border-line rounded-sm overflow-hidden text-xs font-mono">
      <div className="flex items-center justify-between p-2 border-b border-line bg-surface-2">
        <div className="flex gap-1">
          <button
            onClick={() => setMode("book")}
            className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold transition-colors ${
              mode === "book" ? "bg-accent text-accent-ink font-bold" : "text-muted hover:text-text"
            }`}
          >
            DOM Depth
          </button>
          <button
            onClick={() => setMode("tape")}
            className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold transition-colors ${
              mode === "tape" ? "bg-accent text-accent-ink font-bold" : "text-muted hover:text-text"
            }`}
          >
            Time & Sales
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-amber-400 font-bold bg-amber-950/60 px-1.5 py-0.2 rounded border border-amber-800/40">
            SIMULATED
          </span>
          <span className="text-[10px] text-muted tabular-nums">Spread: 0.2</span>
        </div>
      </div>

      <div className="flex-1 p-2 text-[11px] overflow-y-auto tabular-nums">
        {mode === "book" ? (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-muted pb-1 border-b border-line">
              <span>Price</span>
              <span>Size</span>
              <span>Total</span>
            </div>

            {/* Asks (Sell Orders - Red) */}
            <div className="space-y-0.5">
              {asks.map((a, i) => (
                <div
                  key={`ask-${i}`}
                  className="flex justify-between text-trade-down hover:bg-surface-2 px-1 py-0.5 rounded-sm"
                >
                  <span className="font-semibold">{a.price.toFixed(digits)}</span>
                  <span className="text-muted">{a.size}</span>
                  <span className="text-text-2">{a.total}</span>
                </div>
              ))}
            </div>

            {/* Spread Divider / Current Price */}
            <div className="py-1 px-1 my-1 bg-surface-2 rounded-sm border border-line flex justify-between font-bold text-text">
              <span>SPREAD MID</span>
              <span className="text-accent">{inst.price.toFixed(digits)}</span>
            </div>

            {/* Bids (Buy Orders - Green) */}
            <div className="space-y-0.5">
              {bids.map((b, i) => (
                <div
                  key={`bid-${i}`}
                  className="flex justify-between text-trade-up hover:bg-surface-2 px-1 py-0.5 rounded-sm"
                >
                  <span className="font-semibold">{b.price.toFixed(digits)}</span>
                  <span className="text-muted">{b.size}</span>
                  <span className="text-text-2">{b.total}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-muted pb-1 border-b border-line">
              <span>Time</span>
              <span>Price</span>
              <span>Size</span>
            </div>
            {tape.map((t) => (
              <div
                key={t.id}
                className="flex justify-between hover:bg-surface-2 px-1 py-0.5 rounded-sm"
              >
                <span className="text-muted">{t.time}</span>
                <span
                  className={t.side === "BUY" ? "text-trade-up font-semibold" : "text-trade-down font-semibold"}
                >
                  {t.price.toFixed(digits)}
                </span>
                <span className="text-text-2">{t.size} L</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
