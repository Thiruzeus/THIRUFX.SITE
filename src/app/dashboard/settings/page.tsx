"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import {
  Settings,
  Shield,
  Bell,
  Moon,
  Sun,
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  AlertTriangle,
  X,
  ShieldCheck,
} from "lucide-react";

export default function SettingsPage() {
  const { user } = usePlatform();
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [chartTheme, setChartTheme] = useState("dark");
  const [apiKey, setApiKey] = useState("thiru_live_sec_892348a9df7e12");
  const [isRevealed, setIsRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRevoked, setIsRevoked] = useState(false);

  // Modal dialog states
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);

  const maskedKey = isRevoked
    ? "REVOKED — programmatic access disabled"
    : isRevealed
    ? apiKey
    : `${apiKey.slice(0, 15)}${"•".repeat(12)}${apiKey.slice(-4)}`;

  const handleCopy = () => {
    if (isRevoked) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleConfirmRegenerate = () => {
    const randomHex = Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 8);
    const newKey = `thiru_live_sec_${randomHex}`;
    setApiKey(newKey);
    setIsRevoked(false);
    setIsRevealed(false);
    setShowRegenerateModal(false);
  };

  const handleConfirmRevoke = () => {
    setIsRevoked(true);
    setIsRevealed(false);
    setShowRevokeModal(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Platform Settings</h1>
        <p className="text-slate-400">Terminal preferences, API access keys, and security controls.</p>
      </div>

      <div className="space-y-6">
        {/* Terminal Appearance */}
        <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-4">
          <h3 className="font-bold text-[#E8EDF5] text-sm">Terminal & Chart Display</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[#E8EDF5] font-semibold">Theme Palette</span>
                <p className="text-[#8B95A7] text-[11px]">Institutional Midnight Dark Trading Terminal Theme.</p>
              </div>
              <select
                value={chartTheme}
                onChange={(e) => setChartTheme(e.target.value)}
                className="bg-[#151A24] border border-[#242B38] rounded px-3 py-1.5 text-[#E8EDF5] focus:outline-none focus:border-accent"
              >
                <option value="dark">Institutional Dark (Default)</option>
              </select>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#242B38]">
              <div>
                <span className="text-[#E8EDF5] font-semibold">Audio Fill Alerts</span>
                <p className="text-[#8B95A7] text-[11px]">Play subtle sound on limit and stop order executions.</p>
              </div>
              <button
                onClick={() => setSoundAlerts(!soundAlerts)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  soundAlerts ? "bg-accent" : "bg-[#151A24]"
                }`}
                aria-label="Toggle sound alerts"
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
        <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#E8EDF5] text-sm flex items-center gap-2">
              <Key className="w-4 h-4 text-accent" />
              <span>Developer API Key</span>
            </h3>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                isRevoked
                  ? "bg-trade-down/10 text-trade-down border border-trade-down/30"
                  : "bg-trade-up/10 text-trade-up border border-trade-up/30"
              }`}
            >
              {isRevoked ? "KEY REVOKED" : "ACTIVE KEY (MASKED BY DEFAULT)"}
            </span>
          </div>

          <p className="text-slate-400 text-[11px]">
            Use this secret key to authenticate algorithmic bots, Webhooks, and external journal syncs.
            Keys are masked by default to prevent accidental exposure during screenshares.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1 relative flex items-center">
              <input
                type="text"
                readOnly
                value={maskedKey}
                className={`w-full bg-[#151A24] border border-line rounded px-3 py-2.5 text-xs font-mono pr-20 select-all ${
                  isRevoked ? "text-trade-down line-through opacity-80" : "text-slate-200"
                }`}
              />
              {!isRevoked && (
                <div className="absolute right-2 flex items-center gap-1">
                  <button
                    onClick={() => setIsRevealed(!isRevealed)}
                    className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                    title={isRevealed ? "Hide API Key" : "Reveal API Key"}
                  >
                    {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={handleCopy}
                    className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                    title="Copy Key to Clipboard"
                  >
                    {copied ? <Check className="w-4 h-4 text-trade-up" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRegenerateModal(true)}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-accent" />
                <span>{isRevoked ? "Generate Key" : "Regenerate"}</span>
              </button>
              {!isRevoked && (
                <button
                  onClick={() => setShowRevokeModal(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-trade-down/10/60 hover:bg-trade-down/20 border border-trade-down/30/80 text-trade-down font-semibold transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Revoke</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Regenerate Modal */}
      {showRegenerateModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4 relative">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-trade-warn font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Regenerate API Key</span>
              </div>
              <button
                onClick={() => setShowRegenerateModal(false)}
                className="text-[#8B95A7] hover:text-[#E8EDF5] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[#8B95A7] text-xs leading-relaxed">
              Regenerating your developer API key will <strong>immediately invalidate</strong> the current key.
              Any active automated trading algorithms, webhooks, or MetaTrader bridging scripts currently using it will fail until updated.
            </p>

            <div className="p-3 bg-trade-warn/10 border border-trade-warn/30 rounded text-[11px] text-trade-warn">
              Are you sure you want to proceed with key renewal?
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRegenerateModal(false)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRegenerate}
                className="btn-primary px-4 py-2 text-xs font-bold"
              >
                Confirm & Regenerate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Modal */}
      {showRevokeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#10141D] border border-trade-down/50 rounded p-6 space-y-4 relative">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-3">
              <div className="flex items-center gap-2 text-trade-down font-bold text-sm">
                <Trash2 className="w-4 h-4" />
                <span>Revoke Developer Key</span>
              </div>
              <button
                onClick={() => setShowRevokeModal(false)}
                className="text-[#8B95A7] hover:text-[#E8EDF5] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[#8B95A7] text-xs leading-relaxed">
              Revoking your key will immediately shut down all external programmatic connections to your trading account.
              No further automated orders or trade journal extractions will be permitted.
            </p>

            <div className="p-3 bg-trade-down/10 border border-trade-down/30 rounded text-[11px] text-trade-down">
              This action cannot be undone. You will need to generate a new key to resume API access.
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRevokeModal(false)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                className="btn-danger px-4 py-2 text-xs font-bold"
              >
                Confirm Revocation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}