import React from "react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";

export default function CookiesPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F1F3F6] font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16 px-4 sm:px-6 max-w-3xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
            Legal — Draft
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F1F3F6]">
            Cookies Policy
          </h1>
          <p className="text-xs text-[#939BAA]">
            Last updated: December 2026
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-sm bg-[#10141D] border border-[#252B36] space-y-6 text-sm text-[#939BAA] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">1. How We Use Storage &amp; Cookies</h2>
            <p>
              THIRUFX uses essential browser storage (such as localStorage and session tokens) to keep you signed in, remember your chart layout preferences, and store local paper trading or journal state.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">2. Essential Functional Storage</h2>
            <p>
              We do not use third-party advertising trackers. Browser storage is limited to authentication tokens, UI preferences, and workspace synchronization.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">3. Managing Preferences</h2>
            <p>
              You can clear your browser storage or disable cookies at any time through your browser settings. Note that clearing storage will sign you out and reset unsynced local preferences.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
