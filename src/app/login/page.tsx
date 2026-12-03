"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePlatformApp } from "@/context/PlatformContext";
import { apiClient } from "@/services/api-client";
import { TrendingUp, Lock, Mail, ArrowRight, AlertTriangle, Cloud, HardDrive } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { setUser, syncCloudWorkspace } = usePlatformApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCloud, setIsCloud] = useState(false);

  useEffect(() => {
    setIsCloud(apiClient.isCloudConfigured());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    const res = await apiClient.login({
      email,
      password: password || "offline-demo-pass",
    });

    if (!res.ok || !res.user) {
      setErrorMsg(res.error || "Authentication failed.");
      setSubmitting(false);
      return;
    }

    setUser((prev) => ({
      ...prev,
      name: res.user!.name,
      email: res.user!.email,
      role: res.user!.role,
      plan: res.user!.plan,
      paperBalance: res.user!.paperBalance ?? prev.paperBalance,
    }));

    if (res.mode === "cloud") {
      await syncCloudWorkspace();
    }

    setSubmitting(false);
    const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const rawReturn = params?.get("returnTo") || "";
    const safeReturn = rawReturn.startsWith("/") && !rawReturn.startsWith("//") ? rawReturn : "/dashboard";
    router.push(safeReturn);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#080A0F] p-4 text-[#E8EDF5]">
      <div className="w-full max-w-md p-8 rounded bg-[#10141D] border border-[#242B38] space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded bg-accent flex items-center justify-center text-white">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="font-bold text-xl text-[#E8EDF5] font-display uppercase tracking-tight">
              THIRU<span className="text-accent">FX</span>
            </span>
          </Link>
          <h1 className="text-xl font-bold font-mono text-[#E8EDF5]">Sign In to Trader Portal</h1>
          <p className="text-[#8B95A7] text-xs">
            Enter your credentials to access your trading workspace
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded bg-trade-down/10 border border-trade-down/30 text-trade-down text-xs font-mono flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div className="space-y-1">
            <label className="text-[#8B95A7]">TRADER EMAIL</label>
            <div className="flex items-center gap-2 bg-[#151A24] border border-[#242B38] rounded px-3 py-2.5">
              <Mail className="w-4 h-4 text-[#8B95A7]" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-[#E8EDF5] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[#8B95A7]">PASSWORD</label>
              <span className="text-[10px] text-[#8B95A7]">
                {isCloud ? "PBKDF2 Verified" : "Local Offline Mode"}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-[#151A24] border border-[#242B38] rounded px-3 py-2.5">
              <Lock className="w-4 h-4 text-[#8B95A7]" />
              <input
                required={isCloud}
                type="password"
                placeholder={isCloud ? "Enter your password" : "Optional in offline mode"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-[#E8EDF5] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-bold rounded text-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>{submitting ? "Verifying..." : "Authenticate & Enter"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="p-3 bg-[#151A24] rounded border border-[#242B38] text-[11px] text-[#8B95A7] font-mono flex items-center gap-2">
          {isCloud ? (
            <>
              <Cloud className="w-4 h-4 text-trade-up shrink-0" />
              <span>
                Cloud Auth & D1 Sync active. HMAC-SHA256 session tokens verified server-side.
              </span>
            </>
          ) : (
            <>
              <HardDrive className="w-4 h-4 text-trade-warn shrink-0" />
              <span>
                Offline Local Mode: Worker URL not configured. Signing in creates a local trader session.
              </span>
            </>
          )}
        </div>

        <div className="text-center text-xs text-[#8B95A7]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-accent hover:underline font-semibold font-mono">
            Register Account
          </Link>
        </div>
      </div>
    </div>
  );
}
