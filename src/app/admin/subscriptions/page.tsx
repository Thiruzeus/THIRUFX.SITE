"use client";

import React from "react";
import { CreditCard, CheckCircle2, AlertCircle } from "lucide-react";

export default function AdminSubscriptionsPage() {
  const subs = [
    { id: "SUB-801", user: "elena@trader.com", plan: "Pro Elite (Annual)", renews: "2027-03-14", status: "Active", amount: "$390.00/yr" },
    { id: "SUB-802", user: "kim_quant@seoul.kr", plan: "Institutional Desk", renews: "2026-12-20", status: "Active", amount: "$1,190.00/yr" },
    { id: "SUB-803", user: "novice_fx@gmail.com", plan: "Pro Elite (Monthly)", renews: "2026-12-05", status: "Active", amount: "$49.00/mo" },
    { id: "SUB-804", user: "old_client@corp.co", plan: "Pro Elite", renews: "2026-11-20", status: "Cancelled", amount: "$49.00/mo" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl font-bold text-white">Subscription Management</h1>
        <p className="text-slate-400">Track active billing cycles, subscription statuses, and churn rates.</p>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Sub ID</th>
              <th className="p-3">Subscriber</th>
              <th className="p-3">Plan Tier</th>
              <th className="p-3">Renewal Date</th>
              <th className="p-3">Rate</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {subs.map((s) => (
              <tr key={s.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400">{s.id}</td>
                <td className="p-3 font-bold text-white">{s.user}</td>
                <td className="p-3 text-slate-300">{s.plan}</td>
                <td className="p-3 text-slate-400">{s.renews}</td>
                <td className="p-3 font-semibold text-emerald-400">{s.amount}</td>
                <td className="p-3 text-right">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      s.status === "Active"
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                        : "bg-slate-900 text-slate-400"
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
