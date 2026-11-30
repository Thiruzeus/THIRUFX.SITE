import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Empty prompt" }, { status: 400 });
    }

    let reply = "THIRU AI institutional risk check: maintain strict 1.0% equity allocation per trade. High volume nodes indicate key support below current consolidation.";
    const p = prompt.toLowerCase();

    if (p.includes("risk") || p.includes("lot")) {
      reply = "Mathematical Risk Model: On a $100,000 account risking 1% ($1,000) with a 15-pip stop loss on EUR/USD (pip value $10/lot), the exact recommended position size is 0.67 standard lots.";
    } else if (p.includes("pine") || p.includes("script")) {
      reply = "//@version=5\nindicator('THIRU SMC Matrix', overlay=true)\nbullishFVG = low > high[2]\nplotshape(bullishFVG, style=shape.triangleup, color=color.green, location=location.belowbar)";
    }

    return NextResponse.json({
      success: true,
      reply,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
