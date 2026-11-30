"use client";

import React, { useState } from "react";
import { HelpCircle, CheckCircle, MessageSquare } from "lucide-react";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState([
    { id: "TCK-401", user: "elena@trader.com", subject: "Inquiry on CSV journal columns format", priority: "Low", status: "Open" },
    { id: "TCK-402", user: "kim_quant@seoul.kr", subject: "Requesting additional WebSocket API seats for fund desk", priority: "High", status: "Open" },
    { id: "TCK-403", user: "novice_fx@gmail.com", subject: "Explanation of FVG mitigation invalidation", priority: "Medium", status: "Resolved" },
  ]);

  const handleResolve = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Resolved" } : t))
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl font-bold text-white">Support & Help Desk Queue</h1>
        <p className="text-slate-400">Manage member technical inquiries and institutional desk requests.</p>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Ticket</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Subject</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {tickets.map((t) => (
              <tr key={t.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400">{t.id}</td>
                <td className="p-3 font-bold text-white">{t.user}</td>
                <td className="p-3 text-slate-300">{t.subject}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.priority === "High"
                        ? "text-rose-400 bg-rose-950 border border-rose-800"
                        : "text-amber-400 bg-amber-950 border border-amber-800"
                    }`}
                  >
                    {t.priority}
                  </span>
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.status === "Open"
                        ? "text-sky-400 bg-sky-950 border border-sky-800"
                        : "text-emerald-400 bg-emerald-950 border border-emerald-800"
                    }`}
                  >
                    {t.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  {t.status === "Open" && (
                    <button
                      onClick={() => handleResolve(t.id)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-600 hover:text-white font-semibold transition-colors"
                    >
                      Resolve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
