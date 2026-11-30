"use client";

import React, { useState } from "react";
import { MessageSquare, AlertTriangle, Trash2, CheckCircle2 } from "lucide-react";

export default function AdminCommunityPage() {
  const [reports, setReports] = useState([
    { id: "REP-1", author: "@crypto_pump_bot", content: "Join my VIP signal telegram group for 1000% returns guaranteed!", reason: "Solicitation / Spam", status: "Flagged" },
  ]);

  const handleDismiss = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl font-bold text-white">Community Forum Moderation</h1>
        <p className="text-slate-400">Review reported posts, enforce community standards, and remove spam.</p>
      </div>

      <div className="rounded bg-[#10141D] border border-line p-5 space-y-4">
        <h3 className="font-bold text-white text-sm">Flagged Items Requiring Review</h3>
        {reports.length === 0 ? (
          <div className="py-8 text-center text-slate-500">
            No flagged posts. Community feed is clean.
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="p-4 rounded-lg bg-[#080A0F] border border-trade-down/30/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-trade-down">{r.author}</span>
                  <span className="text-amber-400 font-semibold">{r.reason}</span>
                </div>
                <p className="text-slate-300 text-xs italic">"{r.content}"</p>
                <div className="flex justify-end gap-2 pt-2 border-t border-line">
                  <button
                    onClick={() => handleDismiss(r.id)}
                    className="px-3 py-1 rounded bg-slate-800 text-slate-300 hover:text-white"
                  >
                    Dismiss Flag
                  </button>
                  <button
                    onClick={() => handleDismiss(r.id)}
                    className="px-3 py-1 rounded btn-danger hover:btn-danger text-white font-bold"
                  >
                    Delete Post & Ban User
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
