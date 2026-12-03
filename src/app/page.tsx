import React from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import {
  LineChart,
  BookOpen,
  Calculator,
  Layers,
  ShieldCheck,
  Cloud,
  ArrowRight,
  ChevronDown,
} from "lucide-react";

export default function HomePage() {
  const products = [
    {
      title: "ZEUS Terminal",
      desc: "Multi-timeframe charting workstation with technical indicators, drawing tools, and paper execution simulation.",
      href: "/terminal",
      cta: "Open ZEUS Terminal",
    },
    {
      title: "Trading Tools",
      desc: "Position sizing, pip value conversion, margin calculation, risk-to-reward calculators, and session timers.",
      href: "/tools",
      cta: "Explore Trading Tools",
    },
    {
      title: "Trading Journal",
      desc: "Structured trade logging with entry/exit records, session breakdowns, setup notes, and CSV import or export.",
      href: "/journal",
      cta: "View Trading Journal",
    },
  ];

  const features = [
    {
      icon: LineChart,
      title: "Multi-Timeframe Charting",
      desc: "Analyze price action across 1m to 1D intervals with candlestick, Heikin-Ashi, line, and bar views.",
    },
    {
      icon: BookOpen,
      title: "Automated Trade Journal",
      desc: "Track simulated and manual trades with expectancy metrics, drawdown history, and setup tags.",
    },
    {
      icon: Calculator,
      title: "Precision Risk Calculators",
      desc: "Calculate lot sizes, pip values, and risk-to-reward ratios before entering any position.",
    },
    {
      icon: Layers,
      title: "Technical & Structure Indicators",
      desc: "Built-in EMA, RSI, MACD, Bollinger Bands, Fair Value Gaps, Order Blocks, and Volume Profiles.",
    },
    {
      icon: ShieldCheck,
      title: "Paper Execution Simulation",
      desc: "Practice order placement, stop-loss, and take-profit management with zero capital risk.",
    },
    {
      icon: Cloud,
      title: "Connected Cloud Workspace",
      desc: "Sync your watchlists, chart drawings, alerts, and journal records across sessions.",
    },
  ];

  const whyPoints = [
    {
      title: "Professional tools.",
      desc: "Charting, risk calculators, indicators, and trade journaling unified in one workspace without clutter.",
    },
    {
      title: "Organized trading workflow.",
      desc: "Move cleanly from pre-market analysis to execution practice and post-session review.",
    },
    {
      title: "Secure and transparent platform.",
      desc: "Clear simulated execution rules, honest risk disclaimers, and zero fabricated performance claims.",
    },
  ];

  const faqs = [
    {
      q: "What is THIRUFX?",
      a: "THIRUFX is a trading analysis and workspace platform combining multi-timeframe charting, a structured trading journal, risk calculators, technical indicators, and trader education.",
    },
    {
      q: "Is THIRUFX a broker?",
      a: "No. THIRUFX is an analytical software and trader education platform. All order execution on the hosted web terminal runs in a simulated paper trading environment.",
    },
    {
      q: "What is included in the Trading Journal?",
      a: "You can log trades automatically from the paper terminal or manually enter external trades with entry, exit, stop loss, lot size, session, and review notes, plus CSV import and export.",
    },
    {
      q: "Can I access THIRUFX on desktop and mobile?",
      a: "Yes. The platform is responsive and works across desktop monitors, tablets, and mobile browsers.",
    },
    {
      q: "How do I start using the workspace?",
      a: "Create an account on the Get Started page or explore the public product pages directly from the navigation menu.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F1F3F6] font-sans">
      <PublicNavbar />

      <main className="flex-1">
        {/* 2. HERO SECTION */}
        <section className="py-20 sm:py-28 px-4 sm:px-6 max-w-6xl mx-auto">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-[clamp(36px,5vw,60px)] font-bold tracking-tight text-[#F1F3F6] leading-[1.08]">
              Trade Smarter. Build Your Edge.
            </h1>

            <p className="text-[#939BAA] text-[17px] leading-relaxed">
              Professional trading tools, market analysis and a connected workspace for modern traders.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products"
                className="px-6 py-3 rounded-sm bg-[#C62828] hover:bg-[#B71C1C] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/register"
                className="px-6 py-3 rounded-sm bg-[#10141D] hover:bg-[#161B26] border border-[#252B36] text-[#F1F3F6] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]"
              >
                Get Started
              </Link>
            </div>
          </div>
        </section>

        {/* 3. PRODUCTS SECTION */}
        <section className="py-16 sm:py-20 bg-[#10141D] border-y border-[#252B36]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
                Products
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F3F6]">
                Core Trading Workspace
              </h2>
              <p className="text-[17px] text-[#939BAA]">
                Three focused modules designed to work together across analysis, sizing, and review.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.title}
                  className="p-6 rounded-sm bg-[#080A0F] border border-[#252B36] flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-2.5">
                    <h3 className="text-xl font-semibold text-[#F1F3F6]">
                      {product.title}
                    </h3>
                    <p className="text-sm text-[#939BAA] leading-relaxed">
                      {product.desc}
                    </p>
                  </div>

                  <Link
                    href={product.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F1F3F6] hover:text-[#E53935] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6] rounded-sm"
                  >
                    <span>{product.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. FEATURES SECTION */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 max-w-6xl mx-auto space-y-10">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
              Features
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F3F6]">
              Built for Consistent Execution
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-5 rounded-sm bg-[#10141D] border border-[#252B36] space-y-3"
                >
                  <div className="w-10 h-10 rounded-sm bg-[#080A0F] border border-[#252B36] flex items-center justify-center text-[#E53935]">
                    <Icon className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-[#F1F3F6]">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-[#939BAA] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. WHY THIRUFX */}
        <section className="py-16 sm:py-20 bg-[#10141D] border-y border-[#252B36]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
                Why THIRUFX
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F3F6]">
                A Focused Approach to Trading Software
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {whyPoints.map((point) => (
                <div
                  key={point.title}
                  className="p-6 rounded-sm bg-[#080A0F] border border-[#252B36] space-y-2"
                >
                  <h3 className="text-base font-semibold text-[#F1F3F6]">
                    {point.title}
                  </h3>
                  <p className="text-sm text-[#939BAA] leading-relaxed">
                    {point.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. FAQ SECTION (Native Accordion for JS-disabled readability) */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 max-w-3xl mx-auto w-full space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E53935]">
              FAQ
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F3F6]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group border border-[#252B36] rounded-sm bg-[#10141D] overflow-hidden"
              >
                <summary className="flex items-center justify-between p-4 text-left text-sm font-medium text-[#F1F3F6] cursor-pointer list-none hover:text-[#E53935] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-4 h-4 text-[#939BAA] shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-[#E53935]" />
                </summary>
                <div className="px-4 pb-4 pt-3 text-sm text-[#939BAA] leading-relaxed border-t border-[#252B36]">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* 7. FOOTER */}
      <PublicFooter />
    </div>
  );
}
