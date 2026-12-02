import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Institutional Indicators Suite",
  description:
    "Pine Script v5 & built-in terminal indicators: EMA, SMA, WMA, VWAP, Bollinger Bands, Supertrend, RSI, MACD, ATR, and Stochastic.",
  openGraph: {
    title: "THIRUFX Institutional Indicators Suite",
    description:
      "Stacked oscillator sub-panes, overlay averages, and proprietary Pine Script snippets.",
    images: ["/og-image.png"],
  },
};

export default function IndicatorsRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
