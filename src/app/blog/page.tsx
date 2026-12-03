"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Calendar, User, ArrowRight, Tag, X } from "lucide-react";

type BlogPost = {
  title: string;
  date: string;
  author: string;
  category: string;
  readTime: string;
  summary: string;
};

export default function BlogPublicPage() {
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  useEffect(() => {
    if (!activePost) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePost(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePost]);

  const posts: BlogPost[] = [
    {
      title: "Deconstructing Institutional Liquidity: The Mechanics Behind Asian High Runs",
      date: "Nov 28, 2026",
      author: "THIRUFX Research",
      category: "Order Flow Analysis",
      readTime: "7 min read",
      summary: "Why retail stop losses clustered above the Asian session range are the primary target for European interbank algorithm repricing.",
    },
    {
      title: "Mathematical Risk of Ruin: Why Fixed Lot Sizing Destroys 90% of Prop Traders",
      date: "Nov 24, 2026",
      author: "Quantitative Research",
      category: "Risk Engineering",
      readTime: "9 min read",
      summary: "Simulating 10,000 Monte Carlo equity runs to demonstrate how percentage-risk normalization protects prop firm capital buffers.",
    },
    {
      title: "Optimizing Fair Value Gap Mitigations with Volume Weighted Average Price (VWAP)",
      date: "Nov 19, 2026",
      author: "Engineering Team",
      category: "Indicators & Scripts",
      readTime: "6 min read",
      summary: "Combining session anchored VWAP standard deviation bands with institutional imbalance bars for 3:1+ RR execution models.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-accent">
            Market Intelligence
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            The THIRUFX Trading Journal & Blog
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-2xl mx-auto">
            Deep dive articles on auction market theory, systematic risk frameworks, and trading technology.
          </p>
        </div>

        <div className="space-y-6">
          {posts.map((post, i) => (
            <article
              key={i}
              className="p-6 rounded bg-[#10141D] border border-line hover:border-[#242B38]/50 transition-all space-y-3"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                <span className="px-2 py-0.5 rounded bg-[#151A24] text-accent border border-[#242B38]">
                  {post.category}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {post.date}
                </span>
                <span>•</span>
                <span>{post.readTime}</span>
              </div>

              <h2
                onClick={() => setActivePost(post)}
                className="text-lg sm:text-xl font-bold font-mono text-white hover:text-[#E8EDF5] transition-colors cursor-pointer"
              >
                {post.title}
              </h2>

              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                {post.summary}
              </p>

              <div className="pt-2 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500">Author: {post.author}</span>
                <button
                  type="button"
                  onClick={() => setActivePost(post)}
                  className="text-accent hover:text-[#E8EDF5] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  Read Full Analysis <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setActivePost(null)}
        >
          <div
            className="w-full max-w-2xl bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4 font-mono max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#242B38] pb-3">
              <div className="space-y-1">
                <span className="inline-block px-2 py-0.5 rounded bg-[#151A24] text-accent border border-[#242B38] text-[10px]">
                  {activePost.category} • {activePost.readTime}
                </span>
                <h3 className="text-lg font-bold text-white">{activePost.title}</h3>
                <div className="text-[11px] text-slate-400">
                  {activePost.date} • By {activePost.author}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Close analysis modal"
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <p>{activePost.summary}</p>
              <p>
                Institutional execution desks evaluate resting liquidity pools around prior session highs and lows before initiating directional displacement. Observing Fair Value Gap mitigation alongside session overlap volume confirms whether the sweep represents accumulation or continuation.
              </p>
              <p>
                Open the live workstation to inspect these price levels directly on EURUSD, XAUUSD, and major FX crosses with multi-timeframe session ranges and order-book depth.
              </p>
            </div>
            <div className="pt-2 border-t border-[#242B38] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Close
              </button>
              <Link href="/dashboard/terminal" className="btn-primary px-4 py-2 text-xs font-bold">
                Open Live Terminal
              </Link>
            </div>
          </div>
        </div>
      )}

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
