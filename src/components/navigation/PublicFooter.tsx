import React from "react";
import Link from "next/link";
import { Zap } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-[#080A0F] border-t border-[#252B36] text-[#939BAA] text-sm">
      {/* Main Footer Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1 space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6] rounded-sm"
          >
            <div className="w-6 h-6 rounded-sm bg-[#C62828] flex items-center justify-center text-white">
              <Zap className="w-3.5 h-3.5 fill-current stroke-none" />
            </div>
            <span className="font-sans font-bold text-lg text-[#F1F3F6] tracking-tight">
              THIRU<span className="text-[#E53935]">FX</span>
            </span>
          </Link>
          <p className="text-[#939BAA] text-xs leading-relaxed">
            Professional trading tools, market analysis, and a connected workspace for modern traders.
          </p>
        </div>

        {/* Column 1: Products */}
        <div className="space-y-3">
          <p className="font-semibold text-[#F1F3F6] text-xs uppercase tracking-wider">
            Products
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/products" className="hover:text-[#F1F3F6] transition-colors">All Products</Link></li>
            <li><Link href="/terminal" className="hover:text-[#F1F3F6] transition-colors">ZEUS Terminal</Link></li>
            <li><Link href="/tools" className="hover:text-[#F1F3F6] transition-colors">Trading Tools</Link></li>
            <li><Link href="/journal" className="hover:text-[#F1F3F6] transition-colors">Trading Journal</Link></li>
            <li><Link href="/indicators" className="hover:text-[#F1F3F6] transition-colors">Indicators</Link></li>
          </ul>
        </div>

        {/* Column 2: Company */}
        <div className="space-y-3">
          <p className="font-semibold text-[#F1F3F6] text-xs uppercase tracking-wider">
            Company
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/features" className="hover:text-[#F1F3F6] transition-colors">Features</Link></li>
            <li><Link href="/about" className="hover:text-[#F1F3F6] transition-colors">About</Link></li>
            <li><Link href="/contact" className="hover:text-[#F1F3F6] transition-colors">Contact</Link></li>
            <li><Link href="/faq" className="hover:text-[#F1F3F6] transition-colors">FAQ</Link></li>
            <li><Link href="/docs" className="hover:text-[#F1F3F6] transition-colors">Documentation</Link></li>
          </ul>
        </div>

        {/* Column 3: Legal */}
        <div className="space-y-3">
          <p className="font-semibold text-[#F1F3F6] text-xs uppercase tracking-wider">
            Legal
          </p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/privacy" className="hover:text-[#F1F3F6] transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-[#F1F3F6] transition-colors">Terms of Service</Link></li>
            <li><Link href="/risk-disclaimer" className="hover:text-[#F1F3F6] transition-colors">Risk Disclaimer</Link></li>
            <li><Link href="/cookies" className="hover:text-[#F1F3F6] transition-colors">Cookies Policy</Link></li>
          </ul>
        </div>
      </div>

      {/* Risk Disclaimer */}
      <div className="border-t border-[#252B36] bg-[#10141D] py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-1">
          <p className="text-[11px] font-semibold text-[#F1F3F6] uppercase tracking-wider">
            Risk Disclaimer
          </p>
          <p className="text-[#939BAA] text-xs leading-relaxed">
            Trading leveraged financial products such as Futures, Foreign Exchange (Forex), and CFDs carries a high risk of capital loss. THIRUFX is an analytical software and trader education platform, not a registered broker or financial advisor. Simulated paper trading results do not guarantee future live performance.
          </p>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-[#252B36] py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#939BAA]">
          <p>© {new Date().getFullYear()} THIRUFX. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-[#F1F3F6] transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-[#F1F3F6] transition-colors">Terms</Link>
            <Link href="/risk-disclaimer" className="hover:text-[#F1F3F6] transition-colors">Risk Disclaimer</Link>
            <Link href="/cookies" className="hover:text-[#F1F3F6] transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
