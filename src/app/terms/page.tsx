import React from "react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F1F3F6]">
      <PublicNavbar />

      <main className="flex-1 py-16 px-4 sm:px-6 max-w-3xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
            Legal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#F1F3F6]">
            Terms of Service
          </h1>
          <p className="text-xs text-[#939BAA]">
            Last updated: December 2026
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-sm bg-[#10141D] border border-[#252B36] space-y-6 text-sm text-[#939BAA] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">1. Platform Purpose</h2>
            <p>
              THIRUFX provides analytical charting software, trading journal tools, risk calculators, and educational resources. THIRUFX is not a registered broker, dealer, or financial investment advisor.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">2. Simulated Paper Trading</h2>
            <p>
              All built-in order execution on THIRUFX operates in a simulated paper trading environment unless explicitly connected by the user to an external self-hosted bridge. Simulated performance does not guarantee future live trading results.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">3. Account Responsibility</h2>
            <p>
              You are responsible for maintaining the confidentiality of your login credentials and API keys. Do not share your account tokens or attempt to bypass platform security controls.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">4. Risk Disclaimer</h2>
            <p>
              Trading leveraged financial instruments involves substantial risk of loss. You assume full responsibility for all trading and analytical decisions you make using information or tools from this platform.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
