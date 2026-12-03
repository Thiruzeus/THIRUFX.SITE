"use client";

import React, { useState } from "react";
import { Sliders, Plus, CheckCircle2, X } from "lucide-react";

export default function AdminIndicatorsPage() {
  const [indicators, setIndicators] = useState([
    { name: "THIRU Fair Value Gap Matrix v5", version: "v5.2", language: "Pine Script v5", access: "Pro Members", status: "Active" },
    { name: "Institutional Order Block Sweeper", version: "v3.1", language: "Pine Script v5", access: "Pro Members", status: "Active" },
    { name: "Session Killzones & Overlap", version: "v4.0", language: "Pine Script v5", access: "All Members", status: "Active" },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [versionInput, setVersionInput] = useState("v1.0");
  const [languageInput, setLanguageInput] = useState("TypeScript Engine");
  const [accessInput, setAccessInput] = useState("Pro Members");

  const handleDeploy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setIndicators((prev) => [
      {
        name: nameInput.trim(),
        version: versionInput.trim() || "v1.0",
        language: languageInput.trim() || "TypeScript Engine",
        access: accessInput,
        status: "Active",
      },
      ...prev,
    ]);
    setNameInput("");
    setShowModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Indicators Administration</h1>
          <p className="text-slate-400">Manage proprietary indicators, access permissions, and release versions.</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Deploy Indicator</span>
        </button>
      </div>

      <div className="rounded bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Indicator Name</th>
              <th className="p-3">Version</th>
              <th className="p-3">Codebase</th>
              <th className="p-3">Access Tier</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {indicators.map((ind, i) => (
              <tr key={i} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 font-bold text-white">{ind.name}</td>
                <td className="p-3 text-slate-300">{ind.version}</td>
                <td className="p-3 text-slate-400">{ind.language}</td>
                <td className="p-3 text-accent font-semibold">{ind.access}</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded bg-trade-up/10 text-trade-up border border-trade-up/30 text-[10px] font-bold">
                    {ind.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleDeploy}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>Deploy Proprietary Indicator</span>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Indicator Name</label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Institutional Liquidity Sweep v2"
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Version</label>
                  <input
                    type="text"
                    value={versionInput}
                    onChange={(e) => setVersionInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Codebase</label>
                  <input
                    type="text"
                    value={languageInput}
                    onChange={(e) => setLanguageInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Access</label>
                  <select
                    value={accessInput}
                    onChange={(e) => setAccessInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  >
                    <option value="Pro Members">Pro Members</option>
                    <option value="All Members">All Members</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold">
                Deploy Release
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
