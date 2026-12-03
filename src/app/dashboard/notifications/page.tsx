"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { alertsService, MarketAlert, AlertTriggerEvent } from "@/services/alerts-service";
import { Bell, CheckCircle2, Trash2, ArrowRight } from "lucide-react";

export default function DashboardNotificationsPage() {
  const [alerts, setAlerts] = useState<MarketAlert[]>([]);
  const [history, setHistory] = useState<AlertTriggerEvent[]>([]);

  useEffect(() => {
    setAlerts(alertsService.getAlerts());
    setHistory(alertsService.getHistory());
    const unsub = alertsService.onTrigger(() => {
      setAlerts(alertsService.getAlerts());
      setHistory(alertsService.getHistory());
    });
    return () => unsub();
  }, []);

  const handleClearHistory = () => {
    alertsService.clearHistory();
    setHistory([]);
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#252B36] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#E53935] text-xs font-mono uppercase tracking-wider">
            <Bell className="w-3.5 h-3.5" />
            <span>Notifications &amp; Alerts</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl text-[#F1F3F6] uppercase">
            Alert Activity Log
          </h1>
          <p className="text-xs text-[#939BAA]">
            Review active price alert rules and triggered market notifications from your workspace.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="px-3 py-2 rounded-sm bg-[#10141D] hover:bg-[#161B26] border border-[#252B36] text-xs text-[#939BAA] hover:text-[#F1F3F6] inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
          <Link
            href="/dashboard/terminal"
            className="px-3.5 py-2 rounded-sm bg-[#E53935] hover:bg-[#D32F2F] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span>Open Terminal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Alert Rules */}
        <div className="p-5 rounded-sm bg-[#10141D] border border-[#252B36] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F1F3F6] uppercase font-mono">
              Configured Rules ({alerts.length})
            </h2>
          </div>

          {alerts.length === 0 ? (
            <p className="text-xs text-[#939BAA] py-6 text-center border border-dashed border-[#252B36] rounded-sm">
              No price or indicator alerts configured yet. Create alerts inside the ZEUS Terminal.
            </p>
          ) : (
            <div className="space-y-2">
              {alerts.map((rule) => (
                <div
                  key={rule.id}
                  className="p-3 rounded-sm bg-[#080A0F] border border-[#252B36] flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-[#F1F3F6]">{rule.symbol}</span>
                    <span className="text-[#939BAA] ml-2">
                      {rule.type} {rule.targetValue}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-sm text-[10px] font-mono uppercase ${
                      rule.active
                        ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                        : "bg-[#10141D] text-[#939BAA] border border-[#252B36]"
                    }`}
                  >
                    {rule.active ? "Active" : "Paused"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Triggered History */}
        <div className="p-5 rounded-sm bg-[#10141D] border border-[#252B36] space-y-4">
          <h2 className="text-sm font-semibold text-[#F1F3F6] uppercase font-mono">
            Triggered Notifications ({history.length})
          </h2>

          {history.length === 0 ? (
            <div className="py-6 text-center border border-dashed border-[#252B36] rounded-sm space-y-1.5">
              <CheckCircle2 className="w-5 h-5 text-[#939BAA] mx-auto" />
              <p className="text-xs text-[#939BAA]">No triggered notifications recorded.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-sm bg-[#080A0F] border border-[#252B36] space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#F1F3F6]">{evt.symbol}</span>
                    <span className="text-[10px] font-mono text-[#939BAA]">
                      {new Date(evt.triggeredAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#939BAA]">{evt.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
