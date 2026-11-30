"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { ShieldAlert, Lock, Key, ArrowRight, CheckCircle2, AlertTriangle, LogOut } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, setUser } = usePlatform();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [passkey, setPasskey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    // Check session storage for authorized admin session
    if (typeof window !== "undefined") {
      const auth = sessionStorage.getItem("thirufx_admin_auth");
      if (auth === "authenticated") {
        setIsAuthenticated(true);
        if (user.role !== "admin") {
          setUser((prev) => ({ ...prev, role: "admin", plan: "Platform Administrator" }));
        }
      } else {
        setIsAuthenticated(false);
      }
    }
  }, [user.role, setUser]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkey.trim() === "thirufx-admin-2026") {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("thirufx_admin_auth", "authenticated");
      }
      setIsAuthenticated(true);
      setErrorMsg("");
      setUser((prev) => ({ ...prev, role: "admin", plan: "Platform Administrator" }));
    } else {
      setErrorMsg("Invalid administrative passkey. Access denied.");
    }
  };

  const handleLockSession = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("thirufx_admin_auth");
    }
    setIsAuthenticated(false);
    setUser((prev) => ({ ...prev, role: "pro", plan: "Pro Elite Trader" }));
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center font-mono text-xs text-muted">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-ping" />
          <span>Verifying RBAC permissions...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100 font-mono text-xs">
        <RoleSwitcherBar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b0f19] border border-amber-900/50 rounded-xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500" />

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white uppercase tracking-tight">
                  Admin Console Restricted
                </h1>
                <p className="text-slate-400 text-[11px]">
                  Role-Based Access Control (RBAC) Enforced
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-amber-950/30 border border-amber-800/30 text-amber-300 text-[11px] leading-relaxed flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <div>
                Platform administration requires verified credentials. Public self-role elevation is prohibited.
              </div>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold">
                  Administrative Passkey / MFA Code
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={passkey}
                    onChange={(e) => {
                      setPasskey(e.target.value);
                      setErrorMsg("");
                    }}
                    placeholder="Enter admin passkey..."
                    className="w-full bg-[#121824] border border-line rounded-lg pl-9 pr-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500"
                    autoFocus
                  />
                </div>
                {errorMsg && (
                  <p className="text-rose-400 text-[10px] font-semibold">{errorMsg}</p>
                )}
                <p className="text-slate-500 text-[10px]">
                  Protected enterprise console. Authorized administrative passkey required.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-md"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Verify Credentials & Unlock</span>
              </button>
            </form>

            <div className="pt-3 border-t border-line text-center">
              <Link
                href="/dashboard"
                className="text-slate-400 hover:text-white text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <span>&larr; Return to Trader Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      {/* Admin Session Security Bar */}
      <div className="bg-amber-950/40 border-b border-amber-800/40 px-4 py-1.5 flex items-center justify-between text-[11px] font-mono">
        <div className="flex items-center gap-2 text-amber-300">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-bold">ADMIN SESSION ACTIVE</span>
          <span className="text-amber-500/70 hidden sm:inline">• RBAC Scope: Global Super-Admin</span>
        </div>
        <button
          onClick={handleLockSession}
          className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-900/60 hover:bg-rose-900/80 text-amber-200 hover:text-rose-200 border border-amber-700/60 transition-colors text-[10px] font-bold"
          title="Lock Console & Clear Credentials"
        >
          <LogOut className="w-3 h-3" />
          <span>Lock Admin Session</span>
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto bg-[#07090e] p-4 sm:p-6">
          {children}
        </main>
      </div>
      <AIAssistantDrawer />
    </div>
  );
}