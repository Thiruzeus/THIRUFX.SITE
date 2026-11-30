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
          <p className="text-[#8B95A7] text-xs">Join thousands of disciplined systematic traders</p>
        </div>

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
            <label className="text-[#8B95A7]">SECURE PASSWORD</label>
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

          <div className="text-[11px] text-[#8B95A7] leading-relaxed">
            By registering, you acknowledge that all execution operates in an institutional zero-risk simulated paper trading environment.
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-accent hover:bg-accent-hover text-white font-bold rounded text-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>Create Account & Start</span>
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
