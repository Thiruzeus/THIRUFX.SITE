"use client";

import React, { useState } from "react";
import { Library, Download, FileText, CheckCircle2, X } from "lucide-react";

type DocItem = {
  title: string;
  size: string;
  pages: string;
  category: string;
};

export default function LibraryPage() {
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);
  const documents: DocItem[] = [
    { title: "Institutional Order Flow Blueprint (PDF)", size: "4.8 MB", pages: "42 Pages", category: "SMC Strategy" },
    { title: "Forex Market Session Overlap Guide", size: "2.1 MB", pages: "18 Pages", category: "Session Mechanics" },
    { title: "Risk of Ruin & Kelly Criterion Tables", size: "1.4 MB", pages: "12 Pages", category: "Quantitative Risk" },
    { title: "Candle Delivery & FVG Cheat Sheet", size: "3.2 MB", pages: "24 Pages", category: "Price Action" },
    { title: "Prop Firm Challenge Passing Checklist", size: "1.8 MB", pages: "15 Pages", category: "Psychology & Rules" },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Document & PDF Library</h1>
          <p className="text-slate-400">Institutional research documents, execution blueprints, and downloadable cheat sheets.</p>
        </div>
        {downloadedNotice && (
          <div className="px-3 py-1.5 rounded bg-emerald-950/40 border border-emerald-700/40 text-emerald-300 text-[11px] flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{downloadedNotice}</span>
            <button type="button" onClick={() => setDownloadedNotice(null)} className="text-emerald-200 hover:text-white">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documents.map((doc, i) => (
          <div key={i} className="p-5 rounded bg-[#10141D] border border-line space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#151A24] text-accent border border-[#242B38]">
                {doc.category}
              </span>
              <h3 className="font-bold text-white text-sm">{doc.title}</h3>
              <p className="text-slate-400 text-[11px]">{doc.pages} • {doc.size}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                const body = [
                  `THIRUFX INSTITUTIONAL RESEARCH — ${doc.title}`,
                  `Category: ${doc.category} | Length: ${doc.pages} | Package: ${doc.size}`,
                  "",
                  "Core Framework Summary:",
                  "1. Session Liquidity Mapping (Asian High/Low & London Killzone)",
                  "2. Institutional Order Block & Fair Value Gap Validation",
                  "3. Strict Risk-of-Ruin & Position Sizing Discipline (0.5% - 1.0% per trade)",
                ].join("\n");
                const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
                setDownloadedNotice(`Downloaded ${doc.title}`);
              }}
              className="flex items-center justify-center gap-2 py-2 rounded bg-slate-800 hover:btn-primary text-white font-semibold transition-colors w-full"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
