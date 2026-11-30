"use client";

import React from "react";
import { DollarSign, Download, ArrowUpRight } from "lucide-react";

export default function AdminPaymentsPage() {
  const transactions = [
    { id: "TX-9910", date: "2026-11-29 14:22 UTC", user: "elena@trader.com", amount: "$390.00", method: "Stripe Card (•• 4242)", status: "Settled" },
    { id: "TX-9909", date: "2026-11-28 09:15 UTC", user: "kim_quant@seoul.kr", amount: "$1,190.00", method: "Wire Transfer", status: "Settled" },
    { id: "TX-9908", date: "2026-11-27 18:40 UTC", user: "novice_fx@gmail.com", amount: "$49.00", method: "Stripe Card (•• 8181)", status: "Settled" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl font-bold text-white">Payment Transactions & Audit Ledger</h1>
        <p className="text-slate-400">Verified payment-gateway transactions and settlement audit trails.</p>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Tx ID</th>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Payment Method</th>
              <th className="p-3">Amount</th>
              <th className="p-3 text-right">Gateway Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400">{tx.id}</td>
                <td className="p-3 text-slate-300">{tx.date}</td>
                <td className="p-3 font-bold text-white">{tx.user}</td>
                <td className="p-3 text-slate-400">{tx.method}</td>
                <td className="p-3 font-bold text-emerald-400">{tx.amount}</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                    {tx.status}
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
