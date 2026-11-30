"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { Settings, Shield, Bell, Moon, Sun, Key } from "lucide-react";

export default function SettingsPage() {
  const { user } = usePlatform();
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [chartTheme, setChartTheme] = useState("dark");
  const [apiKey, setApiKey] = useState("thiru_live_sec_892348a9df7e12");

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Platform Settings</h1>
        <p className="text-slate-400">Terminal preferences, API access keys, and security controls.</p>
      </div>

      <div className="space-y-6">
        {/* Terminal Appearance */}
        <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-4">
          <h3 className="font-bold text-white text-sm">Terminal & Chart Display</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-white font-semibold">Theme Palette</span>
                <p className="text-slate-400 text-[11px]">Choose between Midnight OLED and Deep Charcoal.</p>
              </div>
              <select
                value={chartTheme}
                onChange={(e) => setChartTheme(e.target.value)}
                className="bg-[#121824] border border-line rounded px-3 py-1.5 text-white"
              >
                <option value="dark">Midnight OLED (Default)</option>
                <option value="charcoal">Deep Charcoal</option>
              </select>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-line">
              <div>
                <span className="text-white font-semibold">Audio Fill Alerts</span>
                <p className="text-slate-400 text-[11px]">Play subtle sound on limit and stop order executions.</p>
              </div>
              <button
                onClick={() => setSoundAlerts(!soundAlerts)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  soundAlerts ? "bg-sky-600" : "bg-slate-700"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    soundAlerts ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* API Credentials */}
        <div className="p-6 rounded-xl bg-[#0b0f19] border border-line space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Key className="w-4 h-4 text-sky-400" />
            <span>Developer API Key</span>
          </h3>
          <p className="text-slate-400 text-[11px]">
            Use this key to authenticate REST and WebSocket requests to your personal trading journal feed.
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={apiKey}
              className="flex-1 bg-[#121824] border border-line rounded p-2.5 text-slate-300 select-all"
            />
            <button
              onClick={() => alert("API Key Regenerated")}
              className="px-3 py-2.5 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold"
            >
              Regenerate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
