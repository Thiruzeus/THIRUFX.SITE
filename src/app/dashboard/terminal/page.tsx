"use client";

import React from "react";
import { usePlatform } from "@/context/PlatformContext";
import InteractiveChartEngine from "@/components/terminal/InteractiveChartEngine";
import WatchlistSidebar from "@/components/terminal/WatchlistSidebar";
import OrderExecutionPanel from "@/components/terminal/OrderExecutionPanel";
import OpenPositionsTable from "@/components/terminal/OpenPositionsTable";
import OrderBookDepth from "@/components/terminal/OrderBookDepth";

export default function TerminalWorkspacePage() {
  const { activeSymbol } = usePlatform();

  return (
    <div className="h-[calc(100vh-34px)] flex flex-col p-2 gap-2 overflow-hidden bg-[#080A0F]">
      {/* Upper Section: Watchlist, Main Chart, DOM & Order Ticket */}
      <div className="flex-1 flex flex-col lg:flex-row gap-2 min-h-0">
        {/* Left: Watchlist Sidebar */}
        <div className="hidden lg:block w-64 h-full shrink-0">
          <WatchlistSidebar />
        </div>

        {/* Center: Interactive Main Chart */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          <InteractiveChartEngine symbol={activeSymbol} height={500} showControls={true} />
        </div>

        {/* Right: DOM Depth & Order Execution Ticket */}
        <div className="hidden xl:flex flex-col w-72 h-full gap-2 shrink-0">
          <div className="h-1/2">
            <OrderBookDepth />
          </div>
          <div className="h-1/2 overflow-y-auto">
            <OrderExecutionPanel />
          </div>
        </div>
      </div>

      {/* Lower Section: Open Positions & Execution History */}
      <div className="h-52 shrink-0">
        <OpenPositionsTable />
      </div>
    </div>
  );
}
