import React from "react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F1F3F6]">
      <PublicNavbar />

      <main className="flex-1 py-16 px-4 sm:px-6 max-w-3xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
            Legal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#F1F3F6]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#939BAA]">
            Last updated: December 2026
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-sm bg-[#10141D] border border-[#252B36] space-y-6 text-sm text-[#939BAA] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">1. Information We Collect</h2>
            <p>
              When you register for a THIRUFX account, we collect your name, email address, and encrypted authentication credentials. Workspace data such as trading journal entries, chart drawings, watchlists, and price alerts are stored to synchronize your workspace across sessions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">2. How We Use Information</h2>
            <p>
              We use your account and workspace information solely to operate, maintain, and improve the THIRUFX platform, authenticate your sessions, and sync your personal trading tools. We do not sell personal information to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">3. Data Security &amp; Storage</h2>
            <p>
              Passwords are hashed using PBKDF2 before storage. Session tokens are signed using HMAC-SHA256. Local browser storage may be used for offline responsiveness and user preferences.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#F1F3F6]">4. Contact</h2>
            <p>
              For privacy inquiries or data deletion requests, contact us at{" "}
              <span className="text-[#F1F3F6]">support@thirufx.site</span>.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
