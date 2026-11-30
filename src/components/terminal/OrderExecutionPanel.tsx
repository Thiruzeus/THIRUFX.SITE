"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { getInstrumentProviderAttribution } from "@/server/cme/providers";
import { resolveCMEContract } from "@/server/cme/contracts";
import { TrendingUp, TrendingDown, Shield, AlertCircle } from "lucide-react";

export default function OrderExecutionPanel() {
  const { user, activeSymbol, instruments, openPosition, cmeConnection, isSimulationMode } = usePlatform();
  const inst = instruments.find((i) => i.symbol === activeSymbol) || instruments[0];
  const digits = inst.digits || 2;
  const attribution = getInstrumentProviderAttribution(inst.symbol);
  const cmeContract = resolveCMEContract(inst.symbol);

  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT" | "STOP">("MARKET");
  const [lots, setLots] = useState(1.0);
  const [orderPrice, setOrderPrice] = useState(inst.price || 0);
  const [slPips, setSlPips] = useState(20);
  const [tpPips, setTpPips] = useState(40);
  const [riskPercent, setRiskPercent] = useState(1.0);

  // Synchronize orderPrice when instrument price changes
  React.useEffect(() => {
    if (inst.price > 0 && orderType === "MARKET") {
      setOrderPrice(inst.price);
    }
  }, [inst.price, orderType]);

  const pipMultiplier = inst.tickSize || (inst.symbol.includes("JPY") ? 0.01 : inst.symbol === "XAUUSD" ? 0.1 : 0.01);
  const curPrice = inst.price > 0 ? inst.price : 100;

  const buySl = Number((curPrice - slPips * pipMultiplier).toFixed(digits));
  const buyTp = Number((curPrice + tpPips * pipMultiplier).toFixed(digits));
  const sellSl = Number((curPrice + slPips * pipMultiplier).toFixed(digits));
  const sellTp = Number((curPrice - tpPips * pipMultiplier).toFixed(digits));

  const estimatedRiskAmount = ((user.paperBalance * riskPercent) / 100).toFixed(2);
  const estimatedMargin = (curPrice * lots * (inst.contractMultiplier || 1) * 0.05).toFixed(2);

  const handleBuy = () => {
    if (inst.price <= 0) {
      alert("Cannot execute order: instrument feed has no verified market price.");
      return;
    }
    openPosition(activeSymbol, "BUY", lots, buySl, buyTp);
  };

  const handleSell = () => {
    if (inst.price <= 0) {
      alert("Cannot execute order: instrument feed has no verified market price.");
      return;
    }
    openPosition(activeSymbol, "SELL", lots, sellSl, sellTp);
  };

  const isDisconnectedCME = inst.feedStatus === "DISCONNECTED" && !isSimulationMode;

  return (
    <div className="flex flex-col bg-[#10141D] border border-[#242B38] rounded p-3 text-xs space-y-3 font-mono select-none">
      {/* Account Distinction Header */}
      <div className="px-2 py-1 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-between text-[10px]">
        <span className="text-[#E8EDF5] font-semibold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          <span className="font-bold text-accent">PAPER TRADING ACCOUNT</span>
        </span>
        <span className="text-[#8B95A7]">
          Bal: ${user.paperBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      </div>

      {/* Header & Order Type Selector */}
      <div className="flex items-center justify-between border-b border-[#242B38] pb-2">
        <div>
          <span className="font-bold text-[#E8EDF5] text-[12px]">{activeSymbol}</span>
          <span className="text-[10px] text-[#8B95A7] ml-1.5">ORDER ENTRY</span>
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

      {/* Warning if CME Disconnected */}
      {isDisconnectedCME && (
        <div className="p-2 rounded bg-trade-warn/10 border border-trade-warn/30 text-[10px] text-trade-warn flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>CME futures feed disconnected. Orders disabled until credentials configured.</span>
        </div>
      )}

      {/* Limit/Stop Price if not Market */}
      {orderType !== "MARKET" && (
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">
            {orderType} Price
          </label>
          <input
            type="number"
            step={pipMultiplier}
            value={orderPrice}
            onChange={(e) => setOrderPrice(parseFloat(e.target.value) || curPrice)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] font-bold text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
      )}

      {/* Quantity / Lots & Risk % */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">
            {cmeContract ? "Contracts" : "Lots (Qty)"}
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
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">Risk % Equity</label>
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

      {/* SL & TP Pips */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">SL (Pips / Ticks)</label>
          <input
            type="number"
            step="5"
            min="5"
            value={slPips}
            onChange={(e) => setSlPips(parseInt(e.target.value) || 10)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] text-[#8B95A7] uppercase font-bold">TP (Pips / Ticks)</label>
          <input
            type="number"
            step="10"
            min="10"
            value={tpPips}
            onChange={(e) => setTpPips(parseInt(e.target.value) || 20)}
            className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] text-xs focus:outline-none focus:border-accent tabular-nums"
          />
        </div>
      </div>

      {/* Risk Metrics */}
      <div className="p-2 rounded bg-[#0B0E14] border border-[#242B38] space-y-1 text-[10px] tabular-nums">
        <div className="flex justify-between text-[#8B95A7]">
          <span>Estimated Risk:</span>
          <span className="text-trade-down font-bold">${estimatedRiskAmount}</span>
        </div>
        <div className="flex justify-between text-[#8B95A7]">
          <span>Estimated Margin:</span>
          <span className="text-[#E8EDF5]">${estimatedMargin}</span>
        </div>
        <div className="flex justify-between text-[#8B95A7]">
          <span>Contract Multiplier:</span>
          <span className="text-[#E8EDF5]">x{inst.contractMultiplier || 1}</span>
        </div>
      </div>

      {/* Buy / Sell Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={handleBuy}
          disabled={isDisconnectedCME}
          className="flex flex-col items-center justify-center p-2 rounded bg-trade-up/15 border border-trade-up/40 text-trade-up hover:bg-trade-up hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none group"
        >
          <div className="flex items-center gap-1 font-bold text-xs uppercase">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>BUY / LONG</span>
          </div>
          <span className="text-[10px] opacity-80 group-hover:opacity-100 tabular-nums">
            {curPrice > 0 ? curPrice.toFixed(digits) : "--"}
          </span>
        </button>

        <button
          onClick={handleSell}
          disabled={isDisconnectedCME}
          className="flex flex-col items-center justify-center p-2 rounded bg-trade-down/15 border border-trade-down/40 text-trade-down hover:bg-trade-down hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none group"
        >
          <div className="flex items-center gap-1 font-bold text-xs uppercase">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>SELL / SHORT</span>
          </div>
          <span className="text-[10px] opacity-80 group-hover:opacity-100 tabular-nums">
            {curPrice > 0 ? curPrice.toFixed(digits) : "--"}
          </span>
        </button>
      </div>

      <div className="text-[9px] text-[#8B95A7]/70 text-center">
        Zero-Execution Latency · Paper Orders Logged Separately from Broker
      </div>
    </div>
  );
}
