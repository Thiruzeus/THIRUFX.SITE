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
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#07090e] p-4 text-slate-100">
      <div className="w-full max-w-md p-8 rounded-xl bg-[#0b0f19] border border-line shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded bg-sky-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-white font-mono">
              THIRU<span className="text-sky-400">FX</span>
            </span>
          </Link>
          <h1 className="text-xl font-bold font-mono text-white">Sign In to Trader Portal</h1>
          <p className="text-slate-400 text-xs">Enter your credentials to access your trading workspace</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div className="space-y-1">
            <label className="text-slate-400">TRADER EMAIL</label>
            <div className="flex items-center gap-2 bg-[#121824] border border-line rounded px-3 py-2.5">
              <Mail className="w-4 h-4 text-slate-500" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-slate-400">PASSWORD</label>
              <span className="text-[10px] text-sky-400 hover:underline cursor-pointer">
                Forgot Password?
              </span>
            </div>
            <div className="flex items-center gap-2 bg-[#121824] border border-line rounded px-3 py-2.5">
              <Lock className="w-4 h-4 text-slate-500" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded text-xs transition-colors shadow-md flex items-center justify-center gap-2"
          >
            <span>Authenticate & Enter</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="p-3 bg-[#080b12] rounded border border-line/60 text-[11px] text-slate-400 text-center font-mono">
          Demo Mode: Click "Authenticate & Enter" to access instantly with Pro status.
        </div>

        <div className="text-center text-xs text-slate-400">
          Don't have an account?{" "}
          <Link href="/register" className="text-sky-400 hover:underline font-semibold font-mono">
            Register Account
          </Link>
        </div>
      </div>
    </div>
  );
}
