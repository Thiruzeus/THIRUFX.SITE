"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import {
  Sparkles,
  X,
  Send,
  Calculator,
  Code2,
  BookOpen,
  TrendingUp,
  Shield,
  Bot,
  User,
} from "lucide-react";

export default function AIAssistantDrawer() {
  const { aiDrawerOpen, setAiDrawerOpen, aiMessages, sendAIMessage } = usePlatform();
  const [inputText, setInputText] = useState("");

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
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-[#0c101a] border-l border-line-strong shadow-2xl flex flex-col animate-fade-in">
      {/* Header */}
      <div className="p-4 border-b border-line flex items-center justify-between bg-[#080b12]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-sm font-mono">THIRU AI</h3>
              <span className="text-[10px] bg-sky-950 text-sky-400 px-1.5 py-0.5 rounded border border-sky-800">
                v2.4
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Institutional Strategy & Risk Intelligence</p>
          </div>
        </div>
        <button
          onClick={() => setAiDrawerOpen(false)}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Suggestion Chips */}
      <div className="px-3 py-2 border-b border-line bg-[#090d16] flex gap-1.5 overflow-x-auto no-scrollbar">
        {promptSuggestions.map((item, idx) => (
          <button
            key={idx}
            onClick={() => {
              sendAIMessage(item.prompt);
            }}
            className="whitespace-nowrap px-2.5 py-1 text-[11px] bg-slate-900 hover:bg-slate-800 border border-slate-700/60 rounded text-slate-300 hover:text-sky-300 transition-colors"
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
              <div className="w-6 h-6 rounded bg-sky-900/60 border border-sky-700/60 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-sky-400" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-lg p-3 text-xs leading-relaxed whitespace-pre-line ${
                msg.sender === "user"
                  ? "bg-sky-600 text-white shadow-sm"
                  : "bg-[#131926] border border-line text-slate-200 shadow-sm"
              }`}
            >
              {msg.text}
              <div
                className={`text-[9px] mt-1.5 ${
                  msg.sender === "user" ? "text-sky-200 text-right" : "text-slate-500"
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
            {msg.sender === "user" && (
              <div className="w-6 h-6 rounded bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-300" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-line bg-[#080b12]">
        <div className="flex items-center gap-2 bg-[#121824] border border-line rounded-lg px-3 py-1.5 focus-within:border-sky-500">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask THIRU AI about risk, trade setups, or scripts..."
            className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-1.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-40 disabled:hover:bg-sky-500 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-[10px] text-slate-500 mt-1.5 text-center">
          THIRU AI provides educational intelligence and calculation verification. Not financial advice.
        </p>
      </form>
    </div>
  );
}
