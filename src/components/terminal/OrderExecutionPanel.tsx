"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { getInstrumentProviderAttribution } from "@/server/cme/providers";
import { resolveCMEContract } from "@/server/cme/contracts";
import { TrendingUp, TrendingDown, Radio } from "lucide-react";

export default function OrderExecutionPanel() {
  const { user, activeSymbol, instruments, openPosition } = usePlatform();
  const inst = instruments.find((i) => i.symbol === activeSymbol) || instruments[0];
  const digits = inst.digits || 5;
  const attribution = getInstrumentProviderAttribution(inst.symbol);
  const cmeContract = resolveCMEContract(inst.symbol);

  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT" | "STOP">("MARKET");
  const [lots, setLots] = useState(1.0);
  const [slPips, setSlPips] = useState(15);
  const [tpPips, setTpPips] = useState(30);
  const [riskPercent, setRiskPercent] = useState(1.0);

  // Price calculations
  const pipMultiplier = inst.tickSize || (inst.symbol.includes("JPY") ? 0.01 : inst.symbol === "XAUUSD" ? 0.1 : 0.0001);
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
    <div className="flex flex-col bg-[#10141D] border border-[#242B38] rounded p-3 text-xs space-y-3 font-mono">
      {/* Feed Status Banner */}
      <div className="px-2 py-1 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-between text-[10px]">
        <span className="text-[#E8EDF5] font-semibold flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${attribution.isRealFeed ? "bg-trade-up" : "bg-trade-warn"}`}></span>
          <span>{attribution.badgeLabel}</span>
        </span>
        <span className="text-[#8B95A7]">{attribution.providerName}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
        <div>
          <span className="font-bold text-[#E8EDF5] text-[12px]">{activeSymbol}</span>
          {cmeContract && (
            <span className="text-[10px] text-accent ml-1 font-semibold">
              {cmeContract.exactContract}
            </span>
          )}
          <span className="text-[10px] text-[#8B95A7] ml-1.5">ORDER TICKET</span>
        </div>
        <div className="flex bg-[#151A24] p-0.5 rounded border border-[#242B38] text-[10px]">
          {(["MARKET", "LIMIT", "STOP"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              className={`px-2 py-0.5 rounded transition-colors ${
                orderType === t ? "bg-accent text-white font-bold" : "text-[#8B95A7] hover:text-[#E8EDF5]"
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
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">
            {cmeContract ? "Contracts" : "Lots (Volume)"}
          </label>
          <input
            type="number"
            step="1"
            min="1"
            value={lots}
            onChange={(e) => setLots(parseFloat(e.target.value) || 1)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">Risk % of Equity</label>
          <input
            type="number"
            step="0.5"
            min="0.1"
            max="10"
            value={riskPercent}
            onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 1)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
      </div>

      {/* SL / TP Pips config */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-[#8B95A7]">
            <span>STOP LOSS</span>
            <span className="text-trade-down tabular-nums">{slPips} ticks</span>
          </div>
          <input
            type="number"
            value={slPips}
            onChange={(e) => setSlPips(parseInt(e.target.value) || 10)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] text-xs focus:outline-none focus:border-trade-down tabular-nums"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-[#8B95A7]">
            <span>TAKE PROFIT</span>
            <span className="text-trade-up tabular-nums">{tpPips} ticks</span>
          </div>
          <input
            type="number"
            value={tpPips}
            onChange={(e) => setTpPips(parseInt(e.target.value) || 20)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] text-xs focus:outline-none focus:border-trade-up tabular-nums"
          />
        </div>
      </div>

      {/* R:R Ratio & Risk Preview */}
      <div className="p-2 bg-[#151A24] rounded border border-[#242B38] space-y-1 text-[11px] text-[#8B95A7] tabular-nums">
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
          <span className="text-[#E8EDF5] font-bold">{inst.price.toFixed(digits)}</span>
        </div>
      </div>

      {/* Instant Action Execution Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={handleBuy}
          className="py-2.5 px-3 bg-trade-up hover:bg-[#16C784] text-[#080A0F] rounded font-bold text-xs flex flex-col items-center justify-center gap-0.5 transition-colors"
        >
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>BUY / LONG</span>
          </div>
          <span className="text-[10px] font-normal opacity-90 tabular-nums">{inst.price.toFixed(digits)}</span>
        </button>

        <button
          onClick={handleSell}
          className="py-2.5 px-3 bg-trade-down hover:bg-[#EA3943] text-white rounded font-bold text-xs flex flex-col items-center justify-center gap-0.5 transition-colors"
        >
          <div className="flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>SELL / SHORT</span>
          </div>
          <span className="text-[10px] font-normal opacity-90 tabular-nums">{inst.price.toFixed(digits)}</span>
        </button>
      </div>

      <div className="p-1.5 rounded bg-[#151A24] border border-[#242B38] text-[9px] text-[#8B95A7] text-center">
        Zero-latency order execution ticket &bull; Instant confirmation
      </div>
    </div>
  );
}
