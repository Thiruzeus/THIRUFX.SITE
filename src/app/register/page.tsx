"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePlatform } from "@/context/PlatformContext";
import { TrendingUp, Lock, Mail, User, ArrowRight, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = usePlatform();
  const [name, setName] = useState("Thirumalai Trader");
  const [email, setEmail] = useState("trader@thirufx.site");
  const [password, setPassword] = useState("password123");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUser((prev) => ({
      ...prev,
      name,
      email,
      role: "pro",
      paperBalance: 100000.0,
    }));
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
          <h1 className="text-xl font-bold font-mono text-white">Create Trader Account</h1>
          <p className="text-slate-400 text-xs">Join thousands of disciplined systematic traders</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div className="space-y-1">
            <label className="text-slate-400">FULL NAME</label>
            <div className="flex items-center gap-2 bg-[#121824] border border-line rounded px-3 py-2.5">
              <User className="w-4 h-4 text-slate-500" />
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent text-white focus:outline-none"
              />
            </div>
          </div>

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
            <label className="text-slate-400">SECURE PASSWORD</label>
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

          <div className="text-[11px] text-slate-400 leading-relaxed">
            By registering, you acknowledge that all execution operates in a zero-risk simulated paper trading environment.
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded text-xs transition-colors shadow-md flex items-center justify-center gap-2"
          >
            <span>Create Account & Start</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link href="/login" className="text-sky-400 hover:underline font-semibold font-mono">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
