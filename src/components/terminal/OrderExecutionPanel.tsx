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
    <div className="flex flex-col bg-[#0b0f19] border border-line rounded-lg p-3 text-xs space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line pb-2">
        <div>
          <span className="font-mono font-bold text-white text-[12px]">{activeSymbol}</span>
          <span className="text-[10px] text-slate-400 ml-1.5 font-mono">ORDER TICKET</span>
        </div>
        <div className="flex bg-[#121826] p-0.5 rounded border border-line text-[10px] font-mono">
          {(["MARKET", "LIMIT", "STOP"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              className={`px-2 py-0.5 rounded ${
                orderType === t ? "bg-sky-600 text-white font-bold" : "text-slate-400"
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
          <label className="text-[10px] font-mono text-slate-400">LOTS (VOLUME)</label>
          <input
            type="number"
            step="0.05"
            min="0.01"
            value={lots}
            onChange={(e) => setLots(parseFloat(e.target.value) || 0.1)}
            className="w-full bg-[#131926] border border-line rounded px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-sky-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400">RISK % OF EQUITY</label>
          <input
            type="number"
            step="0.5"
            min="0.1"
            max="10"
            value={riskPercent}
            onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 1)}
            className="w-full bg-[#131926] border border-line rounded px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* SL / TP Pips config */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-slate-400">
            <span>STOP LOSS</span>
            <span className="text-rose-400">{slPips} pips</span>
          </div>
          <input
            type="number"
            value={slPips}
            onChange={(e) => setSlPips(parseInt(e.target.value) || 10)}
            className="w-full bg-[#131926] border border-line rounded px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-rose-500"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-slate-400">
            <span>TAKE PROFIT</span>
            <span className="text-emerald-400">{tpPips} pips</span>
          </div>
          <input
            type="number"
            value={tpPips}
            onChange={(e) => setTpPips(parseInt(e.target.value) || 20)}
            className="w-full bg-[#131926] border border-line rounded px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* R:R Ratio & Risk Preview */}
      <div className="p-2 bg-[#080b12] rounded border border-line space-y-1 text-[11px] font-mono text-slate-400">
        <div className="flex justify-between">
          <span>Risk / Reward:</span>
          <span className="text-sky-300 font-bold">1 : {(tpPips / (slPips || 1)).toFixed(1)}</span>
        </div>
        <div className="flex justify-between">
          <span>Estimated Risk:</span>
          <span className="text-rose-300 font-bold">${estimatedRiskAmount}</span>
        </div>
        <div className="flex justify-between">
          <span>Current Price:</span>
          <span className="text-white font-bold">{inst.price.toFixed(digits)}</span>
        </div>
      </div>

      {/* Instant Action Execution Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={handleBuy}
          className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold font-mono text-xs flex flex-col items-center justify-center gap-0.5 shadow-md shadow-emerald-700/20 transition-all hover:translate-y-[-1px]"
        >
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>BUY / LONG</span>
          </div>
          <span className="text-[10px] font-normal opacity-90">{inst.price.toFixed(digits)}</span>
        </button>

        <button
          onClick={handleSell}
          className="py-2.5 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold font-mono text-xs flex flex-col items-center justify-center gap-0.5 shadow-md shadow-rose-700/20 transition-all hover:translate-y-[-1px]"
        >
          <div className="flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>SELL / SHORT</span>
          </div>
          <span className="text-[10px] font-normal opacity-90">{inst.price.toFixed(digits)}</span>
        </button>
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-line">
        <span>Paper Sim Balance:</span>
        <span className="text-white font-mono font-semibold">${user.paperBalance.toLocaleString()}</span>
      </div>
    </div>
  );
}
