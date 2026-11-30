"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { TrendingUp, TrendingDown, Shield, Info, DollarSign } from "lucide-react";

export default function OrderExecutionPanel() {
  const { user, activeSymbol, instruments, openPosition } = usePlatform();
  const inst = instruments.find((i) => i.symbol === activeSymbol) || instruments[0];
  const digits = inst.digits || 5;

  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT" | "STOP">("MARKET");
  const [lots, setLots] = useState(1.0);
  const [slPips, setSlPips] = useState(15);
  const [tpPips, setTpPips] = useState(30);
  const [riskPercent, setRiskPercent] = useState(1.0);

  // Price calculations
  const pipMultiplier = inst.symbol.includes("JPY") ? 0.01 : inst.symbol === "XAUUSD" ? 0.1 : 0.0001;
  const buySl = Number((inst.price - slPips * pipMultiplier).toFixed(digits));
  const buyTp = Number((inst.price + tpPips * pipMultiplier).toFixed(digits));
  const sellSl = Number((inst.price + slPips * pipMultiplier).toFixed(digits));
  const sellTp = Number((inst.price - tpPips * pipMultiplier).toFixed(digits));

  const estimatedRiskAmount = ((user.paperBalance * riskPercent) / 100).toFixed(2);

  const handleBuy = () => {
    openPosition(activeSymbol, "BUY", lots, buySl, buyTp);
  };

  const handleSell = () => {
    openPosition(activeSymbol, "SELL", lots, sellSl, sellTp);
  };

  return (
    <div className="flex flex-col bg-surface-1 border border-line rounded-sm p-3 text-xs space-y-3 font-mono">
      {/* Simulation Engine Mode Banner */}
      <div className="px-2 py-1.5 rounded bg-amber-950/40 border border-amber-800/40 flex items-center justify-between text-[10px]">
        <span className="text-amber-300 font-bold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
          <span>MODE: PAPER TRADING (SIMULATED FEED)</span>
        </span>
        <span className="text-slate-400">Institutional Sim</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-line pb-2">
        <div>
          <span className="font-bold text-text text-[12px]">{activeSymbol}</span>
          <span className="text-[10px] text-muted ml-1.5">ORDER TICKET</span>
        </div>
        <div className="flex bg-surface-2 p-0.5 rounded-sm border border-line text-[10px]">
          {(["MARKET", "LIMIT", "STOP"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              className={`px-2 py-0.5 rounded-sm transition-colors ${
                orderType === t ? "bg-accent text-accent-ink font-bold" : "text-muted hover:text-text"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Lot Size & Risk Control */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-[10px] text-muted uppercase">Lots (Volume)</label>
          <input
            type="number"
            step="0.05"
            min="0.01"
            value={lots}
            onChange={(e) => setLots(parseFloat(e.target.value) || 0.1)}
            className="w-full bg-surface-2 border border-line rounded-sm px-2.5 py-1.5 text-text font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] text-muted uppercase">Risk % of Equity</label>
          <input
            type="number"
            step="0.5"
            min="0.1"
            max="10"
            value={riskPercent}
            onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 1)}
            className="w-full bg-surface-2 border border-line rounded-sm px-2.5 py-1.5 text-text font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
      </div>

      {/* SL / TP Pips config */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-muted">
            <span>STOP LOSS</span>
            <span className="text-trade-down tabular-nums">{slPips} pips</span>
          </div>
          <input
            type="number"
            value={slPips}
            onChange={(e) => setSlPips(parseInt(e.target.value) || 10)}
            className="w-full bg-surface-2 border border-line rounded-sm px-2.5 py-1.5 text-text text-xs focus:outline-none focus:border-trade-down tabular-nums"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-muted">
            <span>TAKE PROFIT</span>
            <span className="text-trade-up tabular-nums">{tpPips} pips</span>
          </div>
          <input
            type="number"
            value={tpPips}
            onChange={(e) => setTpPips(parseInt(e.target.value) || 20)}
            className="w-full bg-surface-2 border border-line rounded-sm px-2.5 py-1.5 text-text text-xs focus:outline-none focus:border-trade-up tabular-nums"
          />
        </div>
      </div>

      {/* R:R Ratio & Risk Preview */}
      <div className="p-2 bg-surface-2 rounded-sm border border-line space-y-1 text-[11px] text-muted tabular-nums">
        <div className="flex justify-between">
          <span>Target Risk / Reward:</span>
          <span className="text-trade-warn font-bold">1 : {(tpPips / (slPips || 1)).toFixed(1)}</span>
        </div>
        <div className="flex justify-between">
          <span>Estimated Risk:</span>
          <span className="text-trade-down font-bold">${estimatedRiskAmount}</span>
        </div>
        <div className="flex justify-between">
          <span>Execution Price:</span>
          <span className="text-text font-bold">{inst.price.toFixed(digits)}</span>
        </div>
      </div>

      {/* Instant Action Execution Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={handleBuy}
          className="py-2.5 px-3 bg-trade-up hover:brightness-110 text-accent-ink rounded-sm font-bold text-xs flex flex-col items-center justify-center gap-0.5 shadow-md transition-all"
        >
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>PAPER BUY / LONG</span>
          </div>
          <span className="text-[10px] font-normal opacity-90 tabular-nums">{inst.price.toFixed(digits)}</span>
        </button>

        <button
          onClick={handleSell}
          className="py-2.5 px-3 bg-trade-down hover:brightness-110 text-accent-ink rounded-sm font-bold text-xs flex flex-col items-center justify-center gap-0.5 shadow-md transition-all"
        >
          <div className="flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>PAPER SELL / SHORT</span>
          </div>
          <span className="text-[10px] font-normal opacity-90 tabular-nums">{inst.price.toFixed(digits)}</span>
        </button>
      </div>

      <div className="p-1.5 rounded bg-amber-950/20 border border-amber-900/30 text-[9px] text-amber-300 text-center">
        Simulated paper ticket — no real broker capital deployed.
      </div>

      <div className="flex flex-col gap-1 text-[10px] text-muted pt-1 border-t border-line">
        <div className="flex items-center justify-between">
          <span>Paper Sim Equity:</span>
          <span className="text-text font-bold tabular-nums">${user.paperBalance.toLocaleString()}</span>
        </div>
        <div className="text-[9px] text-slate-500">
          Provider: THIRUFX Institutional Simulation Feed
        </div>
      </div>
    </div>
  );
}
