"use client";

import React, { useState } from "react";
import { FileText, Plus, Edit3, Trash2 } from "lucide-react";

export default function AdminBlogPage() {
  const [articles, setArticles] = useState([
    { id: "BLG-1", title: "Deconstructing Institutional Liquidity: The Mechanics Behind Asian High Runs", author: "Thirumalai FX", status: "Published", views: 2450 },
    { id: "BLG-2", title: "Mathematical Risk of Ruin: Why Fixed Lot Sizing Destroys 90% of Prop Traders", author: "Quant Research", status: "Published", views: 1890 },
    { id: "BLG-3", title: "Optimizing Fair Value Gap Mitigations with VWAP", author: "Engineering Desk", status: "Published", views: 3120 },
  ]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Trading Blog CMS</h1>
          <p className="text-slate-400">Author, review, and syndicate market intelligence articles.</p>
        </div>

        <button
          onClick={() => alert("Open new article editor.")}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Write New Article</span>
        </button>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Article Title</th>
              <th className="p-3">Author</th>
              <th className="p-3">Views</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {articles.map((art) => (
              <tr key={art.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400">{art.id}</td>
                <td className="p-3 font-bold text-white">{art.title}</td>
                <td className="p-3 text-slate-300">{art.author}</td>
                <td className="p-3 text-sky-400 font-bold">{art.views.toLocaleString()}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                    {art.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
