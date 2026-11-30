"use client";

import React, { useState } from "react";
import { Code2, Check, X, ShieldAlert } from "lucide-react";

export default function AdminScriptsPage() {
  const [submissions, setSubmissions] = useState([
    { id: "SCP-201", title: "ICT London Sweep Auto-Executor", author: "@algorithm_desk", date: "2026-11-28", status: "Approved" },
    { id: "SCP-202", title: "Dynamic Volume Profile & POC Engine", author: "@quantcore", date: "2026-11-29", status: "Approved" },
    { id: "SCP-203", title: "Wyckoff Phase Auto-Annotator", author: "@chart_genius", date: "2026-11-30", status: "Pending" },
  ]);

  const handleApprove = (id: string) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "Approved" } : s))
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl font-bold text-white">Community Script Approvals & Sandbox</h1>
        <p className="text-slate-400">Security audit submissions before listing in the public marketplace.</p>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Script Name</th>
              <th className="p-3">Publisher</th>
              <th className="p-3">Submitted</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Review Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {submissions.map((s) => (
              <tr key={s.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400">{s.id}</td>
                <td className="p-3 font-bold text-white">{s.title}</td>
                <td className="p-3 text-slate-300">{s.author}</td>
                <td className="p-3 text-slate-400">{s.date}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      s.status === "Approved"
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                        : "bg-amber-950 text-amber-400 border border-amber-800"
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  {s.status === "Pending" ? (
                    <button
                      onClick={() => handleApprove(s.id)}
                      className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                    >
                      Approve & Publish
                    </button>
                  ) : (
                    <span className="text-slate-500 text-[10px]">Verified Safe</span>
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
