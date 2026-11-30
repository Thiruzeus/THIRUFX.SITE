"use client";

import React, { useState } from "react";
import { Settings, Shield, Server, Lock, AlertTriangle } from "lucide-react";

export default function AdminSettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowRegistrations, setAllowRegistrations] = useState(true);

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl font-bold text-white">Global Platform Configuration</h1>
        <p className="text-slate-400">Manage environment flags, security restrictions, and global feature gates.</p>
      </div>

      <div className="space-y-4">
        <div className="p-6 rounded-xl bg-[#10141D] border border-line space-y-4">
          <h3 className="font-bold text-white text-sm">Engine & Access Controls</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-white font-semibold">Maintenance Mode</span>
                <p className="text-slate-400 text-[11px]">Restrict public access to administrators only during database upgrades.</p>
              </div>
              <button
                onClick={() => setMaintenanceMode(!maintenanceMode)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  maintenanceMode ? "bg-amber-600" : "bg-slate-700"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    maintenanceMode ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-line">
              <div>
                <span className="text-white font-semibold">Open User Registrations</span>
                <p className="text-slate-400 text-[11px]">Allow new public traders to create Free Explorer accounts.</p>
              </div>
              <button
                onClick={() => setAllowRegistrations(!allowRegistrations)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  allowRegistrations ? "bg-emerald-600" : "bg-slate-700"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    allowRegistrations ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Audit Log */}
        <div className="p-6 rounded-xl bg-[#10141D] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm">Security Audit Trail</h3>
          <div className="space-y-2 text-[11px]">
            <div className="p-2.5 rounded bg-[#080A0F] border border-line flex justify-between">
              <span className="text-slate-300">Admin Thirumalai authenticated from 127.0.0.1</span>
              <span className="text-slate-500">2026-11-30 10:14 UTC</span>
            </div>
            <div className="p-2.5 rounded bg-[#080A0F] border border-line flex justify-between">
              <span className="text-slate-300">Indicator release v5.2 pushed to CDN</span>
              <span className="text-slate-500">2026-11-29 16:20 UTC</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
