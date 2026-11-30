"use client";

import React from "react";
import BottomTradingPanel from "./BottomTradingPanel";

/**
 * Re-exports the unified professional BottomTradingPanel (with all 7 tabs:
 * Positions, Working Orders, Order History, Trade History, Account Summary,
 * Executions, Transaction History) ensuring full backwards compatibility.
 */
export default function OpenPositionsTable() {
  return <BottomTradingPanel />;
}
