import React from "react";
import Link from "next/link";
import { TrendingUp, ShieldAlert, Cpu, Lock, Terminal, BookOpen, HeartHandshake } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-[#05070a] border-t border-line text-slate-400 text-xs">
      {/* Risk Disclosure Block */}
      <div className="border-b border-line bg-amber-950/20 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-300 uppercase tracking-wider text-[11px] font-mono">
              High-Risk Trading & Regulatory Disclosure
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Trading Foreign Exchange (Forex), Contracts for Difference (CFDs), Commodities, and digital assets involves significant risk of capital loss and is not suitable for all investors. Leveraged trading can work against you as well as for you. THIRUFX is an analytical technology provider and trading education software ecosystem, not a broker or financial investment advisor. Past simulated performance does not guarantee future live execution results.
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Sitemap */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 space-y-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-sky-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-base text-white font-mono tracking-tight">
              THIRU<span className="text-sky-400">FX</span>
            </span>
          </Link>
          <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
            The all-in-one professional trading ecosystem. Advanced multi-timeframe charting, institutional market structure analysis, automated trading journal, proprietary indicators, and trader education.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-line text-[11px] text-emerald-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              99.98% System Uptime
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-line text-[11px] text-sky-400 font-mono">
              <Lock className="w-3 h-3" /> 256-bit Encrypted
            </span>
          </div>
        </div>

        {/* Column 1: Ecosystem */}
        <div className="space-y-3">
          <p className="font-semibold text-white uppercase tracking-wider text-[11px] font-mono">
            Ecosystem
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/terminal" className="hover:text-white transition-colors">Trading Terminal</Link></li>
            <li><Link href="/indicators" className="hover:text-white transition-colors">Indicators Suite</Link></li>
            <li><Link href="/journal" className="hover:text-white transition-colors">Performance Journal</Link></li>
            <li><Link href="/tools" className="hover:text-white transition-colors">Risk & Lot Calculators</Link></li>
            <li><Link href="/features" className="hover:text-white transition-colors">All Features</Link></li>
          </ul>
        </div>

        {/* Column 2: Education & Community */}
        <div className="space-y-3">
          <p className="font-semibold text-white uppercase tracking-wider text-[11px] font-mono">
            Learn & Connect
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/education" className="hover:text-white transition-colors">LMS Academy</Link></li>
            <li><Link href="/courses" className="hover:text-white transition-colors">Mastery Courses</Link></li>
            <li><Link href="/community" className="hover:text-white transition-colors">Trader Community</Link></li>
            <li><Link href="/blog" className="hover:text-white transition-colors">Market Insights Blog</Link></li>
            <li><Link href="/docs" className="hover:text-white transition-colors">Platform Docs</Link></li>
          </ul>
        </div>

        {/* Column 3: Platform & Company */}
        <div className="space-y-3">
          <p className="font-semibold text-white uppercase tracking-wider text-[11px] font-mono">
            Company
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/pricing" className="hover:text-white transition-colors">Plans & Pricing</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About THIRUFX</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
            <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            <li><Link href="/dashboard" className="text-sky-400 hover:text-sky-300 font-medium transition-colors">Trader Portal</Link></li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-line py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} THIRUFX Global Ecosystem. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/docs" className="hover:text-slate-400">Terms of Service</Link>
            <Link href="/docs" className="hover:text-slate-400">Privacy Policy</Link>
            <Link href="/docs" className="hover:text-slate-400">Risk Disclosure</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
