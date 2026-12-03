import React from "react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";

export default function RiskDisclaimerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F1F3F6] font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16 px-4 sm:px-6 max-w-3xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
            Legal — Draft
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F1F3F6]">
            Risk Disclaimer
          </h1>
          <p className="text-xs text-[#939BAA]">
            Last updated: December 2026
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-sm bg-[#10141D] border border-[#252B36] space-y-6 text-sm text-[#939BAA] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">1. High Risk Warning</h2>
            <p>
              Trading leveraged financial instruments, including Foreign Exchange (Forex), Futures, Indices, Commodities, and Cryptocurrencies, carries a high level of risk and may not be suitable for all investors. You should never trade with capital you cannot afford to lose.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">2. No Financial Advice</h2>
            <p>
              THIRUFX is an analytical charting, journaling, and educational software platform. Nothing published on THIRUFX constitutes financial, investment, tax, or legal advice, nor an offer or solicitation to buy or sell any financial instrument.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">3. Simulated Performance Limitations</h2>
            <p>
              Paper trading and simulated order execution do not involve real capital risk and cannot fully replicate live market liquidity, slippage, or execution latency. Past simulated results are not indicative of future live performance.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
