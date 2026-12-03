"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePlatformApp } from "@/context/PlatformContext";
import { apiClient } from "@/services/api-client";
import { TrendingUp, Lock, Mail, User, ArrowRight, AlertTriangle, Cloud, HardDrive } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, syncCloudWorkspace } = usePlatformApp();
  const [name, setName] = useState("Thirumalai Trader");
  const [email, setEmail] = useState("trader@thirufx.site");
  const [password, setPassword] = useState("");
  const [tier, setTier] = useState<"pro" | "free">("pro");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCloud, setIsCloud] = useState(false);

  useEffect(() => {
    setIsCloud(apiClient.isCloudConfigured());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isCloud && password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    const res = await apiClient.register({
      name,
      email,
      password: password || "offline-demo-pass",
      tier,
    });

    if (!res.ok || !res.user) {
      setErrorMsg(res.error || "Registration failed.");
      setSubmitting(false);
      return;
    }

    setUser((prev) => ({
      ...prev,
      name: res.user!.name,
      email: res.user!.email,
      role: res.user!.role,
      plan: res.user!.plan,
      paperBalance: res.user!.paperBalance ?? 100000.0,
    }));

    if (res.mode === "cloud") {
      await syncCloudWorkspace();
    }

    setSubmitting(false);
    router.push("/dashboard");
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
          <h1 className="text-xl font-bold font-mono text-[#E8EDF5]">Create Trader Account</h1>
          <p className="text-[#8B95A7] text-xs">Join disciplined systematic traders</p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded bg-trade-down/10 border border-trade-down/30 text-trade-down text-xs font-mono flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div className="space-y-1">
            <label className="text-[#8B95A7]">FULL NAME</label>
            <div className="flex items-center gap-2 bg-[#151A24] border border-[#242B38] rounded px-3 py-2.5">
              <User className="w-4 h-4 text-[#8B95A7]" />
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent text-[#E8EDF5] focus:outline-none"
              />
            </div>
          </div>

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
            <label className="text-[#8B95A7]">SECURE PASSWORD (MIN 8 CHARS)</label>
            <div className="flex items-center gap-2 bg-[#151A24] border border-[#242B38] rounded px-3 py-2.5">
              <Lock className="w-4 h-4 text-[#8B95A7]" />
              <input
                required={isCloud}
                type="password"
                minLength={isCloud ? 8 : undefined}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-[#E8EDF5] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[#8B95A7]">WORKSPACE TIER</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTier("free")}
                className={`py-2 rounded border text-xs font-bold transition-colors ${
                  tier === "free"
                    ? "bg-accent text-white border-accent"
                    : "bg-[#151A24] text-[#8B95A7] border-[#242B38]"
                }`}
              >
                Free Starter
              </button>
              <button
                type="button"
                onClick={() => setTier("pro")}
                className={`py-2 rounded border text-xs font-bold transition-colors ${
                  tier === "pro"
                    ? "bg-accent text-white border-accent"
                    : "bg-[#151A24] text-[#8B95A7] border-[#242B38]"
                }`}
              >
                Pro Elite
              </button>
            </div>
          </div>

          <div className="p-3 bg-[#151A24] rounded border border-[#242B38] text-[11px] text-[#8B95A7] flex items-center gap-2">
            {isCloud ? (
              <>
                <Cloud className="w-4 h-4 text-trade-up shrink-0" />
                <span>Registers into Cloudflare D1 with PBKDF2-SHA256 password hashing.</span>
              </>
            ) : (
              <>
                <HardDrive className="w-4 h-4 text-trade-warn shrink-0" />
                <span>Offline Local Mode: creates a local simulated workspace without Worker sync.</span>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-bold rounded text-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>{submitting ? "Creating Account..." : "Create Account & Start"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-[#8B95A7]">
          Already registered?{" "}
          <Link href="/login" className="text-accent hover:underline font-semibold font-mono">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
