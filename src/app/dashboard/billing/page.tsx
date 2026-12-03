"use client";

import React, { useState } from "react";
import { usePlatformApp } from "@/context/PlatformContext";
import { CreditCard, CheckCircle2, Download, ShieldCheck, AlertTriangle, X } from "lucide-react";

export default function BillingPage() {
  const { user } = usePlatformApp();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);
  const [cardBrand, setCardBrand] = useState("Visa •••• 4242");
  const [billingEmail, setBillingEmail] = useState(user?.email || "trader@thirufx.site");
  const [notice, setNotice] = useState<string | null>(null);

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
      <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#242B38] pb-4">
          <div>
            <span className="text-[10px] text-[#8B95A7] uppercase font-bold">ACTIVE MEMBERSHIP</span>
            <h3 className="text-lg font-bold text-[#E8EDF5]">{user.plan}</h3>
            <p className="text-[#8B95A7] text-[11px] mt-0.5">
              {isCancelled
                ? "Auto-renew disabled. Plan expires on Dec 01, 2026"
                : "Renews automatically on Dec 01, 2026 at $39.00/mo"}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded text-xs font-bold w-fit ${
              isCancelled
                ? "bg-[#151A24] text-trade-warn border border-[#242B38]"
                : "bg-trade-up/10 text-trade-up border border-trade-up/30"
            }`}
          >
            {isCancelled ? "Expiring Soon" : "Active Subscription"}
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              if (isCancelled) {
                setIsCancelled(false);
                setNotice("Auto-renewal reactivated for your Pro subscription.");
              } else {
                setShowDetailsModal(true);
              }
            }}
            className="btn-primary px-4 py-2 text-xs font-semibold"
          >
            {isCancelled ? "Reactivate Subscription" : "Manage Billing Details"}
          </button>
          {!isCancelled && (
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="btn-secondary px-4 py-2 text-xs font-semibold hover:border-trade-down hover:text-trade-down"
            >
              Cancel Auto-Renew
            </button>
          )}
        </div>
        {notice && (
          <div className="p-2.5 rounded bg-emerald-950/30 border border-emerald-700/40 text-emerald-300 text-[11px] flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="text-emerald-200 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Invoice Ledger */}
      <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-4">
        <h3 className="font-bold text-[#E8EDF5] text-sm">Payment & Invoice History</h3>
        <div className="divide-y divide-[#242B38]/60">
          {invoices.map((inv) => (
            <div key={inv.id} className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#E8EDF5]">{inv.id}</span>
                <div className="text-[10px] text-slate-500">{inv.plan} • {inv.date}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-white">{inv.amount}</span>
                <span className="px-2 py-0.5 rounded bg-trade-up/10 text-trade-up border border-trade-up/30 text-[10px] font-bold">
                  {inv.status}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const content = [
                      "THIRUFX TERMINAL — OFFICIAL TAX INVOICE",
                      `Invoice ID: ${inv.id}`,
                      `Date: ${inv.date}`,
                      `Plan: ${inv.plan}`,
                      `Amount: ${inv.amount}`,
                      `Status: ${inv.status}`,
                      `Account: ${billingEmail}`,
                      `Payment Method: ${cardBrand}`,
                    ].join("\n");
                    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${inv.id}.txt`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    URL.revokeObjectURL(url);
                    setNotice(`Downloaded invoice ${inv.id}.txt`);
                  }}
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
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4 relative">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-trade-warn font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Cancel Subscription Auto-Renewal</span>
              </div>
              <button
                onClick={() => setShowCancelModal(false)}
                className="text-[#8B95A7] hover:text-[#E8EDF5] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[#8B95A7] text-xs leading-relaxed">
              Are you sure you want to cancel auto-renewal for <strong className="text-[#E8EDF5]">{user.plan}</strong>?
            </p>

            <div className="p-3 bg-trade-warn/10 border border-trade-warn/30 rounded text-[11px] text-trade-warn space-y-1">
              <div>• You will retain full Pro access until <strong>December 01, 2026</strong>.</div>
              <div>• After this date, advanced indicators and multi-charting will revert to Free Explorer limits.</div>
              <div>• No further billing charges will occur.</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Keep Subscription
              </button>
              <button
                onClick={() => {
                  setIsCancelled(true);
                  setShowCancelModal(false);
                }}
                className="btn-danger px-4 py-2 text-xs font-bold"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
      {showDetailsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowDetailsModal(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setShowDetailsModal(false);
              setNotice(`Saved billing profile (${cardBrand}, ${billingEmail}).`);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-[#E8EDF5] font-bold text-sm">
                <CreditCard className="w-4 h-4 text-accent" />
                <span>Manage Billing Details</span>
              </div>
              <button
                type="button"
                onClick={() => setShowDetailsModal(false)}
                className="text-[#8B95A7] hover:text-[#E8EDF5] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Primary Card</label>
                <input
                  type="text"
                  value={cardBrand}
                  onChange={(e) => setCardBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Invoice Email</label>
                <input
                  type="email"
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-accent"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowDetailsModal(false)} className="btn-secondary px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="btn-primary px-4 py-2 text-xs font-bold">
                Save Billing Details
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}