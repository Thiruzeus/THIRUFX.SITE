"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { CreditCard, CheckCircle2, Download, ShieldCheck } from "lucide-react";

export default function BillingPage() {
  const { user } = usePlatform();

  const invoices = [
    { id: "INV-2026-081", date: "Nov 01, 2026", amount: "$39.00", status: "Paid", plan: "Pro Elite Trader (Annual)" },
    { id: "INV-2026-070", date: "Oct 01, 2026", amount: "$39.00", status: "Paid", plan: "Pro Elite Trader (Annual)" },
    { id: "INV-2026-059", date: "Sep 01, 2026", amount: "$39.00", status: "Paid", plan: "Pro Elite Trader (Annual)" },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Billing & Subscriptions</h1>
        <p className="text-slate-400">Manage your platform tier, payment methods, and invoice records.</p>
      </div>

      {/* Current Plan Summary */}
      <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <span className="text-[10px] text-slate-400 uppercase">ACTIVE MEMBERSHIP</span>
            <h3 className="text-lg font-bold text-white">{user.plan}</h3>
            <p className="text-slate-400 text-[11px] mt-0.5">Renews automatically on Dec 01, 2026</p>
          </div>
          <span className="px-3 py-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-bold w-fit">
            Active Status
          </span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => alert("Subscription Management Portal Active.")}
            className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-colors"
          >
            Manage Subscription
          </button>
          <button
            onClick={() => alert("Switch to Free Starter Plan confirmation.")}
            className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Cancel Auto-Renew
          </button>
        </div>
      </div>

      {/* Invoice Ledger */}
      <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-4">
        <h3 className="font-bold text-white text-sm">Payment & Invoice History</h3>
        <div className="divide-y divide-line/40">
          {invoices.map((inv) => (
            <div key={inv.id} className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-white">{inv.id}</span>
                <div className="text-[10px] text-slate-500">{inv.plan} • {inv.date}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-white">{inv.amount}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-bold">
                  {inv.status}
                </span>
                <button
                  onClick={() => alert(`Downloading PDF for ${inv.id}`)}
                  className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                  title="Download Invoice"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
