"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePlatform } from "@/context/PlatformContext";
import { TrendingUp, Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { switchRole } = usePlatform();
  const [email, setEmail] = useState("trader@thirufx.site");
  const [password, setPassword] = useState("••••••••••••");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login and redirect to dashboard
    switchRole("pro");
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
          <h1 className="text-xl font-bold font-mono text-[#E8EDF5]">Sign In to Trader Portal</h1>
          <p className="text-[#8B95A7] text-xs">Enter your credentials to access your trading workspace</p>
        </div>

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
              <span className="text-[10px] text-accent hover:underline cursor-pointer">
                Forgot Password?
              </span>
            </div>
            <div className="flex items-center gap-2 bg-[#151A24] border border-[#242B38] rounded px-3 py-2.5">
              <Lock className="w-4 h-4 text-[#8B95A7]" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-[#E8EDF5] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-accent hover:bg-accent-hover text-white font-bold rounded text-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>Authenticate & Enter</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="p-3 bg-[#151A24] rounded border border-[#242B38] text-[11px] text-[#8B95A7] text-center font-mono">
          Demo Mode: Click "Authenticate & Enter" to access instantly with Pro status.
        </div>

        <div className="text-center text-xs text-[#8B95A7]">
          Don't have an account?{" "}
          <Link href="/register" className="text-accent hover:underline font-semibold font-mono">
            Register Account
          </Link>
        </div>
      </div>
    </div>
  );
}
