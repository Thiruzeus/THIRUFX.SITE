"use client";

import React, { useState } from "react";
import { Gift, Plus, Award, Flame, X } from "lucide-react";

export default function AdminRewardsPage() {
  const [quests, setQuests] = useState([
    { title: "Log 5 Trades in Journal", xp: "+150 XP", cadence: "Weekly", status: "Active" },
    { title: "Complete SMC Module 1 Quiz", xp: "+200 XP", cadence: "One-Time", status: "Active" },
    { title: "Maintain 1.0% Risk on 10 Trades", xp: "+350 XP", cadence: "Weekly", status: "Active" },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [xpInput, setXpInput] = useState("+250 XP");
  const [cadenceInput, setCadenceInput] = useState("Weekly");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) return;
    setQuests((prev) => [
      {
        title: titleInput.trim(),
        xp: xpInput.trim() || "+250 XP",
        cadence: cadenceInput,
        status: "Active",
      },
      ...prev,
    ]);
    setTitleInput("");
    setShowModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Quests & XP Rewards Engine</h1>
          <p className="text-slate-400">Configure gamification rules, daily streaks, and loyalty perks.</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>New Quest Mission</span>
        </button>
      </div>

      <div className="rounded bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Mission Name</th>
              <th className="p-3">Cadence</th>
              <th className="p-3">XP Grant</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {quests.map((q, i) => (
              <tr key={i} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 font-bold text-white">{q.title}</td>
                <td className="p-3 text-slate-300">{q.cadence}</td>
                <td className="p-3 font-bold text-amber-400">{q.xp}</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded bg-trade-up/10 text-trade-up border border-trade-up/30 text-[10px] font-bold">
                    {q.status}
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
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Gift className="w-4 h-4 text-amber-400" />
                <span>Create Quest Mission</span>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Mission Name</label>
                <input
                  type="text"
                  required
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="e.g. Complete London Open Replay Drill"
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Cadence</label>
                  <select
                    value={cadenceInput}
                    onChange={(e) => setCadenceInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="One-Time">One-Time</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">XP Grant</label>
                  <input
                    type="text"
                    value={xpInput}
                    onChange={(e) => setXpInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold">
                Publish Mission
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
