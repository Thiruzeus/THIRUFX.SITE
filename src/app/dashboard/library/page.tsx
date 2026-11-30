"use client";

import React from "react";
import { Library, Download, FileText, CheckCircle2 } from "lucide-react";

export default function LibraryPage() {
  const documents = [
    { title: "Institutional Order Flow Blueprint (PDF)", size: "4.8 MB", pages: "42 Pages", category: "SMC Strategy" },
    { title: "Forex Market Session Overlap Guide", size: "2.1 MB", pages: "18 Pages", category: "Session Mechanics" },
    { title: "Risk of Ruin & Kelly Criterion Tables", size: "1.4 MB", pages: "12 Pages", category: "Quantitative Risk" },
    { title: "Candle Delivery & FVG Cheat Sheet", size: "3.2 MB", pages: "24 Pages", category: "Price Action" },
    { title: "Prop Firm Challenge Passing Checklist", size: "1.8 MB", pages: "15 Pages", category: "Psychology & Rules" },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Document & PDF Library</h1>
        <p className="text-slate-400">Institutional research documents, execution blueprints, and downloadable cheat sheets.</p>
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
              onClick={() => alert(`Initiating download for ${doc.title}...`)}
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
