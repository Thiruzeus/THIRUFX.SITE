"use client";

import React, { useState } from "react";
import { GraduationCap, Plus, Edit2, Trash2 } from "lucide-react";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([
    { id: "CRS-1", title: "Smart Money Concepts & Order Blocks", modules: 8, lessons: 24, status: "Published" },
    { id: "CRS-2", title: "Auction Market Theory & Market Profile", modules: 6, lessons: 18, status: "Published" },
    { id: "CRS-3", title: "Algorithmic Pine Script & Automation", modules: 5, lessons: 15, status: "Draft" },
  ]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Academy Course CMS</h1>
          <p className="text-slate-400">Author, edit, and publish video curriculum and student modules.</p>
        </div>

        <button
          onClick={() => alert("New course creation form modal.")}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Course</span>
        </button>
      </div>

      <div className="rounded-xl bg-[#0b0f19] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#0e1320] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">Course ID</th>
              <th className="p-3">Title</th>
              <th className="p-3">Modules / Lessons</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-[#121824] transition-colors">
                <td className="p-3 text-slate-400">{c.id}</td>
                <td className="p-3 font-bold text-white">{c.title}</td>
                <td className="p-3 text-slate-300">{c.modules} Modules • {c.lessons} Lessons</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      c.status === "Published"
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                        : "bg-slate-900 text-slate-400"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold">
                    Edit Syllabus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
