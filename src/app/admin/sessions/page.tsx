"use client";

import React, { useState } from "react";
import { Calendar, Plus, Video, X } from "lucide-react";

export default function AdminSessionsPage() {
  const [webinars, setWebinars] = useState([
    { title: "Weekly London Open Breakdown", host: "THIRUFX Research", time: "Every Monday 06:30 UTC", registered: 412, status: "Active" },
    { title: "NFP Live Execution & Risk Management", host: "Quantitative Desk", time: "Dec 05, 13:00 UTC", registered: 890, status: "Scheduled" },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [hostInput, setHostInput] = useState("THIRUFX Research");
  const [timeInput, setTimeInput] = useState("Friday 13:00 UTC");

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) return;
    setWebinars((prev) => [
      {
        title: titleInput.trim(),
        host: hostInput.trim() || "THIRUFX Research",
        time: timeInput.trim() || "TBD UTC",
        registered: 0,
        status: "Scheduled",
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
          <h1 className="text-xl font-bold text-white">Live Coaching & Webinar Sessions</h1>
          <p className="text-slate-400">Schedule streaming broadcasts, student Q&A desks, and live market webinars.</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Broadcast</span>
        </button>
      </div>

      <div className="rounded bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Session Title</th>
              <th className="p-3">Host</th>
              <th className="p-3">Scheduled Time</th>
              <th className="p-3">Registered Traders</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {webinars.map((w, idx) => (
              <tr key={idx} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 font-bold text-white">{w.title}</td>
                <td className="p-3 text-slate-300">{w.host}</td>
                <td className="p-3 text-slate-400">{w.time}</td>
                <td className="p-3 text-accent font-bold">{w.registered} Students</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded bg-trade-up/10 text-trade-up border border-trade-up/30 text-[10px] font-bold">
                    {w.status}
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
            onSubmit={handleSchedule}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Video className="w-4 h-4 text-amber-400" />
                <span>Schedule Live Broadcast</span>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="e.g. CPI Volatility Execution Desk"
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Host</label>
                  <input
                    type="text"
                    value={hostInput}
                    onChange={(e) => setHostInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Scheduled Time</label>
                  <input
                    type="text"
                    value={timeInput}
                    onChange={(e) => setTimeInput(e.target.value)}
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
                Schedule Session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
