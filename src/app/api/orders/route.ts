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

    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    const executionPrice = typeof body.price === "number" && body.price > 0 
      ? body.price 
      : null;

    if (!executionPrice) {
      return NextResponse.json(
        { error: "Cannot execute order: no verified market price provided by client order ticket." },
        { status: 400 }
      );
    }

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
