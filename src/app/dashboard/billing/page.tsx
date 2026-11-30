"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { CreditCard, CheckCircle2, Download, ShieldCheck, AlertTriangle, X } from "lucide-react";

export default function BillingPage() {
  const { user } = usePlatform();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);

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
            <p className="text-slate-400 text-[11px] mt-0.5">
              {isCancelled
                ? "Auto-renew disabled. Plan expires on Dec 01, 2026"
                : "Renews automatically on Dec 01, 2026 at $39.00/mo"}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded text-xs font-bold w-fit ${
              isCancelled
                ? "bg-amber-950 text-amber-400 border border-amber-800"
                : "bg-emerald-950 text-emerald-400 border border-emerald-800"
            }`}
          >
            {isCancelled ? "Expiring Soon" : "Active Subscription"}
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              if (isCancelled) setIsCancelled(false);
            }}
            className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-colors"
          >
            {isCancelled ? "Reactivate Subscription" : "Manage Billing Details"}
          </button>
          {!isCancelled && (
            <button
              onClick={() => setShowCancelModal(true)}
              className="px-4 py-2 rounded bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 hover:border-rose-800 border border-transparent text-slate-300 transition-colors"
            >
              Cancel Auto-Renew
            </button>
          )}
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
                  onClick={() => alert(`Downloading verified PDF tax invoice for ${inv.id}`)}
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

      {/* Cancel Auto-Renew Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b0f19] border border-amber-800/80 rounded-xl p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Cancel Subscription Auto-Renewal</span>
              </div>
              <button
                onClick={() => setShowCancelModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">
              Are you sure you want to cancel auto-renewal for <strong className="text-white">{user.plan}</strong>?
            </p>

            <div className="p-3 bg-amber-950/30 border border-amber-800/40 rounded text-[11px] text-amber-300 space-y-1">
              <div>• You will retain full Pro access until <strong>December 01, 2026</strong>.</div>
              <div>• After this date, advanced indicators and multi-charting will revert to Free Explorer limits.</div>
              <div>• No further billing charges will occur.</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Keep Subscription
              </button>
              <button
                onClick={() => {
                  setIsCancelled(true);
                  setShowCancelModal(false);
                }}
                className="px-4 py-2 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-md"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}