import React from "react";
import Link from "next/link";
import { Zap, ShieldAlert, Lock } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-[#080A0F] border-t border-[#242B38] text-[#8B95A7] text-xs">
      {/* Risk Warning Block */}
      <div className="border-b border-[#242B38] bg-[#10141D] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-trade-warn shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-trade-warn uppercase tracking-wider text-[11px] font-mono">
              Risk Notice & Regulatory Disclaimer
            </p>
            <p className="text-[#8B95A7] text-[11px] leading-relaxed max-w-5xl">
              Trading leveraged financial products such as Futures, Foreign Exchange (Forex), and Contracts for Difference carries a high risk of capital loss and is not suitable for all investors. THIRUFX is an analytical software provider and trader education ecosystem, not a registered broker or financial investment advisor. Past simulated paper results do not guarantee future live execution returns.
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer 4-Column Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 space-y-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-sm bg-accent flex items-center justify-center text-white">
              <Zap className="w-3.5 h-3.5 fill-current stroke-none" />
            </div>
            <span className="font-display text-xl text-[#E8EDF5] tracking-tight uppercase">
              THIRU<span className="text-accent">FX</span>
            </span>
          </Link>
          <p className="text-[#8B95A7] text-xs leading-relaxed max-w-sm">
            Professional institutional trading ecosystem. Multi-timeframe CME futures & FX charting, market structure analytics, automated performance journal, proprietary indicators, and trader education.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#10141D] border border-[#242B38] text-[11px] text-trade-up font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-trade-up"></span>
              99.98% System Uptime
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#10141D] border border-[#242B38] text-[11px] text-[#8B95A7] font-mono">
              <Lock className="w-3 h-3 text-[#8B95A7]" /> Client-Side Isolated
            </span>
          </div>
        </div>

        {/* Column 1: Product */}
        <div className="space-y-3">
          <p className="font-semibold text-[#E8EDF5] uppercase tracking-wider text-[11px] font-mono">
            Product
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/terminal" className="hover:text-[#E8EDF5] transition-colors">Trading Terminal</Link></li>
            <li><Link href="/indicators" className="hover:text-[#E8EDF5] transition-colors">Indicators Suite</Link></li>
            <li><Link href="/journal" className="hover:text-[#E8EDF5] transition-colors">Performance Journal</Link></li>
            <li><Link href="/tools" className="hover:text-[#E8EDF5] transition-colors">Risk & Lot Calculators</Link></li>
            <li><Link href="/features" className="hover:text-[#E8EDF5] transition-colors">All Modules</Link></li>
          </ul>
        </div>

        {/* Column 2: Learn */}
        <div className="space-y-3">
          <p className="font-semibold text-[#E8EDF5] uppercase tracking-wider text-[11px] font-mono">
            Learn
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/education" className="hover:text-[#E8EDF5] transition-colors">LMS Academy</Link></li>
            <li><Link href="/courses" className="hover:text-[#E8EDF5] transition-colors">Mastery Courses</Link></li>
            <li><Link href="/community" className="hover:text-[#E8EDF5] transition-colors">Trader Community</Link></li>
            <li><Link href="/blog" className="hover:text-[#E8EDF5] transition-colors">Market Blog</Link></li>
            <li><Link href="/docs" className="hover:text-[#E8EDF5] transition-colors">Documentation</Link></li>
          </ul>
        </div>

        {/* Column 3: Company */}
        <div className="space-y-3">
          <p className="font-semibold text-[#E8EDF5] uppercase tracking-wider text-[11px] font-mono">
            Company
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/pricing" className="hover:text-[#E8EDF5] transition-colors">Plans & Pricing</Link></li>
            <li><Link href="/about" className="hover:text-[#E8EDF5] transition-colors">About THIRUFX</Link></li>
            <li><Link href="/contact" className="hover:text-[#E8EDF5] transition-colors">Contact Support</Link></li>
            <li><Link href="/faq" className="hover:text-[#E8EDF5] transition-colors">FAQ</Link></li>
            <li><Link href="/dashboard" className="text-accent hover:underline font-semibold">Trader Portal</Link></li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-[#242B38] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#8B95A7] font-mono">
          <p>© {new Date().getFullYear()} THIRUFX Trading Ecosystem. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/docs" className="hover:text-[#E8EDF5]">Terms of Service</Link>
            <Link href="/docs" className="hover:text-[#E8EDF5]">Privacy Policy</Link>
            <Link href="/docs" className="hover:text-[#E8EDF5]">Risk Notice</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
