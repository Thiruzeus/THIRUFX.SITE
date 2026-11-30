"use client";

import React, { useState } from "react";
import { MessageSquare, Heart, Share2, Plus, TrendingUp, CheckCircle2 } from "lucide-react";

export default function DashboardCommunityPage() {
  const [posts, setPosts] = useState([
    {
      id: "p-1",
      author: "Alex Morgan",
      handle: "@alex_trader",
      time: "2 hours ago",
      pair: "EURUSD",
      bias: "BULLISH",
      text: "Clean sweep of the Asian session low at 1.0825 followed by a strong 5m displacement. Taking entry on the 50% FVG retracement. Target is the London High at 1.0890.",
      likes: 24,
      liked: false,
      comments: 6,
    },
    {
      id: "p-2",
      author: "Marcus Chen",
      handle: "@mchen_macro",
      time: "4 hours ago",
      pair: "XAUUSD",
      bias: "BULLISH",
      text: "Gold sustained continuous bid pressure above 2720 support despite higher US yields. High-timeframe expansion suggests a run towards 2760 liquidity pool.",
      likes: 42,
      liked: true,
      comments: 11,
    },
  ]);

  const [newPostText, setNewPostText] = useState("");
  const [newPair, setNewPair] = useState("EURUSD");
  const [newBias, setNewBias] = useState("BULLISH");

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;
    const newEntry = {
      id: `p-${Date.now()}`,
      author: "Thirumalai Ganesan",
      handle: "@thirumalai",
      time: "Just now",
      pair: newPair,
      bias: newBias,
      text: newPostText,
      likes: 0,
      liked: false,
      comments: 0,
    };
    setPosts([newEntry, ...posts]);
    setNewPostText("");
  };

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            likes: p.liked ? p.likes - 1 : p.likes + 1,
            liked: !p.liked,
          };
        }
        return p;
      })
    );
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Trader Community Feed</h1>
        <p className="text-slate-400">Share setups, exchange ideas, and debate market delivery with systematic peers.</p>
      </div>

      {/* Share Idea Form */}
      <form onSubmit={handlePost} className="p-4 rounded bg-[#10141D] border border-line space-y-3">
        <div className="flex gap-3">
          <select
            value={newPair}
            onChange={(e) => setNewPair(e.target.value)}
            className="bg-[#151A24] border border-line rounded px-2.5 py-1.5 text-white"
          >
            <option value="EURUSD">EURUSD</option>
            <option value="GBPUSD">GBPUSD</option>
            <option value="USDJPY">USDJPY</option>
            <option value="XAUUSD">XAUUSD</option>
            <option value="BTCUSD">BTCUSD</option>
          </select>
          <select
            value={newBias}
            onChange={(e) => setNewBias(e.target.value)}
            className="bg-[#151A24] border border-line rounded px-2.5 py-1.5 text-white"
          >
            <option value="BULLISH">BULLISH BIAS</option>
            <option value="BEARISH">BEARISH BIAS</option>
          </select>
        </div>

        <textarea
          rows={3}
          value={newPostText}
          onChange={(e) => setNewPostText(e.target.value)}
          placeholder="Share your technical thesis, liquidity sweep observations, or trade plan..."
          className="w-full bg-[#151A24] border border-line rounded p-3 text-white focus:outline-none focus:border-[#242B38] resize-none"
        ></textarea>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded btn-primary hover:btn-primary text-slate-950 font-bold"
          >
            Publish Trade Idea
          </button>
        </div>
      </form>

      {/* Posts Stream */}
      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="p-5 rounded bg-[#10141D] border border-line space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-white text-sm">{post.author}</span>
                <span className="text-slate-500 text-[11px] ml-2">{post.handle} • {post.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{post.pair}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    post.bias === "BULLISH"
                      ? "bg-trade-up/10 text-trade-up border border-trade-up/30"
                      : "bg-trade-down/10 text-trade-down border border-trade-down/30"
                  }`}
                >
                  {post.bias}
                </span>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed font-sans">{post.text}</p>

            <div className="flex items-center gap-6 pt-2 border-t border-line text-slate-400">
              <button
                onClick={() => toggleLike(post.id)}
                className={`flex items-center gap-1.5 transition-colors ${
                  post.liked ? "text-trade-down" : "hover:text-white"
                }`}
              >
                <Heart className={`w-4 h-4 ${post.liked ? "fill-rose-400" : ""}`} />
                <span>{post.likes}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>{post.comments} comments</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
