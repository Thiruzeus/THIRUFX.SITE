import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ZEUS Trading Terminal",
  description:
    "TradingView-inspired Lightweight Charts execution workstation with 20 drawing tools, stacked indicator panes, BiQuote SignalR data, and paper trading.",
  openGraph: {
    title: "THIRUFX ZEUS Trading Terminal",
    description:
      "Multi-timeframe charting, 20 drawing tools, stacked oscillators, and live BiQuote SignalR streaming.",
    images: ["/og-image.png"],
  },
};

export default function TerminalRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
