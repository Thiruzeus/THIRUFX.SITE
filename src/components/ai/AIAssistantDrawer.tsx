"use client";

import React, { useState, useEffect } from "react";
import { usePlatformApp } from "@/context/PlatformContext";
import { Sparkles, X, Send, Bot } from "lucide-react";

export default function AIAssistantDrawer() {
  const { aiDrawerOpen, setAiDrawerOpen, aiMessages, sendAIMessage } = usePlatformApp();
  const [inputText, setInputText] = useState("");

  useEffect(() => {
    if (!aiDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAiDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aiDrawerOpen, setAiDrawerOpen]);

  if (!aiDrawerOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendAIMessage(inputText);
    setInputText("");
  };

  const promptSuggestions = [
    { label: "Calculate EUR/USD Risk", prompt: "Calculate lot size for $100k account risking 1% with 15 pip SL on EURUSD" },
    { label: "Summarize Journal Stats", prompt: "Summarize my journal win rate and my highest profit factor setup" },
    { label: "FVG Pine Script", prompt: "Generate a clean Pine Script v5 Fair Value Gap and Order Block indicator" },
    { label: "London Open Checklist", prompt: "What is the systematic trading checklist for the London Open liquidity sweep?" },
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-[#10141D] border-l border-[#242B38] flex flex-col font-mono text-xs">
      {/* Header */}
      <div className="p-4 border-b border-[#242B38] flex items-center justify-between bg-[#0B0E14]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-accent flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base text-[#E8EDF5] uppercase tracking-tight">THIRU AI</h3>
              <span className="text-[10px] bg-[#151A24] text-accent px-1.5 py-0.5 rounded border border-[#242B38]">
                v2.4
              </span>
            </div>
            <p className="text-[11px] text-[#8B95A7]">Strategy, CME Math & Journal Intelligence</p>
          </div>
        </div>
        <button
          onClick={() => setAiDrawerOpen(false)}
          className="p-1.5 rounded hover:bg-[#151A24] text-[#8B95A7] hover:text-[#E8EDF5] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Suggestion Chips */}
      <div className="px-3 py-2 border-b border-[#242B38] bg-[#10141D] flex gap-1.5 overflow-x-auto no-scrollbar">
        {promptSuggestions.map((item, idx) => (
          <button
            key={idx}
            onClick={() => {
              sendAIMessage(item.prompt);
            }}
            className="whitespace-nowrap px-2.5 py-1 text-[11px] bg-[#151A24] hover:bg-[#151A24] border border-[#242B38] rounded text-[#8B95A7] hover:text-[#E8EDF5] transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {aiMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.sender === "assistant" && (
              <div className="w-6 h-6 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center shrink-0 mt-0.5 text-accent">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded p-3 text-xs leading-relaxed whitespace-pre-line ${
                msg.sender === "user"
                  ? "bg-accent text-white font-semibold"
                  : "bg-[#151A24] border border-[#242B38] text-[#E8EDF5]"
              }`}
            >
              {msg.text}
              <div
                className={`text-[9px] mt-1.5 font-mono flex items-center justify-between gap-2 ${
                  msg.sender === "user" ? "text-white/70" : "text-[#8B95A7]"
                }`}
              >
                <span>{msg.timestamp}</span>
                {msg.providerBadge && (
                  <span className="px-1.5 py-0.2 rounded bg-[#0B0E14] border border-[#242B38] text-[8px] uppercase text-accent">
                    {msg.providerBadge}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Input Field */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-[#242B38] bg-[#0B0E14]">
        <div className="flex items-center gap-2 bg-[#151A24] px-3 py-2 rounded border border-[#242B38] focus-within:border-accent">
          <input
            type="text"
            placeholder="Ask THIRU AI about CME futures risk, sizing, Pine Script..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-transparent text-[#E8EDF5] text-xs focus:outline-none placeholder:text-[#8B95A7]/60"
          />
          <button
            type="submit"
            className="p-1.5 rounded bg-accent text-white hover:bg-accent-hover transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
