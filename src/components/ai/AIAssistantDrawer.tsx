"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { Sparkles, X, Send, Bot } from "lucide-react";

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
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-surface-1 border-l border-line-strong shadow-2xl flex flex-col animate-fade-in font-mono text-xs">
      {/* Header */}
      <div className="p-4 border-b border-line flex items-center justify-between bg-surface-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-accent flex items-center justify-center text-accent-ink">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base text-text uppercase tracking-tight">THIRU AI</h3>
              <span className="text-[10px] bg-surface-3 text-accent px-1.5 py-0.5 rounded-sm border border-line">
                v2.4
              </span>
            </div>
            <p className="text-[11px] text-muted">Strategy, Risk Math & Journal Intelligence</p>
          </div>
        </div>
        <button
          onClick={() => setAiDrawerOpen(false)}
          className="p-1.5 rounded-sm hover:bg-surface-3 text-muted hover:text-text transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Suggestion Chips */}
      <div className="px-3 py-2 border-b border-line bg-surface-1 flex gap-1.5 overflow-x-auto no-scrollbar">
        {promptSuggestions.map((item, idx) => (
          <button
            key={idx}
            onClick={() => {
              sendAIMessage(item.prompt);
            }}
            className="whitespace-nowrap px-2.5 py-1 text-[11px] bg-surface-2 hover:bg-surface-3 border border-line rounded-sm text-text-2 hover:text-accent transition-colors"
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
              <div className="w-6 h-6 rounded-sm bg-surface-3 border border-line flex items-center justify-center shrink-0 mt-0.5 text-accent">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-sm p-3 text-xs leading-relaxed whitespace-pre-line ${
                msg.sender === "user"
                  ? "bg-accent text-accent-ink font-semibold shadow-sm"
                  : "bg-surface-2 border border-line text-text shadow-sm"
              }`}
            >
              {msg.text}
              <div
                className={`text-[9px] mt-1.5 font-mono ${
                  msg.sender === "user" ? "text-accent-ink/70" : "text-muted"
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Input Field */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-line bg-surface-2">
        <div className="flex items-center gap-2 bg-surface-1 px-3 py-2 rounded-sm border border-line focus-within:border-accent">
          <input
            type="text"
            placeholder="Ask THIRU AI about risk sizing, Pine Script, setups..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-transparent text-text text-xs focus:outline-none placeholder:text-muted/60"
          />
          <button
            type="submit"
            className="p-1 rounded-sm bg-accent text-accent-ink hover:bg-accent-hover transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
