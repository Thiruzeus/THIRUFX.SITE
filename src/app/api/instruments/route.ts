import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "deprecated",
    message:
      "Static mock instruments removed. Client consumes live BiQuote REST & SignalR endpoints directly at https://biquote.io/api/symbols and https://biquote.io/hubs/tick.",
    provider: "BiQuote",
    docs: "https://biquote.io/docs/",
  });
}
