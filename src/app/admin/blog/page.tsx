"use client";

import React, { useState } from "react";
import { FileText, Plus, Edit3, Trash2, X } from "lucide-react";

type BlogArticle = {
  id: string;
  title: string;
  author: string;
  status: string;
  views: number;
};

export default function AdminBlogPage() {
  const [articles, setArticles] = useState<BlogArticle[]>([
    { id: "BLG-1", title: "Deconstructing Institutional Liquidity: The Mechanics Behind Asian High Runs", author: "THIRUFX Research", status: "Published", views: 2450 },
    { id: "BLG-2", title: "Mathematical Risk of Ruin: Why Fixed Lot Sizing Destroys 90% of Prop Traders", author: "Quant Research", status: "Published", views: 1890 },
    { id: "BLG-3", title: "Optimizing Fair Value Gap Mitigations with VWAP", author: "Engineering Desk", status: "Published", views: 3120 },
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [authorInput, setAuthorInput] = useState("THIRUFX Research");
  const [statusInput, setStatusInput] = useState("Published");

  const openCreate = () => {
    setEditingId(null);
    setTitleInput("");
    setAuthorInput("THIRUFX Research");
    setStatusInput("Published");
    setShowModal(true);
  };

  const openEdit = (art: BlogArticle) => {
    setEditingId(art.id);
    setTitleInput(art.title);
    setAuthorInput(art.author);
    setStatusInput(art.status);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) return;
    if (editingId) {
      setArticles((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? { ...a, title: titleInput.trim(), author: authorInput.trim() || "THIRUFX Research", status: statusInput }
            : a
        )
      );
    } else {
      const nextNum = articles.length + 1;
      setArticles((prev) => [
        {
          id: `BLG-${nextNum}`,
          title: titleInput.trim(),
          author: authorInput.trim() || "THIRUFX Research",
          status: statusInput,
          views: 0,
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
          <h1 className="text-xl font-bold text-white">Trading Blog CMS</h1>
          <p className="text-slate-400">Author, review, and syndicate market intelligence articles.</p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Write New Article</span>
        </button>
      </div>

      <div className="rounded bg-[#10141D] border border-line overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#10141D] text-slate-400 text-[10px] uppercase border-b border-line">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Article Title</th>
              <th className="p-3">Author</th>
              <th className="p-3">Views</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40 text-[11px]">
            {articles.map((art) => (
              <tr key={art.id} className="hover:bg-[#151A24] transition-colors">
                <td className="p-3 text-slate-400">{art.id}</td>
                <td className="p-3 font-bold text-white">{art.title}</td>
                <td className="p-3 text-slate-300">{art.author}</td>
                <td className="p-3 text-accent font-bold">{art.views.toLocaleString("en-US")}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded bg-trade-up/10 text-trade-up border border-trade-up/30 text-[10px] font-bold">
                    {art.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(art)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                  >
                    Edit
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
                <FileText className="w-4 h-4 text-amber-400" />
                <span>{editingId ? "Edit Article" : "Write New Article"}</span>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[#080A0F] border border-[#242B38] text-white outline-none focus:border-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Author</label>
                  <input
                    type="text"
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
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
                {editingId ? "Save Changes" : "Publish Article"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
