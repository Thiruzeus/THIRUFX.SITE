"use client";

import React, { useState } from "react";
import { GraduationCap, Plus, Edit2, Trash2, X } from "lucide-react";

type AdminCourse = {
  id: string;
  title: string;
  modules: number;
  lessons: number;
  status: string;
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<AdminCourse[]>([
    { id: "CRS-1", title: "Smart Money Concepts & Order Blocks", modules: 8, lessons: 24, status: "Published" },
    { id: "CRS-2", title: "Auction Market Theory & Market Profile", modules: 6, lessons: 18, status: "Published" },
    { id: "CRS-3", title: "Algorithmic Pine Script & Automation", modules: 5, lessons: 15, status: "Draft" },
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [modulesInput, setModulesInput] = useState("6");
  const [lessonsInput, setLessonsInput] = useState("18");
  const [statusInput, setStatusInput] = useState("Draft");

  const openCreate = () => {
    setEditingId(null);
    setTitleInput("");
    setModulesInput("6");
    setLessonsInput("18");
    setStatusInput("Draft");
    setShowModal(true);
  };

  const openEdit = (c: AdminCourse) => {
    setEditingId(c.id);
    setTitleInput(c.title);
    setModulesInput(String(c.modules));
    setLessonsInput(String(c.lessons));
    setStatusInput(c.status);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) return;
    const mods = Math.max(1, parseInt(modulesInput, 10) || 1);
    const less = Math.max(1, parseInt(lessonsInput, 10) || 1);
    if (editingId) {
      setCourses((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? { ...c, title: titleInput.trim(), modules: mods, lessons: less, status: statusInput }
            : c
        )
      );
    } else {
      setCourses((prev) => [
        {
          id: `CRS-${prev.length + 1}`,
          title: titleInput.trim(),
          modules: mods,
          lessons: less,
          status: statusInput,
        },
        ...prev,
      ]);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Academy Course CMS</h1>
          <p className="text-slate-400">Author, edit, and publish video curriculum and student modules.</p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Course</span>
        </button>
      </div>

      <div className="rounded bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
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
              <tr key={c.id} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 text-slate-400">{c.id}</td>
                <td className="p-3 font-bold text-white">{c.title}</td>
                <td className="p-3 text-slate-300">{c.modules} Modules • {c.lessons} Lessons</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      c.status === "Published"
                        ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                        : "bg-slate-900 text-slate-400"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                  >
                    Edit Syllabus
                  </button>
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
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <span>{editingId ? "Edit Course Syllabus" : "Create New Course"}</span>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Modules</label>
                  <input
                    type="number"
                    min={1}
                    value={modulesInput}
                    onChange={(e) => setModulesInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Lessons</label>
                  <input
                    type="number"
                    min={1}
                    value={lessonsInput}
                    onChange={(e) => setLessonsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Status</label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold">
                Save Course
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
