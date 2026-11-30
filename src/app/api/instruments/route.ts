import { NextResponse } from "next/server";

export async function GET() {
  const instruments = [
    { symbol: "EURUSD", name: "Euro / US Dollar", category: "forex", price: 1.0845, change: 0.0018, changePercent: 0.17, high: 1.0862, low: 1.0821, volume: "142.5K", digits: 5 },
    { symbol: "GBPUSD", name: "British Pound / US Dollar", category: "forex", price: 1.2932, change: -0.0031, changePercent: -0.24, high: 1.2985, low: 1.2911, volume: "98.2K", digits: 5 },
    { symbol: "USDJPY", name: "US Dollar / Japanese Yen", category: "forex", price: 154.28, change: 0.42, changePercent: 0.27, high: 154.65, low: 153.8, volume: "112.4K", digits: 3 },
    { symbol: "XAUUSD", name: "Spot Gold / US Dollar", category: "commodities", price: 2742.8, change: 18.5, changePercent: 0.68, high: 2748.2, low: 2721.4, volume: "245.8K", digits: 2 },
    { symbol: "BTCUSD", name: "Bitcoin / US Dollar", category: "crypto", price: 91450.0, change: 2150.0, changePercent: 2.41, high: 92300.0, low: 89100.0, volume: "420.1K", digits: 2 },
  ];

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    instruments,
  });
}
