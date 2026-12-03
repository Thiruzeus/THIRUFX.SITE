"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePlatformApp } from "@/context/PlatformContext";
import { apiClient, ApiKeyMetadata } from "@/services/api-client";
import {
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
  Cloud,
  HardDrive,
} from "lucide-react";

export default function SettingsPage() {
  const { syncStatus, isAuthenticated, syncCloudWorkspace } = usePlatformApp();
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [chartTheme, setChartTheme] = useState("dark");

  // Developer API Keys state (hashed at rest; raw secret shown only once on creation)
  const [keys, setKeys] = useState<ApiKeyMetadata[]>([]);
  const [newlyGeneratedRawKey, setNewlyGeneratedRawKey] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [keyMode, setKeyMode] = useState<"cloud" | "offline">("offline");
  const [verifyInput, setVerifyInput] = useState("");
  const [verifyResult, setVerifyResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [busyKeyAction, setBusyKeyAction] = useState(false);

  // Worker URL override configuration
  const [workerUrlInput, setWorkerUrlInput] = useState("");
  const [workerSavedMsg, setWorkerSavedMsg] = useState<string | null>(null);

  // Modal dialog states
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);

  const loadKeys = useCallback(async () => {
    const res = await apiClient.listApiKeys();
    setKeys(res.keys);
    setKeyMode(res.mode);
  }, []);

  useEffect(() => {
    setWorkerUrlInput(apiClient.getBaseUrl());
    loadKeys();
  }, [loadKeys]);

  const activeKey = keys.find((k) => !k.revoked) || null;
  const isRevoked = !activeKey;

  const displayKeyText = newlyGeneratedRawKey
    ? isRevealed
      ? newlyGeneratedRawKey
      : `${newlyGeneratedRawKey.slice(0, 18)}${"•".repeat(12)}${newlyGeneratedRawKey.slice(-4)}`
    : activeKey
    ? `${activeKey.keyPrefix} (hashed in ${keyMode === "cloud" ? "D1" : "local store"})`
    : "NO ACTIVE KEY — Generate a key to enable programmatic access";

  const handleCopy = () => {
    if (!newlyGeneratedRawKey) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(newlyGeneratedRawKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleConfirmRegenerate = async () => {
    setBusyKeyAction(true);
    const res = await apiClient.generateApiKey("Primary Developer Key");
    setBusyKeyAction(false);
    if (res.ok && res.rawKey) {
      setNewlyGeneratedRawKey(res.rawKey);
      setVerifyInput(res.rawKey);
      setIsRevealed(true);
      setVerifyResult(null);
      await loadKeys();
    }
    setShowRegenerateModal(false);
  };

  const handleConfirmRevoke = async () => {
    setBusyKeyAction(true);
    await apiClient.revokeApiKeys();
    setBusyKeyAction(false);
    setNewlyGeneratedRawKey(null);
    setIsRevealed(false);
    setVerifyResult(null);
    await loadKeys();
    setShowRevokeModal(false);
  };

  const handleVerifyKey = async () => {
    const target = verifyInput.trim() || newlyGeneratedRawKey || "";
    if (!target) {
      setVerifyResult({ ok: false, message: "Paste an API key to verify its hash." });
      return;
    }
    const res = await apiClient.verifyApiKey(target);
    setVerifyResult({
      ok: res.valid,
      message: res.valid
        ? `Verified (${res.mode.toUpperCase()}) · Prefix ${res.keyPrefix}`
        : res.error || "Key invalid or revoked",
    });
  };

  const handleSaveWorkerUrl = async () => {
    apiClient.setBaseUrlOverride(workerUrlInput);
    setWorkerSavedMsg(
      workerUrlInput.trim()
        ? "Worker URL saved. Syncing workspace..."
        : "Worker URL cleared. Using local offline mode."
    );
    await syncCloudWorkspace();
    await loadKeys();
    setTimeout(() => setWorkerSavedMsg(null), 3500);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Platform Settings</h1>
          <p className="text-slate-400">
            Terminal preferences, hashed Developer API keys, and Cloudflare Worker sync.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#10141D] border border-[#242B38] text-[11px] w-fit">
          {syncStatus === "synced" ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-trade-up" />
              <span className="text-trade-up font-bold">CLOUD D1 SYNCED</span>
            </>
          ) : (
            <>
              <HardDrive className="w-3.5 h-3.5 text-trade-warn" />
              <span className="text-trade-warn font-bold">LOCAL OFFLINE MODE</span>
            </>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Terminal Appearance */}
        <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-4">
          <h3 className="font-bold text-[#E8EDF5] text-sm">Terminal &amp; Chart Display</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[#E8EDF5] font-semibold">Theme Palette</span>
                <p className="text-[#8B95A7] text-[11px]">
                  Institutional Midnight Dark Trading Terminal Theme.
                </p>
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
                <p className="text-[#8B95A7] text-[11px]">
                  Play subtle sound on limit and stop order executions.
                </p>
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

        {/* Cloudflare Worker + D1 Cloud Sync Configuration */}
        <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#E8EDF5] text-sm flex items-center gap-2">
              <Cloud className="w-4 h-4 text-accent" />
              <span>Cloudflare Worker Backend URL</span>
            </h3>
            <span className="text-[10px] text-[#8B95A7]">
              {isAuthenticated ? "Session Authenticated" : "Guest / Offline"}
            </span>
          </div>
          <p className="text-[#8B95A7] text-[11px]">
            Connect your deployed <code className="text-[#E8EDF5]">backend-worker</code> URL (or bake{" "}
            <code className="text-[#E8EDF5]">NEXT_PUBLIC_API_BASE_URL</code> at build time) to sync Journal entries, Drawings, Watchlists, Paper Orders, and Alerts across devices.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={workerUrlInput}
              onChange={(e) => setWorkerUrlInput(e.target.value)}
              placeholder="https://thirufx-api.your-subdomain.workers.dev"
              className="flex-1 bg-[#151A24] border border-[#242B38] rounded px-3 py-2 text-xs text-[#E8EDF5] focus:outline-none focus:border-accent"
            />
            <button
              onClick={handleSaveWorkerUrl}
              className="btn-secondary px-4 py-2 text-xs font-semibold"
            >
              Save &amp; Sync
            </button>
          </div>
          {workerSavedMsg && <p className="text-trade-up text-[11px]">{workerSavedMsg}</p>}
        </div>

        {/* Developer API Credentials */}
        <div className="p-6 rounded bg-[#10141D] border border-[#242B38] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-[#E8EDF5] text-sm flex items-center gap-2">
              <Key className="w-4 h-4 text-accent" />
              <span>Developer API Key (SHA-256 Hashed)</span>
            </h3>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                isRevoked
                  ? "bg-trade-down/10 text-trade-down border border-trade-down/30"
                  : "bg-trade-up/10 text-trade-up border border-trade-up/30"
              }`}
            >
              {isRevoked
                ? "NO ACTIVE KEY / REVOKED"
                : `ACTIVE (${keyMode.toUpperCase()} · PREFIX ONLY AT REST)`}
            </span>
          </div>

          <p className="text-slate-400 text-[11px]">
            API keys are hashed with SHA-256 before persistence. Only the non-sensitive prefix is stored after creation; the full secret is displayed once upon generation.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1 relative flex items-center">
              <input
                type="text"
                readOnly
                value={displayKeyText}
                className={`w-full bg-[#151A24] border border-line rounded px-3 py-2.5 text-xs font-mono pr-20 select-all ${
                  isRevoked ? "text-trade-down opacity-80" : "text-slate-200"
                }`}
              />
              {newlyGeneratedRawKey && !isRevoked && (
                <div className="absolute right-2 flex items-center gap-1">
                  <button
                    onClick={() => setIsRevealed(!isRevealed)}
                    className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                    title={isRevealed ? "Mask API Key" : "Reveal API Key"}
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
                disabled={busyKeyAction}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-accent" />
                <span>{isRevoked ? "Generate Key" : "Regenerate"}</span>
              </button>
              {!isRevoked && (
                <button
                  onClick={() => setShowRevokeModal(true)}
                  disabled={busyKeyAction}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-trade-down/10 hover:bg-trade-down/20 border border-trade-down/30 text-trade-down font-semibold transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Revoke</span>
                </button>
              )}
            </div>
          </div>

          {newlyGeneratedRawKey && (
            <div className="p-2.5 rounded bg-trade-warn/10 border border-trade-warn/30 text-trade-warn text-[11px]">
              Copy your new key now — once you leave this page, only its SHA-256 hash and prefix (<code>{activeKey?.keyPrefix}</code>) remain.
            </div>
          )}

          {/* Verify API Key Tester */}
          <div className="pt-3 border-t border-[#242B38] space-y-2">
            <span className="text-[10px] uppercase text-[#8B95A7] font-bold">
              Verify API Key Against Hash Store
            </span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="Paste thiru_live_sec_... to verify"
                className="flex-1 bg-[#151A24] border border-[#242B38] rounded px-3 py-2 text-xs text-[#E8EDF5] focus:outline-none focus:border-accent"
              />
              <button
                onClick={handleVerifyKey}
                className="btn-secondary px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                <span>Verify Key</span>
              </button>
            </div>
            {verifyResult && (
              <div
                className={`text-[11px] font-semibold ${
                  verifyResult.ok ? "text-trade-up" : "text-trade-down"
                }`}
              >
                {verifyResult.message}
              </div>
            )}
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
                <span>{isRevoked ? "Generate Developer API Key" : "Regenerate API Key"}</span>
              </div>
              <button
                onClick={() => setShowRegenerateModal(false)}
                className="text-[#8B95A7] hover:text-[#E8EDF5] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[#8B95A7] text-xs leading-relaxed">
              Generating a new developer API key will immediately invalidate any previous active key and store only its SHA-256 hash.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRegenerateModal(false)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRegenerate}
                disabled={busyKeyAction}
                className="btn-primary px-4 py-2 text-xs font-bold"
              >
                {busyKeyAction ? "Generating..." : "Confirm & Generate"}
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
              Revoking your key will immediately shut down programmatic access using this token.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRevokeModal(false)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                disabled={busyKeyAction}
                className="btn-danger px-4 py-2 text-xs font-bold"
              >
                {busyKeyAction ? "Revoking..." : "Confirm Revocation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
