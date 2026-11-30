import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { symbol, type, lots, sl, tp } = body;

    if (!symbol || !type || !lots) {
      return NextResponse.json(
        { error: "Missing required order parameters (symbol, type, lots)" },
        { status: 400 }
      );
    }

    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const executionPrice = symbol === "EURUSD" ? 1.0845 : symbol === "XAUUSD" ? 2742.8 : 91450.0;

    return NextResponse.json({
      success: true,
      order: {
        orderId,
        symbol,
        type,
        lots,
        executionPrice,
        sl,
        tp,
        status: "FILLED",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
