import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F1F3F6]">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full p-8 rounded-sm bg-[#10141D] border border-[#252B36] text-center space-y-5">
          <p className="text-xs font-mono uppercase tracking-widest text-[#E53935]">
            404 — Page Not Found
          </p>
          <h1 className="font-display text-3xl text-[#F1F3F6]">
            Route Not Found
          </h1>
          <p className="text-sm text-[#939BAA] leading-relaxed">
            The page you requested does not exist or has been moved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="px-5 py-2.5 rounded-sm bg-[#E53935] hover:bg-[#D32F2F] text-white text-xs font-semibold transition-colors"
            >
              Back to Home
            </Link>
            <Link
              href="/products"
              className="px-5 py-2.5 rounded-sm bg-[#080A0F] hover:bg-[#161B26] border border-[#252B36] text-[#F1F3F6] text-xs font-medium transition-colors"
            >
              Explore Products
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
