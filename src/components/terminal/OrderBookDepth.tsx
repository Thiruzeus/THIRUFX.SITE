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
    for (let i = 1; i <= 5; i--) {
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
    <div className="flex flex-col h-full bg-[#0b0f19] border border-line rounded-lg overflow-hidden text-xs">
      <div className="flex items-center justify-between p-2 border-b border-line bg-[#0e1320]">
        <div className="flex gap-1">
          <button
            onClick={() => setMode("book")}
            className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
              mode === "book" ? "bg-sky-600 text-white" : "text-slate-400"
            }`}
          >
            DOM Depth
          </button>
          <button
            onClick={() => setMode("tape")}
            className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
              mode === "tape" ? "bg-sky-600 text-white" : "text-slate-400"
            }`}
          >
            Time & Sales
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">Spread: 0.2</span>
      </div>

      <div className="flex-1 p-2 font-mono text-[11px] overflow-y-auto">
        {mode === "book" ? (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-500 pb-1 border-b border-line">
              <span>Price</span>
              <span>Size</span>
              <span>Total</span>
            </div>

            {/* Asks (Red) */}
            <div className="space-y-0.5">
              {asks.map((a, i) => (
                <div key={i} className="flex justify-between text-rose-400">
                  <span>{a.price.toFixed(digits)}</span>
                  <span className="text-slate-300">{a.size}</span>
                  <span className="text-slate-500">{a.total}</span>
                </div>
              ))}
            </div>

            {/* Current Mid */}
            <div className="py-1 px-2 my-1 bg-[#131a29] rounded flex justify-between items-center text-white font-bold">
              <span>Mid Market</span>
              <span className="text-sky-400">{inst.price.toFixed(digits)}</span>
            </div>

            {/* Bids (Green) */}
            <div className="space-y-0.5">
              {bids.map((b, i) => (
                <div key={i} className="flex justify-between text-emerald-400">
                  <span>{b.price.toFixed(digits)}</span>
                  <span className="text-slate-300">{b.size}</span>
                  <span className="text-slate-500">{b.total}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-500 pb-1 border-b border-line">
              <span>Time</span>
              <span>Price</span>
              <span>Size</span>
              <span>Side</span>
            </div>
            {tape.map((t) => (
              <div key={t.id} className="flex justify-between">
                <span className="text-slate-400">{t.time}</span>
                <span className="text-white">{t.price.toFixed(digits)}</span>
                <span className="text-slate-300">{t.size}</span>
                <span className={t.side === "BUY" ? "text-emerald-400" : "text-rose-400"}>
                  {t.side}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
